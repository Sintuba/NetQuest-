export type ProgressStatus = "not_started" | "in_progress" | "review_needed" | "completed";

export type TopicProgress = {
  topicId: string;
  status: ProgressStatus;
  completionRate: number;
  correctRate: number;
  weakKeywords: string[];
  nextAction: string;
};

export type ProgressSnapshot = {
  totalTopics: number;
  completedTopics: number;
  reviewNeededTopics: number;
  averageScore: number;
};
