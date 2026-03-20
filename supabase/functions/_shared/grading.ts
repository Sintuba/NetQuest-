import type { MissionOption, MissionRubric } from "../../../lib/ai/types.ts";

type RubricTerm = {
  text: string;
  aliases: string[];
};

export type DeterministicGrade = {
  score: number;
  matchedRequiredPoints: string[];
  missingRequiredPoints: string[];
  matchedKeywords: string[];
  mistakeHits: string[];
  optionSummary: string[];
  optionExactMatch: boolean;
};

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function normalizeText(value: string) {
  return value.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
}

function normalizeTerm(value: string | { text?: string; aliases?: string[] }) {
  if (typeof value === "string") {
    return {
      text: value,
      aliases: []
    } satisfies RubricTerm;
  }

  return {
    text: value.text ?? "",
    aliases: value.aliases ?? []
  } satisfies RubricTerm;
}

function collectTerms(values: MissionRubric[keyof MissionRubric] | undefined) {
  return (values ?? [])
    .map(normalizeTerm)
    .filter((term) => term.text.trim().length > 0);
}

function findMatches(answer: string, terms: RubricTerm[]) {
  const normalizedAnswer = normalizeText(answer);

  return terms.filter((term) => {
    const candidates = [term.text, ...term.aliases].map(normalizeText).filter(Boolean);
    return candidates.some((candidate) => normalizedAnswer.includes(candidate));
  });
}

function scoreSelectedOptions(selectedOptionIds: string[], options: MissionOption[]) {
  const normalizedSelected = [...new Set(selectedOptionIds)].sort();
  const correctOptionIds = options.filter((option) => option.isCorrect).map((option) => option.id).sort();

  if (correctOptionIds.length === 0) {
    return {
      score: 0,
      exact: false,
      notes: [] as string[]
    };
  }

  const correctHits = normalizedSelected.filter((id) => correctOptionIds.includes(id)).length;
  const missedCorrect = correctOptionIds.filter((id) => !normalizedSelected.includes(id)).length;
  const incorrectSelections = normalizedSelected.filter((id) => !correctOptionIds.includes(id)).length;
  const exact =
    correctOptionIds.length === normalizedSelected.length &&
    correctOptionIds.every((id, index) => id === normalizedSelected[index]);

  const ratio = correctHits / correctOptionIds.length;
  const rawScore = ratio * 100 - incorrectSelections * 20 - missedCorrect * 10;

  return {
    score: clamp(rawScore),
    exact,
    notes: [
      correctHits > 0 ? `${correctHits}個の正解選択肢を押さえています。` : "正解選択肢に届いていません。",
      missedCorrect > 0 ? `${missedCorrect}個の正解選択肢を見落としています。` : "正解選択肢の見落としはありません。",
      incorrectSelections > 0 ? `${incorrectSelections}個の不要な選択肢が混ざっています。` : "不要な選択肢は選んでいません。"
    ]
  };
}

export function computeDeterministicGrade(input: {
  answerText?: string;
  selectedOptionIds?: string[];
  rubric?: MissionRubric | null;
  options?: MissionOption[] | null;
  missionType?: string | null;
}) {
  const answerText = input.answerText ?? "";
  const selectedOptionIds = input.selectedOptionIds ?? [];
  const rubric = input.rubric ?? {
    required_points: [],
    keywords: [],
    common_mistakes: []
  };
  const options = input.options ?? [];

  const requiredTerms = collectTerms(rubric.required_points);
  const keywordTerms = collectTerms(rubric.keywords);
  const mistakeTerms = collectTerms(rubric.common_mistakes);

  const matchedRequired = findMatches(answerText, requiredTerms);
  const matchedKeywords = findMatches(answerText, keywordTerms);
  const mistakeHits = findMatches(answerText, mistakeTerms);
  const optionResult = scoreSelectedOptions(selectedOptionIds, options);

  const requiredScore =
    requiredTerms.length === 0 ? 0 : (matchedRequired.length / requiredTerms.length) * 70;
  const keywordScore =
    keywordTerms.length === 0 ? 0 : (matchedKeywords.length / keywordTerms.length) * 30;
  const textScore = clamp(requiredScore + keywordScore - mistakeHits.length * 12);

  const usesText = input.missionType !== "multiple_choice";
  const usesOptions = input.missionType !== "free_text" && options.length > 0;

  const blendedScore = usesText && usesOptions
    ? clamp(textScore * 0.7 + optionResult.score * 0.3)
    : usesOptions
      ? optionResult.score
      : textScore;

  return {
    score: blendedScore,
    matchedRequiredPoints: matchedRequired.map((item) => item.text),
    missingRequiredPoints: requiredTerms
      .filter((item) => !matchedRequired.some((matched) => matched.text === item.text))
      .map((item) => item.text),
    matchedKeywords: matchedKeywords.map((item) => item.text),
    mistakeHits: mistakeHits.map((item) => item.text),
    optionSummary: optionResult.notes,
    optionExactMatch: optionResult.exact
  } satisfies DeterministicGrade;
}

