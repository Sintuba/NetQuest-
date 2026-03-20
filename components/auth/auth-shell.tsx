"use client";

import { useState } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { HomeDashboard } from "@/components/dashboard/home-dashboard";
import { useDashboardSnapshot } from "@/components/dashboard/use-dashboard-snapshot";
import { useLearningMission } from "@/components/learning/use-learning-mission";
import type { ProfileRecord } from "@/components/providers/auth-provider";
import { ReviewNotificationPanel } from "@/components/review-notifications/review-notification-panel";
import {
  deriveMissionFoundationIds,
  foundationModules,
  foundationOrder,
  getFoundationModules
} from "@/lib/curriculum/catalog";
import { useFoundationProgress } from "@/lib/curriculum/progress";
import { ImpactStyle, runImpact } from "@/lib/native/haptics";

function formatTargetDate(value: string | null) {
  if (!value) {
    return "目標日を入れると、学習の優先度が見やすくなります。";
  }

  return `試験目標 ${new Intl.DateTimeFormat("ja-JP", {
    month: "short",
    day: "numeric"
  }).format(new Date(value))}`;
}

export function AuthShell() {
  const [isSigningOut, setIsSigningOut] = useState(false);

  return (
    <AuthGate>
      {({ user, profile, signOut }) => (
        <AuthenticatedHome
          isSigningOut={isSigningOut}
          onSignOut={() => {
            setIsSigningOut(true);
            void runImpact(ImpactStyle.Light);
            void signOut().finally(() => {
              setIsSigningOut(false);
            });
          }}
          profile={profile}
          userEmail={user.email ?? null}
          userId={user.id}
        />
      )}
    </AuthGate>
  );
}

function AuthenticatedHome({
  userId,
  userEmail,
  profile,
  onSignOut,
  isSigningOut
}: {
  userId: string;
  userEmail: string | null;
  profile: ProfileRecord | null;
  onSignOut: () => void;
  isSigningOut: boolean;
}) {
  const displayName = profile?.display_name || userEmail?.split("@")[0] || "Learner";
  const { data, isLoading } = useDashboardSnapshot(userId);
  const { mission } = useLearningMission();
  const { progress } = useFoundationProgress(userId);
  const allFoundations = foundationOrder.map((id) => foundationModules[id]);
  const targetLabel = isLoading ? "目標日を読み込み中です…" : formatTargetDate(profile?.exam_target_date ?? null);
  const requiredFoundations = getFoundationModules(deriveMissionFoundationIds(mission));
  const requiredFoundationIds = new Set(requiredFoundations.map((lesson) => lesson.id));
  const remainingRequiredFoundations = requiredFoundations.filter((lesson) => !progress[lesson.id]);
  const overallCompletedCount = allFoundations.filter((lesson) => Boolean(progress[lesson.id])).length;
  const completedCount = requiredFoundations.filter((lesson) => Boolean(progress[lesson.id])).length;
  const nextFoundation = requiredFoundations.find((lesson) => !progress[lesson.id]) ?? null;
  const nextOverallFoundation = allFoundations.find((lesson) => !progress[lesson.id]) ?? null;
  const foundationJourney = {
    completedCount: overallCompletedCount,
    totalCount: allFoundations.length,
    missionTitle: mission.title,
    missionReady: remainingRequiredFoundations.length === 0,
    remainingStepsToMission: remainingRequiredFoundations.length,
    remainingStepLabels: remainingRequiredFoundations.map((lesson) => lesson.shortLabel),
    nextTitle: nextOverallFoundation?.title ?? null,
    summary: nextOverallFoundation
      ? `${nextOverallFoundation.title} を押さえると、次の実践問題に出てくる言葉や確認ポイントがかなり追いやすくなります。`
      : "基礎は一通り完了です。苦手な項目だけ選んで復習できます。",
    ctaLabel: nextOverallFoundation ? "基礎を続ける" : "基礎を見直す",
    href: "/foundations" as const,
    requiredLabels: requiredFoundations.map((lesson) => lesson.shortLabel),
    lessons: allFoundations.map((lesson) => ({
      id: lesson.id,
      href: `/foundations/${lesson.id}` as const,
      shortLabel: lesson.shortLabel,
      title: lesson.title,
      examTag: lesson.examCoverageTags[0] ?? "",
      helpTag: lesson.helpTags[0] ?? "",
      status: progress[lesson.id]
        ? ("done" as const)
        : nextOverallFoundation?.id === lesson.id
          ? ("next" as const)
          : requiredFoundationIds.has(lesson.id)
            ? ("required" as const)
            : ("upcoming" as const)
    }))
  };

  const learningEntry = nextFoundation
    ? {
        eyebrow: "次の基礎",
        title: nextFoundation.title,
        badges: [
          `${completedCount}/${requiredFoundations.length} 完了`,
          ...(nextFoundation.examCoverageTags.slice(0, 1)),
          ...(nextFoundation.helpTags.slice(0, 1))
        ],
        description: `${nextFoundation.summary} まずは ${completedCount + 1} / ${requiredFoundations.length} の順で土台をそろえます。`,
        ctaLabel: "基礎を開く",
        href: "/foundations" as const,
        bottomEyebrow: "START",
        bottomTitle: "基礎"
      }
    : {
        eyebrow: "次のミッション",
        title: data.missionPreview.title,
        badges: [data.missionPreview.difficulty, data.missionPreview.domain, data.missionPreview.etaLabel],
        description: data.missionPreview.whyItMatters,
        ctaLabel: "ミッションへ",
        href: "/learn" as const,
        bottomEyebrow: "START",
        bottomTitle: "ミッション"
      };

  return (
    <div className="relative">
      <HomeDashboard
        data={data}
        foundationJourney={foundationJourney}
        isSigningOut={isSigningOut}
        learningEntry={learningEntry}
        notificationPanel={<ReviewNotificationPanel variant="compact" />}
        onSignOut={onSignOut}
        profileLabel={targetLabel}
        userLabel={displayName}
      />
    </div>
  );
}
