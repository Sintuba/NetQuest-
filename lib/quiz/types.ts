export type AppQuestion = {
  id: string;
  topic: string;
  objectiveId: string;
  question: string;
  choices: string[];
  correctAnswer: string;
  explanation: {
    correct: string;
    incorrect: Record<string, string>;
  };
  questionType: "concept" | "scenario" | "troubleshooting";
  difficulty: "easy" | "medium" | "hard";
  learningReference: {
    summary: string;
    targetSection: "what" | "why" | "how" | "example" | "examPoint";
  };
  qualityScore?: number;
  issueFlags?: string[];
  duplicateGroupId?: string | null;
  priority?: number;
};

export type TopicQuestionGroup = {
  topic: string;
  objectiveIds: string[];
  questions: AppQuestion[];
  counts: {
    total: number;
    easy: number;
    medium: number;
    hard: number;
    concept: number;
    scenario: number;
    troubleshooting: number;
  };
};

export type TopicSummary = {
  topic: string;
  totalQuestions: number;
  averageQualityScore: number | null;
  flaggedQuestionCount: number;
  objectiveCount: number;
  difficultyDistribution: {
    easy: number;
    medium: number;
    hard: number;
  };
};
