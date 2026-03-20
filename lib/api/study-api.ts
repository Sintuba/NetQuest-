import { buildDomainOverview, buildTopicOverview } from "@/domain/exam/selectors";
import type { DomainOverview, StudyTopicBundle, TopicOverview } from "@/domain/exam/types";
import type { ProgressSnapshot } from "@/domain/progress/types";
import {
  analysesByTopicId,
  domains,
  examVersion,
  objectives,
  questionsByTopicId,
  studyNotesByTopicId,
  topicProgressById,
  topics
} from "@/lib/mock-data/network-plus-advanced";

export async function getHomeSnapshot() {
  const resumeTopicId = "topic-subnetting";
  const weakTopicId = "topic-access-control";
  const resumeTopic = topics.find((topic) => topic.id === resumeTopicId)!;
  const weakTopic = topics.find((topic) => topic.id === weakTopicId)!;
  const resumeDomain = domains.find((domain) => domain.id === resumeTopic.domainId)!;
  const weakDomain = domains.find((domain) => domain.id === weakTopic.domainId)!;
  const progress = getProgressSnapshot();

  return {
    examVersion,
    resume: {
      topicName: resumeTopic.name,
      domainName: resumeDomain.name,
      summary: studyNotesByTopicId[resumeTopicId].oneLiner,
      href: `/learn/topic/${resumeTopicId}`,
      progressLabel: `${topicProgressById[resumeTopicId].completionRate}% 完了`
    },
    weakTopic: {
      topicName: weakTopic.name,
      reason: `${weakDomain.name} で ${topicProgressById[weakTopicId].correctRate}% 正答。802.1X と RADIUS の整理が次の優先です。`,
      href: `/learn/topic/${weakTopicId}`
    },
    progress,
    menu: [
      { label: "Exam Objectivesから学ぶ", description: "ドメイン別に範囲を選ぶ", href: "/learn" },
      { label: "試験モードへ進む", description: "4択を短く解いて感覚を整える", href: "/exam" }
    ]
  };
}

export async function getDomainList(): Promise<DomainOverview[]> {
  return domains.map((domain) =>
    buildDomainOverview({
      domain,
      topics: topics.filter((topic) => topic.domainId === domain.id),
      topicProgress: topics.filter((topic) => topic.domainId === domain.id).map((topic) => topicProgressById[topic.id])
    })
  );
}

export async function getDomainOverview(domainId: string): Promise<(DomainOverview & { topicOverviews: TopicOverview[] }) | null> {
  const domain = domains.find((item) => item.id === domainId);

  if (!domain) {
    return null;
  }

  const domainTopics = topics.filter((topic) => topic.domainId === domainId);
  const overview = buildDomainOverview({
    domain,
    topics: domainTopics,
    topicProgress: domainTopics.map((topic) => topicProgressById[topic.id])
  });

  const topicOverviews = domainTopics.map((topic) =>
    buildTopicOverview({
      topic,
      objectives: objectives.filter((objective) => objective.topicId === topic.id),
      progress: topicProgressById[topic.id]
    })
  );

  return {
    ...overview,
    topicOverviews
  };
}

export async function getStudyTopicBundle(topicId: string): Promise<StudyTopicBundle | null> {
  const topic = topics.find((item) => item.id === topicId);

  if (!topic) {
    return null;
  }

  const domain = domains.find((item) => item.id === topic.domainId)!;

  return {
    examVersion,
    domain,
    topic,
    objectives: objectives.filter((objective) => objective.topicId === topicId),
    studyNote: studyNotesByTopicId[topicId],
    question: questionsByTopicId[topicId],
    analysis: analysesByTopicId[topicId],
    progress: topicProgressById[topicId]
  };
}

export function getProgressSnapshot(): ProgressSnapshot {
  const progressItems = Object.values(topicProgressById);

  return {
    totalTopics: progressItems.length,
    completedTopics: progressItems.filter((item) => item.status === "completed").length,
    reviewNeededTopics: progressItems.filter((item) => item.status === "review_needed").length,
    averageScore: Math.round(progressItems.reduce((sum, item) => sum + item.correctRate, 0) / progressItems.length)
  };
}

export async function getProgressPageData() {
  const allDomains = await getDomainList();
  const focusTopics = topics
    .filter((topic) => topicProgressById[topic.id].status === "review_needed" || topicProgressById[topic.id].status === "in_progress")
    .slice(0, 4)
    .map((topic) => ({
      topic,
      progress: topicProgressById[topic.id]
    }));

  return {
    snapshot: getProgressSnapshot(),
    domains: allDomains,
    focusTopics
  };
}

export async function getExamModeCards() {
  const bundles = await Promise.all(["topic-subnetting", "topic-routing", "topic-dns-dhcp"].map((topicId) => getStudyTopicBundle(topicId)));
  return bundles.filter(Boolean) as StudyTopicBundle[];
}
