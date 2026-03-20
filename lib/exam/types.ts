import type { GradeAnswerResponse } from "@/lib/ai/types";
import type { LearningMission } from "@/lib/missions/types";

export type ExamMode = "timed" | "untimed";
export type ExamSessionStatus = "in_progress" | "submitted" | "abandoned";

export type ExamSessionItemSeed = {
  itemId: string;
  displayOrder: number;
  mission: LearningMission;
};

export type ExamSessionSeed = {
  sessionId: string | null;
  mode: ExamMode;
  durationSec: number | null;
  startedAt: string;
  items: ExamSessionItemSeed[];
  source: "supabase" | "mock";
};

export type ExamQuestionState = {
  itemId: string;
  displayOrder: number;
  mission: LearningMission;
  flagged: boolean;
  answerId: string | null;
  answerText: string;
  selectedOptionIds: string[];
  confidenceLevel: number;
  selfScore: number;
  timeSpentSec: number;
  result: GradeAnswerResponse | null;
};

export type ExamSummary = {
  sessionId: string | null;
  mode: ExamMode;
  timedOut: boolean;
  answeredCount: number;
  correctCount: number;
  totalQuestions: number;
  finalScore: number;
  elapsedSec: number;
  results: GradeAnswerResponse[];
};

export type ExamHistoryEntry = {
  sessionId: string;
  mode: ExamMode;
  status: ExamSessionStatus;
  score: number | null;
  startedAt: string;
  endedAt: string | null;
  durationSec: number | null;
  itemCount: number;
};

export type ExamDraft = {
  version: 1;
  sessionId: string | null;
  mode: ExamMode;
  startedAt: string | null;
  durationSec: number | null;
  deadlineAt: number | null;
  currentIndex: number;
  message: string;
  questions: ExamQuestionState[];
  savedAt: string;
};

export type ExamSessionDomainBreakdown = {
  label: string;
  answeredCount: number;
  correctCount: number;
};

export type ExamSessionDetailItem = {
  itemId: string;
  displayOrder: number;
  flagged: boolean;
  missionId: string;
  title: string;
  domainLabel: string;
  canonicalAnswer: string;
  whyItMatters: string;
  answerText: string;
  selectedOptionIds: string[];
  confidenceLevel: number | null;
  selfScore: number | null;
  aiScore: number | null;
  isCorrect: boolean | null;
  timeTakenSec: number | null;
  submittedAt: string | null;
  reasoningSummary: string;
  logicPath: string[];
  strengths: string[];
  gaps: string[];
  nextStep: string;
};

export type ExamSessionDetail = {
  sessionId: string;
  mode: ExamMode;
  status: ExamSessionStatus;
  score: number | null;
  startedAt: string;
  endedAt: string | null;
  durationSec: number | null;
  itemCount: number;
  answeredCount: number;
  correctCount: number;
  averageConfidence: number | null;
  averageTimeSec: number | null;
  domainBreakdown: ExamSessionDomainBreakdown[];
  items: ExamSessionDetailItem[];
};
