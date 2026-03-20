import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  DashboardSnapshot,
  DomainMastery,
  MissionPreview,
  ReadinessInsight,
  RecentExamSnapshot,
  ReviewQueueSummary,
  WeakSignal
} from "@/lib/types";

type DomainRow = {
  id: string;
  slug: string;
  name: string;
  weight: number | null;
};

type AnswerMissionRow = {
  domain_id: string;
  difficulty_level: number;
  estimated_time_sec: number;
};

type AnswerRow = {
  is_correct: boolean | null;
  confidence_level: number | null;
  time_taken_sec: number | null;
  created_at: string;
  missions: AnswerMissionRow | AnswerMissionRow[] | null;
};

type ReviewRow = {
  due_at: string;
  completed_at?: string | null;
  review_type: "retry" | "spaced_repetition" | "quick_quiz";
  vocabulary:
    | { word_name_en: string | null; word_name_ja: string | null }
    | { word_name_en: string | null; word_name_ja: string | null }[]
    | null;
};

type MissionRow = {
  title: string;
  difficulty_level: number;
  why_it_matters: string;
  estimated_time_sec: number;
  domains: { name: string | null } | { name: string | null }[] | null;
};

type ExamSessionRow = {
  id: string;
  mode: "timed" | "untimed";
  status: "in_progress" | "submitted" | "abandoned";
  score: number | null;
  started_at: string;
  exam_session_items: { id: string }[] | null;
};

type ExamReadinessSummary = {
  score: number | null;
  weight: number;
  trendDelta: number | null;
  latestMode: ExamSessionRow["mode"] | null;
  submittedCount: number;
};

function normalizeSingle<T>(value: T | T[] | null) {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value;
}

