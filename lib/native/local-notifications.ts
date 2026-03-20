import { Capacitor, type PermissionState } from "@capacitor/core";
import {
  LocalNotifications,
  type LocalNotificationSchema,
  type PendingLocalNotificationSchema
} from "@capacitor/local-notifications";
import type {
  NotificationPermissionState,
  ReviewNotificationSyncResult
} from "@/lib/review-queue/types";
import type { ReviewQueueItem } from "@/lib/review-queue/types";

const REVIEW_CHANNEL_ID = "netquest-review";
const DAILY_CHANNEL_ID = "netquest-daily";
const REVIEW_KIND = "review-queue";
const DAILY_KIND = "daily-reminder";
const DAILY_REMINDER_HOUR = 20;
const DAILY_REMINDER_MINUTE = 0;

export const DAILY_REMINDER_TIME_LABEL = `${String(DAILY_REMINDER_HOUR).padStart(2, "0")}:${String(
  DAILY_REMINDER_MINUTE
).padStart(2, "0")}`;

function isNotificationState(value: string): value is NotificationPermissionState {
  return (
    value === "unavailable" ||
    value === "prompt" ||
    value === "prompt-with-rationale" ||
    value === "granted" ||
    value === "denied"
  );
}

function normalizePermissionState(value: PermissionState | string | undefined): NotificationPermissionState {
  if (typeof value === "string" && isNotificationState(value)) {
    return value;
  }

  return "prompt";
}

function notificationIdFor(seed: string) {
  let hash = 0;

  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) | 0;
  }

  return Math.abs(hash) || 1;
}

function buildNotificationBody(item: ReviewQueueItem) {
  const missionHint = item.missionTitle ? `「${item.missionTitle}」を思い出して` : "短い確認問題で";
  const reviewLabel =
    item.reviewType === "quick_quiz"
      ? "10秒クイズ"
      : item.reviewType === "retry"
        ? "再挑戦"
        : "復習";

  return `${missionHint} ${item.vocabularyLabel} を ${reviewLabel} しましょう。`;
}

function isLocalNotificationsAvailable() {
  return Capacitor.isPluginAvailable("LocalNotifications");
}

async function ensureChannel() {
  try {
    await LocalNotifications.createChannel({
      id: REVIEW_CHANNEL_ID,
      name: "NetQuest Review",
      description: "Spaced repetition reminders for weak Network+ topics.",
      importance: 4,
      visibility: 1
    });
  } catch {
    // iOS and web can safely ignore this.
  }

  try {
    await LocalNotifications.createChannel({
      id: DAILY_CHANNEL_ID,
      name: "NetQuest Daily",
      description: "Daily Network+ learning reminders.",
      importance: 3,
      visibility: 1
    });
  } catch {
    // iOS and web can safely ignore this.
  }
}

function isReviewNotification(entry: PendingLocalNotificationSchema) {
  return entry.extra?.kind === REVIEW_KIND;
}

function isDailyReminderNotification(entry: PendingLocalNotificationSchema) {
  return entry.extra?.kind === DAILY_KIND;
}

export async function getLocalNotificationPermissionState(): Promise<NotificationPermissionState> {
  if (!isLocalNotificationsAvailable()) {
    return "unavailable";
  }

  const permission = await LocalNotifications.checkPermissions();
  return normalizePermissionState(permission.display);
}

export async function requestLocalNotificationPermission(): Promise<NotificationPermissionState> {
  if (!isLocalNotificationsAvailable()) {
    return "unavailable";
  }

  const permission = await LocalNotifications.requestPermissions();
  return normalizePermissionState(permission.display);
}

export async function clearScheduledReviewNotifications() {
  if (!isLocalNotificationsAvailable()) {
    return;
  }

  const pending = await LocalNotifications.getPending();
  const reviewNotifications = pending.notifications.filter(isReviewNotification);

  if (reviewNotifications.length > 0) {
    await LocalNotifications.cancel({
      notifications: reviewNotifications.map((entry) => ({ id: entry.id }))
    });
  }
}

export async function clearScheduledDailyReminderNotifications() {
  if (!isLocalNotificationsAvailable()) {
    return;
  }

  const pending = await LocalNotifications.getPending();
  const dailyNotifications = pending.notifications.filter(isDailyReminderNotification);

  if (dailyNotifications.length > 0) {
    await LocalNotifications.cancel({
      notifications: dailyNotifications.map((entry) => ({ id: entry.id }))
    });
  }
}

