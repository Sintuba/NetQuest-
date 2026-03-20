"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, BrainCircuit, CheckCircle2, Clock3, LogOut, RefreshCcw } from "lucide-react";
import { AuthGate } from "@/components/auth/auth-gate";
import { AppTabBar } from "@/components/navigation/app-tab-bar";
import { useReviewNotifications } from "@/components/providers/review-notifications-provider";
import { ReviewNotificationPanel } from "@/components/review-notifications/review-notification-panel";
import { patchDashboardSnapshotCache, refreshDashboardSnapshot } from "@/lib/dashboard/store";
import { ImpactStyle, runImpact } from "@/lib/native/haptics";
import { fetchReviewSession } from "@/lib/review-queue/fetch-session";
import { completeReviewQueueItem, snoozeReviewQueueItem } from "@/lib/review-queue/mutations";
import type { ReviewQueueCard } from "@/lib/review-queue/types";

function formatDueLabel(value: string, isDueNow: boolean) {
  if (isDueNow) {
    return "今すぐ";
  }

  return new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function formatReviewType(value: ReviewQueueCard["reviewType"]) {
  if (value === "retry") {
    return "再挑戦";
  }

  if (value === "quick_quiz") {
    return "10秒クイズ";
  }

  return "間隔復習";
}

function buildReviewSummaryText(nextItems: ReviewQueueCard[]) {
  if (nextItems.length === 0) {
    return {
      nextDueLabel: "キューなし",
      focusLabel: "いまは復習待ちなし",
      summary: "復習キューは空です。次のミッションを進めて、記憶のリズムをまた作りましょう。",
      ctaLabel: "次のミッションへ"
    };
  }

  const nextItem = nextItems[0];
  const dueNowCount = nextItems.filter((item) => item.isDueNow).length;

  return {
    nextDueLabel: formatDueLabel(nextItem.dueAt, nextItem.isDueNow),
    focusLabel: nextItem.vocabularyLabel,
    summary:
      dueNowCount > 0
        ? `いま ${dueNowCount} 件の復習が待機中です。まずは ${nextItem.vocabularyLabel} から進めましょう。`
        : `${nextItem.vocabularyLabel} が次の復習候補です。10 秒だけでも触れると想起が安定します。`,
    ctaLabel: dueNowCount > 0 ? "復習に入る" : "復習を確認"
  };
}

function applyReviewDashboardUpdate({
  userId,
  currentItem,
  nextItems,
  action
}: {
  userId: string;
  currentItem: ReviewQueueCard;
  nextItems: ReviewQueueCard[];
  action: "complete" | "snooze";
}) {
  const nextSummary = buildReviewSummaryText(nextItems);

  patchDashboardSnapshotCache(userId, (current) => {
    const filteredSignals = current.weakSignals.filter((signal) => signal.label !== currentItem.vocabularyLabel);
    const nextSignal =
      action === "complete"
        ? {
            label: currentItem.vocabularyLabel,
            note: "直近の復習で回復しています。今週もう一度だけ触れると定着しやすいです。",
            badge: "Recovered",
            tone: "recovered" as const
          }
        : {
            label: currentItem.vocabularyLabel,
            note: "明日に回しました。自動で次のキューに戻ってきます。",
            badge: "Queued",
            tone: "watch" as const
          };

    const remainingDueNow = nextItems.filter((item) => item.isDueNow).length;

    return {
      ...current,
      nextReviewAt: nextSummary.nextDueLabel,
      aiAdvice:
        action === "complete"
          ? remainingDueNow > 0
            ? `${currentItem.vocabularyLabel} を片付けました。次は ${nextSummary.focusLabel} を触ると流れが切れません。`
            : `${currentItem.vocabularyLabel} を片付けました。いまは次のミッションへ進む良いタイミングです。`
          : `${currentItem.vocabularyLabel} は明日に回しました。今日は残っている due now を先に片付けましょう。`,
      reviewSummary: {
        pendingCount: nextItems.length,
        dueNowCount: remainingDueNow,
        nextDueLabel: nextSummary.nextDueLabel,
        focusLabel: nextSummary.focusLabel,
        summary: nextSummary.summary,
        ctaLabel: nextSummary.ctaLabel
      },
      weakSignals: [nextSignal, ...filteredSignals].slice(0, 3)
    };
  });

  void refreshDashboardSnapshot(userId).catch(() => undefined);
}

export function ReviewShell() {
  return (
    <AuthGate loadingLabel="復習キューを整えています" loadingNote="いますぐ解けるカードを先に並べています">
      {({ user, profile, signOut }) => (
        <ReviewWorkspace
          signOut={signOut}
          userId={user.id}
          userLabel={profile?.display_name || user.email?.split("@")[0] || "Learner"}
        />
      )}
    </AuthGate>
  );
}

function ReviewWorkspace({
  userId,
  userLabel,
  signOut
}: {
  userId: string;
  userLabel: string;
  signOut: () => Promise<void>;
}) {
  const { syncNotifications } = useReviewNotifications();
  const [items, setItems] = useState<ReviewQueueCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(10);
  const [answerText, setAnswerText] = useState("");
  const [isRevealed, setIsRevealed] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [snoozedCount, setSnoozedCount] = useState(0);

  const currentItem = items[0] ?? null;
  const dueNowCount = items.filter((item) => item.isDueNow).length;

  useEffect(() => {
    let disposed = false;

    setIsLoading(true);
    setLoadError(null);

    void fetchReviewSession(userId)
      .then((queue) => {
        if (disposed) {
          return;
        }

        setItems(queue);
        setIsLoading(false);
      })
      .catch((error) => {
        if (disposed) {
          return;
        }

        setLoadError(error instanceof Error ? error.message : "復習キューの読み込みに失敗しました。");
        setItems([]);
        setIsLoading(false);
      });

    return () => {
      disposed = true;
    };
  }, [userId]);

  useEffect(() => {
    setRemainingSeconds(10);
    setAnswerText("");
    setIsRevealed(false);
  }, [currentItem?.id]);

  useEffect(() => {
    if (!currentItem || isRevealed) {
      return;
    }

    const timer = window.setInterval(() => {
      setRemainingSeconds((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          setIsRevealed(true);
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [currentItem, isRevealed]);

  async function handleComplete() {
    if (!currentItem) {
      return;
    }

    const itemToComplete = currentItem;
    const nextItems = items.slice(1);

    setIsSaving(true);

    try {
      await completeReviewQueueItem(itemToComplete.id);
      await runImpact(items.length === 1 ? ImpactStyle.Heavy : ImpactStyle.Light);
      setItems(nextItems);
      setCompletedCount((current) => current + 1);
      applyReviewDashboardUpdate({
        userId,
        currentItem: itemToComplete,
        nextItems,
        action: "complete"
      });
      void syncNotifications();
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "復習の完了更新に失敗しました。");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSnooze() {
    if (!currentItem) {
      return;
    }

    const itemToSnooze = currentItem;
    const nextItems = items.slice(1);

    setIsSaving(true);

    try {
      await snoozeReviewQueueItem(itemToSnooze.id, 1);
      await runImpact(ImpactStyle.Light);
      setItems(nextItems);
      setSnoozedCount((current) => current + 1);
      applyReviewDashboardUpdate({
        userId,
        currentItem: itemToSnooze,
        nextItems,
        action: "snooze"
      });
      void syncNotifications();
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "復習キューの延期に失敗しました。");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="safe-top safe-bottom safe-x mx-auto flex min-h-screen w-full max-w-md flex-col pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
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

        <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
          <div>
            <div className="text-[0.65rem] uppercase tracking-[0.32em] text-ink/45">10 Second Review</div>
            <h1 className="mt-3 max-w-[16rem] font-display text-[2.45rem] leading-[0.96] tracking-tight text-ink">
              復習カードを短く回す
            </h1>
            <p className="mt-3 max-w-[19rem] text-sm leading-7 text-ink/65">
              10秒で思い出してから答え合わせします。覚えていたものは閉じ、まだ弱いものだけ明日に回せます。
            </p>
          </div>

          <div className="w-full rounded-[1.6rem] border border-white/70 bg-white/80 px-4 py-3 shadow-panel sm:w-auto sm:min-w-[8.5rem] sm:text-right">
            <div className="text-[0.65rem] uppercase tracking-[0.24em] text-ink/45">Queue</div>
            <div className="mt-2 flex items-end justify-between gap-3 sm:block">
              <div className="font-display text-2xl text-ink">{items.length}</div>
              <div className="text-xs text-ink/50 sm:mt-1">Ready now {dueNowCount}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-5">
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-[2rem] border border-white/75 px-5 py-6 shadow-panel"
          initial={{ opacity: 0, y: 12 }}
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-[1.4rem] bg-white/80 px-3 py-3">
              <div className="text-xs uppercase tracking-[0.22em] text-ink/45">Done</div>
              <div className="mt-2 font-display text-2xl text-ink">{completedCount}</div>
            </div>
            <div className="rounded-[1.4rem] bg-white/80 px-3 py-3">
              <div className="text-xs uppercase tracking-[0.22em] text-ink/45">Snoozed</div>
              <div className="mt-2 font-display text-2xl text-ink">{snoozedCount}</div>
            </div>
            <div className="col-span-2 rounded-[1.4rem] bg-white/80 px-3 py-3 sm:col-span-1">
              <div className="text-xs uppercase tracking-[0.22em] text-ink/45">Timer</div>
              <div className="mt-2 font-display text-2xl text-ink">{remainingSeconds}s</div>
            </div>
          </div>
        </motion.div>

        {loadError ? (
          <div className="rounded-[2rem] border border-rose/20 bg-rose/10 px-4 py-5 text-sm leading-7 text-rose shadow-panel">
            {loadError}
          </div>
        ) : null}

        {isLoading ? (
          <div className="rounded-[2rem] border border-ink/10 bg-white/88 px-5 py-8 text-center shadow-panel">
            <div className="text-[0.65rem] uppercase tracking-[0.32em] text-ink/45">Preparing</div>
            <div className="mt-3 font-display text-3xl text-ink">復習カードを並べています</div>
            <div className="mt-3 text-sm leading-7 text-ink/60">due now を優先して、短く回せる順に整えています。</div>
          </div>
        ) : currentItem ? (
          <>
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[2rem] border border-ink/10 bg-ink px-5 py-6 text-white shadow-panel"
              initial={{ opacity: 0, y: 12 }}
              key={currentItem.id}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[0.65rem] uppercase tracking-[0.28em] text-white/45">
                    {formatReviewType(currentItem.reviewType)}
                  </div>
                  <h2 className="mt-2 font-display text-3xl text-white">{currentItem.vocabularyLabel}</h2>
                </div>
                <div className="rounded-full bg-white/10 px-3 py-2 text-xs text-white/75">
                  {formatDueLabel(currentItem.dueAt, currentItem.isDueNow)}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/60">
                <span className="rounded-full bg-white/10 px-3 py-1">
                  <span className="inline-flex items-center gap-1">
                    <Clock3 size={12} />
                    10 second recall
                  </span>
                </span>
                {currentItem.missionTitle ? (
                  <span className="rounded-full bg-white/10 px-3 py-1">{currentItem.missionTitle}</span>
                ) : null}
              </div>

              <p className="mt-4 text-sm leading-7 text-white/75">
                まずは自分の言葉で答えを思い出してください。時間が切れたら、そのまま答え合わせに進みます。
              </p>
            </motion.div>

            <div className="rounded-[2rem] border border-ink/10 bg-white/88 px-5 py-6 shadow-panel">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-reef/10 p-3 text-reef">
                  <BrainCircuit size={18} />
                </div>
                <div>
                  <div className="text-[0.65rem] uppercase tracking-[0.26em] text-ink/45">Your Recall</div>
                  <div className="mt-1 font-display text-2xl text-ink">
                    {isRevealed ? "思い出した内容を確認する" : "10秒で思い出す"}
                  </div>
                </div>
              </div>

              <textarea
                className="mt-4 min-h-28 w-full rounded-[1.4rem] border border-ink/10 bg-white px-4 py-4 text-sm leading-7 text-ink outline-none transition focus:border-reef"
                onChange={(event) => setAnswerText(event.target.value)}
                placeholder="例: VLAN のブロードキャストドメインを分ける意味や、関連するコマンドを 1 行で書く"
                value={answerText}
              />

              {!isRevealed ? (
                <div className="mt-4 flex justify-end">
                  <button
                    className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-ink px-4 py-3 text-sm text-white"
                    onClick={() => setIsRevealed(true)}
                    type="button"
                  >
                    答え合わせへ
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="mt-4 rounded-[1.5rem] bg-ink/5 px-4 py-4">
                    <div className="text-[0.65rem] uppercase tracking-[0.24em] text-ink/45">Definition</div>
                    <p className="mt-2 text-sm leading-7 text-ink/75">{currentItem.definition}</p>
                    {currentItem.examTips ? (
                      <div className="mt-4 rounded-[1.2rem] bg-gold/20 px-3 py-3 text-sm leading-6 text-ink">
                        試験のヒント: {currentItem.examTips}
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <button
                      className="flex items-center justify-center gap-2 rounded-[1.35rem] bg-ink px-4 py-4 text-sm text-white"
                      disabled={isSaving}
                      onClick={handleComplete}
                      type="button"
                    >
                      <CheckCircle2 size={16} />
                      {isSaving ? "更新中..." : "覚えていた"}
                    </button>
                    <button
                      className="flex items-center justify-center gap-2 rounded-[1.35rem] border border-ink/10 bg-white px-4 py-4 text-sm text-ink"
                      disabled={isSaving}
                      onClick={handleSnooze}
                      type="button"
                    >
                      <RefreshCcw size={16} />
                      {isSaving ? "更新中..." : "明日もう一度"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </>
        ) : (
          <div className="grid gap-4">
            <div className="rounded-[2rem] border border-ink/10 bg-white/88 px-5 py-8 text-center shadow-panel">
              <div className="text-[0.65rem] uppercase tracking-[0.32em] text-ink/45">Review Clear</div>
              <div className="mt-3 font-display text-3xl text-ink">
                {completedCount + snoozedCount > 0 ? "今日の復習は完了です" : "いま処理するカードはありません"}
              </div>
              <div className="mt-3 text-sm leading-7 text-ink/60">
                {completedCount + snoozedCount > 0
                  ? `${completedCount} 件完了、${snoozedCount} 件を明日に回しました。`
                  : "次のミッションで弱点が増えたら、ここに 10 秒クイズとして並びます。"}
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <Link
                  className="inline-flex items-center justify-center gap-2 rounded-[1.35rem] bg-ink px-4 py-4 text-sm text-white"
                  href="/learn"
                >
                  ミッションへ
                  <ArrowUpRight size={16} />
                </Link>
                <Link
                  className="inline-flex items-center justify-center gap-2 rounded-[1.35rem] border border-ink/10 bg-white px-4 py-4 text-sm text-ink"
                  href="/"
                >
                  ホームへ
                </Link>
              </div>
            </div>

            <ReviewNotificationPanel variant="compact" />
          </div>
        )}
      </section>
      <AppTabBar />
    </main>
  );
}
