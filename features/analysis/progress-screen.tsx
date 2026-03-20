import Link from "next/link";
import type { Route } from "next";
import { MobilePage } from "@/components/layout/mobile-page";
import { getProgressPageData } from "@/lib/api/study-api";
import { getProgressStatusLabel } from "@/lib/utils/study-format";

export async function ProgressScreen() {
  const data = await getProgressPageData();

  return (
    <MobilePage
      eyebrow="Progress"
      subtitle="重い分析ではなく、復習対象と次アクションが見える最小限の進捗画面です。"
      title="進捗"
    >
      <div className="space-y-4">
        <section className="glass-panel rounded-[1.5rem] border border-white/80 p-5 shadow-panel">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-[1.15rem] bg-white/78 p-4">
              <p className="text-[0.74rem] text-ink/48">総トピック</p>
              <p className="mt-2 text-[1.3rem] font-semibold text-ink">{data.snapshot.totalTopics}</p>
            </div>
            <div className="rounded-[1.15rem] bg-white/78 p-4">
              <p className="text-[0.74rem] text-ink/48">完了</p>
              <p className="mt-2 text-[1.3rem] font-semibold text-ink">{data.snapshot.completedTopics}</p>
            </div>
            <div className="rounded-[1.15rem] bg-white/78 p-4">
              <p className="text-[0.74rem] text-ink/48">平均正答</p>
              <p className="mt-2 text-[1.3rem] font-semibold text-ink">{data.snapshot.averageScore}%</p>
            </div>
          </div>
        </section>

        <section className="glass-panel rounded-[1.5rem] border border-white/80 p-5 shadow-panel">
          <p className="text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-ink/42">苦手トピック</p>
          <div className="mt-4 space-y-3">
            {data.focusTopics.map((item) => (
              <Link key={item.topic.id} className="rounded-[1.15rem] bg-white/78 p-4" href={`/learn/topic/${item.topic.id}` as Route}>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-ink">{item.topic.name}</p>
                  <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[0.72rem] font-medium text-amber-700">
                    {getProgressStatusLabel(item.progress.status)}
                  </span>
                </div>
                <p className="mt-2 text-[0.84rem] leading-6 text-ink/60">{item.progress.nextAction}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="glass-panel rounded-[1.5rem] border border-white/80 p-5 shadow-panel">
          <p className="text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-ink/42">ドメイン進捗</p>
          <div className="mt-4 space-y-3">
            {data.domains.map((domain) => (
              <div key={domain.domain.id} className="rounded-[1.15rem] bg-white/78 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-ink">{domain.domain.name}</p>
                  <span className="text-[0.78rem] font-medium text-reef">{domain.progressRate}%</span>
                </div>
                <div className="mt-3 h-2 rounded-full bg-ink/8">
                  <div className="h-2 rounded-full bg-reef" style={{ width: `${domain.progressRate}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </MobilePage>
  );
}
