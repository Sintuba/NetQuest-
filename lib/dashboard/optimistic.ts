import type { GradeAnswerResponse, RecommendedReview } from "@/lib/ai/types";
import { patchDashboardSnapshotCache, refreshDashboardSnapshot } from "@/lib/dashboard/store";
import type { ExamMode, ExamQuestionState } from "@/lib/exam/types";
import type { LearningMission } from "@/lib/missions/types";
import type { DashboardSnapshot, DomainMastery, WeakSignal } from "@/lib/types";

function clampPercent(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function clampWeightPercent(value: number) {
  return Math.max(0, Math.min(38, Math.round(value)));
}

function roundDelta(value: number) {
  return Math.max(-99, Math.min(99, Math.round(value)));
}

function parseScoreLabel(value: string) {
  const score = Number(value);
  return Number.isFinite(score) ? score : null;
}

function normalizeLabel(value: string) {
  return value.replace(/[^a-z0-9]/gi, "").toLowerCase();
}

function formatRelativeDueLabel(days: number) {
  if (days <= 1) {
    return "Tomorrow";
  }

  return `In ${days}d`;
}

function formatExamStartedAt(dateText: string) {
  return new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(dateText));
}

function buildReviewSummary(nextItems: {
  pendingCount: number;
  dueNowCount: number;
  focusLabel: string;
  nextDueLabel: string;
  summary: string;
  ctaLabel: string;
}) {
  return nextItems;
}

function mergeWeakSignals(current: WeakSignal[], optimistic: WeakSignal[]) {
  const merged: WeakSignal[] = [];
  const seen = new Set<string>();

  for (const signal of [...optimistic, ...current]) {
    if (seen.has(signal.label)) {
      continue;
    }

    seen.add(signal.label);
    merged.push(signal);

    if (merged.length >= 3) {
      break;
    }
  }

  return merged;
}

function matchDomain(domain: DomainMastery, domainLabel: string) {
  const left = normalizeLabel(domain.label);
  const right = normalizeLabel(domainLabel);

  return left === right || left.includes(right) || right.includes(left);
}

function blendReadiness({
  snapshot,
  studyScore = snapshot.readinessInsight.studyScore,
  examScore = snapshot.readinessInsight.examScore,
  examWeightPercent = snapshot.readinessInsight.examWeightPercent
}: {
  snapshot: DashboardSnapshot;
  studyScore?: number;
  examScore?: number | null;
  examWeightPercent?: number;
}) {
  const weight = examScore === null ? 0 : clampWeightPercent(examWeightPercent);
  const readiness =
    examScore === null
      ? clampPercent(studyScore)
      : clampPercent(studyScore * (1 - weight / 100) + examScore * (weight / 100));

  return {
    readiness,
    readinessInsight: {
      ...snapshot.readinessInsight,
      studyScore: clampPercent(studyScore),
      examScore,
      examWeightPercent: weight,
      examImpact: examScore === null ? 0 : readiness - clampPercent(studyScore)
    }
  };
}

function updateSingleDomain(domains: DomainMastery[], domainLabel: string, nextScore: number) {
  return domains.map((domain) => {
    if (!matchDomain(domain, domainLabel)) {
      return domain;
    }

    const nextValue = clampPercent(domain.value * 0.88 + nextScore * 0.12);

    return {
      ...domain,
      value: nextValue,
      delta: roundDelta(domain.delta * 0.4 + (nextValue - domain.value))
    };
  });
}

function updateExamDomains(domains: DomainMastery[], questions: ExamQuestionState[]) {
  const scoresByDomain = new Map<string, number[]>();

  for (const question of questions) {
    if (!question.result) {
      continue;
    }

    const bucket = scoresByDomain.get(question.mission.domainLabel) ?? [];
    bucket.push(question.result.finalScore);
    scoresByDomain.set(question.mission.domainLabel, bucket);
  }

  return domains.map((domain) => {
    const matchingEntry = [...scoresByDomain.entries()].find(([label]) => matchDomain(domain, label));

    if (!matchingEntry) {
      return domain;
    }

    const [, scores] = matchingEntry;
    const averageScore = scores.reduce((sum, value) => sum + value, 0) / Math.max(scores.length, 1);
    const nextValue = clampPercent(domain.value * 0.75 + averageScore * 0.25);

    return {
      ...domain,
      value: nextValue,
      delta: roundDelta(nextValue - domain.value)
    };
  });
}

