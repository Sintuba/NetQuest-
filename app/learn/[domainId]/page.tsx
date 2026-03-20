import { notFound } from "next/navigation";
import { TopicListScreen } from "@/features/study/topic-list-screen";
import { getDomainOverview } from "@/lib/api/study-api";
import { domains } from "@/lib/mock-data/network-plus";

export function generateStaticParams() {
  return domains.map((domain) => ({
    domainId: domain.id
  }));
}

export default async function DomainTopicsPage({ params }: { params: Promise<{ domainId: string }> }) {
  const { domainId } = await params;
  const domain = await getDomainOverview(domainId);

  if (!domain) {
    notFound();
  }

  return <TopicListScreen domain={domain} />;
}
