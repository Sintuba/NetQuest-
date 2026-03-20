import type { GradeAnswerResponse } from "@/lib/ai/types";
import type { LearningMission } from "@/lib/missions/types";

function clamp(value: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}

function optionScore(selectedOptionIds: string[], mission: LearningMission) {
  const correctOptionIds = mission.options.filter((option) => option.isCorrect).map((option) => option.id).sort();
  const normalizedSelected = [...new Set(selectedOptionIds)].sort();

  if (correctOptionIds.length === 0) {
    return {
      score: normalizedSelected.length > 0 ? 50 : 0,
      exactMatch: normalizedSelected.length > 0
    };
  }

  const matched = normalizedSelected.filter((optionId) => correctOptionIds.includes(optionId)).length;
  const wrong = normalizedSelected.filter((optionId) => !correctOptionIds.includes(optionId)).length;
  const score = clamp((matched / correctOptionIds.length) * 70 - wrong * 15);

  return {
    score,
    exactMatch:
      normalizedSelected.length === correctOptionIds.length &&
      normalizedSelected.every((optionId, index) => optionId === correctOptionIds[index])
  };
}

export function gradeExamAnswerLocally({
  answerId,
  mission,
  answerText,
  selectedOptionIds,
  confidenceLevel,
  selfScore,
  timeTakenSec
}: {
  answerId?: string | null;
  mission: LearningMission;
  answerText?: string;
  selectedOptionIds?: string[];
  confidenceLevel?: number;
  selfScore?: number;
  timeTakenSec?: number;
}): GradeAnswerResponse {
  const text = (answerText ?? "").trim();
  const selected = selectedOptionIds ?? [];
  const optionResult = optionScore(selected, mission);
  const textScore =
    text.length >= 140 ? 84 : text.length >= 80 ? 72 : text.length >= 30 ? 58 : text.length > 0 ? 42 : 0;
  const confidenceBonus = (confidenceLevel ?? 2) * 3;
  const paceBonus =
    timeTakenSec && timeTakenSec > 0
      ? timeTakenSec <= mission.estimatedTimeSec
        ? 8
        : timeTakenSec <= mission.estimatedTimeSec * 1.5
          ? 4
          : 0
      : 0;
  const deterministicScore = clamp(Math.round(optionResult.score * 0.65 + textScore * 0.35 + paceBonus));
  const aiScore = clamp(Math.round((deterministicScore + (selfScore ?? 60) * 0.2 + confidenceBonus * 2) / 1.2));
  const finalScore = clamp(Math.round(deterministicScore * 0.7 + aiScore * 0.3));
  const isCorrect = optionResult.exactMatch || finalScore >= 72;

  return {
    answerId: answerId ?? crypto.randomUUID(),
    deterministicScore,
    aiScore,
    finalScore,
    isCorrect,
    reasoningSummary: isCorrect
      ? "主要な確認ポイントを押さえており、実務の切り分け順も大きく外していません。"
      : "着眼点は一部合っていますが、設定確認の優先順位か根拠の説明がまだ弱めです。",
    logicPath: [
      "影響範囲を特定する",
      "設定と経路を順に確認する",
      "再現条件と変更点を照合する"
    ],
    strengths: isCorrect ? ["切り分けの順序", "主要設定の確認"] : ["現象の把握"],
    gaps: isCorrect ? ["根拠の言語化をさらに強める"] : ["確認順序", "必須観点の網羅"],
    whyItMatters: mission.whyItMatters,
    nextStep: isCorrect
      ? "次は時間を意識して、同じ観点をより短く説明できるか試しましょう。"
      : "参考解答を見て、最初に確認すべき 2 点を一文で言い直してみましょう。",
    recommendedReviews: mission.vocabulary.slice(0, 2).map((item, index) => ({
      vocabularyId: item.vocabularyId,
      label: item.label,
      dueInDays: index === 0 ? 3 : 7,
      reviewType: index === 0 ? "retry" : "spaced_repetition"
    })),
    modelName: "local-fallback",
    promptVersion: null
  };
}
