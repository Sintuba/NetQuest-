"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import {
  clearScheduledDailyReminderNotifications,
  clearScheduledReviewNotifications,
  getLocalNotificationPermissionState,
  requestLocalNotificationPermission,
  syncLocalDailyReminderNotification,
  syncLocalReviewNotifications
} from "@/lib/native/local-notifications";
import { fetchPendingReviewQueue } from "@/lib/review-queue/fetch-pending";
import type { NotificationPermissionState, ReviewNotificationSyncResult } from "@/lib/review-queue/types";

type ReviewNotificationSyncState = "idle" | "syncing" | "success" | "error";

type ReviewNotificationsContextValue = {
  permissionState: NotificationPermissionState;
  syncState: ReviewNotificationSyncState;
  notificationsEnabled: boolean;
  scheduledCount: number;
  lastSyncedAt: string | null;
  message: string;
  syncNotifications: (options?: { requestPermission?: boolean }) => Promise<ReviewNotificationSyncResult>;
};

const ReviewNotificationsContext = createContext<ReviewNotificationsContextValue | null>(null);

function fallbackResult(
  permissionState: NotificationPermissionState,
  message: string
): ReviewNotificationSyncResult {
  return {
    scheduledCount: 0,
    permissionState,
    syncedAt: null,
    message
  };
}

