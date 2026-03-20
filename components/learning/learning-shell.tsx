"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpenText,
  CheckCircle2,
  Clock3,
  LockKeyhole,
  LogOut,
  RefreshCcw,
  Send,
  Sparkles,
  X
} from "lucide-react";
import { AuthGate } from "@/components/auth/auth-gate";
import { FoundationJourney } from "@/components/learning/foundation-journey";
import { AppTabBar } from "@/components/navigation/app-tab-bar";
import { LearningShortcutStrip } from "@/components/navigation/purpose-nav-cards";
import { useLearningMission } from "@/components/learning/use-learning-mission";
import { useReviewNotifications } from "@/components/providers/review-notifications-provider";
import { ReviewNotificationPanel } from "@/components/review-notifications/review-notification-panel";
import { gradeAnswer } from "@/lib/ai/grade-answer";
import type { GradeAnswerResponse } from "@/lib/ai/types";
import { deriveMissionFoundationIds, getFoundationModules } from "@/lib/curriculum/catalog";
import { useFoundationProgress } from "@/lib/curriculum/progress";
import { applyLearningDashboardUpdate } from "@/lib/dashboard/optimistic";
import type { LearningMission, MissionVocabularyCard } from "@/lib/missions/types";
import { ImpactStyle, runImpact } from "@/lib/native/haptics";

