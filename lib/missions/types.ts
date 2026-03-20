import type { MissionOption } from "@/lib/ai/types";

export type MissionVocabularyCard = {
  vocabularyId: string;
  label: string;
  definition: string;
  examTips: string | null;
  isRequired: boolean;
};

export type LearningMission = {
  id: string;
  title: string;
  domainLabel: string;
  scenarioBody: string;
  canonicalAnswer: string;
  whyItMatters: string;
  missionType: "hybrid" | "multiple_choice" | "free_text";
  difficultyLevel: number;
  estimatedTimeSec: number;
  options: MissionOption[];
  vocabulary: MissionVocabularyCard[];
  foundationIds?: string[];
};
