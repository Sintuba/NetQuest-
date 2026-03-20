import type { MissionOption } from "@/lib/ai/types";
import type { LearningMission, MissionVocabularyCard } from "@/lib/missions/types";

export type MissionRow = {
  id: string;
  title: string;
  scenario_body: string;
  canonical_answer: string;
  why_it_matters: string;
  mission_type: "hybrid" | "multiple_choice" | "free_text";
  difficulty_level: number;
  estimated_time_sec: number;
  options: MissionOption[] | null;
  domains: { name: string | null } | { name: string | null }[] | null;
  mission_vocabulary:
    | Array<{
        vocabulary_id: string;
        is_required: boolean;
        display_order: number;
        vocabulary:
          | {
              word_name_en: string | null;
              word_name_ja: string | null;
              definition: string | null;
              exam_tips: string | null;
            }
          | Array<{
              word_name_en: string | null;
              word_name_ja: string | null;
              definition: string | null;
              exam_tips: string | null;
            }>
          | null;
      }>
    | null;
};

export function normalizeSingle<T>(value: T | T[] | null) {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value;
}

function normalizeVocabulary(entries: MissionRow["mission_vocabulary"]): MissionVocabularyCard[] {
  return (entries ?? [])
    .slice()
    .sort((left, right) => left.display_order - right.display_order)
    .map((entry) => {
      const vocabulary = normalizeSingle(entry.vocabulary);

      return {
        vocabularyId: entry.vocabulary_id,
        label: vocabulary?.word_name_ja || vocabulary?.word_name_en || "term",
        definition: vocabulary?.definition || "説明はまだ準備中です。",
        examTips: vocabulary?.exam_tips ?? null,
        isRequired: entry.is_required
      };
    });
}

export function normalizeMission(row: MissionRow): LearningMission {
  const domain = normalizeSingle(row.domains);

  return {
    id: row.id,
    title: row.title,
    domainLabel: domain?.name || "Practice",
    scenarioBody: row.scenario_body,
    canonicalAnswer: row.canonical_answer,
    whyItMatters: row.why_it_matters,
    missionType: row.mission_type,
    difficultyLevel: row.difficulty_level,
    estimatedTimeSec: row.estimated_time_sec,
    options: row.options ?? [],
    vocabulary: normalizeVocabulary(row.mission_vocabulary)
  };
}