function roundPercent(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function roundDelta(value: number) {
  return Math.max(-99, Math.min(99, Math.round(value)));
}

function formatSigned(value: number) {
  return `${value >= 0 ? "+" : ""}${value}`;
}

function calculateStudyReadiness(rows: AnswerRow[]) {
  if (rows.length === 0) {
    return 0;
  }

  const score = rows.reduce((total, row) => {
    const mission = normalizeSingle(row.missions);
    const difficulty = mission?.difficulty_level ?? 1;
    const confidence = row.confidence_level ?? 2;
    const expected = mission?.estimated_time_sec ?? 60;
    const actual = row.time_taken_sec ?? expected;
    const speedScore = actual <= expected ? 17 : actual <= expected * 1.5 ? 10 : 3;

    return total + Math.min(100, Math.max(0, (row.is_correct ? 55 : 0) + difficulty * 7 + confidence * 8 + speedScore));
  }, 0);

  return roundPercent(score / rows.length);
}

function calculateExamReadiness(exams: ExamSessionRow[], answerCount: number): ExamReadinessSummary {
  const submitted = exams.filter((exam) => exam.status === "submitted" && typeof exam.score === "number");

  if (submitted.length === 0) {
    return {
      score: null,
      weight: 0,
      trendDelta: null,
      latestMode: null,
      submittedCount: 0
    };
  }

  const recentExamWeights = [1, 0.72, 0.5];
  const weightedScores = submitted.slice(0, 3).map((exam, index) => {
    const recencyWeight = recentExamWeights[index] ?? 0.36;
    const modeWeight = exam.mode === "timed" ? 1.08 : 0.96;

    return {
      exam,
      weight: recencyWeight * modeWeight
    };
  });

  const totalWeight = weightedScores.reduce((sum, item) => sum + item.weight, 0);
  const score =
    totalWeight === 0
      ? null
      : roundPercent(
          weightedScores.reduce((sum, item) => sum + (item.exam.score ?? 0) * item.weight, 0) / totalWeight
        );

  const latest = submitted[0];
  const previous = submitted[1] ?? null;
  const sampleAdjustment = answerCount === 0 ? 0.14 : answerCount < 8 ? 0.08 : answerCount > 40 ? -0.04 : 0;
  const modeAdjustment = latest.mode === "timed" ? 0.04 : 0;
  const weight = Math.max(0.16, Math.min(0.38, 0.18 + (submitted.length - 1) * 0.08 + sampleAdjustment + modeAdjustment));
  const trendDelta =
    typeof latest.score === "number" && typeof previous?.score === "number"
      ? Math.round(latest.score - previous.score)
      : null;

  return {
    score,
    weight,
    trendDelta,
    latestMode: latest.mode,
    submittedCount: submitted.length
  };
}

function buildReadinessInsight(studyScore: number, examSummary: ExamReadinessSummary, answerCount: number) {
  if (examSummary.score === null) {
    const summary =
      answerCount === 0
        ? "最初のミッションか模試を解くと、Readiness の基準が安定します。"
        : "いまの Readiness は学習回答ベースです。模試を 1 回入れると精度が上がります。";

    return {
      readiness: studyScore,
      readinessInsight: {
        studyScore,
        examScore: null,
        examWeightPercent: 0,
        examImpact: 0,
        summary
      } satisfies ReadinessInsight
    };
  }

  const readiness =
    answerCount === 0
      ? examSummary.score
      : roundPercent(studyScore * (1 - examSummary.weight) + examSummary.score * examSummary.weight);
  const examImpact = readiness - studyScore;

  let summary = `直近の${examSummary.latestMode === "timed" ? " timed 模試" : " explain 模試"}が ${Math.round(
    examSummary.weight * 100
  )}% 分、Readiness に反映されています。`;

  if (typeof examSummary.trendDelta === "number" && examSummary.trendDelta > 0) {
    summary = `模試の伸びが Readiness を ${formatSigned(examImpact)} pt 押し上げています。復習を切らさず維持していきましょう。`;
  } else if (typeof examSummary.trendDelta === "number" && examSummary.trendDelta < 0) {
    summary = `直近の模試結果で Readiness が ${formatSigned(examImpact)} pt 動きました。untimed で一度整理すると戻しやすいです。`;
  } else if (answerCount === 0) {
    summary = "いまの Readiness は模試スコアが中心です。学習ミッションを重ねると安定します。";
  }

  return {
    readiness,
    readinessInsight: {
      studyScore,
      examScore: examSummary.score,
      examWeightPercent: Math.round(examSummary.weight * 100),
      examImpact,
      summary
    } satisfies ReadinessInsight
  };
}

function formatReviewDue(dateText: string | null) {
  if (!dateText) {
    return "復習予定はまだありません";
  }

  return new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(dateText));
}

function formatExamStartedAt(dateText: string) {
  return new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(dateText));
}

function getReviewVocabularyLabel(row: ReviewRow | null) {
  const vocabulary = normalizeSingle(row?.vocabulary ?? null);

  return vocabulary?.word_name_ja || vocabulary?.word_name_en || "Review Set";
}

function formatReviewTypeLabel(value: ReviewRow["review_type"]) {
  if (value === "quick_quiz") {
    return "10秒クイズ";
  }

  if (value === "retry") {
    return "再挑戦";
  }

  return "間隔復習";
}

function buildReviewSummary(reviewCount: number, dueNowCount: number, rows: ReviewRow[]) {
  if (reviewCount === 0) {
    return {
      pendingCount: 0,
      dueNowCount: 0,
      nextDueLabel: "キューなし",
      focusLabel: "いまは復習待ちなし",
      summary: "復習キューは空です。次のミッションを 1 問進めて記憶の間隔を作りましょう。",
      ctaLabel: "次のミッションへ"
    } satisfies ReviewQueueSummary;
  }

  const nextReview = rows[0] ?? null;
  const focusLabel = getReviewVocabularyLabel(nextReview);
  const nextDueLabel = dueNowCount > 0 ? "今すぐ取り組めます" : formatReviewDue(nextReview?.due_at ?? null);

  let summary = `${focusLabel} が次の復習候補です。10 秒だけでも触れると想起が安定します。`;

  if (dueNowCount > 0) {
    summary = `いま ${dueNowCount} 件の復習が待機中です。まずは ${focusLabel} から片付けましょう。`;
  } else if (reviewCount > 3) {
    summary = `${reviewCount} 件の復習が並んでいます。次は ${focusLabel} がチェックポイントです。`;
  }

  return {
    pendingCount: reviewCount,
    dueNowCount,
    nextDueLabel,
    focusLabel,
    summary,
    ctaLabel: dueNowCount > 0 ? "復習に入る" : "復習を確認"
  } satisfies ReviewQueueSummary;
}