export async function syncLocalReviewNotifications(
  items: ReviewQueueItem[]
): Promise<ReviewNotificationSyncResult> {
  const permissionState = await getLocalNotificationPermissionState();

  if (permissionState === "unavailable") {
    return {
      scheduledCount: 0,
      reviewScheduledCount: 0,
      dailyReminderScheduled: false,
      permissionState,
      syncedAt: null,
      message: "この環境ではローカル通知を利用できません。"
    };
  }

  if (permissionState !== "granted") {
    return {
      scheduledCount: 0,
      reviewScheduledCount: 0,
      dailyReminderScheduled: false,
      permissionState,
      syncedAt: null,
      message:
        permissionState === "denied"
          ? "通知が拒否されています。端末設定から許可すると復習通知を同期できます。"
          : "通知の許可を出すと、復習キューを端末へ同期できます。"
    };
  }

  await ensureChannel();
  await clearScheduledReviewNotifications();

  const now = Date.now();
  const futureItems = items
    .filter((item) => new Date(item.dueAt).getTime() > now + 30_000)
    .slice(0, 24);

  if (futureItems.length === 0) {
    return {
      scheduledCount: 0,
      reviewScheduledCount: 0,
      dailyReminderScheduled: false,
      permissionState,
      syncedAt: new Date().toISOString(),
      message: "いま同期できる復習通知はありません。"
    };
  }

  const notifications: LocalNotificationSchema[] = futureItems.map((item) => ({
    id: notificationIdFor(item.id),
    title: `NetQuest+ 復習: ${item.vocabularyLabel}`,
    body: buildNotificationBody(item),
    schedule: {
      at: new Date(item.dueAt)
    },
    channelId: REVIEW_CHANNEL_ID,
    extra: {
      kind: REVIEW_KIND,
      reviewQueueId: item.id,
      reviewType: item.reviewType
    }
  }));

  await LocalNotifications.schedule({
    notifications
  });

  return {
    scheduledCount: notifications.length,
    reviewScheduledCount: notifications.length,
    dailyReminderScheduled: false,
    permissionState,
    syncedAt: new Date().toISOString(),
    message: `${notifications.length}件の復習通知を端末へ同期しました。`
  };
}

export async function syncLocalDailyReminderNotification(options?: {
  studyGoalMinutes?: number;
}): Promise<ReviewNotificationSyncResult> {
  const permissionState = await getLocalNotificationPermissionState();

  if (permissionState === "unavailable") {
    return {
      scheduledCount: 0,
      reviewScheduledCount: 0,
      dailyReminderScheduled: false,
      permissionState,
      syncedAt: null,
      message: "この環境ではローカル通知を利用できません。"
    };
  }

  if (permissionState !== "granted") {
    return {
      scheduledCount: 0,
      reviewScheduledCount: 0,
      dailyReminderScheduled: false,
      permissionState,
      syncedAt: null,
      message:
        permissionState === "denied"
          ? "通知が拒否されています。端末設定から許可すると日次リマインドを同期できます。"
          : "通知の許可を出すと、日次リマインドを端末へ同期できます。"
    };
  }

  await ensureChannel();
  await clearScheduledDailyReminderNotifications();

  const studyGoalMinutes = Math.max(10, Math.min(180, options?.studyGoalMinutes ?? 20));
  const notification: LocalNotificationSchema = {
    id: notificationIdFor("daily-reminder"),
    title: "NetQuest+ 学習リマインド",
    body: `今日も ${studyGoalMinutes} 分だけ、Network+ を 1 セッション進めましょう。`,
    schedule: {
      on: {
        hour: DAILY_REMINDER_HOUR,
        minute: DAILY_REMINDER_MINUTE
      },
      repeats: true,
      allowWhileIdle: true
    },
    channelId: DAILY_CHANNEL_ID,
    extra: {
      kind: DAILY_KIND
    }
  };

  await LocalNotifications.schedule({
    notifications: [notification]
  });

  return {
    scheduledCount: 1,
    reviewScheduledCount: 0,
    dailyReminderScheduled: true,
    permissionState,
    syncedAt: new Date().toISOString(),
    message: `毎日 ${DAILY_REMINDER_TIME_LABEL} の学習リマインドを同期しました。`
  };
}
