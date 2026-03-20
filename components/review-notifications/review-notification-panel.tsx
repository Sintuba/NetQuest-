"use client";

import { Bell, BellDot, BellOff, RefreshCcw } from "lucide-react";
import { useReviewNotifications } from "@/components/providers/review-notifications-provider";
import { DAILY_REMINDER_TIME_LABEL } from "@/lib/native/local-notifications";

function formatSyncedAt(value: string | null) {
  if (!value) {
    return "未同期";
  }

  return new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function getHeadline(permissionState: ReturnType<typeof useReviewNotifications>["permissionState"]) {
  if (permissionState === "granted") {
    return "学習通知を端末へ同期";
  }

  if (permissionState === "denied") {
    return "通知がオフです";
  }

  if (permissionState === "unavailable") {
    return "この環境では通知不可";
  }

  return "通知を有効化";
}

export function ReviewNotificationPanel({
  variant = "default"
}: {
  variant?: "default" | "compact";
}) {
  const { permissionState, syncState, scheduledCount, lastSyncedAt, message, syncNotifications } =
    useReviewNotifications();

  const actionLabel = permissionState === "granted" ? "今すぐ同期" : "通知を許可";
  const isWorking = syncState === "syncing";
  const compact = variant === "compact";

  return (
    <div
      className={`rounded-[2rem] border border-ink/10 bg-white/85 shadow-panel ${
        compact ? "px-4 py-4" : "px-5 py-5"
      }`}
    >
      <div className={`grid gap-3 ${compact ? "" : "sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start"}`}>
        <div
          className={`rounded-2xl p-3 ${
            permissionState === "granted"
              ? "bg-current/12 text-current"
              : permissionState === "denied"
                ? "bg-rose/10 text-rose"
                : "bg-gold/20 text-ink"
          }`}
        >
          {permissionState === "granted" ? (
            <BellDot size={18} />
          ) : permissionState === "denied" ? (
            <BellOff size={18} />
          ) : (
            <Bell size={18} />
          )}
        </div>
        <div className="min-w-0">
          <div className="text-[0.65rem] uppercase tracking-[0.26em] text-ink/45">Study Notifications</div>
          <div className={`mt-1 font-display text-ink ${compact ? "text-[1.15rem]" : "text-xl"}`}>
            {getHeadline(permissionState)}
          </div>
        </div>
        {permissionState === "granted" ? (
          <div className="justify-self-start rounded-full bg-ink/5 px-3 py-2 text-xs text-ink/60 sm:justify-self-end">
            {scheduledCount}件予約
          </div>
        ) : null}
      </div>

      <p className="mt-4 text-sm leading-7 text-ink/70">
        {message} 毎日 {DAILY_REMINDER_TIME_LABEL} の学習リマインドもここから同期されます。
      </p>

      <div className={`mt-4 grid gap-3 ${compact ? "" : "sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"}`}>
        <div className="text-xs leading-6 text-ink/45">最終同期: {formatSyncedAt(lastSyncedAt)}</div>
        <button
          className="inline-flex items-center justify-center gap-2 rounded-[1.25rem] bg-ink px-4 py-3 text-sm text-white"
          disabled={isWorking || permissionState === "unavailable"}
          onClick={() => {
            void syncNotifications({
              requestPermission: permissionState !== "granted"
            });
          }}
          type="button"
        >
          <RefreshCcw size={15} />
          {isWorking ? "同期中..." : actionLabel}
        </button>
      </div>
    </div>
  );
}