function buildWeakSignals(rows: AnswerRow[], pendingReviews: ReviewRow[], completedReviews: ReviewRow[]): WeakSignal[] {
  const now = Date.now();
  const signals: WeakSignal[] = [];
  const seenLabels = new Set<string>();

  function addSignal(signal: WeakSignal) {
    if (seenLabels.has(signal.label) || signals.length >= 3) {
      return;
    }

    seenLabels.add(signal.label);
    signals.push(signal);
  }

  pendingReviews
    .filter((row) => new Date(row.due_at).getTime() <= now)
    .slice(0, 2)
    .forEach((row) => {
      addSignal({
        label: getReviewVocabularyLabel(row),
        note: `${formatReviewTypeLabel(row.review_type)}が期限です。次のミッション前に片付けると崩れにくくなります。`,
        badge: "Due now",
        tone: "urgent"
      });
    });

  pendingReviews
    .filter((row) => new Date(row.due_at).getTime() > now)
    .slice(0, 2)
    .forEach((row) => {
      addSignal({
        label: getReviewVocabularyLabel(row),
        note: `${formatReviewTypeLabel(row.review_type)}を ${formatReviewDue(row.due_at)} に予定しています。`,
        badge: "Queued",
        tone: "watch"
      });
    });

  completedReviews
    .filter((row) => row.completed_at && new Date(row.completed_at).getTime() >= now - 3 * 24 * 60 * 60 * 1000)
    .slice(0, 2)
    .forEach((row) => {
      addSignal({
        label: getReviewVocabularyLabel(row),
        note: "直近の復習で回復しています。今週もう一度だけ短く触れると定着しやすいです。",
        badge: "Recovered",
        tone: "recovered"
      });
    });

  if (rows.length === 0 && signals.length > 0) {
    return signals;
  }

  if (rows.length === 0) {
    return [
      {
        label: "最初のミッション",
        note: "まずは 1 問解いて、いま弱い観点を可視化していきましょう。",
        badge: "Start",
        tone: "watch"
      },
      {
        label: "10秒クイズ",
        note: "復習キューができると、短時間の想起練習も回り始めます。",
        badge: "Warm-up",
        tone: "watch"
      },
      {
        label: "模試トラブル",
        note: "学習データが増えると、試験前に優先すべき領域が見えてきます。",
        badge: "Later",
        tone: "watch"
      }
    ];
  }

  if (signals.length > 0) {
    return signals.slice(0, 3);
  }

  const slower = [...rows]
    .sort((left, right) => (right.time_taken_sec ?? 0) - (left.time_taken_sec ?? 0))
    .slice(0, 3);

  return slower.map((row, index) => ({
    label: `Review Signal ${index + 1}`,
    note: `判定: ${row.is_correct ? "正解" : "要再挑戦"} / ${row.time_taken_sec ?? 0}秒 / 自信度 ${row.confidence_level ?? 0}`,
    badge: row.is_correct ? "Slow" : "Retry",
    tone: row.is_correct ? "watch" : "urgent"
  }));
}

