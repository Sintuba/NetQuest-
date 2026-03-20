"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  CheckCircle2,
  CircleHelp,
  LogOut,
  RotateCcw,
  Target,
  TrendingUp
} from "lucide-react";
import { AuthGate } from "@/components/auth/auth-gate";
import { useLearningMission } from "@/components/learning/use-learning-mission";
import {
  deriveMissionFoundationIds,
  foundationModules,
  foundationOrder,
  getFoundationModules,
  type FoundationModule
} from "@/lib/curriculum/catalog";
import { AppTabBar } from "@/components/navigation/app-tab-bar";
import { networkPlusExamIntel } from "@/lib/exam-intel/network-plus-intel";
import { useFoundationProgress } from "@/lib/curriculum/progress";
import { ImpactStyle, runImpact } from "@/lib/native/haptics";

function TagChip({ tag, tone = "default" }: { tag: string; tone?: "default" | "help" }) {
  return (
    <span
      className={`rounded-full px-3 py-1.5 text-xs ${
        tone === "help" ? "bg-gold/18 text-ink" : "bg-[#4f8cff]/10 text-[#2f5fbb]"
      }`}
    >
      {tag}
    </span>
  );
}

function QuizOption({
  active,
  label,
  body,
  onClick,
  tone = "default"
}: {
  active: boolean;
  label: string;
  body: string;
  onClick: () => void;
  tone?: "default" | "correct" | "wrong";
}) {
  const palette =
    tone === "correct"
      ? "border-reef bg-reef/10 text-ink"
      : tone === "wrong"
        ? "border-rose/25 bg-rose/10 text-ink"
        : active
          ? "border-ink bg-ink/8 text-ink"
          : "border-ink/10 bg-white text-ink/72";

  return (
    <button
      className={`w-full rounded-[1.2rem] border px-4 py-4 text-left transition ${palette}`}
      onClick={onClick}
      type="button"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-sm text-ink">
          {label}
        </div>
        <div className="flex-1 text-sm leading-6">{body}</div>
      </div>
    </button>
  );
}

type QuizAnswerState = {
  primarySelectedOptionId?: string;
  primaryCorrect?: boolean;
  followUpSelectedOptionId?: string;
  followUpCorrect?: boolean;
};

type FoundationImpactTone = "priority" | "required" | "later" | "ready";

type FoundationImpact = {
  label: string;
  note: string;
  tone: FoundationImpactTone;
  queueLabel?: string;
};

function getImpactToneStyles(tone: FoundationImpactTone) {
  if (tone === "priority") {
    return {
      panel: "border-ink/15 bg-ink",
      eyebrow: "text-white/55",
      badge: "bg-white/14 text-white",
      note: "text-white/82"
    };
  }

  if (tone === "required") {
    return {
      panel: "border-gold/25 bg-gold/12",
      eyebrow: "text-ink/42",
      badge: "bg-white/78 text-ink",
      note: "text-ink/76"
    };
  }

  if (tone === "ready") {
    return {
      panel: "border-reef/20 bg-reef/10",
      eyebrow: "text-ink/42",
      badge: "bg-white/82 text-ink",
      note: "text-ink/76"
    };
  }

  return {
    panel: "border-ink/10 bg-ink/5",
    eyebrow: "text-ink/42",
    badge: "bg-white/82 text-ink/70",
    note: "text-ink/70"
  };
}

function getFoundationImpact({
  isCompleted,
  isRequired,
  isNextRequired,
  queuePosition,
  remainingRequiredCount
}: {
  isCompleted: boolean;
  isRequired: boolean;
  isNextRequired: boolean;
  queuePosition: number | null;
  remainingRequiredCount: number;
}): FoundationImpact {
  if (isCompleted && isRequired) {
    return {
      label: "準備OK",
      note: "次の問題で使う前提はもう押さえられています。問題に入ったときの切り分けがかなり楽になります。",
      tone: "ready"
    };
  }

  if (isCompleted) {
    return {
      label: "復習用",
      note: "今すぐは急がなくて大丈夫です。必要になったタイミングで見直せる土台として置いておけます。",
      tone: "later"
    };
  }

  if (isNextRequired) {
    return {
      label: "最優先",
      note: "次の問題に入る前に、まずここを押さえると問題文の意味と確認順がつながります。",
      tone: "priority",
      queueLabel: "最初の1つ"
    };
  }

  if (isRequired) {
    const safePosition = queuePosition ?? 2;

    return {
      label: "続けて必要",
      note: `次の問題まであと ${remainingRequiredCount} ステップの中に入っています。${safePosition}番目に見る基礎として効いてきます。`,
      tone: "required",
      queueLabel: `${safePosition}番目`
    };
  }

  return {
    label: "あとで広げる",
    note: "今のミッションには直結しません。基礎を広げたいときや、あとで模試の弱点を埋めるときに進めれば十分です。",
    tone: "later"
  };
}

