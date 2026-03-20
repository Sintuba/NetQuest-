import type { Route } from "next";
import { MobilePage } from "@/components/layout/mobile-page";
import { DomainCard } from "@/components/study/domain-card";
import { getDomainList } from "@/lib/api/study-api";
import { getProgressStatusLabel } from "@/lib/utils/study-format";

export async function DomainListScreen() {
  const domainOverviews = await getDomainList();

  return (
    <MobilePage
      eyebrow="Study Domains"
      subtitle="Exam Objectives をドメイン単位でたどり、範囲の切り替えを迷わないようにします。"
      title="ドメイン一覧"
    >
      <div className="space-y-4">
        {domainOverviews.map((item) => (
          <DomainCard
            key={item.domain.id}
            code={item.domain.code}
            description={item.domain.description}
            href={`/learn/${item.domain.id}` as Route}
            name={item.domain.name}
            progressRate={item.progressRate}
            statusLabel={getProgressStatusLabel(item.status)}
            topicCount={item.topics.length}
          />
        ))}
      </div>
    </MobilePage>
  );
}
