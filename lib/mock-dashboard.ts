import type { DashboardSnapshot } from "@/lib/types";

export const mockDashboardData: DashboardSnapshot = {
  readiness: 72,
  streakDays: 6,
  questionsThisWeek: 28,
  weeklyGoal: 40,
  nextReviewAt: "今日 20:30",
  aiAdvice:
    "制限時間モードは伸びていますが、サブネットと VLAN まわりはまだ短い復習が効きます。今すぐの復習を片付けてから 1 問だけ進めるのがよさそうです。",
  focusLabel: "サブネット",
  domains: [
    { slug: "fundamentals", label: "基礎", value: 78, weight: 24, delta: 6 },
    { slug: "implementations", label: "実装", value: 64, weight: 19, delta: 2 },
    { slug: "operations", label: "運用", value: 74, weight: 16, delta: 4 },
    { slug: "security", label: "セキュリティ", value: 69, weight: 19, delta: -1 },
    { slug: "troubleshooting", label: "トラブル", value: 61, weight: 22, delta: 8 }
  ],
  weakSignals: [
    {
      label: "VLAN 分離",
      note: "2 件の復習が今すぐ解けます。次の制限時間モード前にここを片付けておくと安定しやすいです。",
      badge: "今すぐ",
      tone: "urgent"
    },
    {
      label: "ACL 順序",
      note: "今日の後半にもう一度回す予定です。短く触れるだけでも想起が戻ります。",
      badge: "待機中",
      tone: "watch"
    },
    {
      label: "CIDR 早見",
      note: "直近の復習で回復しています。今週もう一度だけ見れば十分です。",
      badge: "回復中",
      tone: "recovered"
    }
  ],
  missionPreview: {
    title: "VLAN 30 だけファイルサーバーへ到達できない",
    difficulty: "Lv.3",
    domain: "トラブルシュート",
    whyItMatters:
      "実務の障害は小さな設定差分に隠れやすいです。切り分け順を何度も通すと、本番での初動がかなり速くなります。",
    etaLabel: "5-7分"
  },
  recentExam: {
    sessionId: "mock-exam-session",
    modeLabel: "制限時間モード",
    scoreLabel: "78",
    statusLabel: "提出完了",
    startedAtLabel: "3/15 08:40",
    itemCountLabel: "10問",
    trendLabel: "前回比 +6",
    trendDelta: 6,
    nextAction: "詳細分析で 2 つだけ弱点を拾い、解説モードで論理を整えてから短い制限時間モードをもう一度回しましょう。",
    href: "/exam/history/detail?session=mock-exam-session"
  },
  readinessInsight: {
    studyScore: 70,
    examScore: 78,
    examWeightPercent: 24,
    examImpact: 2,
    summary: "最新の timed 模試が Readiness を少し押し上げています。上がった分を弱点復習で固めると崩れにくくなります。"
  },
  reviewSummary: {
    pendingCount: 4,
    dueNowCount: 2,
    nextDueLabel: "今すぐ取り組めます",
    focusLabel: "VLAN 分離",
    summary: "いま 2 件の復習が待っています。まず VLAN 分離、そのあと ACL 順序を軽く見直す流れがよさそうです。",
    ctaLabel: "復習に入る"
  }
};
