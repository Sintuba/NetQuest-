"use client";

import Link from "next/link";
import { ArrowLeft, BadgeCheck, History } from "lucide-react";
import { AppTabBar } from "@/components/navigation/app-tab-bar";
import type { ExamMode, ExamSummary } from "@/lib/exam/types";

function formatTimer(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function ExamSummaryScreen({
  summary,
  mode,
  onRetry
}: {
  summary: ExamSummary;
  mode: ExamMode;
  onRetry: () => void;
}) {
  const weakResults = summary.results
    .filter((result) => result.gaps.length > 0)
    .slice(0, 3)
    .flatMap((result) => result.gaps)
    .slice(0, 4);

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

      <section className="mt-6 rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-float">
        <div className="text-[0.65rem] uppercase tracking-[0.28em] text-ink/45">Exam Summary</div>
        <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div>
            <h1 className="font-display text-5xl text-ink">{summary.finalScore}</h1>
            <p className="mt-2 text-sm text-ink/62">
              {summary.correctCount}/{summary.totalQuestions} 問正解
            </p>
          </div>
          <div className="rounded-[1.5rem] bg-ink px-4 py-3 text-right text-white">
            <div className="text-[0.65rem] uppercase tracking-[0.24em] text-white/55">Mode</div>
            <div className="mt-2 font-display text-lg">{mode === "timed" ? "Timed" : "Explain"}</div>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-[1.4rem] bg-ink/5 px-3 py-3">
            <div className="text-xs uppercase tracking-[0.2em] text-ink/45">Answered</div>
            <div className="mt-2 font-display text-2xl text-ink">{summary.answeredCount}</div>
          </div>
          <div className="rounded-[1.4rem] bg-ink/5 px-3 py-3">
            <div className="text-xs uppercase tracking-[0.2em] text-ink/45">Elapsed</div>
            <div className="mt-2 font-display text-2xl text-ink">{formatTimer(summary.elapsedSec)}</div>
          </div>
          <div className="col-span-2 rounded-[1.4rem] bg-ink/5 px-3 py-3">
            <div className="text-xs uppercase tracking-[0.2em] text-ink/45">Status</div>
            <div className="mt-2 text-sm leading-6 text-ink">{summary.timedOut ? "時間切れ提出" : "提出完了"}</div>
          </div>
        </div>
      </section>

      <section className="mt-5 rounded-[2rem] border border-white/75 bg-white/90 px-5 py-5 shadow-panel">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-reef/10 p-3 text-reef">
            <BadgeCheck size={18} />
          </div>
          <div>
            <div className="text-[0.65rem] uppercase tracking-[0.26em] text-ink/45">What to Review</div>
            <div className="mt-1 font-display text-2xl text-ink">次に詰めたい弱点</div>
          </div>
        </div>
        {weakResults.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {weakResults.map((item) => (
              <div key={item} className="rounded-full bg-rose/10 px-3 py-2 text-sm text-ink">
                {item}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm leading-7 text-ink/68">
            大きな偏りは見えていません。次は時間配分を意識して、もう 1 セット解いてみましょう。
          </p>
        )}
        <div className="mt-5 grid gap-3">
          {summary.sessionId ? (
            <Link
              className="flex items-center justify-center rounded-[1.3rem] border border-ink/10 bg-white px-4 py-4 text-sm text-ink"
              href={`/exam/history/detail?session=${encodeURIComponent(summary.sessionId)}`}
            >
              この試験の詳細分析を見る
            </Link>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              className="flex items-center justify-center rounded-[1.3rem] border border-ink/10 bg-white px-4 py-4 text-sm text-ink"
              href="/learn"
            >
              学習モードへ
            </Link>
            <button
              className="flex items-center justify-center rounded-[1.3rem] bg-ink px-4 py-4 text-sm text-white"
              onClick={onRetry}
              type="button"
            >
              もう一度挑戦
            </button>
          </div>
        </div>
      </section>
      <AppTabBar />
    </main>
  );
}
