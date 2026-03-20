import Link from "next/link";
import type { Route } from "next";
import { ChevronLeft } from "lucide-react";
import type { StudyTopicBundle } from "@/domain/exam/types";
import { MobilePage } from "@/components/layout/mobile-page";
import { StudyDetailTabs } from "@/features/study/study-detail-tabs";
import { getProgressStatusLabel } from "@/lib/utils/study-format";

export function StudyDetailScreen({ bundle }: { bundle: StudyTopicBundle }) {
  return (
    <MobilePage
      eyebrow={`${bundle.examVersion.code} / ${bundle.domain.code}`}
      subtitle={bundle.topic.summary}
      title={bundle.topic.name}
    >
      <div className="space-y-4">
        <Link className="inline-flex items-center gap-2 rounded-full bg-white/72 px-4 py-2 text-sm font-medium text-ink/66" href={`/learn/${bundle.domain.id}` as Route}>
          <ChevronLeft size={16} />
          トピック一覧へ戻る
        </Link>

        <section className="glass-panel rounded-[1.45rem] border border-white/80 p-4 shadow-panel">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[0.72rem] uppercase tracking-[0.18em] text-ink/42">Progress</p>
              <p className="mt-2 text-sm font-semibold text-ink">{getProgressStatusLabel(bundle.progress.status)}</p>
            </div>
            <span className="rounded-full bg-reef/10 px-3 py-1 text-[0.78rem] font-medium text-reef">{bundle.progress.completionRate}% 完了</span>
          </div>
          <div className="mt-3 h-2 rounded-full bg-ink/8">
            <div className="h-2 rounded-full bg-reef" style={{ width: `${bundle.progress.completionRate}%` }} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {bundle.objectives.map((objective) => (
              <span key={objective.id} className="rounded-full bg-ink/6 px-3 py-1 text-[0.74rem] text-ink/58">
                {objective.code}
              </span>
            ))}
          </div>
        </section>

        <StudyDetailTabs bundle={bundle} />
      </div>
    </MobilePage>
  );
}
