export type DomainMastery = {
  slug: string;
  label: string;
  value: number;
  weight: number;
  delta: number;
};

export type WeakSignal = {
  label: string;
  note: string;
  badge?: string;
  tone?: "urgent" | "watch" | "recovered";
};

export type MissionPreview = {
  title: string;
  difficulty: string;
  domain: string;
  whyItMatters: string;
  etaLabel: string;
};

export type RecentExamSnapshot = {
  sessionId: string | null;
  modeLabel: string;
  scoreLabel: string;
  statusLabel: string;
  startedAtLabel: string;
  itemCountLabel: string;
  trendLabel: string;
  trendDelta: number | null;
  nextAction: string;
  href: string;
};

export type ReadinessInsight = {
  studyScore: number;
  examScore: number | null;
  examWeightPercent: number;
  examImpact: number;
  summary: string;
};

export type ReviewQueueSummary = {
  pendingCount: number;
  dueNowCount: number;
  nextDueLabel: string;
  focusLabel: string;
  summary: string;
  ctaLabel: string;
};

export type DashboardSnapshot = {
  readiness: number;
  streakDays: number;
  questionsThisWeek: number;
  weeklyGoal: number;
  nextReviewAt: string;
  aiAdvice: string;
  focusLabel: string;
  domains: DomainMastery[];
  weakSignals: WeakSignal[];
  missionPreview: MissionPreview;
  recentExam: RecentExamSnapshot;
  readinessInsight: ReadinessInsight;
  reviewSummary: ReviewQueueSummary;
};