function formatElapsed(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function ConfidenceButton({
  active,
  label,
  note,
  onClick
}: {
  active: boolean;
  label: string;
  note: string;
  onClick: () => void;
}) {
  return (
    <button
      className={`rounded-[1.35rem] border px-4 py-3 text-left transition ${
        active ? "border-reef bg-reef/10 text-ink shadow-sm" : "border-ink/10 bg-white text-ink/65"
      }`}
      onClick={onClick}
      type="button"
    >
      <div className="font-display text-lg text-ink">{label}</div>
      <div className="mt-1 text-xs leading-5">{note}</div>
    </button>
  );
}

function OptionCard({
  active,
  label,
  body,
  onClick
}: {
  active: boolean;
  label: string;
  body: string;
  onClick: () => void;
}) {
  return (
    <button
      className={`w-full rounded-[1.5rem] border px-4 py-4 text-left transition ${
        active ? "border-current bg-current/10 text-ink shadow-sm" : "border-ink/10 bg-white/85 text-ink"
      }`}
      onClick={onClick}
      type="button"
    >
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 flex h-7 w-7 items-center justify-center rounded-full text-sm ${
            active ? "bg-current text-white" : "bg-ink/5 text-ink/65"
          }`}
        >
          {label}
        </div>
        <div className="flex-1 text-sm leading-7">{body}</div>
      </div>
    </button>
  );
}

type GuideStep = {
  title: string;
  body: string;
};

function containsAny(text: string, keywords: string[]) {
  const lowered = text.toLowerCase();
  return keywords.some((keyword) => lowered.includes(keyword.toLowerCase()));
}

function splitSentences(text: string) {
  return text
    .split(/(?<=[。！？!?])/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function answerLead(index: number) {
  if (index === 0) {
    return "最初に";
  }

  if (index === 1) {
    return "次に";
  }

  return "最後に";
}

function buildProblemGuide(mission: LearningMission) {
  const scenarioSentences = splitSentences(mission.scenarioBody);
  const requiredTerms = mission.vocabulary.filter((entry) => entry.isRequired).slice(0, 4);
  const text = `${mission.title} ${mission.scenarioBody} ${mission.canonicalAnswer} ${mission.whyItMatters}`;

  const contextSummary =
    scenarioSentences[0] ??
    "どの端末が、どの通信先へ、どの条件でつながらないかを最初に短く整理します。";
  const scopeSummary =
    scenarioSentences.find((sentence) =>
      containsAny(sentence, ["だけ", "一部", "特定", "VLAN", "ユーザー", "端末", "だけが"])
    ) ?? "影響範囲が一部なのか全体なのかを先に分けて考えます。";

  const steps: GuideStep[] = [
    {
      title: "症状を一文で言い換える",
      body: `${contextSummary} 誰が困っているのか、どこまで通信できてどこから先が失敗するのかを先にそろえます。`
    },
    {
      title: "影響範囲を絞る",
      body: `${scopeSummary} 一部だけ落ちているなら、共通設定や特定セグメントの設定を先に疑います。`
    }
  ];

  if (containsAny(text, ["vlan", "trunk", "access"])) {
    steps.push({
      title: "VLAN とポート設定を見る",
      body: "対象端末の access VLAN、上流への trunk、allowed VLAN、native VLAN の順で確認します。"
    });
  }

  if (containsAny(text, ["ip", "gateway", "dhcp", "subnet"])) {
    steps.push({
      title: "IP の前提を崩していないか確認する",
      body: "IP アドレス、サブネット、デフォルトゲートウェイ、DHCP の配布内容を確認します。"
    });
  }

  if (containsAny(text, ["acl", "permit", "deny", "filter"])) {
    steps.push({
      title: "最後に ACL で止まっていないか見る",
      body: "レイヤー2とレイヤー3の前提が合っているなら、最後に ACL の許可・拒否を確認します。"
    });
  }

  const answerOutline = steps.slice(0, 3).map((step, index) => `${answerLead(index)}、${step.body}`);
  const answerDraft = [
    "回答メモ",
    ...answerOutline.map((line) => `- ${line}`),
    "- 影響範囲を短く添えて、なぜその順で確認するかを書きます。"
  ].join("\n");

  return {
    contextSummary,
    scopeSummary,
    steps,
    requiredTerms,
    answerOutline,
    answerDraft
  };
}

function VocabularySheet({
  entry,
  onClose
}: {
  entry: MissionVocabularyCard | null;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {entry ? (
        <>
          <motion.button
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-40 bg-ink/35"
            initial={{ opacity: 0 }}
            onClick={onClose}
            type="button"
          />
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="safe-bottom fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-md px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]"
            initial={{ opacity: 0, y: 40 }}
          >
            <div className="rounded-[2rem] border border-white/80 bg-white p-5 shadow-float">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">用語メモ</div>
                  <div className="mt-2 font-display text-[1.55rem] text-ink">{entry.label}</div>
                </div>
                <button
                  className="rounded-full bg-ink/5 p-2 text-ink"
                  onClick={onClose}
                  type="button"
                >
                  <X size={16} />
                </button>
              </div>

              <p className="mt-4 text-sm leading-7 text-ink/76">{entry.definition}</p>

              {entry.examTips ? (
                <div className="mt-4 rounded-[1.35rem] bg-ink/5 px-4 py-4 text-sm leading-7 text-ink/72">
                  <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">試験ポイント</div>
                  <div className="mt-2">{entry.examTips}</div>
                </div>
              ) : null}
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}

export function LearningShell() {
  const searchParams = useSearchParams();
  const requestedMissionId = searchParams.get("mission");

  return (
    <AuthGate loadingLabel="学習セッションを開いています" loadingNote="いま取り組む問題を準備しています。">
      {({ user, profile, signOut }) => {
        const displayName = profile?.display_name || user.email?.split("@")[0] || "Learner";

        return (
          <LearningWorkspace
            requestedMissionId={requestedMissionId}
            signOut={signOut}
            userId={user.id}
            userLabel={displayName}
          />
        );
      }}
    </AuthGate>
  );
}

function LearningWorkspace({
  requestedMissionId,
  signOut,
  userId,
  userLabel
}: {
  requestedMissionId: string | null;
  signOut: () => Promise<void>;
  userId: string;
  userLabel: string;
}) {
  const { mission, isLoading, reloadMission } = useLearningMission(requestedMissionId);
  const { syncNotifications } = useReviewNotifications();
  const { progress, completeFoundation } = useFoundationProgress(userId);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [answerText, setAnswerText] = useState("");
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);
  const [confidenceLevel, setConfidenceLevel] = useState(2);
  const [selfScore, setSelfScore] = useState(65);
  const [takeaway, setTakeaway] = useState("");
  const [selectedVocabularyId, setSelectedVocabularyId] = useState<string | null>(null);
  const [gradeResult, setGradeResult] = useState<GradeAnswerResponse | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedAnswerId, setSavedAnswerId] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState(() => new Date().toISOString());
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    setAnswerText("");
    setSelectedOptionIds([]);
    setConfidenceLevel(2);
    setSelfScore(65);
    setTakeaway("");
    setSelectedVocabularyId(null);
    setGradeResult(null);
    setSubmitError(null);
    setSavedAnswerId(null);
    setStartedAt(new Date().toISOString());
    setElapsedSec(0);
  }, [mission.id]);

  useEffect(() => {
    if (gradeResult) {
      return;
    }

    const timer = window.setInterval(() => {
      setElapsedSec(Math.max(0, Math.round((Date.now() - new Date(startedAt).getTime()) / 1000)));
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [gradeResult, startedAt]);

  const selectedVocabulary =
    mission.vocabulary.find((entry) => entry.vocabularyId === selectedVocabularyId) ?? null;
  const foundationLessons = getFoundationModules(deriveMissionFoundationIds(mission));
  const pendingFoundations = foundationLessons.filter((lesson) => !progress[lesson.id]);
  const activeFoundation = pendingFoundations[0] ?? null;
  const canOpenMission = pendingFoundations.length === 0;
  const guide = buildProblemGuide(mission);

  function toggleOption(optionId: string) {
    setSelectedOptionIds((current) =>
      current.includes(optionId) ? current.filter((item) => item !== optionId) : [...current, optionId]
    );
  }

  function fillAnswerDraft() {
    setAnswerText((current) =>
      current.includes(guide.answerDraft)
        ? current
        : current.trim()
          ? `${current}\n\n${guide.answerDraft}`
          : guide.answerDraft
    );
  }

  function resetAttempt() {
    setAnswerText("");
    setSelectedOptionIds([]);
    setConfidenceLevel(2);
    setSelfScore(65);
    setTakeaway("");
    setGradeResult(null);
    setSubmitError(null);
    setSavedAnswerId(null);
    setStartedAt(new Date().toISOString());
    setElapsedSec(0);
  }

  async function handleLoadAnother() {
    resetAttempt();
    reloadMission();
  }

  async function submitAnswer() {
    if (!answerText.trim() && selectedOptionIds.length === 0) {
      setSubmitError("まずは考えを書いてください。選択肢だけでも大丈夫です。");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const result = await gradeAnswer({
        answerId: savedAnswerId ?? undefined,
        missionId: mission.id,
        answerText,
        selectedOptionIds,
        confidenceLevel,
        selfScore,
        timeTakenSec: elapsedSec,
        pausedMs: 0,
        startedAt
      });

      setGradeResult(result);
      setSavedAnswerId(result.answerId);
      applyLearningDashboardUpdate({
        userId,
        mission,
        result
      });

      if (result.isCorrect) {
        await runImpact(ImpactStyle.Light);
      }

      if (result.finalScore >= 85) {
        await runImpact(ImpactStyle.Heavy);
      }

      void syncNotifications();
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "採点に失敗しました。`grade-answer` Function の設定を確認してください。"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <main className="safe-top safe-bottom safe-x mx-auto flex min-h-screen w-full max-w-md flex-col gap-5 pb-[calc(8.5rem+env(safe-area-inset-bottom))]">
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
            <div className="rounded-[2.2rem] border border-white/78 bg-white/72 px-5 py-6 shadow-float backdrop-blur-xl">
              <div className="text-[0.65rem] uppercase tracking-[0.3em] text-ink/42">Learning</div>
              <h1 className="mt-3 font-display text-[2.2rem] leading-[0.98] tracking-tight text-ink">
                基礎から実践へ
              </h1>
              <p className="mt-4 text-sm leading-7 text-ink/68">
                いきなり答えるのではなく、前提を確認してから問題へ進みます。順番が分かれば、実務でも再現しやすくなります。
              </p>
            </div>

            <div className="w-full rounded-[1.6rem] border border-white/70 bg-white/80 px-4 py-3 shadow-panel sm:w-auto sm:min-w-[8.5rem] sm:text-right">
              <div className="text-[0.65rem] uppercase tracking-[0.24em] text-ink/45">Timer</div>
              <div className="mt-2 flex items-end justify-between gap-3 sm:block">
                <div className="font-display text-2xl text-ink">{formatElapsed(elapsedSec)}</div>
                <div className="text-xs text-ink/50 sm:mt-1">
                  目安 {Math.max(1, Math.round(mission.estimatedTimeSec / 60))}分
                </div>
              </div>
            </div>
          </div>
        </section>

        <LearningShortcutStrip />

        <FoundationJourney
          activeLesson={activeFoundation}
          answerOutline={guide.answerOutline}
          canOpenMission={canOpenMission}
          lessons={foundationLessons}
          onCompleteLesson={completeFoundation}
          progress={progress}
          vocabulary={mission.vocabulary}
        />

        {!canOpenMission ? (
          <section className="rounded-[2rem] border border-dashed border-ink/15 bg-white/70 px-5 py-6 shadow-panel">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-ink/5 p-3 text-ink">
                <LockKeyhole size={18} />
              </div>
              <div>
                <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">このあとに出る問題</div>
                <div className="mt-1 font-display text-[1.55rem] text-ink">{mission.title}</div>
              </div>
            </div>
            <p className="mt-4 text-sm leading-7 text-ink/72">{mission.scenarioBody}</p>
          </section>
        ) : (
          <>
            <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
              <div className="flex flex-wrap gap-2 text-xs text-ink/55">
                <span className="rounded-full bg-ink/5 px-3 py-1">{mission.domainLabel}</span>
                <span className="rounded-full bg-ink/5 px-3 py-1">Lv.{mission.difficultyLevel}</span>
                <span className="rounded-full bg-ink/5 px-3 py-1">
                  <span className="inline-flex items-center gap-1">
                    <Clock3 size={12} />
                    {Math.max(1, Math.round(mission.estimatedTimeSec / 60))}分
                  </span>
                </span>
                {isLoading ? <span className="rounded-full bg-gold/25 px-3 py-1 text-ink">読み込み中</span> : null}
              </div>

              <div className="mt-4 text-[0.72rem] tracking-[0.12em] text-ink/42">実践問題</div>
              <h2 className="mt-3 font-display text-[1.8rem] leading-tight text-ink">{mission.title}</h2>
              <p className="mt-4 text-sm leading-7 text-ink/72">{mission.scenarioBody}</p>
            </section>

            <section className="rounded-[2rem] border border-ink/10 bg-ink px-5 py-6 text-white shadow-panel">
              <div className="flex items-start gap-3">
                <div className="rounded-2xl bg-white/10 p-3 text-gold">
                  <Sparkles size={18} />
                </div>
                <div>
                  <div className="text-[0.72rem] tracking-[0.12em] text-white/48">確認の流れ</div>
                  <div className="mt-1 font-display text-[1.5rem]">こういう順で見ていく</div>
                </div>
              </div>

              <div className="mt-4 rounded-[1.45rem] bg-white/8 px-4 py-4 text-sm leading-7 text-white/85">
                {guide.contextSummary}
              </div>

              <div className="mt-4 grid gap-3">
                {guide.steps.map((step, index) => (
                  <div key={step.title} className="rounded-[1.3rem] bg-white/8 px-4 py-4">
                    <div className="flex items-center gap-2 text-[0.72rem] tracking-[0.12em] text-white/55">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold/35 text-ink">
                        {index + 1}
                      </span>
                      <span>{step.title}</span>
                    </div>
                    <div className="mt-3 text-sm leading-7 text-white/88">{step.body}</div>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-[1.35rem] bg-white/8 px-4 py-4">
                <div className="text-[0.72rem] tracking-[0.12em] text-white/48">答える前の整理</div>
                <div className="mt-3 grid gap-2">
                  {guide.answerOutline.map((line) => (
                    <div key={line} className="rounded-[1.1rem] bg-white/85 px-3 py-3 text-sm leading-6 text-ink">
                      {line}
                    </div>
                  ))}
                </div>
                <button
                  className="mt-4 inline-flex items-center rounded-full bg-white px-4 py-3 text-sm text-ink shadow-sm"
                  onClick={fillAnswerDraft}
                  type="button"
                >
                  回答欄に下書きを入れる
                </button>
              </div>
            </section>

            <section className="rounded-[2rem] border border-ink/10 bg-white/88 px-5 py-6 shadow-panel">
              <div className="flex items-start gap-3">
                <div className="rounded-2xl bg-ink/5 p-3 text-ink">
                  <BookOpenText size={18} />
                </div>
                <div>
                  <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">用語とヒント</div>
                  <div className="mt-1 font-display text-[1.5rem] text-ink">必要な言葉を先に確認する</div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {mission.vocabulary.map((entry) => (
                  <button
                    key={entry.vocabularyId}
                    className={`rounded-full px-3 py-2 text-sm transition ${
                      entry.isRequired ? "bg-gold/20 text-ink" : "bg-ink/5 text-ink/70"
                    }`}
                    onClick={() => setSelectedVocabularyId(entry.vocabularyId)}
                    type="button"
                  >
                    {entry.label}
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-[2rem] border border-ink/10 bg-white/88 px-5 py-6 shadow-panel">
              <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">自分の答え</div>
              <h3 className="mt-2 font-display text-[1.55rem] text-ink">まずは自分の言葉で書く</h3>

              <label className="mt-4 block">
                <span className="text-xs uppercase tracking-[0.26em] text-ink/45">Answer</span>
                <textarea
                  className="mt-2 min-h-44 w-full rounded-[1.5rem] border border-ink/10 bg-white px-4 py-4 text-sm leading-7 text-ink outline-none transition focus:border-reef"
                  onChange={(event) => setAnswerText(event.target.value)}
                  placeholder="最初にどこを見るか、なぜそこを見るか、次に何を確認するかの順で書いてみてください。"
                  value={answerText}
                />
              </label>

              {mission.options.length > 0 ? (
                <div className="mt-5">
                  <div className="text-xs uppercase tracking-[0.26em] text-ink/45">Choice Check</div>
                  <div className="mt-3 grid gap-3">
                    {mission.options.map((option) => (
                      <OptionCard
                        active={selectedOptionIds.includes(option.id)}
                        body={option.body}
                        key={option.id}
                        label={option.label}
                        onClick={() => toggleOption(option.id)}
                      />
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="mt-5 grid gap-5">
                <div>
                  <div className="text-xs uppercase tracking-[0.26em] text-ink/45">Confidence</div>
                  <div className="mt-3 grid grid-cols-3 gap-3">
                    <ConfidenceButton
                      active={confidenceLevel === 1}
                      label="Low"
                      note="まだ順番に自信がない"
                      onClick={() => setConfidenceLevel(1)}
                    />
                    <ConfidenceButton
                      active={confidenceLevel === 2}
                      label="Mid"
                      note="だいたい考えられる"
                      onClick={() => setConfidenceLevel(2)}
                    />
                    <ConfidenceButton
                      active={confidenceLevel === 3}
                      label="High"
                      note="理由まで説明できる"
                      onClick={() => setConfidenceLevel(3)}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs uppercase tracking-[0.26em] text-ink/45">
                    <span>Self Score</span>
                    <span>{selfScore} / 100</span>
                  </div>
                  <input
                    className="mt-3 h-2 w-full accent-[#4f8cff]"
                    max="100"
                    min="0"
                    onChange={(event) => setSelfScore(Number(event.target.value))}
                    step="5"
                    type="range"
                    value={selfScore}
                  />
                </div>

                <label className="grid gap-2">
                  <span className="text-xs uppercase tracking-[0.26em] text-ink/45">Takeaway</span>
                  <textarea
                    className="min-h-24 rounded-[1.4rem] border border-ink/10 bg-white px-4 py-4 text-sm leading-7 text-ink outline-none transition focus:border-reef"
                    onChange={(event) => setTakeaway(event.target.value)}
                    placeholder="今学んだ確認の順番を一行でまとめてみましょう。"
                    value={takeaway}
                  />
                </label>
              </div>

              {submitError ? (
                <div className="mt-5 rounded-[1.4rem] border border-rose/15 bg-rose/10 px-4 py-4 text-sm leading-6 text-rose">
                  {submitError}
                </div>
              ) : null}
            </section>

            {gradeResult ? (
              <>
                <section className="rounded-[2rem] border border-white/78 bg-white/90 px-5 py-6 shadow-panel">
                  <div className="flex items-start gap-3">
                    <div className="rounded-2xl bg-reef/10 p-3 text-reef">
                      <CheckCircle2 size={18} />
                    </div>
                    <div>
                      <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">採点結果</div>
                      <div className="mt-1 font-display text-[1.6rem] text-ink">
                        {gradeResult.finalScore} / 100
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-[1.25rem] bg-ink/5 px-4 py-4">
                      <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">Deterministic</div>
                      <div className="mt-2 font-display text-2xl text-ink">{gradeResult.deterministicScore}</div>
                    </div>
                    <div className="rounded-[1.25rem] bg-ink/5 px-4 py-4">
                      <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">AI</div>
                      <div className="mt-2 font-display text-2xl text-ink">{gradeResult.aiScore}</div>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-7 text-ink/74">{gradeResult.reasoningSummary}</p>
                </section>

                <section className="grid gap-4">
                  <div className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
                    <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">正解の流れ</div>
                    <div className="mt-3 grid gap-2">
                      {gradeResult.logicPath.map((step) => (
                        <div key={step} className="rounded-[1.2rem] bg-ink/5 px-3 py-3 text-sm leading-6 text-ink/74">
                          {step}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
                    <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">良かった点</div>
                    <div className="mt-3 grid gap-2">
                      {gradeResult.strengths.map((item) => (
                        <div key={item} className="rounded-[1.2rem] bg-reef/10 px-3 py-3 text-sm leading-6 text-ink/74">
                          {item}
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 text-[0.72rem] tracking-[0.12em] text-ink/42">次に直す点</div>
                    <div className="mt-3 grid gap-2">
                      {gradeResult.gaps.map((item) => (
                        <div key={item} className="rounded-[1.2rem] bg-gold/18 px-3 py-3 text-sm leading-6 text-ink/74">
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
                    <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">Why it matters</div>
                    <p className="mt-3 text-sm leading-7 text-ink/74">{gradeResult.whyItMatters}</p>
                    <div className="mt-5 text-[0.72rem] tracking-[0.12em] text-ink/42">次の一手</div>
                    <p className="mt-3 text-sm leading-7 text-ink/74">{gradeResult.nextStep}</p>
                  </div>

                  {gradeResult.recommendedReviews.length > 0 ? (
                    <section className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
                      <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">復習キュー</div>
                      <div className="mt-3 grid gap-2">
                        {gradeResult.recommendedReviews.map((review) => (
                          <div
                            key={`${review.vocabularyId}-${review.reviewType}`}
                            className="rounded-[1.2rem] bg-ink/5 px-3 py-3 text-sm leading-6 text-ink/74"
                          >
                            {review.label} を {review.dueInDays} 日後に {review.reviewType === "quick_quiz" ? "10秒クイズ" : "復習"} へ回します。
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null}

                  <ReviewNotificationPanel variant="compact" />
                </section>
              </>
            ) : null}
          </>
        )}
      </main>

      <div className="app-bottom-bar safe-bottom fixed inset-x-0 bottom-0 mx-auto w-full max-w-md px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="rounded-[2rem] border border-white/80 bg-white/88 p-3 shadow-float backdrop-blur-xl">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              className="inline-flex min-h-[4.25rem] items-center justify-center gap-2 rounded-[1.4rem] border border-ink/10 bg-white px-4 py-3 text-sm text-ink"
              onClick={() => {
                void (gradeResult ? resetAttempt() : handleLoadAnother());
              }}
              type="button"
            >
              <RefreshCcw size={16} />
              {gradeResult ? "もう一度" : "別の問題"}
            </button>

            <button
              className={`inline-flex min-h-[4.25rem] items-center justify-center gap-2 rounded-[1.4rem] px-4 py-3 text-sm shadow-sm ${
                canOpenMission ? "bg-ink text-white" : "bg-ink/20 text-ink/45"
              }`}
              disabled={isSubmitting || !canOpenMission}
              onClick={() => {
                if (gradeResult) {
                  void handleLoadAnother();
                  return;
                }

                void submitAnswer();
              }}
              type="button"
            >
              <Send size={16} />
              {gradeResult ? "次の問題" : isSubmitting ? "採点中..." : canOpenMission ? "採点する" : "先に基礎を完了"}
            </button>
          </div>
        </div>
      </div>

      <VocabularySheet entry={selectedVocabulary} onClose={() => setSelectedVocabularyId(null)} />
      <AppTabBar />
    </>
  );
}