function getFoundationSortRank({
  isCompleted,
  isRequired,
  isNextRequired
}: {
  isCompleted: boolean;
  isRequired: boolean;
  isNextRequired: boolean;
}) {
  if (isNextRequired && !isCompleted) {
    return 0;
  }

  if (isRequired && !isCompleted) {
    return 1;
  }

  if (!isCompleted) {
    return 2;
  }

  if (isRequired) {
    return 3;
  }

  return 4;
}

export function FoundationsShell() {
  return (
    <AuthGate loadingLabel="基礎学習を準備しています" loadingNote="基礎の一覧と進捗を読み込んでいます。">
      {({ user, profile, signOut }) => (
        <FoundationsWorkspace
          signOut={signOut}
          userId={user.id}
          userLabel={profile?.display_name || user.email?.split("@")[0] || "Learner"}
        />
      )}
    </AuthGate>
  );
}

function FoundationsWorkspace({
  userId,
  userLabel,
  signOut
}: {
  userId: string;
  userLabel: string;
  signOut: () => Promise<void>;
}) {
  const { mission } = useLearningMission();
  const { progress, completeFoundation, resetFoundations } = useFoundationProgress(userId);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Partial<Record<FoundationModule["id"], QuizAnswerState>>>({});
  const recommendedLessons = getFoundationModules(deriveMissionFoundationIds(mission));
  const pendingRecommendedLessons = recommendedLessons.filter((lesson) => !progress[lesson.id]);
  const nextLesson = recommendedLessons.find((lesson) => !progress[lesson.id]) ?? null;
  const allLessons = foundationOrder.map((id) => foundationModules[id]);
  const sortedLessons = [...allLessons].sort((left, right) => {
    const leftRank = getFoundationSortRank({
      isCompleted: Boolean(progress[left.id]),
      isRequired: recommendedLessons.some((item) => item.id === left.id),
      isNextRequired: nextLesson?.id === left.id
    });
    const rightRank = getFoundationSortRank({
      isCompleted: Boolean(progress[right.id]),
      isRequired: recommendedLessons.some((item) => item.id === right.id),
      isNextRequired: nextLesson?.id === right.id
    });

    if (leftRank !== rightRank) {
      return leftRank - rightRank;
    }

    return foundationOrder.indexOf(left.id) - foundationOrder.indexOf(right.id);
  });
  const completedCount = allLessons.filter((lesson) => Boolean(progress[lesson.id])).length;
  const recommendedDone = recommendedLessons.every((lesson) => Boolean(progress[lesson.id]));
  const defaultHighlightedId = nextLesson?.id ?? pendingRecommendedLessons[0]?.id ?? sortedLessons[0]?.id ?? null;
  const [highlightedId, setHighlightedId] = useState<string | null>(defaultHighlightedId);

  useEffect(() => {
    setHighlightedId(defaultHighlightedId);
  }, [defaultHighlightedId]);

  async function finishLesson(lessonId: FoundationModule["id"]) {
    completeFoundation(lessonId);
    await runImpact(ImpactStyle.Light);
  }

  async function handlePrimaryAnswer(lesson: FoundationModule, optionId: string) {
    const primaryCorrect = optionId === lesson.miniQuiz.correctOptionId;

    setQuizAnswers((current) => ({
      ...current,
      [lesson.id]: {
        ...(current[lesson.id] ?? {}),
        primarySelectedOptionId: optionId,
        primaryCorrect,
        followUpSelectedOptionId: primaryCorrect ? undefined : current[lesson.id]?.followUpSelectedOptionId,
        followUpCorrect: primaryCorrect ? undefined : current[lesson.id]?.followUpCorrect
      }
    }));

    if (primaryCorrect) {
      await finishLesson(lesson.id);
    }
  }

  async function handleFollowUpAnswer(lesson: FoundationModule, optionId: string) {
    if (!lesson.reinforcementQuiz) {
      return;
    }

    const followUpCorrect = optionId === lesson.reinforcementQuiz.correctOptionId;

    setQuizAnswers((current) => ({
      ...current,
      [lesson.id]: {
        ...(current[lesson.id] ?? {}),
        followUpSelectedOptionId: optionId,
        followUpCorrect
      }
    }));

    if (followUpCorrect) {
      await finishLesson(lesson.id);
    }
  }

  function resetQuiz(lessonId: FoundationModule["id"]) {
    setQuizAnswers((current) => {
      const next = { ...current };
      delete next[lessonId];
      return next;
    });
  }

  return (
    <main className="safe-top safe-bottom safe-x mx-auto flex min-h-screen w-full max-w-md flex-col gap-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <section className="pt-2">
        <div className="flex items-center justify-between gap-3">
          <Link
            className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 px-3 py-2 text-sm text-ink shadow-sm"
            href="/"
          >
            <ArrowLeft size={15} />
            Home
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
          <div className="text-[0.65rem] uppercase tracking-[0.3em] text-ink/42">Foundations</div>
          <h1 className="mt-3 font-display text-[2.2rem] leading-[0.98] tracking-tight text-ink">基礎学習</h1>
          <p className="mt-4 text-sm leading-7 text-ink/68">
            OSI、IP、VLAN などの基礎を一覧で学べます。1問目でつまずいたときは、その場で補強のもう1問を出して定着までつなげます。
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <div className="rounded-full border border-ink/8 bg-white/82 px-4 py-2 text-sm text-ink shadow-sm">
              完了 {completedCount} / {allLessons.length}
            </div>
            <div className="rounded-full border border-ink/8 bg-white/70 px-4 py-2 text-sm text-ink/62 shadow-sm">
              次の問題: {mission.title}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm text-ink shadow-sm"
              href="/exam-intel"
            >
              <TrendingUp size={16} />
              出題傾向を見る
            </Link>
            <div className="rounded-full border border-ink/8 bg-white/70 px-4 py-3 text-sm text-ink/62 shadow-sm">
              {networkPlusExamIntel.examCode} public signals
            </div>
          </div>
        </motion.div>
      </section>

      <motion.section
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel"
        initial={{ opacity: 0, y: 16 }}
        transition={{ delay: 0.05, duration: 0.4 }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">次のミッションで使う基礎</div>
            <div className="mt-2 font-display text-[1.55rem] text-ink">
              {recommendedDone ? "問題へ進めます" : nextLesson?.title ?? "基礎を確認する"}
            </div>
          </div>

          {recommendedDone ? (
            <Link
              className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm text-white shadow-sm"
              href="/learn"
            >
              <Target size={16} />
              問題へ
            </Link>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {recommendedLessons.map((lesson, index) => {
            const done = Boolean(progress[lesson.id]);

            return (
              <button
                key={lesson.id}
                className={`rounded-full px-3 py-2 text-sm ${
                  highlightedId === lesson.id
                    ? "bg-ink text-white"
                    : done
                      ? "bg-reef/12 text-ink"
                      : "bg-gold/18 text-ink"
                }`}
                onClick={() => setHighlightedId(lesson.id)}
                type="button"
              >
                {index + 1}. {lesson.shortLabel} {done ? "完了" : "未完了"}
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-sm leading-7 text-ink/70">
          ここで正解した基礎は、この端末では次回以降の問題解放にも使われます。
        </p>
      </motion.section>

      <section className="grid gap-4">
        {sortedLessons.map((lesson, index) => {
          const isCompleted = Boolean(progress[lesson.id]);
          const isHighlighted = highlightedId === lesson.id;
          const isRecommended = recommendedLessons.some((item) => item.id === lesson.id);
          const isNextRequired = nextLesson?.id === lesson.id;
          const curriculumIndex = foundationOrder.indexOf(lesson.id);
          const pendingPosition = pendingRecommendedLessons.findIndex((item) => item.id === lesson.id);
          const impact = getFoundationImpact({
            isCompleted,
            isRequired: isRecommended,
            isNextRequired,
            queuePosition: pendingPosition >= 0 ? pendingPosition + 1 : null,
            remainingRequiredCount: pendingRecommendedLessons.length
          });
          const impactStyles = getImpactToneStyles(impact.tone);
          const quizState = quizAnswers[lesson.id] ?? null;
          const showFollowUp = quizState?.primaryCorrect === false && Boolean(lesson.reinforcementQuiz);

          return (
            <motion.div
              key={lesson.id}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-[2rem] border px-5 py-6 shadow-panel ${
                isHighlighted ? "border-ink/20 bg-white" : "border-white/75 bg-white/86"
              }`}
              initial={{ opacity: 0, y: 16 }}
              transition={{ delay: 0.08 + index * 0.02, duration: 0.35 }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-ink/5 px-3 py-1.5 text-xs text-ink/60">
                      {curriculumIndex + 1}. {lesson.shortLabel}
                    </span>
                    <span className={`rounded-full px-3 py-1.5 text-xs ${impactStyles.badge}`}>{impact.label}</span>
                    {impact.queueLabel ? (
                      <span className="rounded-full bg-white/82 px-3 py-1.5 text-xs text-ink/68">
                        {impact.queueLabel}
                      </span>
                    ) : null}
                    {isRecommended ? (
                      <span className="rounded-full bg-gold/18 px-3 py-1.5 text-xs text-ink">
                        次の問題で使う
                      </span>
                    ) : null}
                    {isCompleted ? (
                      <span className="rounded-full bg-reef/12 px-3 py-1.5 text-xs text-ink">
                        学習済み
                      </span>
                    ) : null}
                  </div>
                  <h2 className="mt-3 font-display text-[1.55rem] leading-tight text-ink">{lesson.title}</h2>
                </div>

                {isCompleted ? (
                  <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm text-ink shadow-sm">
                    <CheckCircle2 size={16} />
                    完了
                  </div>
                ) : (
                  <div className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm text-white shadow-sm">
                    <CircleHelp size={16} />
                    クイズで確認
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {lesson.examCoverageTags.map((tag) => (
                  <TagChip key={tag} tag={tag} />
                ))}
                {lesson.helpTags.map((tag) => (
                  <TagChip key={tag} tag={tag} tone="help" />
                ))}
              </div>

              <p className="mt-4 text-sm leading-7 text-ink/72">{lesson.summary}</p>

              <div className={`mt-4 rounded-[1.35rem] border px-4 py-4 ${impactStyles.panel}`}>
                <div className={`text-[0.72rem] tracking-[0.12em] ${impactStyles.eyebrow}`}>MISSION IMPACT</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className={`rounded-full px-3 py-1.5 text-sm ${impactStyles.badge}`}>{impact.label}</span>
                  {isNextRequired ? (
                    <span className="rounded-full bg-white/82 px-3 py-1.5 text-sm text-ink">今ここから</span>
                  ) : null}
                </div>
                <p className={`mt-3 text-sm leading-7 ${impactStyles.note}`}>{impact.note}</p>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm text-white shadow-sm"
                  href={`/foundations/${lesson.id}/reading`}
                >
                  <BookOpenText size={16} />
                  読み物で学ぶ
                </Link>
                <Link
                  className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm text-ink shadow-sm"
                  href={`/foundations/${lesson.id}`}
                >
                  詳しく読む
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div className="mt-4 grid gap-2">
                {lesson.checkpoints.map((checkpoint) => (
                  <div key={checkpoint} className="rounded-[1.2rem] bg-ink/5 px-4 py-4 text-sm leading-6 text-ink/74">
                    {checkpoint}
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-[1.6rem] border border-ink/10 bg-ink/5 px-4 py-4">
                <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">1問目の確認</div>
                <div className="mt-2 text-sm leading-7 text-ink">{lesson.miniQuiz.prompt}</div>

                <div className="mt-4 grid gap-3">
                  {lesson.miniQuiz.options.map((option) => {
                    const selected = quizState?.primarySelectedOptionId === option.id;
                    const tone =
                      quizState?.primarySelectedOptionId
                        ? option.id === lesson.miniQuiz.correctOptionId
                          ? "correct"
                          : selected
                            ? "wrong"
                            : "default"
                        : "default";

                    return (
                      <QuizOption
                        active={selected}
                        body={option.body}
                        key={option.id}
                        label={option.label}
                        onClick={() => void handlePrimaryAnswer(lesson, option.id)}
                        tone={tone}
                      />
                    );
                  })}
                </div>

                {quizState?.primarySelectedOptionId ? (
                  <div
                    className={`mt-4 rounded-[1.25rem] px-4 py-4 text-sm leading-7 ${
                      quizState.primaryCorrect ? "bg-reef/10 text-ink" : "bg-rose/10 text-ink"
                    }`}
                  >
                    <div className="font-medium">
                      {quizState.primaryCorrect ? "正解です" : "ここでつまずいても大丈夫です"}
                    </div>
                    <div className="mt-2">{lesson.miniQuiz.explanation}</div>
                  </div>
                ) : null}

                {showFollowUp && lesson.reinforcementQuiz ? (
                  <div className="mt-5 rounded-[1.35rem] border border-gold/25 bg-gold/12 px-4 py-4">
                    <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">補強のもう1問</div>
                    <div className="mt-2 text-sm leading-7 text-ink">{lesson.reinforcementQuiz.prompt}</div>

                    <div className="mt-4 grid gap-3">
                      {lesson.reinforcementQuiz.options.map((option) => {
                        const selected = quizState?.followUpSelectedOptionId === option.id;
                        const tone =
                          quizState?.followUpSelectedOptionId
                            ? option.id === lesson.reinforcementQuiz?.correctOptionId
                              ? "correct"
                              : selected
                                ? "wrong"
                                : "default"
                            : "default";

                        return (
                          <QuizOption
                            active={selected}
                            body={option.body}
                            key={option.id}
                            label={option.label}
                            onClick={() => void handleFollowUpAnswer(lesson, option.id)}
                            tone={tone}
                          />
                        );
                      })}
                    </div>

                    {quizState?.followUpSelectedOptionId ? (
                      <div
                        className={`mt-4 rounded-[1.25rem] px-4 py-4 text-sm leading-7 ${
                          quizState.followUpCorrect ? "bg-reef/10 text-ink" : "bg-rose/10 text-ink"
                        }`}
                      >
                        <div className="font-medium">
                          {quizState.followUpCorrect ? "補強問題は正解です" : "もう一度だけ確認しましょう"}
                        </div>
                        <div className="mt-2">{lesson.reinforcementQuiz.explanation}</div>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {!isCompleted ? (
                  <div className="mt-4 flex flex-wrap gap-3">
                    {quizState ? (
                      <button
                        className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm text-ink shadow-sm"
                        onClick={() => resetQuiz(lesson.id)}
                        type="button"
                      >
                        <RotateCcw size={16} />
                        もう一度解く
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </motion.div>
          );
        })}
      </section>

      <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-ink/5 p-3 text-ink">
            <BookOpenText size={18} />
          </div>
          <div>
            <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">やり直し</div>
            <div className="mt-1 font-display text-[1.45rem] text-ink">もう一度基礎から見直す</div>
          </div>
        </div>

        <p className="mt-4 text-sm leading-7 text-ink/70">
          基礎の完了状態をこの端末だけリセットして、最初からやり直すこともできます。
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm text-ink shadow-sm"
            disabled={isResetting}
            onClick={() => {
              setIsResetting(true);
              resetFoundations();
              setQuizAnswers({});
              void runImpact(ImpactStyle.Medium).finally(() => {
                setIsResetting(false);
              });
            }}
            type="button"
          >
            <RotateCcw size={16} />
            {isResetting ? "戻しています..." : "基礎の進捗をリセット"}
          </button>

          <Link
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm text-white shadow-sm"
            href="/learn"
          >
            <Target size={16} />
            学習画面へ
          </Link>
        </div>
      </section>
      <AppTabBar />
    </main>
  );
}
