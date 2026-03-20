"use client";

import Link from "next/link";
import { Clock3, FileClock, ShieldCheck } from "lucide-react";
import type { ExamHistoryEntry } from "@/lib/exam/types";

function formatStartedAt(value: string) {
  return new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function formatStatus(status: ExamHistoryEntry["status"]) {
  if (status === "submitted") {
    return "提出完了";
  }

  if (status === "abandoned") {
    return "中断";
  }

  return "進行中";
}

function formatMode(mode: ExamHistoryEntry["mode"]) {
  return mode === "timed" ? "Timed" : "Explain";
}

export function ExamHistoryList({
  entries,
  isLoading = false,
  compact = false,
  emptyLabel = "まだ試験履歴はありません。最初の 1 セットを解いて、時間感覚と現在地を見ていきましょう。"
}: {
  entries: ExamHistoryEntry[];
  isLoading?: boolean;
  compact?: boolean;
  emptyLabel?: string;
}) {
  if (isLoading) {
    return (
      <div className="rounded-[1.6rem] border border-white/75 bg-white/85 px-4 py-4 text-sm text-ink/65 shadow-sm">
        試験履歴を読み込んでいます。
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="rounded-[1.6rem] border border-white/75 bg-white/85 px-4 py-4 text-sm leading-7 text-ink/65 shadow-sm">
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {entries.map((entry) => (
        <div
          key={entry.sessionId}
          className={`rounded-[1.7rem] border border-white/75 bg-white/88 shadow-sm ${
            compact ? "px-4 py-4" : "px-5 py-5"
          }`}
        >
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
            <div>
              <div className="text-[0.65rem] uppercase tracking-[0.26em] text-ink/45">{formatMode(entry.mode)}</div>
              <div className="mt-2 font-display text-xl text-ink">{formatStartedAt(entry.startedAt)}</div>
            </div>
            <div className="justify-self-start rounded-full bg-ink/5 px-3 py-2 text-sm text-ink sm:justify-self-end">
              {formatStatus(entry.status)}
            </div>
          </div>

          <div className={`grid grid-cols-2 ${compact ? "mt-3 gap-2" : "mt-4 gap-3"}`}>
            <div className="rounded-[1.2rem] bg-ink/5 px-3 py-3">
              <div className="text-xs uppercase tracking-[0.2em] text-ink/45">Score</div>
              <div className="mt-2 font-display text-2xl text-ink">{entry.score ?? "--"}</div>
            </div>
            <div className="rounded-[1.2rem] bg-ink/5 px-3 py-3">
              <div className="text-xs uppercase tracking-[0.2em] text-ink/45">Questions</div>
              <div className="mt-2 text-sm text-ink">{entry.itemCount || "--"} 問</div>
            </div>
            <div className="col-span-2 rounded-[1.2rem] bg-ink/5 px-3 py-3">
              <div className="text-xs uppercase tracking-[0.2em] text-ink/45">Timer</div>
              <div className="mt-2 text-sm text-ink">
                {entry.durationSec ? `${Math.round(entry.durationSec / 60)} 分` : "時間無制限"}
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <Link
              className="rounded-full border border-ink/10 bg-white px-3 py-2 text-xs tracking-[0.12em] text-ink/65"
              href={`/exam/history/detail?session=${encodeURIComponent(entry.sessionId)}`}
            >
              詳細分析を見る
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ExamHistoryActions() {
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <Link
        className="flex items-center justify-center gap-2 rounded-[1.3rem] border border-ink/10 bg-white px-4 py-4 text-sm text-ink"
        href="/exam"
      >
        <ShieldCheck size={16} />
        試験モードへ
      </Link>
      <Link
        className="flex items-center justify-center gap-2 rounded-[1.3rem] bg-ink px-4 py-4 text-sm text-white"
        href="/learn"
      >
        <Clock3 size={16} />
        学習モードへ
      </Link>
    </div>
  );
}

export function ExamHistoryHeader() {
  return (
    <div className="flex items-center gap-3">
      <div className="rounded-2xl bg-reef/10 p-3 text-reef">
        <FileClock size={18} />
      </div>
      <div>
        <div className="text-[0.65rem] uppercase tracking-[0.26em] text-ink/45">Exam History</div>
        <div className="mt-1 font-display text-2xl text-ink">最近の試験セッション</div>
      </div>
    </div>
  );
}
