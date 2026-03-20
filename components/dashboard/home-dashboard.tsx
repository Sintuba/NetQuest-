"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowUpRight,
  BrainCircuit,
  BookOpenText,
  Flame,
  LogOut,
  RefreshCcw,
  Settings2,
  ShieldCheck,
  Target,
  TrendingUp
} from "lucide-react";
import { ProgressRing } from "@/components/dashboard/progress-ring";
import { RadarChart } from "@/components/dashboard/radar-chart";
import { HomePurposeRouter } from "@/components/navigation/purpose-nav-cards";
import { getTopExamIntelThemes, networkPlusExamIntel } from "@/lib/exam-intel/network-plus-intel";
import { mockDashboardData } from "@/lib/mock-dashboard";
import type { DashboardSnapshot } from "@/lib/types";

type HomeDashboardProps = {
  data?: DashboardSnapshot;
  userLabel?: string;
  profileLabel?: string;
  onSignOut?: () => void;
  isSigningOut?: boolean;
  notificationPanel?: ReactNode;
  learningEntry?: {
    eyebrow: string;
    title: string;
    badges: string[];
    description: string;
    ctaLabel: string;
    href: "/learn" | "/foundations";
    bottomEyebrow: string;
    bottomTitle: string;
  };
  foundationJourney?: {
    completedCount: number;
    totalCount: number;
    missionTitle: string;
    missionReady: boolean;
    remainingStepsToMission: number;
    remainingStepLabels: string[];
    nextTitle: string | null;
    summary: string;
    ctaLabel: string;
    href: "/foundations";
    requiredLabels: string[];
    lessons: {
      id: string;
      href: `/foundations/${string}`;
      shortLabel: string;
      title: string;
      examTag: string;
      helpTag: string;
      status: "done" | "next" | "required" | "upcoming";
    }[];
  };
};

function StatCard({
  label,
  value,
  wide = false
}: {
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div
      className={`rounded-[1.45rem] border border-ink/8 bg-white/76 px-4 py-4 shadow-sm ${
        wide ? "col-span-2" : ""
      }`}
    >
      <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">{label}</div>
      <div className={`mt-2 font-display text-ink ${wide ? "text-[1.2rem] leading-[1.35]" : "text-[1.35rem] leading-none"}`}>
        {value}
      </div>
    </div>
  );
}

function DataTile({
  label,
  value,
  note,
  wide = false
}: {
  label: string;
  value: string;
  note?: string;
  wide?: boolean;
}) {
  return (
    <div className={`rounded-[1.35rem] bg-ink/5 px-4 py-4 ${wide ? "col-span-2" : ""}`}>
      <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">{label}</div>
      <div className="mt-2 font-display text-2xl leading-none text-ink">{value}</div>
      {note ? <div className="mt-2 text-xs leading-5 text-ink/55">{note}</div> : null}
    </div>
  );
}

