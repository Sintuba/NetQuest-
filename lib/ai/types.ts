export type MissionOption = {
  id: string;
  label: string;
  body: string;
  isCorrect?: boolean;
};

export type RubricCriterion = {
  text: string;
  aliases?: string[];
};

export type MissionRubric = {
  required_points: Array<string | RubricCriterion>;
  keywords: Array<string | RubricCriterion>;
  common_mistakes: Array<string | RubricCriterion>;
};

export type RecommendedReview = {
  vocabularyId: string;
  label: string;
  dueInDays: number;
  reviewType: "retry" | "spaced_repetition" | "quick_quiz";
};

export type GradeAnswerInput = {
  missionId: string;
  answerId?: string;
  answerText?: string;
  selectedOptionIds?: string[];
  confidenceLevel?: number;
  selfScore?: number;
  timeTakenSec?: number;
  pausedMs?: number;
  startedAt?: string;
};

export type GradeAnswerResponse = {
  answerId: string | null;
  deterministicScore: number;
  aiScore: number;
  finalScore: number;
  isCorrect: boolean;
  reasoningSummary: string;
  logicPath: string[];
  strengths: string[];
  gaps: string[];
  whyItMatters: string;
  nextStep: string;
  recommendedReviews: RecommendedReview[];
  modelName: string;
  promptVersion: string | null;
};

