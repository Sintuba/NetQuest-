import { gradeExamAnswerLocally } from "@/lib/exam/local-grade";
import { getMockExamMissions } from "@/lib/exam/mock-exam";
import type {
  ExamSessionDetail,
  ExamSessionDetailItem,
  ExamSessionDomainBreakdown
} from "@/lib/exam/types";
import { normalizeSingle } from "@/lib/missions/normalize";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type DetailRow = {
  id: string;
  mode: "timed" | "untimed";
  status: "in_progress" | "submitted" | "abandoned";
  score: number | null;
  started_at: string;
  ended_at: string | null;
  duration_sec: number | null;
  exam_session_items:
    | Array<{
        id: string;
        display_order: number;
        flagged: boolean;
        mission:
          | {
              id: string;
              title: string;
              canonical_answer: string;
              why_it_matters: string;
              domains: { name: string | null } | { name: string | null }[] | null;
            }
          | Array<{
              id: string;
              title: string;
              canonical_answer: string;
              why_it_matters: string;
              domains: { name: string | null } | { name: string | null }[] | null;
            }>
          | null;
        answer:
          | {
              answer_text: string | null;
              selected_option_ids: string[] | null;
              confidence_level: number | null;
              self_score: number | null;
              ai_score: number | null;
              is_correct: boolean | null;
              time_taken_sec: number | null;
              submitted_at: string | null;
              ai_feedback: {
                reasoningSummary?: string;
                logicPath?: string[];
                strengths?: string[];
                gaps?: string[];
                nextStep?: string;
              } | null;
            }
          | Array<{
              answer_text: string | null;
              selected_option_ids: string[] | null;
              confidence_level: number | null;
              self_score: number | null;
              ai_score: number | null;
              is_correct: boolean | null;
              time_taken_sec: number | null;
              submitted_at: string | null;
              ai_feedback: {
                reasoningSummary?: string;
                logicPath?: string[];
                strengths?: string[];
                gaps?: string[];
                nextStep?: string;
              } | null;
            }>
          | null;
      }>
    | null;
};

