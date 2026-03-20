"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { AuthGate } from "@/components/auth/auth-gate";
import { AppTabBar } from "@/components/navigation/app-tab-bar";
import { ExamHistoryActions, ExamHistoryHeader, ExamHistoryList } from "@/components/exam/exam-history-list";
import { fetchExamHistory } from "@/lib/exam/history";
import type { ExamHistoryEntry } from "@/lib/exam/types";

export function ExamHistoryShell() {
  return (
    <AuthGate loadingLabel="試験履歴を開いています" loadingNote="最近の結果を読み込んでいます">
      {({ user }) => <ExamHistoryWorkspace userId={user.id} />}
    </AuthGate>
  );
}

function ExamHistoryWorkspace({ userId }: { userId: string }) {
  const [entries, setEntries] = useState<ExamHistoryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      setIsLoading(true);

      const nextEntries = await fetchExamHistory(userId, 12);

      if (cancelled) {
        return;
      }

      setEntries(nextEntries);
      setIsLoading(false);
    }

    void loadHistory();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  return (
    <main className="safe-top safe-bottom safe-x mx-auto flex min-h-screen w-full max-w-md flex-col pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <div className="flex items-center justify-between">
        <Link
          className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/80 px-4 py-2 text-sm text-ink shadow-sm"
          href="/exam"
        >
          <ArrowLeft size={16} />
          Exam
        </Link>
      </div>

      <section className="mt-6 rounded-[2rem] border border-white/75 bg-white/88 px-5 py-5 shadow-float">
        <ExamHistoryHeader />
        <p className="mt-4 text-sm leading-7 text-ink/68">
          スコアだけでなく、どのモードをどの頻度で回しているかを見ると、学習の偏りと集中の波が見えてきます。
        </p>
      </section>

      <section className="mt-5">
        <ExamHistoryList entries={entries} isLoading={isLoading} />
      </section>

      <section className="mt-5 rounded-[2rem] border border-white/75 bg-white/88 px-5 py-5 shadow-panel">
        <div className="text-[0.65rem] uppercase tracking-[0.26em] text-ink/45">Next Step</div>
        <p className="mt-3 text-sm leading-7 text-ink/68">
          時間切れや中断が多いときは untimed で論理を整えてから timed に戻すと、スコアの伸びが安定しやすいです。
        </p>
        <ExamHistoryActions />
      </section>
      <AppTabBar />
    </main>
  );
}
