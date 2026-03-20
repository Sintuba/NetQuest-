import type { Domain, DomainOverview, Objective, Topic, TopicOverview } from "@/domain/exam/types";
import type { ProgressStatus, TopicProgress } from "@/domain/progress/types";

export function getTopicsByDomainId(topics: Topic[], domainId: string) {
  return topics.filter((topic) => topic.domainId === domainId);
}

export function getObjectivesByTopicId(objectives: Objective[], topicId: string) {
  return objectives.filter((objective) => objective.topicId === topicId);
}

export function deriveStatusFromTopics(topicProgresses: TopicProgress[]): ProgressStatus {
  if (topicProgresses.some((progress) => progress.status === "review_needed")) {
    return "review_needed";
  }

  if (topicProgresses.length > 0 && topicProgresses.every((progress) => progress.status === "completed")) {
    return "completed";
  }

  if (topicProgresses.some((progress) => progress.status === "in_progress" || progress.completionRate > 0)) {
    return "in_progress";
  }

  return "not_started";
}

export function calculateAverageCompletion(items: Array<{ completionRate: number }>) {
  if (items.length === 0) {
    return 0;
  }

  return Math.round(items.reduce((sum, item) => sum + item.completionRate, 0) / items.length);
}

export function buildDomainOverview({
  domain,
  topics,
  topicProgress
}: {
  domain: Domain;
  topics: Topic[];
  topicProgress: TopicProgress[];
}): DomainOverview {
  return {
    domain,
    topics,
    progressRate: calculateAverageCompletion(topicProgress),
    status: deriveStatusFromTopics(topicProgress)
  };
}

export function buildTopicOverview({
  topic,
  objectives,
  progress
}: {
  topic: Topic;
  objectives: Objective[];
  progress: TopicProgress;
}): TopicOverview {
  return {
    topic,
    objectives,
    progress: {
      topicId: progress.topicId,
      status: progress.status,
      completionRate: progress.completionRate
    }
  };
}
