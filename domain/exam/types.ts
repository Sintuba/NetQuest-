import type { ProgressStatus, TopicProgress } from "@/domain/progress/types";

export type ExamVersion = {
  id: string;
  code: string;
  title: string;
};

export type Domain = {
  id: string;
  examVersionId: string;
  code: string;
  name: string;
  description: string;
  weight: number;
};

export type Topic = {
  id: string;
  domainId: string;
  code: string;
  name: string;
  summary: string;
};

export type Objective = {
  id: string;
  topicId: string;
  code: string;
  description: string;
  keywords: string[];
};

export type StudyNote = {
  oneLiner: string;
  keyPoints: string[];
  practicalExample: string;
  supplemental: string;
};

export type TopicQuestion = {
  question: string;
  choices: string[];
  correctAnswer: string;
  hint: string;
  explanation: string;
  incorrectReasons: string[];
  relatedTerms: string[];
};

export type TopicAnalysis = {
  correctRate: number;
  weakKeywords: string[];
  nextStep: string;
};

export type TopicStatus = {
  topicId: string;
  status: ProgressStatus;
  completionRate: number;
};

export type DomainOverview = {
  domain: Domain;
  topics: Topic[];
  progressRate: number;
  status: ProgressStatus;
};

export type TopicOverview = {
  topic: Topic;
  objectives: Objective[];
  progress: TopicStatus;
};

export type StudyTopicBundle = {
  examVersion: ExamVersion;
  domain: Domain;
  topic: Topic;
  objectives: Objective[];
  studyNote: StudyNote;
  question: TopicQuestion;
  analysis: TopicAnalysis;
  progress: TopicProgress;
};
