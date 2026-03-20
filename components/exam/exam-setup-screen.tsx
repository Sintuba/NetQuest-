"use client";

import Link from "next/link";
import { ArrowLeft, Clock3, History, LoaderCircle, Play, RotateCcw, ShieldCheck } from "lucide-react";
import { AppTabBar } from "@/components/navigation/app-tab-bar";
import { ExamShortcutStrip } from "@/components/navigation/purpose-nav-cards";
import { ExamHistoryList } from "@/components/exam/exam-history-list";
import type { ExamDraft, ExamHistoryEntry } from "@/lib/exam/types";

function hasAnswerCount(draft: ExamDraft | null) {
  if (!draft) {
    return 0;
  }

  return draft.questions.filter((question) => question.answerText.trim() || question.selectedOptionIds.length > 0).length;
}

function formatDraftSavedAt(value: string) {
  return new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

export function ExamSetupScreen({
  message,
  error,
  isStarting,
  resumeDraft,
  historyEntries,
  historyLoading,
  onRestoreDraft,
  onDiscardDraft,
  onStartTimed,
  onStartUntimed
}: {
  message: string;
  error: string | null;
  isStarting: boolean;
  resumeDraft: ExamDraft | null;
  historyEntries: ExamHistoryEntry[];
  historyLoading: boolean;
  onRestoreDraft: () => void;
  onDiscardDraft: () => void;
  onStartTimed: () => void;
  onStartUntimed: () => void;
}) {
  return (
    <main className="safe-top safe-bottom safe-x mx-auto flex min-h-screen w-full max-w-md flex-col pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <div className="flex items-center justify-between">
        <Link
          className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/80 px-4 py-2 text-sm text-ink shadow-sm"
          href="/"
        >
          <ArrowLeft size={16} />
          Home
        </Link>
        <Link
          className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/80 px-4 py-2 text-sm text-ink shadow-sm"
          href="/exam/history"
        >
          <History size={16} />
          履歴
        </Link>
      </div>

      <section className="mt-6 rounded-[2rem] border border-white/75 bg-ink px-5 py-6 text-white shadow-float">
        <div className="inline-flex rounded-full bg-white/10 px-3 py-1 text-[0.65rem] uppercase tracking-[0.28em] text-white/65">
          CompTIA Network+
        </div>
        <h1 className="mt-4 max-w-[16rem] font-display text-[2.45rem] leading-[1.02] tracking-tight">
          本番感を残したまま、落ち着いて模試を始める
        </h1>
        <p className="mt-4 text-sm leading-7 text-white/72">{message}</p>
      </section>

      <ExamShortcutStrip />

      {resumeDraft ? (
        <section className="mt-5 rounded-[2rem] border border-white/75 bg-white/90 px-5 py-5 shadow-panel">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-gold/20 p-3 text-ink">
              <RotateCcw size={18} />
            </div>
            <div>
              <div className="text-[0.65rem] uppercase tracking-[0.26em] text-ink/45">Resume Draft</div>
              <div className="mt-1 font-display text-2xl text-ink">途中の試験を再開できます</div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-[1.2rem] bg-ink/5 px-3 py-3">
              <div className="text-xs uppercase tracking-[0.2em] text-ink/45">Mode</div>
              <div className="mt-2 text-sm text-ink">{resumeDraft.mode === "timed" ? "Timed" : "Explain"}</div>
            </div>
            <div className="rounded-[1.2rem] bg-ink/5 px-3 py-3">
              <div className="text-xs uppercase tracking-[0.2em] text-ink/45">Answered</div>
              <div className="mt-2 text-sm text-ink">
                {hasAnswerCount(resumeDraft)}/{resumeDraft.questions.length}
              </div>
            </div>
            <div className="col-span-2 rounded-[1.2rem] bg-ink/5 px-3 py-3">
              <div className="text-xs uppercase tracking-[0.2em] text-ink/45">Saved</div>
              <div className="mt-2 text-sm text-ink">{formatDraftSavedAt(resumeDraft.savedAt)}</div>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              className="flex items-center justify-center gap-2 rounded-[1.3rem] bg-ink px-4 py-4 text-sm text-white"
              onClick={onRestoreDraft}
              type="button"
            >
              <Play size={16} />
              再開する
            </button>
            <button
              className="flex items-center justify-center gap-2 rounded-[1.3rem] border border-ink/10 bg-white px-4 py-4 text-sm text-ink"
              onClick={onDiscardDraft}
              type="button"
            >
              <RotateCcw size={16} />
              破棄する
            </button>
          </div>
        </section>
      ) : null}

      <div className="mt-5 grid gap-4">
        <button
          className="rounded-[2rem] border border-white/80 bg-white/90 px-5 py-5 text-left shadow-panel transition hover:-translate-y-0.5"
          disabled={isStarting}
          onClick={onStartTimed}
          type="button"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[0.65rem] uppercase tracking-[0.28em] text-ink/45">Timed Exam</div>
              <div className="mt-2 font-display text-2xl text-ink">90分タイマー / 10問</div>
            </div>
            <Clock3 className="text-ink" size={20} />
          </div>
          <p className="mt-3 text-sm leading-7 text-ink/68">
            本番に近い UI で解きます。解説は提出後にまとめて確認し、時間配分と判断速度を測ります。
          </p>
        </button>

        <button
          className="rounded-[2rem] border border-white/80 bg-white/90 px-5 py-5 text-left shadow-panel transition hover:-translate-y-0.5"
          disabled={isStarting}
          onClick={onStartUntimed}
          type="button"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[0.65rem] uppercase tracking-[0.28em] text-ink/45">Explain Mode</div>
              <div className="mt-2 font-display text-2xl text-ink">時間無制限 / 5問</div>
            </div>
            <ShieldCheck className="text-ink" size={20} />
          </div>
          <p className="mt-3 text-sm leading-7 text-ink/68">
            1 問ごとに採点して論理を確認します。試験前の整理にも、弱点を深く見る用途にも向いています。
          </p>
        </button>
      </div>

      <section className="mt-5 rounded-[2rem] border border-white/75 bg-white/90 px-5 py-5 shadow-panel">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[0.65rem] uppercase tracking-[0.26em] text-ink/45">Recent Runs</div>
            <div className="mt-1 font-display text-2xl text-ink">最近の試験セッション</div>
          </div>
          <Link className="text-sm text-ink/55 underline decoration-ink/20 underline-offset-4" href="/exam/history">
            すべて見る
          </Link>
        </div>
        <div className="mt-4">
          <ExamHistoryList entries={historyEntries} isLoading={historyLoading} compact />
        </div>
      </section>

      {error ? (
        <div className="mt-5 rounded-[1.6rem] border border-rose/20 bg-rose/10 px-4 py-4 text-sm leading-6 text-rose">
          {error}
        </div>
      ) : null}

      {isStarting ? (
        <div className="mt-5 flex items-center justify-center gap-3 rounded-[1.6rem] border border-white/75 bg-white/80 px-4 py-4 text-sm text-ink shadow-sm">
          <LoaderCircle className="animate-spin" size={16} />
          試験セットを組み立てています
        </div>
      ) : null}
      <AppTabBar />
    </main>
  );
}