function average(values: number[]) {
  if (values.length === 0) {
    return null;
  }

  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function buildDomainBreakdown(items: ExamSessionDetailItem[]): ExamSessionDomainBreakdown[] {
  const domainMap = new Map<string, ExamSessionDomainBreakdown>();

  for (const item of items) {
    const current = domainMap.get(item.domainLabel) ?? {
      label: item.domainLabel,
      answeredCount: 0,
      correctCount: 0
    };

    const hasContent = item.answerText.trim().length > 0 || item.selectedOptionIds.length > 0;

    domainMap.set(item.domainLabel, {
      label: current.label,
      answeredCount: current.answeredCount + (hasContent ? 1 : 0),
      correctCount: current.correctCount + (item.isCorrect ? 1 : 0)
    });
  }

  return [...domainMap.values()].sort((left, right) => left.correctCount - right.correctCount);
}

function finalizeDetail(base: Omit<ExamSessionDetail, "answeredCount" | "correctCount" | "averageConfidence" | "averageTimeSec" | "domainBreakdown">): ExamSessionDetail {
  const answeredItems = base.items.filter(
    (item) => item.answerText.trim().length > 0 || item.selectedOptionIds.length > 0
  );

  return {
    ...base,
    answeredCount: answeredItems.length,
    correctCount: base.items.filter((item) => item.isCorrect).length,
    averageConfidence: average(
      answeredItems
        .map((item) => item.confidenceLevel)
        .filter((value): value is number => typeof value === "number")
    ),
    averageTimeSec: average(
      answeredItems
        .map((item) => item.timeTakenSec)
        .filter((value): value is number => typeof value === "number")
    ),
    domainBreakdown: buildDomainBreakdown(base.items)
  };
}

function normalizeItem(row: NonNullable<DetailRow["exam_session_items"]>[number]): ExamSessionDetailItem {
  const mission = normalizeSingle(row.mission);
  const domain = normalizeSingle(mission?.domains ?? null);
  const answer = normalizeSingle(row.answer);
  const feedback = answer?.ai_feedback ?? {};

  return {
    itemId: row.id,
    displayOrder: row.display_order,
    flagged: row.flagged,
    missionId: mission?.id ?? row.id,
    title: mission?.title ?? "Mission",
    domainLabel: domain?.name ?? "Practice",
    canonicalAnswer: mission?.canonical_answer ?? "",
    whyItMatters: mission?.why_it_matters ?? "",
    answerText: answer?.answer_text ?? "",
    selectedOptionIds: Array.isArray(answer?.selected_option_ids) ? answer.selected_option_ids : [],
    confidenceLevel: answer?.confidence_level ?? null,
    selfScore: answer?.self_score ?? null,
    aiScore: answer?.ai_score ?? null,
    isCorrect: answer?.is_correct ?? null,
    timeTakenSec: answer?.time_taken_sec ?? null,
    submittedAt: answer?.submitted_at ?? null,
    reasoningSummary: feedback.reasoningSummary ?? "まだ詳細な解説はありません。",
    logicPath: Array.isArray(feedback.logicPath) ? feedback.logicPath : [],
    strengths: Array.isArray(feedback.strengths) ? feedback.strengths : [],
    gaps: Array.isArray(feedback.gaps) ? feedback.gaps : [],
    nextStep: feedback.nextStep ?? "参考解答と自分の切り分け順を見比べて、違いを1つ言語化しましょう。"
  };
}

function buildMockDetail(sessionId: string): ExamSessionDetail {
  const missions = getMockExamMissions(5);
  const startedAt = new Date(Date.now() - 1000 * 60 * 70).toISOString();

  const items = missions.map((mission, index) => {
    const answerText =
      index === 3
        ? ""
        : `最初に ${mission.domainLabel} の観点で影響範囲を確認し、設定変更点と主要設定を順に見ます。`;
    const selectedOptionIds = index === 3 ? [] : mission.options.filter((option) => option.isCorrect).map((option) => option.id).slice(0, index === 1 ? 1 : 2);
    const graded = gradeExamAnswerLocally({
      mission,
      answerText,
      selectedOptionIds,
      confidenceLevel: index % 3 === 0 ? 1 : 2,
      selfScore: 55 + index * 5,
      timeTakenSec: mission.estimatedTimeSec - index * 18
    });

    return {
      itemId: `mock-detail-item-${index + 1}`,
      displayOrder: index + 1,
      flagged: index === 2,
      missionId: mission.id,
      title: mission.title,
      domainLabel: mission.domainLabel,
      canonicalAnswer: mission.canonicalAnswer,
      whyItMatters: mission.whyItMatters,
      answerText,
      selectedOptionIds,
      confidenceLevel: index % 3 === 0 ? 1 : 2,
      selfScore: 55 + index * 5,
      aiScore: graded.aiScore,
      isCorrect: graded.isCorrect,
      timeTakenSec: mission.estimatedTimeSec - index * 18,
      submittedAt: new Date(Date.now() - 1000 * 60 * (40 - index * 4)).toISOString(),
      reasoningSummary: graded.reasoningSummary,
      logicPath: graded.logicPath,
      strengths: graded.strengths,
      gaps: graded.gaps,
      nextStep: graded.nextStep
    } satisfies ExamSessionDetailItem;
  });

  return finalizeDetail({
    sessionId,
    mode: "timed",
    status: "submitted",
    score: Math.round(items.reduce((sum, item) => sum + (item.aiScore ?? 0), 0) / items.length),
    startedAt,
    endedAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    durationSec: 5400,
    itemCount: items.length,
    items
  });
}

export async function fetchExamSessionDetail(userId: string, sessionId: string): Promise<ExamSessionDetail> {
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    return buildMockDetail(sessionId);
  }

  const { data, error } = await supabase
    .from("exam_sessions")
    .select(
      "id, mode, status, score, started_at, ended_at, duration_sec, exam_session_items(id, display_order, flagged, mission:mission_id(id, title, canonical_answer, why_it_matters, domains(name)), answer:answer_id(answer_text, selected_option_ids, confidence_level, self_score, ai_score, is_correct, time_taken_sec, submitted_at, ai_feedback))"
    )
    .eq("id", sessionId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !data) {
    return buildMockDetail(sessionId);
  }

  const row = data as DetailRow;
  const items = (row.exam_session_items ?? [])
    .slice()
    .sort((left, right) => left.display_order - right.display_order)
    .map(normalizeItem);

  return finalizeDetail({
    sessionId: row.id,
    mode: row.mode,
    status: row.status,
    score: row.score,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    durationSec: row.duration_sec,
    itemCount: items.length,
    items
  });
}