function buildQueuedSignals(reviews: RecommendedReview[], lowScore: boolean) {
  const seen = new Set<string>();

  return reviews
    .filter((review) => {
      if (seen.has(review.label)) {
        return false;
      }

      seen.add(review.label);
      return true;
    })
    .slice(0, 2)
    .map<WeakSignal>((review) => ({
      label: review.label,
      note: `${review.reviewType === "quick_quiz" ? "Quick quiz" : "Review"} added for ${formatRelativeDueLabel(
        review.dueInDays
      )}.`,
      badge: review.dueInDays <= 1 ? "Soon" : "Queued",
      tone: lowScore ? "urgent" : "watch"
    }));
}

function buildExamGapSignals(questions: ExamQuestionState[], urgent: boolean) {
  const counts = new Map<string, number>();

  for (const question of questions) {
    for (const gap of question.result?.gaps ?? []) {
      counts.set(gap, (counts.get(gap) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .sort((left, right) => right[1] - left[1])
    .slice(0, 2)
    .map<WeakSignal>(([label, count]) => ({
      label,
      note: `${count} exam ${count === 1 ? "item pointed" : "items pointed"} to this gap. Review it before the next run.`,
      badge: "Exam gap",
      tone: urgent ? "urgent" : "watch"
    }));
}

function buildReviewSummaryFromRecommendations(snapshot: DashboardSnapshot, reviews: RecommendedReview[]) {
  if (reviews.length === 0) {
    return snapshot.reviewSummary;
  }

  const firstReview = reviews[0];
  const pendingCount = snapshot.reviewSummary.pendingCount + reviews.length;
  const nextDueLabel =
    snapshot.reviewSummary.dueNowCount > 0
      ? snapshot.reviewSummary.nextDueLabel
      : formatRelativeDueLabel(Math.min(...reviews.map((review) => review.dueInDays)));

  return buildReviewSummary({
    pendingCount,
    dueNowCount: snapshot.reviewSummary.dueNowCount,
    focusLabel: firstReview.label,
    nextDueLabel,
    summary: `${firstReview.label} was added to the review queue. Clear the short follow-up to lock it in.`,
    ctaLabel: "復習に入る"
  });
}

export function applyLearningDashboardUpdate({
  userId,
  mission,
  result
}: {
  userId: string;
  mission: LearningMission;
  result: GradeAnswerResponse;
}) {
  const didPatch = patchDashboardSnapshotCache(userId, (current) => {
    const nextStudyScore = clampPercent(current.readinessInsight.studyScore * 0.88 + result.finalScore * 0.12);
    const readinessState = blendReadiness({
      snapshot: current,
      studyScore: nextStudyScore
    });
    const nextReviewSummary = buildReviewSummaryFromRecommendations(current, result.recommendedReviews);
    const optimisticSignals = buildQueuedSignals(result.recommendedReviews, result.finalScore < 75);

    return {
      ...current,
      ...readinessState,
      questionsThisWeek: current.questionsThisWeek + 1,
      streakDays: Math.max(current.streakDays, 1),
      nextReviewAt: nextReviewSummary.nextDueLabel,
      aiAdvice:
        result.recommendedReviews.length > 0
          ? `${result.recommendedReviews[0].label} を review queue に追加しました。${result.nextStep}`
          : `ミッション結果を反映しました。${result.nextStep}`,
      focusLabel: result.finalScore < 75 ? mission.domainLabel : current.focusLabel,
      domains: updateSingleDomain(current.domains, mission.domainLabel, result.finalScore),
      weakSignals: mergeWeakSignals(current.weakSignals, optimisticSignals),
      reviewSummary: nextReviewSummary,
      readinessInsight: {
        ...readinessState.readinessInsight,
        summary:
          result.finalScore >= 80
            ? "Latest mission result is nudging study readiness upward."
            : "Latest mission result logged a follow-up area. One short review should stabilize it."
      }
    };
  });

  if (!didPatch) {
    void refreshDashboardSnapshot(userId).catch(() => undefined);
    return;
  }

  void refreshDashboardSnapshot(userId).catch(() => undefined);
}

export function applyExamDashboardUpdate({
  userId,
  sessionId,
  mode,
  startedAt,
  timedOut,
  questions
}: {
  userId: string;
  sessionId: string | null;
  mode: ExamMode;
  startedAt: string | null;
  timedOut: boolean;
  questions: ExamQuestionState[];
}) {
  const scoredQuestions = questions.filter((question) => question.result);
  const finalScore =
    scoredQuestions.length > 0
      ? clampPercent(
          scoredQuestions.reduce((sum, question) => sum + (question.result?.finalScore ?? 0), 0) /
            scoredQuestions.length
        )
      : 0;

  const recommendedReviews = scoredQuestions.flatMap((question) => question.result?.recommendedReviews ?? []);

  const didPatch = patchDashboardSnapshotCache(userId, (current) => {
    const previousExamScore = current.readinessInsight.examScore;
    const nextExamScore =
      previousExamScore === null ? finalScore : clampPercent(previousExamScore * 0.72 + finalScore * 0.28);
    const nextExamWeightPercent =
      previousExamScore === null
        ? Math.max(current.readinessInsight.examWeightPercent, 24)
        : Math.max(current.readinessInsight.examWeightPercent, clampWeightPercent(current.readinessInsight.examWeightPercent + 4));
    const readinessState = blendReadiness({
      snapshot: current,
      examScore: nextExamScore,
      examWeightPercent: nextExamWeightPercent
    });
    const previousScoreLabel = parseScoreLabel(current.recentExam.scoreLabel);
    const trendDelta = previousScoreLabel === null ? null : finalScore - previousScoreLabel;
    const nextReviewSummary = buildReviewSummaryFromRecommendations(current, recommendedReviews);
    const gapSignals = buildExamGapSignals(scoredQuestions, finalScore < 75);
    const domainScores = [...scoredQuestions].sort(
      (left, right) => (left.result?.finalScore ?? 0) - (right.result?.finalScore ?? 0)
    );
    const weakestQuestion = domainScores[0] ?? null;

    return {
      ...current,
      ...readinessState,
      questionsThisWeek: current.questionsThisWeek + scoredQuestions.length,
      nextReviewAt: nextReviewSummary.nextDueLabel,
      aiAdvice:
        finalScore < 70
          ? `${mode === "timed" ? "Timed" : "Explain"} exam finished at ${finalScore}%. Review the weakest gaps before the next run.`
          : `${mode === "timed" ? "Timed" : "Explain"} exam finished at ${finalScore}%. Keep the review queue moving to hold the gain.`,
      focusLabel: weakestQuestion?.mission.domainLabel ?? current.focusLabel,
      domains: updateExamDomains(current.domains, scoredQuestions),
      weakSignals: mergeWeakSignals(current.weakSignals, gapSignals),
      reviewSummary: nextReviewSummary,
      recentExam: {
        sessionId,
        modeLabel: mode === "timed" ? "Timed" : "Explain",
        scoreLabel: String(finalScore),
        statusLabel: timedOut ? "Timed out" : "Submitted",
        startedAtLabel: startedAt ? formatExamStartedAt(startedAt) : current.recentExam.startedAtLabel,
        itemCountLabel: `${questions.length} items`,
        trendLabel:
          trendDelta === null ? "Fresh score" : `${trendDelta >= 0 ? "Up" : "Down"} ${trendDelta >= 0 ? "+" : ""}${trendDelta}`,
        trendDelta,
        nextAction:
          finalScore < 70
            ? "Review two gaps in untimed mode before the next full run."
            : "Use the review queue, then push one more short exam set while the logic is fresh.",
        href: sessionId ? `/exam/history/detail?session=${encodeURIComponent(sessionId)}` : "/exam"
      },
      readinessInsight: {
        ...readinessState.readinessInsight,
        summary:
          previousExamScore === null
            ? "First scored exam is now calibrating readiness."
            : `Recent exam performance is now contributing ${readinessState.readinessInsight.examWeightPercent}% of readiness.`
      }
    };
  });

  if (!didPatch) {
    void refreshDashboardSnapshot(userId).catch(() => undefined);
    return;
  }

  void refreshDashboardSnapshot(userId).catch(() => undefined);
}