export function ReviewNotificationsProvider({ children }: { children: React.ReactNode }) {
  const { status, user, profile } = useAuth();
  const [permissionState, setPermissionState] = useState<NotificationPermissionState>("unavailable");
  const [syncState, setSyncState] = useState<ReviewNotificationSyncState>("idle");
  const [scheduledCount, setScheduledCount] = useState(0);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [message, setMessage] = useState("通知の状態を確認しています。");

  const reviewNotificationsEnabled = profile?.review_notification_enabled ?? true;
  const dailyNotificationsEnabled = profile?.daily_notification_enabled ?? true;
  const notificationsEnabled = reviewNotificationsEnabled || dailyNotificationsEnabled;

  useEffect(() => {
    void getLocalNotificationPermissionState()
      .then((nextPermissionState) => {
        setPermissionState(nextPermissionState);
        setMessage(
          nextPermissionState === "granted"
            ? "復習通知と日次リマインドを同期できます。"
            : nextPermissionState === "unavailable"
              ? "この環境ではローカル通知を利用できません。"
              : "通知を許可すると、復習通知と日次リマインドを端末へ同期できます。"
        );
      })
      .catch(() => {
        setPermissionState("unavailable");
        setMessage("通知状態を取得できませんでした。");
      });
  }, []);

  async function syncNotifications(options?: { requestPermission?: boolean }) {
    if (!user) {
      const result = fallbackResult(permissionState, "ログインすると復習通知を同期できます。");
      setMessage(result.message);
      return result;
    }

    if (!reviewNotificationsEnabled) {
      await clearScheduledReviewNotifications();
    }

    if (!dailyNotificationsEnabled) {
      await clearScheduledDailyReminderNotifications();
    }

    if (!notificationsEnabled) {
      const result = fallbackResult(permissionState, "プロフィール設定で復習通知が無効です。");
      setScheduledCount(0);
      setLastSyncedAt(null);
      setSyncState("idle");
      setMessage(result.message);
      return result;
    }

    setSyncState("syncing");

    const nextPermissionState = options?.requestPermission
      ? await requestLocalNotificationPermission()
      : await getLocalNotificationPermissionState();

    setPermissionState(nextPermissionState);

    if (nextPermissionState !== "granted") {
      const result = fallbackResult(
        nextPermissionState,
        nextPermissionState === "denied"
          ? "通知が拒否されています。端末設定から許可すると復習通知を同期できます。"
          : nextPermissionState === "unavailable"
            ? "この環境ではローカル通知を利用できません。"
            : "通知を許可すると、復習キューを端末へ同期できます。"
      );
      setSyncState("idle");
      setScheduledCount(0);
      setMessage(result.message);
      return result;
    }

    try {
      const queue = reviewNotificationsEnabled ? await fetchPendingReviewQueue(user.id) : [];
      const reviewResult = reviewNotificationsEnabled
        ? await syncLocalReviewNotifications(queue)
        : {
            scheduledCount: 0,
            reviewScheduledCount: 0,
            dailyReminderScheduled: false,
            permissionState: nextPermissionState,
            syncedAt: new Date().toISOString(),
            message: "復習通知はオフです。"
          };
      const dailyResult = dailyNotificationsEnabled
        ? await syncLocalDailyReminderNotification({
            studyGoalMinutes: profile?.study_goal_minutes ?? 20
          })
        : {
            scheduledCount: 0,
            reviewScheduledCount: 0,
            dailyReminderScheduled: false,
            permissionState: nextPermissionState,
            syncedAt: new Date().toISOString(),
            message: "日次リマインドはオフです。"
          };

      const totalScheduledCount = reviewResult.scheduledCount + dailyResult.scheduledCount;
      const combinedMessage =
        reviewNotificationsEnabled && dailyNotificationsEnabled
          ? reviewResult.reviewScheduledCount && dailyResult.dailyReminderScheduled
            ? `${reviewResult.reviewScheduledCount}件の復習通知と毎日 20:00 の学習リマインドを同期しました。`
            : reviewResult.reviewScheduledCount
              ? `${reviewResult.reviewScheduledCount}件の復習通知を同期しました。日次リマインドは次回設定時刻に届きます。`
              : dailyResult.dailyReminderScheduled
                ? "毎日 20:00 の学習リマインドを同期しました。復習通知は現在ありません。"
                : "同期できる通知はありませんでした。"
          : reviewNotificationsEnabled
            ? reviewResult.message
            : dailyResult.message;

      const result: ReviewNotificationSyncResult = {
        scheduledCount: totalScheduledCount,
        reviewScheduledCount: reviewResult.reviewScheduledCount ?? 0,
        dailyReminderScheduled: dailyResult.dailyReminderScheduled ?? false,
        permissionState: nextPermissionState,
        syncedAt: dailyResult.syncedAt ?? reviewResult.syncedAt,
        message: combinedMessage
      };

      setScheduledCount(totalScheduledCount);
      setLastSyncedAt(result.syncedAt);
      setMessage(result.message);
      setSyncState("success");

      return result;
    } catch (error) {
      const result = fallbackResult(
        nextPermissionState,
        error instanceof Error ? error.message : "復習通知の同期に失敗しました。"
      );
      setSyncState("error");
      setMessage(result.message);
      return result;
    }
  }

  useEffect(() => {
    if (status !== "ready") {
      return;
    }

    if (!user) {
      void clearScheduledReviewNotifications();
      void clearScheduledDailyReminderNotifications();
      setScheduledCount(0);
      setLastSyncedAt(null);
      setSyncState("idle");
      setMessage("ログインすると復習通知を同期できます。");
      return;
    }

    if (!notificationsEnabled) {
      void clearScheduledReviewNotifications();
      void clearScheduledDailyReminderNotifications();
      setScheduledCount(0);
      setLastSyncedAt(null);
      setSyncState("idle");
      setMessage("プロフィール設定で通知が無効です。");
      return;
    }

    if (permissionState === "granted") {
      void syncNotifications();
    }
  }, [status, user?.id, notificationsEnabled, reviewNotificationsEnabled, dailyNotificationsEnabled, permissionState]);

  const contextValue = useMemo<ReviewNotificationsContextValue>(
    () => ({
      permissionState,
      syncState,
      notificationsEnabled,
      scheduledCount,
      lastSyncedAt,
      message,
      syncNotifications
    }),
    [lastSyncedAt, message, notificationsEnabled, permissionState, scheduledCount, syncState]
  );

  return (
    <ReviewNotificationsContext.Provider value={contextValue}>
      {children}
    </ReviewNotificationsContext.Provider>
  );
}

export function useReviewNotifications() {
  const context = useContext(ReviewNotificationsContext);

  if (!context) {
    throw new Error("useReviewNotifications must be used within ReviewNotificationsProvider");
  }

  return context;
}
