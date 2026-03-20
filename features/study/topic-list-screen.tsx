import Link from "next/link";
import type { Route } from "next";
import { ChevronLeft } from "lucide-react";
import type { DomainOverview, TopicOverview } from "@/domain/exam/types";
import { MobilePage } from "@/components/layout/mobile-page";
import { TopicListItem } from "@/components/study/topic-list-item";
import { getProgressStatusLabel } from "@/lib/utils/study-format";

type TopicListScreenProps = {
  domain: DomainOverview & {
    topicOverviews: TopicOverview[];
  };
};

export function TopicListScreen({ domain }: TopicListScreenProps) {
  return (
    <MobilePage
      eyebrow={`${domain.domain.code} / ${domain.domain.weight}%`}
      subtitle={domain.domain.description}
      title={domain.domain.name}
    >
      <div className="space-y-4">
        <Link className="inline-flex items-center gap-2 rounded-full bg-white/72 px-4 py-2 text-sm font-medium text-ink/66" href="/learn">
          <ChevronLeft size={16} />
          ドメイン一覧へ戻る
        </Link>

        <section className="glass-panel rounded-[1.4rem] border border-white/80 p-4 shadow-panel">
          <div className="flex items-center justify-between text-sm">
            <span className="text-ink/56">進捗</span>
            <span className="font-medium text-reef">{domain.progressRate}%</span>
          </div>
          <div className="mt-3 h-2 rounded-full bg-ink/8">
            <div className="h-2 rounded-full bg-reef" style={{ width: `${domain.progressRate}%` }} />
          </div>
        </section>

        {domain.topicOverviews.map((item) => (
          <TopicListItem
            key={item.topic.id}
            code={item.topic.code}
            href={`/learn/topic/${item.topic.id}` as Route}
            name={item.topic.name}
            progressRate={item.progress.completionRate}
            statusLabel={getProgressStatusLabel(item.progress.status)}
            summary={item.topic.summary}
          />
        ))}
      </div>
    </MobilePage>
  );
}
