import { notFound } from "next/navigation";
import { StudyDetailScreen } from "@/features/study/study-detail-screen";
import { getStudyTopicBundle } from "@/lib/api/study-api";
import { topics } from "@/lib/mock-data/network-plus";

export function generateStaticParams() {
  return topics.map((topic) => ({
    topicId: topic.id
  }));
}

export default async function TopicDetailPage({ params }: { params: Promise<{ topicId: string }> }) {
  const { topicId } = await params;
  const bundle = await getStudyTopicBundle(topicId);

  if (!bundle) {
    notFound();
  }

  return <StudyDetailScreen bundle={bundle} />;
}
