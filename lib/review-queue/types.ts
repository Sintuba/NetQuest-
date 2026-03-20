export type ReviewQueueItem = {
  id: string;
  dueAt: string;
  reviewType: "retry" | "spaced_repetition" | "quick_quiz";
  vocabularyLabel: string;
  missionTitle: string | null;
};

export type ReviewQueueCard = ReviewQueueItem & {
  definition: string;
  examTips: string | null;
  isDueNow: boolean;
};

export type NotificationPermissionState =
  | "unavailable"
  | "prompt"
  | "prompt-with-rationale"
  | "granted"
  | "denied";

export type ReviewNotificationSyncResult = {
  scheduledCount: number;
  reviewScheduledCount?: number;
  dailyReminderScheduled?: boolean;
  permissionState: NotificationPermissionState;
  syncedAt: string | null;
  message: string;
};
