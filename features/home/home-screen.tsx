import Link from "next/link";
import type { Route } from "next";
import { ArrowRight, BarChart3, BookOpenText, CircleHelp } from "lucide-react";
import { HomeResumeCard } from "@/components/home/home-resume-card";
import { WeakTopicCard } from "@/components/home/weak-topic-card";
import { MobilePage } from "@/components/layout/mobile-page";
import { getHomeSnapshot } from "@/lib/api/study-api";

export async function HomeScreen() {
  const snapshot = await getHomeSnapshot();

  return (
    <MobilePage
      eyebrow={snapshot.examVersion.code}
      subtitle="入口では迷わず、次の行動だけを選べる構成に整理しました。"
      title="Network+ 学習"
    >
      <div className="space-y-4">
        <HomeResumeCard {...snapshot.resume} href={snapshot.resume.href as Route} />
        <WeakTopicCard {...snapshot.weakTopic} href={snapshot.weakTopic.href as Route} />

        <section className="glass-panel rounded-[1.5rem] border border-white/80 p-5 shadow-panel">
          <p className="text-[0.76rem] font-semibold uppercase tracking-[0.18em] text-ink/42">学習メニュー</p>
          <div className="mt-4 space-y-3">
            {snapshot.menu.map((item, index) => {
              const Icon = index === 0 ? BookOpenText : CircleHelp;

              return (
                <Link
                  key={item.href}
                  className="flex items-center justify-between rounded-[1.2rem] border border-ink/8 bg-white/78 px-4 py-4"
                  href={item.href as Route}
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-reef/10 text-reef">
                      <Icon size={18} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">{item.label}</p>
                      <p className="mt-1 text-[0.8rem] text-ink/58">{item.description}</p>
                    </div>
                  </div>
                  <ArrowRight size={18} className="text-ink/36" />
                </Link>
              );
            })}
          </div>
        </section>

        <section className="glass-panel rounded-[1.5rem] border border-white/80 p-5 shadow-panel">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-700">
              <BarChart3 size={18} />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">進捗概要</p>
              <p className="mt-1 text-[0.8rem] text-ink/56">重いグラフではなく、次の判断に必要な数字だけを表示します。</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-[1.15rem] bg-white/78 p-4">
              <p className="text-[0.74rem] text-ink/48">完了</p>
              <p className="mt-2 text-[1.3rem] font-semibold text-ink">{snapshot.progress.completedTopics}</p>
            </div>
            <div className="rounded-[1.15rem] bg-white/78 p-4">
              <p className="text-[0.74rem] text-ink/48">要復習</p>
              <p className="mt-2 text-[1.3rem] font-semibold text-ink">{snapshot.progress.reviewNeededTopics}</p>
            </div>
            <div className="rounded-[1.15rem] bg-white/78 p-4">
              <p className="text-[0.74rem] text-ink/48">平均正答</p>
              <p className="mt-2 text-[1.3rem] font-semibold text-ink">{snapshot.progress.averageScore}%</p>
            </div>
          </div>
        </section>
      </div>
    </MobilePage>
  );
}