function buildMissionPreview(row: MissionRow | null, weakestDomainLabel: string | null): MissionPreview {
  if (!row) {
    return {
      title: "最初のトラブルシュートを始める",
      difficulty: "Lv.1",
      domain: weakestDomainLabel ?? "基礎演習",
      whyItMatters: "まずは 1 問解くことで、次に優先すべきドメインと復習テーマが見えてきます。",
      etaLabel: "3-5分"
    };
  }

  const domain = normalizeSingle(row.domains);

  return {
    title: row.title,
    difficulty: `Lv.${row.difficulty_level}`,
    domain: domain?.name ?? weakestDomainLabel ?? "基礎演習",
    whyItMatters: row.why_it_matters,
    etaLabel: `${Math.max(1, Math.round(row.estimated_time_sec / 60))}分`
  };
}

function buildDomainMastery(domains: DomainRow[], answers: AnswerRow[]) {
  return domains.map<DomainMastery>((domain) => {
    const domainAnswers = answers.filter((answer) => normalizeSingle(answer.missions)?.domain_id === domain.id);
    const recent = domainAnswers.slice(-3);
    const previous = domainAnswers.slice(-6, -3);

    const correctRate =
      domainAnswers.length === 0
        ? 0
        : roundPercent((domainAnswers.filter((answer) => answer.is_correct).length / domainAnswers.length) * 100);

    const recentRate =
      recent.length === 0 ? correctRate : (recent.filter((answer) => answer.is_correct).length / recent.length) * 100;

    const previousRate =
      previous.length === 0
        ? recentRate
        : (previous.filter((answer) => answer.is_correct).length / previous.length) * 100;

    return {
      slug: domain.slug,
      label: domain.name.length > 12 ? domain.name.slice(0, 12) : domain.name,
      value: correctRate,
      weight: domain.weight ?? 0,
      delta: roundDelta(recentRate - previousRate)
    };
  });
}

function buildRecentExam(exams: ExamSessionRow[]): RecentExamSnapshot {
  if (exams.length === 0) {
    return {
      sessionId: null,
      modeLabel: "No Runs",
      scoreLabel: "--",
      statusLabel: "未受験",
      startedAtLabel: "まだ模試はありません",
      itemCountLabel: "--問",
      trendLabel: "最初のセットで現在地を測る",
      trendDelta: null,
      nextAction: "untimed で 5 問ほど解いて、弱点と所要時間の基準を作りましょう。",
      href: "/exam"
    };
  }

  const latest = exams[0];
  const previousSubmitted = exams.slice(1).find((exam) => typeof exam.score === "number");
  const trendDelta =
    typeof latest.score === "number" && typeof previousSubmitted?.score === "number"
      ? Math.round(latest.score - previousSubmitted.score)
      : null;

  const statusLabel =
    latest.status === "submitted" ? "提出済み" : latest.status === "abandoned" ? "中断" : "進行中";
  const modeLabel = latest.mode === "timed" ? "Timed" : "Explain";
  const scoreLabel = typeof latest.score === "number" ? String(latest.score) : "--";
  const trendLabel =
    trendDelta === null
      ? latest.status === "abandoned"
        ? "途中で中断されています"
        : "比較用の前回スコアなし"
      : `前回比 ${formatSigned(trendDelta)}`;

  let nextAction = "詳細分析から gap を 2 つ確認して、次の 1 セットで埋めにいきましょう。";

  if (latest.status === "abandoned") {
    nextAction = "まずは untimed に戻して、止まった理由を 1 行で言える状態にすると再開しやすいです。";
  } else if (typeof latest.score === "number" && latest.score < 70 && latest.mode === "timed") {
    nextAction = "timed で崩れているので、untimed で論理を整えてから再挑戦するのがおすすめです。";
  } else if (typeof latest.score === "number" && latest.score >= 80) {
    nextAction = "スコアは安定しています。詳細分析で弱点ドメインを 1 つだけ拾って、ピンポイントで補強しましょう。";
  }

  return {
    sessionId: latest.id,
    modeLabel,
    scoreLabel,
    statusLabel,
    startedAtLabel: formatExamStartedAt(latest.started_at),
    itemCountLabel: `${latest.exam_session_items?.length ?? 0}問`,
    trendLabel,
    trendDelta,
    nextAction,
    href: latest.id ? `/exam/history/detail?session=${encodeURIComponent(latest.id)}` : "/exam"
  };
}