function SectionCard({
  eyebrow,
  title,
  icon,
  children
}: {
  eyebrow: string;
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="rounded-[2rem] border border-white/78 bg-white/86 px-5 py-5 shadow-panel">
      <div className="flex items-start gap-4">
        <div className="rounded-2xl bg-ink/5 p-3 text-ink">{icon}</div>
        <div className="min-w-0">
          <p className="text-[0.72rem] tracking-[0.12em] text-ink/42">{eyebrow}</p>
          <h3 className="mt-2 font-display text-[1.55rem] leading-tight text-ink">{title}</h3>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function getFoundationStatusLabel(status: "done" | "next" | "required" | "upcoming") {
  if (status === "done") {
    return "完了";
  }

  if (status === "next") {
    return "次";
  }

  if (status === "required") {
    return "今回";
  }

  return "あとで";
}

function getFoundationStatusClass(status: "done" | "next" | "required" | "upcoming") {
  if (status === "done") {
    return "bg-reef/12 text-reef";
  }

  if (status === "next") {
    return "bg-ink text-white";
  }

  if (status === "required") {
    return "bg-gold/22 text-ink";
  }

  return "bg-ink/6 text-ink/58";
}

function BottomAction({
  href,
  eyebrow,
  title,
  detail,
  icon,
  primary = false
}: {
  href: "/" | "/learn" | "/foundations" | "/exam" | "/exam/history";
  eyebrow: string;
  title: string;
  detail?: string;
  icon: ReactNode;
  primary?: boolean;
}) {
  return (
    <Link
      className={`flex min-h-[5.8rem] flex-col justify-between rounded-[1.45rem] px-3 py-3 shadow-sm ${
        primary ? "bg-ink text-white" : "border border-ink/10 bg-white text-ink"
      }`}
      href={href}
    >
      <div className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${primary ? "bg-white/10 text-white" : "bg-ink/5 text-ink"}`}>
        {icon}
      </div>
      <div className="mt-3">
        <div className={`text-[0.6rem] uppercase tracking-[0.2em] ${primary ? "text-white/52" : "text-ink/40"}`}>{eyebrow}</div>
        <div className={`mt-1 font-display text-[1.05rem] leading-tight ${primary ? "text-white" : "text-ink"}`}>{title}</div>
        {detail ? (
          <div className={`mt-1 text-[0.72rem] leading-tight ${primary ? "text-white/62" : "text-ink/48"}`}>{detail}</div>
        ) : null}
      </div>
    </Link>
  );
}

function getWeakSignalBadgeClass(tone: DashboardSnapshot["weakSignals"][number]["tone"]) {
  if (tone === "urgent") {
    return "bg-rose/10 text-rose";
  }

  if (tone === "recovered") {
    return "bg-reef/12 text-reef";
  }

  return "bg-gold/20 text-ink";
}

export function HomeDashboard({
  data = mockDashboardData,
  userLabel,
  profileLabel,
  onSignOut,
  isSigningOut = false,
  notificationPanel,
  learningEntry,
  foundationJourney
}: HomeDashboardProps) {
  const weeklyProgress = Math.round((data.questionsThisWeek / Math.max(data.weeklyGoal, 1)) * 100);
  const topTrendThemes = getTopExamIntelThemes(3);
  const nextLearning = learningEntry ?? {
    eyebrow: "次の課題",
    title: data.missionPreview.title,
    badges: [data.missionPreview.difficulty, data.missionPreview.domain, data.missionPreview.etaLabel],
    description: data.missionPreview.whyItMatters,
    ctaLabel: "ミッションへ",
    href: "/learn" as const,
    bottomEyebrow: "START",
    bottomTitle: "ミッション"
  };
  const primaryBottomAction = foundationJourney
    ? foundationJourney.missionReady
      ? {
          eyebrow: "READY",
          title: "問題へ進む",
          detail: undefined
        }
      : {
          eyebrow: "NEXT",
          title: "基礎を続ける",
          detail: `あと ${foundationJourney.remainingStepsToMission} ステップ`
        }
    : {
        eyebrow: nextLearning.bottomEyebrow,
        title: nextLearning.bottomTitle,
        detail: undefined
      };

  return (
    <main className="safe-top safe-bottom safe-x mx-auto flex min-h-screen w-full max-w-md flex-col gap-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <motion.section
        animate={{ opacity: 1, y: 0 }}
        className="pt-2"
        initial={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.45 }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-ink/10 bg-white/76 px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.35em] text-ink/55 shadow-sm">
            NetQuest+
          </div>
          <div className="flex items-center gap-2">
            {userLabel ? (
              <div className="max-w-[8.5rem] truncate rounded-full border border-white/75 bg-white/82 px-3 py-2 text-sm text-ink shadow-sm">
                {userLabel}
              </div>
            ) : null}
            <Link
              className="rounded-full border border-white/75 bg-white/82 p-3 text-ink shadow-sm"
              href="/settings"
            >
              <Settings2 size={16} />
            </Link>
            {onSignOut ? (
              <button
                className="rounded-full border border-white/75 bg-white/82 p-3 text-ink shadow-sm"
                disabled={isSigningOut}
                onClick={onSignOut}
                type="button"
              >
                <LogOut size={16} />
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-5 rounded-[2.2rem] border border-white/78 bg-white/68 px-5 py-6 shadow-float backdrop-blur-xl">
          <p className="text-[0.65rem] uppercase tracking-[0.28em] text-ink/42">Today</p>
          <h1
            className="mt-3 max-w-[17.5rem] font-display text-[2.3rem] leading-[1.02] tracking-tight text-ink"
            style={{ textWrap: "balance" }}
          >
            今日の学習
          </h1>
          <p className="mt-4 max-w-[18rem] text-sm leading-7 text-ink/66">
            学習、模試、復習の流れをひと息ついて見直せるように、優先度の高い情報だけを静かに並べています。
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <div className="rounded-full border border-ink/8 bg-white/82 px-4 py-2 text-sm text-ink shadow-sm">
              今日の焦点: {data.focusLabel}
            </div>
            {profileLabel ? (
              <div className="rounded-full border border-ink/8 bg-white/70 px-4 py-2 text-sm text-ink/62 shadow-sm">
                {profileLabel}
              </div>
            ) : null}
          </div>
        </div>
      </motion.section>

      <motion.section
        animate={{ opacity: 1, y: 0 }}
        initial={{ opacity: 0, y: 16 }}
        transition={{ delay: 0.04, duration: 0.45 }}
      >
        <HomePurposeRouter />
      </motion.section>

      <motion.section
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[2.2rem] border border-white/78 bg-white/82 px-5 py-6 shadow-float"
        initial={{ opacity: 0, y: 16 }}
        transition={{ delay: 0.06, duration: 0.45 }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[0.72rem] tracking-[0.12em] text-ink/42">現在地</p>
            <h2 className="mt-2 font-display text-[1.7rem] leading-tight text-ink">現在の合格可能性</h2>
          </div>
          <div className="rounded-full bg-ink/5 px-3 py-2 text-xs text-ink/55">目標の {weeklyProgress}%</div>
        </div>

        <div className="mt-6 flex flex-col items-center gap-6">
          <ProgressRing label="現在地" value={data.readiness} caption="学習と模試を合成した現在地" />

          <div className="grid w-full grid-cols-2 gap-3">
            <StatCard label="連続" value={`${data.streakDays}日`} />
            <StatCard label="今週" value={`${data.questionsThisWeek}問`} />
            <StatCard label="次の復習" value={data.nextReviewAt} wide />
          </div>

          <div className="w-full rounded-[1.6rem] border border-ink/8 bg-white/72 px-4 py-4">
            <div className="grid grid-cols-2 gap-3">
              <DataTile label="学習" note="学習ログ由来" value={`${data.readinessInsight.studyScore}%`} />
              <DataTile
                label="模試"
                note="模試スコア由来"
                value={data.readinessInsight.examScore === null ? "--" : `${data.readinessInsight.examScore}%`}
              />
              <DataTile
                label="上積み"
                note="模試による上乗せ"
                value={`${data.readinessInsight.examImpact > 0 ? "+" : ""}${data.readinessInsight.examImpact}`}
                wide
              />
            </div>
            <p className="mt-4 text-sm leading-7 text-ink/64">{data.readinessInsight.summary}</p>
          </div>
        </div>
      </motion.section>

      <motion.section
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[2.2rem] border border-ink/10 bg-ink px-5 py-6 text-white shadow-panel"
        initial={{ opacity: 0, y: 16 }}
        transition={{ delay: 0.1, duration: 0.45 }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[0.72rem] tracking-[0.12em] text-white/48">ドメイン</p>
            <h2 className="mt-2 font-display text-[1.7rem] leading-tight">5ドメインの習熟度</h2>
          </div>
          <div className="rounded-full bg-white/10 px-3 py-2 text-xs text-white/68">目標 {weeklyProgress}%</div>
        </div>

        <div className="mt-5 rounded-[1.8rem] bg-white/5 px-3 py-5">
          <RadarChart domains={data.domains} />
        </div>

        <div className="mt-5 space-y-3">
          {data.domains.map((domain) => (
            <div key={domain.slug} className="rounded-[1.5rem] bg-white/6 px-4 py-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate font-display text-lg text-white">{domain.label}</div>
                  <div className="mt-1 text-xs text-white/45">試験比率 {domain.weight}%</div>
                </div>
                <div className="text-right">
                  <div className="font-display text-2xl text-white">{domain.value}%</div>
                  <div className={`mt-1 text-xs ${domain.delta >= 0 ? "text-[#7de3c8]" : "text-rose-300"}`}>
                    {domain.delta >= 0 ? "+" : ""}
                    {domain.delta}
                  </div>
                </div>
              </div>
              <div className="mt-3 h-2 rounded-full bg-white/12">
                <div
                  className="h-2 rounded-full bg-gradient-to-r from-[#4f8cff] via-[#2dc7a1] to-[#ffcf5f]"
                  style={{ width: `${Math.max(8, domain.value)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      {notificationPanel ? (
        <motion.section
          animate={{ opacity: 1, y: 0 }}
          initial={{ opacity: 0, y: 16 }}
          transition={{ delay: 0.14, duration: 0.45 }}
        >
          {notificationPanel}
        </motion.section>
      ) : null}

      <motion.section
        animate={{ opacity: 1, y: 0 }}
        className="grid gap-4"
        initial={{ opacity: 0, y: 16 }}
        transition={{ delay: 0.18, duration: 0.45 }}
      >
        <SectionCard eyebrow="優先" icon={<BrainCircuit size={18} />} title="いま優先すべきこと">
          <p className="text-sm leading-8 text-ink/68">{data.aiAdvice}</p>
        </SectionCard>

        <SectionCard eyebrow="復習" icon={<RefreshCcw size={18} />} title={data.reviewSummary.focusLabel}>
          <div className="flex items-center justify-between gap-3 rounded-[1.35rem] bg-ink/5 px-4 py-3">
            <div className="text-sm text-ink/55">次の復習タイミング</div>
            <div className="text-sm text-ink">{data.reviewSummary.nextDueLabel}</div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <DataTile label="待機中" value={String(data.reviewSummary.pendingCount)} />
            <DataTile label="今すぐ" value={String(data.reviewSummary.dueNowCount)} />
          </div>

          <p className="mt-4 text-sm leading-8 text-ink/68">{data.reviewSummary.summary}</p>

          <div className="mt-5 flex justify-end">
            <Link
              className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm text-ink shadow-sm"
              href={data.reviewSummary.pendingCount > 0 ? "/review" : "/learn"}
            >
              {data.reviewSummary.ctaLabel}
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </SectionCard>

        <SectionCard eyebrow="模試" icon={<ShieldCheck size={18} />} title={data.recentExam.modeLabel}>
          <div className="flex items-center justify-between gap-3 rounded-[1.35rem] bg-ink/5 px-4 py-3">
            <div className="text-sm text-ink/55">最新ステータス</div>
            <div className="rounded-full bg-white px-3 py-1.5 text-sm text-ink shadow-sm">{data.recentExam.statusLabel}</div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <DataTile label="点数" value={data.recentExam.scoreLabel} />
            <DataTile label="開始" value={data.recentExam.startedAtLabel} />
            <DataTile label="設問" value={data.recentExam.itemCountLabel} />
            <DataTile label="推移" value={data.recentExam.trendLabel} />
          </div>

          <p className="mt-4 text-sm leading-8 text-ink/68">{data.recentExam.nextAction}</p>

          <div className="mt-5 flex justify-end">
            <a
              className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm text-ink shadow-sm"
              href={data.recentExam.href}
            >
              {data.recentExam.sessionId ? "詳細分析を見る" : "試験を始める"}
              <ArrowUpRight size={16} />
            </a>
          </div>
        </SectionCard>

        {foundationJourney ? (
          <SectionCard eyebrow="基礎" icon={<BookOpenText size={18} />} title="問題の前に押さえる順番">
            <div className="flex flex-wrap gap-2.5">
              <span className="rounded-full bg-ink/5 px-3 py-1.5 text-sm text-ink/64">
                全体 {foundationJourney.completedCount}/{foundationJourney.totalCount}
              </span>
              <span className="rounded-full bg-ink/5 px-3 py-1.5 text-sm text-ink/64">
                次の問題に必要 {foundationJourney.requiredLabels.join(" / ")}
              </span>
            </div>

            <p className="mt-4 text-sm leading-8 text-ink/68">{foundationJourney.summary}</p>

            <div className="mt-4 rounded-[1.4rem] bg-ink/5 px-4 py-4">
              <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">問題までの流れ</div>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full bg-white px-3 py-1.5 text-sm text-ink shadow-sm">
                  次のミッション: {foundationJourney.missionTitle}
                </span>
                <span className="rounded-full bg-white px-3 py-1.5 text-sm text-ink/68 shadow-sm">
                  {foundationJourney.missionReady
                    ? "問題へ進める状態"
                    : `問題まであと ${foundationJourney.remainingStepsToMission} ステップ`}
                </span>
                {foundationJourney.remainingStepLabels.length > 0 ? (
                  foundationJourney.remainingStepLabels.map((label, index) => (
                    <span
                      key={`${label}-${index}`}
                      className={`rounded-full px-3 py-1.5 text-sm ${
                        index === 0 ? "bg-ink text-white" : "bg-white text-ink/68"
                      }`}
                    >
                      {index + 1}. {label}
                    </span>
                  ))
                ) : (
                  <span className="rounded-full bg-reef/12 px-3 py-1.5 text-sm text-ink">
                    必要な基礎はそろっています
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {foundationJourney.lessons.map((lesson) => (
                <div key={lesson.id} className="rounded-[1.35rem] bg-ink/5 px-4 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-white px-2.5 py-1 text-xs text-ink/56 shadow-sm">
                          {lesson.shortLabel}
                        </span>
                        <div className="font-display text-lg leading-tight text-ink">{lesson.title}</div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2 text-xs text-ink/55">
                        {lesson.examTag ? (
                          <span className="rounded-full bg-white/88 px-3 py-1.5">{lesson.examTag}</span>
                        ) : null}
                        {lesson.helpTag ? (
                          <span className="rounded-full bg-gold/14 px-3 py-1.5">{lesson.helpTag}</span>
                        ) : null}
                      </div>

                      <div className="mt-3">
                        <Link className="text-sm text-[#2f5fbb]" href={lesson.href}>
                          この基礎を詳しく見る
                        </Link>
                      </div>
                    </div>

                    <div
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs ${getFoundationStatusClass(
                        lesson.status
                      )}`}
                    >
                      {getFoundationStatusLabel(lesson.status)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-end">
              <Link
                className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm text-ink shadow-sm"
                href={foundationJourney.href}
              >
                {foundationJourney.ctaLabel}
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </SectionCard>
        ) : null}

        <SectionCard eyebrow="傾向" icon={<TrendingUp size={18} />} title="Network+ の出題傾向">
          <div className="flex flex-wrap gap-2.5 text-sm text-ink/60">
            <span className="rounded-full bg-ink/5 px-3 py-1.5">{networkPlusExamIntel.examCode}</span>
            <span className="rounded-full bg-ink/5 px-3 py-1.5">Updated {networkPlusExamIntel.updatedAt}</span>
          </div>

          <p className="mt-4 text-sm leading-8 text-ink/68">
            頻出テーマと最近の強化ポイントを、公式公開情報ベースで整理しています。実際の過去問ではなく、学習の優先順位を決めるための傾向ビューです。
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {topTrendThemes.map((theme) => (
              <span key={theme.id} className="rounded-full bg-white px-3 py-1.5 text-sm text-ink shadow-sm">
                {theme.title}
              </span>
            ))}
          </div>

          <div className="mt-5 flex justify-end">
            <Link
              className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm text-ink shadow-sm"
              href="/exam-intel"
            >
              傾向を見る
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </SectionCard>

        <SectionCard eyebrow={nextLearning.eyebrow} icon={<Target size={18} />} title={nextLearning.title}>
          <div className="flex flex-wrap gap-2.5 text-sm text-ink/60">
            {nextLearning.badges.map((badge) => (
              <span key={badge} className="rounded-full bg-ink/5 px-3 py-1.5">
                {badge}
              </span>
            ))}
          </div>
          <p className="mt-4 text-sm leading-8 text-ink/68">{nextLearning.description}</p>
          <div className="mt-5 flex justify-end">
            <Link
              className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm text-ink shadow-sm"
              href={nextLearning.href}
            >
              {nextLearning.ctaLabel}
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </SectionCard>

        <SectionCard eyebrow="弱点" icon={<Flame size={18} />} title="いま崩れやすいポイント">
          <div className="space-y-3">
            {data.weakSignals.map((signal) => (
              <div key={signal.label} className="rounded-[1.5rem] bg-ink/5 px-4 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-display text-lg leading-tight text-ink">{signal.label}</div>
                    <div className="mt-2 text-sm leading-7 text-ink/62">{signal.note}</div>
                  </div>
                  {signal.badge ? (
                    <div
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[0.65rem] uppercase tracking-[0.16em] ${getWeakSignalBadgeClass(
                        signal.tone
                      )}`}
                    >
                      {signal.badge}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </motion.section>

      <div
        aria-hidden="true"
        className="h-[calc(13.5rem+env(safe-area-inset-bottom))] shrink-0"
      />

      <motion.div
        animate={{ opacity: 1, y: 0 }}
        className="app-bottom-bar fixed inset-x-0 bottom-0 mx-auto w-full max-w-md px-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
        initial={{ opacity: 0, y: 24 }}
        transition={{ delay: 0.24, duration: 0.45 }}
      >
        <div className="rounded-[2rem] border border-white/80 bg-white/82 p-3 shadow-float backdrop-blur-xl">
          <div className="grid grid-cols-3 gap-2.5">
            <BottomAction
              detail={primaryBottomAction.detail}
              eyebrow="Home"
              href="/"
              icon={<Target size={17} />}
              primary
              title="ダッシュボード"
            />
            <BottomAction
              eyebrow="Learn"
              href="/learn"
              icon={<BookOpenText size={17} />}
              title="試験モード"
            />
            <BottomAction
              eyebrow="Exam"
              href="/exam"
              icon={<ShieldCheck size={17} />}
              title="試験履歴"
            />
          </div>
        </div>
      </motion.div>
    </main>
  );
}
