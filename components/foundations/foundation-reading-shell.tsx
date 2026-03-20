"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  CircleHelp,
  LogOut,
  Sparkles
} from "lucide-react";
import { motion } from "framer-motion";
import { AuthGate } from "@/components/auth/auth-gate";
import { AppTabBar } from "@/components/navigation/app-tab-bar";
import { useLearningMission } from "@/components/learning/use-learning-mission";
import {
  deriveMissionFoundationIds,
  foundationOrder,
  getFoundationModuleById,
  isFoundationModuleId,
  type FoundationModuleId
} from "@/lib/curriculum/catalog";
import { getFoundationReading } from "@/lib/curriculum/foundation-readings";
import { useFoundationProgress } from "@/lib/curriculum/progress";
import { ImpactStyle, runImpact } from "@/lib/native/haptics";

type FoundationReadingShellProps = {
  foundationId: string;
};

function TagChip({ tag }: { tag: string }) {
  return <span className="rounded-full bg-[#4f8cff]/10 px-3 py-1.5 text-xs text-[#2f5fbb]">{tag}</span>;
}

export function FoundationReadingShell({ foundationId }: FoundationReadingShellProps) {
  if (!isFoundationModuleId(foundationId)) {
    return (
      <main className="safe-top safe-bottom safe-x mx-auto flex min-h-screen w-full max-w-md flex-col gap-5 py-6">
        <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
          <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">READING</div>
          <h1 className="mt-3 font-display text-[1.8rem] leading-tight text-ink">読み物が見つかりません</h1>
          <p className="mt-4 text-sm leading-7 text-ink/68">
            この基礎の読み物ページはまだ作成されていないか、URLが正しくありません。基礎一覧から選び直してください。
          </p>
          <div className="mt-5">
            <Link
              className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm text-ink shadow-sm"
              href="/foundations"
            >
              <ArrowLeft size={16} />
              基礎一覧へ戻る
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <AuthGate loadingLabel="読み物を準備しています..." loadingNote="基礎ページを落ち着いて開いています。">
      {({ user, profile, signOut }) => (
        <FoundationReadingWorkspace
          foundationId={foundationId}
          signOut={signOut}
          userId={user.id}
          userLabel={profile?.display_name || user.email?.split("@")[0] || "Learner"}
        />
      )}
    </AuthGate>
  );
}

function FoundationReadingWorkspace({
  foundationId,
  userId,
  userLabel,
  signOut
}: {
  foundationId: FoundationModuleId;
  userId: string;
  userLabel: string;
  signOut: () => Promise<void>;
}) {
  const lesson = getFoundationModuleById(foundationId);
  const reading = getFoundationReading(foundationId);
  const { mission } = useLearningMission();
  const { progress } = useFoundationProgress(userId);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const isCompleted = Boolean(progress[lesson.id]);
  const requiredIds = deriveMissionFoundationIds(mission);
  const isNeededForMission = requiredIds.includes(lesson.id);
  const lessonIndex = foundationOrder.indexOf(lesson.id);
  const nextFoundationId =
    lessonIndex >= 0 && lessonIndex < foundationOrder.length - 1 ? foundationOrder[lessonIndex + 1] : null;
  const nextNeededFoundationId =
    requiredIds.find((id) => id !== lesson.id && !progress[id]) ?? nextFoundationId ?? null;

  return (
    <main className="safe-top safe-bottom safe-x mx-auto flex min-h-screen w-full max-w-md flex-col gap-5 pb-[calc(1.75rem+env(safe-area-inset-bottom))]">
      <section className="pt-2">
        <div className="flex items-center justify-between gap-3">
          <Link
            className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 px-3 py-2 text-sm text-ink shadow-sm"
            href="/foundations"
          >
            <ArrowLeft size={15} />
            基礎一覧
          </Link>

          <div className="flex items-center gap-2">
            <div className="rounded-full border border-white/70 bg-white/80 px-3 py-2 text-sm text-ink shadow-sm">
              {userLabel}
            </div>
            <button
              className="rounded-full border border-white/70 bg-white/80 p-3 text-ink shadow-sm"
              disabled={isSigningOut}
              onClick={() => {
                setIsSigningOut(true);
                void runImpact(ImpactStyle.Light);
                void signOut().finally(() => setIsSigningOut(false));
              }}
              type="button"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>

        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="mt-5 rounded-[2.2rem] border border-white/78 bg-white/72 px-5 py-6 shadow-float backdrop-blur-xl"
          initial={{ opacity: 0, y: 12 }}
        >
          <div className="text-[0.65rem] uppercase tracking-[0.3em] text-ink/42">{reading.eyebrow}</div>
          <h1 className="mt-3 font-display text-[2.25rem] leading-[0.98] tracking-tight text-ink">{reading.title}</h1>
          <p className="mt-3 text-base leading-7 text-ink/74">{reading.subtitle}</p>
          <p className="mt-4 text-sm leading-7 text-ink/68">{reading.intro}</p>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-full border border-ink/8 bg-white/82 px-3 py-1.5 text-sm text-ink shadow-sm">
              {lessonIndex + 1} / {foundationOrder.length}
            </span>
            <span className="rounded-full border border-ink/8 bg-white/82 px-3 py-1.5 text-sm text-ink shadow-sm">
              {isCompleted ? "この基礎は確認済み" : "まずは読むところから"}
            </span>
            {isNeededForMission ? (
              <span className="rounded-full bg-gold/18 px-3 py-1.5 text-sm text-ink">次のミッションで使います</span>
            ) : null}
          </div>
        </motion.div>
      </section>

      <section className="grid gap-3">
        {reading.highlights.map((item, index) => (
          <motion.div
            key={item.label}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[1.55rem] border border-white/75 bg-white/88 px-4 py-4 shadow-panel"
            initial={{ opacity: 0, y: 12 }}
            transition={{ delay: 0.03 * index, duration: 0.35 }}
          >
            <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">{item.label}</div>
            <div className="mt-2 font-display text-[1.2rem] leading-tight text-ink">{item.value}</div>
          </motion.div>
        ))}
      </section>

      {reading.focusCards?.length ? (
        <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
          <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">
            {reading.focusCardsTitle ?? "CORE POINTS"}
          </div>
          <div className="mt-4 grid gap-3">
            {reading.focusCards.map((card, index) => (
              <motion.div
                key={`${card.eyebrow}-${card.title}`}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-[1.5rem] border border-ink/8 bg-white px-4 py-4 shadow-sm"
                initial={{ opacity: 0, y: 12 }}
                transition={{ delay: 0.03 * index, duration: 0.35 }}
              >
                <div className="text-[0.65rem] uppercase tracking-[0.24em] text-ink/40">{card.eyebrow}</div>
                <div className="mt-2 font-display text-[1.2rem] leading-tight text-ink">{card.title}</div>
                <p className="mt-2 text-sm leading-7 text-ink/74">{card.body}</p>
              </motion.div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-gold/20 p-3 text-ink">
            <Sparkles size={18} />
          </div>
          <div>
            <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">STORY</div>
            <div className="mt-1 font-display text-[1.45rem] text-ink">{reading.storyTitle}</div>
          </div>
        </div>

        <div className="mt-4 space-y-4 text-sm leading-7 text-ink/76">
          {reading.storyBody.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <section className="grid gap-4">
        {reading.sections.map((section, index) => (
          <motion.article
            key={section.title}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel"
            initial={{ opacity: 0, y: 16 }}
            transition={{ delay: 0.04 * index, duration: 0.35 }}
          >
            <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">SECTION {index + 1}</div>
            <h2 className="mt-2 font-display text-[1.5rem] leading-tight text-ink">{section.title}</h2>
            <div className="mt-4 space-y-4 text-sm leading-7 text-ink/76">
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </motion.article>
        ))}
      </section>

      <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-ink/5 p-3 text-ink">
            <BookOpenText size={18} />
          </div>
          <div>
            <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">GLOSSARY</div>
            <div className="mt-1 font-display text-[1.45rem] text-ink">このページで出てくる言葉</div>
          </div>
        </div>

        <div className="mt-4 grid gap-3">
          {reading.glossary.map((item) => (
            <div key={item.term} className="rounded-[1.3rem] border border-ink/10 bg-white px-4 py-4">
              <div className="font-display text-[1.15rem] text-ink">{item.term}</div>
              <div className="mt-2 text-sm leading-7 text-ink/74">{item.meaning}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
        <div className="grid gap-4">
          <div className="rounded-[1.4rem] bg-ink/5 px-4 py-4">
            <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">試験での出方</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {reading.examPatterns.map((pattern) => (
                <TagChip key={pattern} tag={pattern} />
              ))}
            </div>
          </div>

          <div className="rounded-[1.4rem] bg-gold/12 px-4 py-4">
            <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">よくある勘違い</div>
            <div className="mt-3 grid gap-2">
              {reading.commonMistakes.map((mistake) => (
                <div key={mistake} className="rounded-[1.1rem] bg-white px-3 py-3 text-sm leading-6 text-ink/76">
                  {mistake}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[1.4rem] bg-white px-4 py-4 shadow-sm">
            <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">現場で最初に見る順番</div>
            <div className="mt-3 grid gap-2">
              {reading.firstChecks.map((check, index) => (
                <div key={check} className="rounded-[1.1rem] bg-ink/5 px-3 py-3 text-sm leading-6 text-ink/76">
                  {index + 1}. {check}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
        <div className="rounded-[1.4rem] border border-reef/20 bg-reef/10 px-4 py-4">
          <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">WRAP UP</div>
          <p className="mt-3 text-sm leading-7 text-ink/76">{reading.wrapUp}</p>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm text-white shadow-sm"
            href={`/foundations/${lesson.id}`}
          >
            <CircleHelp size={16} />
            このあと確認へ進む
          </Link>

          {nextNeededFoundationId ? (
            <Link
              className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm text-ink shadow-sm"
              href={`/foundations/${nextNeededFoundationId}/reading`}
            >
              次の読み物へ
              <ArrowRight size={16} />
            </Link>
          ) : null}
        </div>

        <div className="mt-4 rounded-[1.35rem] bg-ink/5 px-4 py-4 text-sm leading-7 text-ink/74">
          今のミッション: {mission.title}
        </div>
      </section>
      <AppTabBar />
    </main>
  );
}