function buildAiAdvice({
  weakestDomainLabel,
  answersThisWeek,
  nextReviewAt,
  recentExam,
  reviewSummary
}: {
  weakestDomainLabel: string | null;
  answersThisWeek: number;
  nextReviewAt: string;
  recentExam: RecentExamSnapshot;
  reviewSummary: ReviewQueueSummary;
}) {
  if (recentExam.statusLabel === "中断") {
    return "直近の模試が途中で止まっています。まずは untimed で 1 セットだけ再開して、どこで迷ったかを言語化しましょう。";
  }

  if (recentExam.scoreLabel !== "--") {
    const score = Number(recentExam.scoreLabel);

    if (!Number.isNaN(score) && score < 70 && recentExam.modeLabel === "Timed") {
      return "timed 模試でまだ崩れています。詳細分析で gap を 2 つ確認して、untimed で論理を整えてから戻すのが近道です。";
    }

    if (typeof recentExam.trendDelta === "number" && recentExam.trendDelta > 0) {
      return `模試スコアが前回より ${recentExam.trendDelta} pt 上がっています。この流れのまま ${nextReviewAt} の復習で弱点を固めましょう。`;
    }
  }

  if (reviewSummary.dueNowCount >= 3) {
    return `いま ${reviewSummary.dueNowCount} 件の復習が溜まっています。まずは ${reviewSummary.focusLabel} を片付けると、学習効率が戻りやすいです。`;
  }

  if (answersThisWeek === 0) {
    return "今週はまだ学習ログがありません。VLAN、AP、トラブルシュートのどれか 1 問だけ解いて、弱点の起点を作りましょう。";
  }

  if (!weakestDomainLabel) {
    return "学習データが集まり始めています。次の復習を先に進めつつ、ミッションを 1 問だけ追加して傾向を固めましょう。";
  }

  return `${weakestDomainLabel} がまだ弱めです。${nextReviewAt} の復習を先にこなし、その後に 1 問だけ関連ミッションへ進むと効率よく伸ばせます。`;
}

export async function fetchDashboardSnapshot(userId: string): Promise<DashboardSnapshot> {
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const nowIso = new Date().toISOString();

  const [domainsResult, answersResult, reviewCountResult, reviewDueNowCountResult, reviewItemsResult, completedReviewItemsResult, examResult] =
    await Promise.all([
      supabase.from("domains").select("id, slug, name, weight").order("sort_order", { ascending: true }),
      supabase
        .from("user_answers")
        .select("is_correct, confidence_level, time_taken_sec, created_at, missions(domain_id, difficulty_level, estimated_time_sec)")
        .eq("user_id", userId)
        .order("created_at", { ascending: true })
        .limit(200),
      supabase
        .from("review_queue")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("status", "pending"),
      supabase
        .from("review_queue")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("status", "pending")
        .lte("due_at", nowIso),
      supabase
        .from("review_queue")
        .select("due_at, review_type, vocabulary(word_name_en, word_name_ja)")
        .eq("user_id", userId)
        .eq("status", "pending")
        .order("due_at", { ascending: true })
        .limit(6),
      supabase
        .from("review_queue")
        .select("due_at, completed_at, review_type, vocabulary(word_name_en, word_name_ja)")
        .eq("user_id", userId)
        .eq("status", "completed")
        .order("completed_at", { ascending: false })
        .limit(4),
      supabase
        .from("exam_sessions")
        .select("id, mode, status, score, started_at, exam_session_items(id)")
        .eq("user_id", userId)
        .order("started_at", { ascending: false })
        .limit(3)
    ]);

  if (domainsResult.error) {
    throw domainsResult.error;
  }

  if (answersResult.error) {
    throw answersResult.error;
  }

  if (reviewItemsResult.error) {
    throw reviewItemsResult.error;
  }

  const domains = (domainsResult.data ?? []) as DomainRow[];
  const answers = (answersResult.data ?? []) as AnswerRow[];
  const pendingReviewCount = reviewCountResult.error ? 0 : (reviewCountResult.count ?? 0);
  const dueNowReviewCount = reviewDueNowCountResult.error ? 0 : (reviewDueNowCountResult.count ?? 0);
  const reviewRows = (reviewItemsResult.data ?? []) as ReviewRow[];
  const completedReviewRows = completedReviewItemsResult.error ? [] : ((completedReviewItemsResult.data ?? []) as ReviewRow[]);
  const nextReview = (reviewRows[0] ?? null) as ReviewRow | null;
  const exams = examResult.error ? [] : ((examResult.data ?? []) as ExamSessionRow[]);
  const studyScore = calculateStudyReadiness(answers);
  const examSummary = calculateExamReadiness(exams, answers.length);
  const { readiness, readinessInsight } = buildReadinessInsight(studyScore, examSummary, answers.length);

  const domainsWithMastery =
    domains.length > 0
      ? buildDomainMastery(domains, answers)
      : [
          { slug: "fundamentals", label: "基礎", value: 0, weight: 24, delta: 0 },
          { slug: "implementations", label: "実装", value: 0, weight: 19, delta: 0 },
          { slug: "operations", label: "運用", value: 0, weight: 16, delta: 0 },
          { slug: "security", label: "Security", value: 0, weight: 19, delta: 0 },
          { slug: "troubleshooting", label: "トラブル", value: 0, weight: 22, delta: 0 }
        ];

  const sortedWeakness = [...domainsWithMastery].sort((left, right) => left.value - right.value);
  const weakestDomain = sortedWeakness[0] ?? null;
  const lastSevenDays = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const questionsThisWeek = answers.filter((answer) => new Date(answer.created_at).getTime() >= lastSevenDays).length;
  const uniqueDays = new Set(
    answers
      .filter((answer) => new Date(answer.created_at).getTime() >= Date.now() - 10 * 24 * 60 * 60 * 1000)
      .map((answer) => answer.created_at.slice(0, 10))
  );

  let missionQuery = supabase
    .from("missions")
    .select("title, difficulty_level, why_it_matters, estimated_time_sec, domains(name)")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(1);

  const weakestDomainId = weakestDomain ? domains.find((domain) => domain.slug === weakestDomain.slug)?.id : null;

  if (weakestDomainId) {
    missionQuery = missionQuery.eq("domain_id", weakestDomainId);
  }

  const missionResult = await missionQuery;

  if (missionResult.error) {
    throw missionResult.error;
  }

  const missionPreview = buildMissionPreview(((missionResult.data?.[0] ?? null) as MissionRow | null) ?? null, weakestDomain?.label ?? null);
  const nextReviewAt = formatReviewDue(nextReview?.due_at ?? null);
  const recentExam = buildRecentExam(exams);
  const reviewSummary = buildReviewSummary(pendingReviewCount, dueNowReviewCount, reviewRows);

  return {
    readiness,
    streakDays: uniqueDays.size,
    questionsThisWeek,
    weeklyGoal: 30,
    nextReviewAt,
    aiAdvice: buildAiAdvice({
      weakestDomainLabel: weakestDomain?.label ?? null,
      answersThisWeek: questionsThisWeek,
      nextReviewAt,
      recentExam,
      reviewSummary
    }),
    focusLabel: weakestDomain?.label ?? "最初のミッション",
    domains: domainsWithMastery,
    weakSignals: buildWeakSignals(answers, reviewRows, completedReviewRows),
    missionPreview,
    recentExam,
    readinessInsight,
    reviewSummary
  };
}
