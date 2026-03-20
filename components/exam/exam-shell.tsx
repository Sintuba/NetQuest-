"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { ExamActiveScreen } from "@/components/exam/exam-active-screen";
import { ExamSetupScreen } from "@/components/exam/exam-setup-screen";
import { ExamSummaryScreen } from "@/components/exam/exam-summary-screen";
import { useReviewNotifications } from "@/components/providers/review-notifications-provider";
import { gradeAnswer } from "@/lib/ai/grade-answer";
import type { GradeAnswerResponse } from "@/lib/ai/types";
import { applyExamDashboardUpdate } from "@/lib/dashboard/optimistic";
import { clearExamDraft, loadExamDraft, saveExamDraft } from "@/lib/exam/draft";
import { fetchExamHistory } from "@/lib/exam/history";
import { gradeExamAnswerLocally } from "@/lib/exam/local-grade";
import { abandonExamSession, finalizeExamSession, initializeExamSession } from "@/lib/exam/session";
import type {
  ExamDraft,
  ExamHistoryEntry,
  ExamMode,
  ExamQuestionState,
  ExamSummary
} from "@/lib/exam/types";
import { ImpactStyle, runImpact } from "@/lib/native/haptics";

type ExamPhase = "setup" | "starting" | "active" | "submitting" | "complete";

function formatTimer(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function hasAnswer(question: ExamQuestionState) {
  return question.answerText.trim().length > 0 || question.selectedOptionIds.length > 0;
}

export function ExamShell() {
  return (
    <AuthGate loadingLabel="試験モードを開いています" loadingNote="途中のセッションと最近の結果を確認しています">
      {({ user }) => <ExamWorkspace userId={user.id} />}
    </AuthGate>
  );
}

function ExamWorkspace({ userId }: { userId: string }) {
  const { syncNotifications } = useReviewNotifications();
  const [phase, setPhase] = useState<ExamPhase>("setup");
  const [mode, setMode] = useState<ExamMode>("timed");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<ExamQuestionState[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [durationSec, setDurationSec] = useState<number | null>(null);
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [remainingSec, setRemainingSec] = useState<number | null>(null);
  const [message, setMessage] = useState("90分タイマーの本番モードを選んで、今の時間配分感覚を静かに測れます。");
  const [summary, setSummary] = useState<ExamSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isReviewingCurrent, setIsReviewingCurrent] = useState(false);
  const [resumeDraft, setResumeDraft] = useState<ExamDraft | null>(null);
  const [historyEntries, setHistoryEntries] = useState<ExamHistoryEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const deadlineAtRef = useRef<number | null>(null);
  const questionStartedAtRef = useRef<number | null>(null);
  const questionsRef = useRef<ExamQuestionState[]>([]);
  const autoSubmitTriggeredRef = useRef(false);

  useEffect(() => {
    questionsRef.current = questions;
  }, [questions]);

  useEffect(() => {
    if (phase !== "setup" && phase !== "complete") {
      return;
    }

    setResumeDraft(loadExamDraft(userId));

    let cancelled = false;

    async function loadHistory() {
      setHistoryLoading(true);
      const nextEntries = await fetchExamHistory(userId, 4);

      if (cancelled) {
        return;
      }

      setHistoryEntries(nextEntries);
      setHistoryLoading(false);
    }

    void loadHistory();

    return () => {
      cancelled = true;
    };
  }, [phase, userId]);

  useEffect(() => {
    if (phase !== "active" && phase !== "submitting") {
      return;
    }

    saveExamDraft(userId, {
      sessionId,
      mode,
      startedAt,
      durationSec,
      deadlineAt: deadlineAtRef.current,
      currentIndex,
      message,
      questions,
      savedAt: new Date().toISOString()
    });
  }, [currentIndex, durationSec, message, mode, phase, questions, sessionId, startedAt, userId]);

  useEffect(() => {
    if (phase !== "active" || mode !== "timed" || !deadlineAtRef.current) {
      return;
    }

    const timer = window.setInterval(() => {
      if (!deadlineAtRef.current) {
        return;
      }

      const nextRemaining = Math.max(0, Math.ceil((deadlineAtRef.current - Date.now()) / 1000));
      setRemainingSec(nextRemaining);
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [mode, phase]);

  useEffect(() => {
    if (phase === "active" && mode === "timed" && remainingSec === 0 && !autoSubmitTriggeredRef.current) {
      autoSubmitTriggeredRef.current = true;
      void submitExam(true);
    }
  }, [mode, phase, remainingSec]);

  const currentQuestion = questions[currentIndex] ?? null;
  const answeredCount = useMemo(() => questions.filter(hasAnswer).length, [questions]);
  const flaggedCount = useMemo(() => questions.filter((question) => question.flagged).length, [questions]);
  const timerLabel =
    mode === "timed"
      ? formatTimer(remainingSec ?? durationSec ?? 0)
      : formatTimer(questions.reduce((sum, question) => sum + question.timeSpentSec, 0));

  function applyQuestionUpdate(index: number, updater: (question: ExamQuestionState) => ExamQuestionState) {
    setQuestions((current) =>
      current.map((question, questionIndex) => (questionIndex === index ? updater(question) : question))
    );
  }

  function flushQuestionTime(index = currentIndex) {
    const startedAtMs = questionStartedAtRef.current;

    if (startedAtMs === null || index < 0 || index >= questionsRef.current.length) {
      questionStartedAtRef.current = Date.now();
      return questionsRef.current;
    }

    const deltaSec = Math.max(0, Math.round((Date.now() - startedAtMs) / 1000));

    if (deltaSec === 0) {
      questionStartedAtRef.current = Date.now();
      return questionsRef.current;
    }

    const nextQuestions = questionsRef.current.map((question, questionIndex) =>
      questionIndex === index
        ? {
            ...question,
            timeSpentSec: question.timeSpentSec + deltaSec
          }
        : question
    );

    questionsRef.current = nextQuestions;
    setQuestions(nextQuestions);
    questionStartedAtRef.current = Date.now();

    return nextQuestions;
  }

  async function discardSavedDraft(announce = true) {
    if (resumeDraft?.sessionId) {
      await abandonExamSession(resumeDraft.sessionId);
    }

    clearExamDraft(userId);
    setResumeDraft(null);

    if (announce) {
      setMessage("途中の試験を破棄しました。新しいセッションを始められます。");
    }
  }

  function restoreDraft(draft: ExamDraft) {
    if (draft.questions.length === 0) {
      clearExamDraft(userId);
      setResumeDraft(null);
      return;
    }

    autoSubmitTriggeredRef.current = false;
    setPhase("active");
    setMode(draft.mode);
    setSessionId(draft.sessionId);
    setDurationSec(draft.durationSec);
    setStartedAt(draft.startedAt);
    setRemainingSec(draft.deadlineAt ? Math.max(0, Math.ceil((draft.deadlineAt - Date.now()) / 1000)) : null);
    deadlineAtRef.current = draft.deadlineAt;
    questionStartedAtRef.current = Date.now();
    setQuestions(draft.questions);
    setCurrentIndex(Math.min(Math.max(draft.currentIndex, 0), draft.questions.length - 1));
    setMessage("途中の試験を再開しました。前回の続きから進められます。");
    setError(null);
    setSummary(null);
    setResumeDraft(null);
  }

  async function startExam(nextMode: ExamMode) {
    setPhase("starting");
    setMode(nextMode);
    setError(null);
    setSummary(null);
    autoSubmitTriggeredRef.current = false;

    if (resumeDraft) {
      await discardSavedDraft(false);
    }

    try {
      const seed = await initializeExamSession({
        userId,
        mode: nextMode
      });

      setSessionId(seed.sessionId);
      setDurationSec(seed.durationSec);
      setStartedAt(seed.startedAt);
      setRemainingSec(seed.durationSec);
      deadlineAtRef.current = seed.durationSec ? Date.now() + seed.durationSec * 1000 : null;
      questionStartedAtRef.current = Date.now();
      setCurrentIndex(0);
      setQuestions(
        seed.items.map((item) => ({
          itemId: item.itemId,
          displayOrder: item.displayOrder,
          mission: item.mission,
          flagged: false,
          answerId: null,
          answerText: "",
          selectedOptionIds: [],
          confidenceLevel: 2,
          selfScore: 60,
          timeSpentSec: 0,
          result: null
        }))
      );
      setMessage(
        nextMode === "timed"
          ? "90分の本番想定モードです。迷っても一度進み、最後にまとめて振り返りましょう。"
          : "時間無制限です。解説を挟みながら、論理を整えて進められます。"
      );
      setPhase("active");
      await runImpact(ImpactStyle.Medium);
    } catch (nextError) {
      setPhase("setup");
      setError(nextError instanceof Error ? nextError.message : "試験セッションの開始に失敗しました。");
    }
  }

  async function gradeQuestion(question: ExamQuestionState): Promise<GradeAnswerResponse> {
    try {
      return await gradeAnswer({
        answerId: question.answerId ?? undefined,
        missionId: question.mission.id,
        answerText: question.answerText,
        selectedOptionIds: question.selectedOptionIds,
        confidenceLevel: question.confidenceLevel,
        selfScore: question.selfScore,
        timeTakenSec: question.timeSpentSec,
        pausedMs: 0,
        startedAt: startedAt ?? undefined
      });
    } catch {
      return gradeExamAnswerLocally({
        answerId: question.answerId,
        mission: question.mission,
        answerText: question.answerText,
        selectedOptionIds: question.selectedOptionIds,
        confidenceLevel: question.confidenceLevel,
        selfScore: question.selfScore,
        timeTakenSec: question.timeSpentSec
      });
    }
  }

  async function reviewCurrentQuestion() {
    if (!currentQuestion || mode !== "untimed") {
      return null;
    }

    const nextQuestions = flushQuestionTime(currentIndex);
    const nextQuestion = nextQuestions[currentIndex];

    setIsReviewingCurrent(true);
    setError(null);

    try {
      const result = await gradeQuestion(nextQuestion);

      applyQuestionUpdate(currentIndex, (question) => ({
        ...question,
        answerId: result.answerId,
        result
      }));

      if (result.isCorrect) {
        await runImpact(ImpactStyle.Light);
      }

      return result;
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "この設問の採点に失敗しました。");
      return null;
    } finally {
      setIsReviewingCurrent(false);
    }
  }

  async function submitExam(autoSubmitted = false) {
    if (phase === "submitting" || phase === "complete") {
      return;
    }

    const nextQuestions = flushQuestionTime(currentIndex);
    setPhase("submitting");
    setError(null);

    const gradedQuestions = [...nextQuestions];
    const results: GradeAnswerResponse[] = [];

    for (let index = 0; index < gradedQuestions.length; index += 1) {
      const question = gradedQuestions[index];
      const result = question.result ?? (await gradeQuestion(question));
      gradedQuestions[index] = {
        ...question,
        answerId: result.answerId,
        result
      };
      results.push(result);
    }

    const finalScore =
      results.length > 0
        ? Math.round(results.reduce((sum, result) => sum + result.finalScore, 0) / results.length)
        : 0;
    const elapsedSec =
      durationSec && remainingSec !== null
        ? durationSec - remainingSec
        : gradedQuestions.reduce((sum, question) => sum + question.timeSpentSec, 0);

    setQuestions(gradedQuestions);
    questionsRef.current = gradedQuestions;

    await finalizeExamSession({
      sessionId,
      score: finalScore,
      items: gradedQuestions.map((question) => ({
        itemId: question.itemId,
        answerId: question.answerId,
        flagged: question.flagged
      }))
    });

    applyExamDashboardUpdate({
      userId,
      sessionId,
      mode,
      startedAt,
      timedOut: autoSubmitted,
      questions: gradedQuestions
    });
    void syncNotifications();

    clearExamDraft(userId);
    setResumeDraft(null);
    setSummary({
      sessionId,
      mode,
      timedOut: autoSubmitted,
      answeredCount: gradedQuestions.filter(hasAnswer).length,
      correctCount: results.filter((result) => result.isCorrect).length,
      totalQuestions: gradedQuestions.length,
      finalScore,
      elapsedSec,
      results
    });
    setMessage(
      autoSubmitted
        ? "時間切れで提出されました。結果を確認して、次は崩れた部分から立て直しましょう。"
        : "試験セッションを提出しました。結果を確認して次の一手を決めましょう。"
    );
    setPhase("complete");
    await runImpact(ImpactStyle.Heavy);
  }

  if (phase === "setup" || phase === "starting") {
    return (
      <ExamSetupScreen
        error={error}
        historyEntries={historyEntries}
        historyLoading={historyLoading}
        isStarting={phase === "starting"}
        message={message}
        onDiscardDraft={() => void discardSavedDraft()}
        onRestoreDraft={() => {
          if (resumeDraft) {
            restoreDraft(resumeDraft);
          }
        }}
        onStartTimed={() => void startExam("timed")}
        onStartUntimed={() => void startExam("untimed")}
        resumeDraft={resumeDraft}
      />
    );
  }

  if (phase === "complete" && summary) {
    return <ExamSummaryScreen mode={mode} onRetry={() => void startExam(mode)} summary={summary} />;
  }

  return (
    <ExamActiveScreen
      answeredCount={answeredCount}
      currentIndex={currentIndex}
      currentQuestion={currentQuestion}
      error={error}
      flaggedCount={flaggedCount}
      isReviewingCurrent={isReviewingCurrent}
      isSubmitting={phase === "submitting"}
      mode={mode}
      onJumpToQuestion={(index) => {
        flushQuestionTime(currentIndex);
        questionStartedAtRef.current = Date.now();
        setCurrentIndex(index);
      }}
      onPrev={() => {
        flushQuestionTime(currentIndex);
        questionStartedAtRef.current = Date.now();
        setCurrentIndex(Math.max(0, currentIndex - 1));
      }}
      onReviewOrNext={() => {
        if (mode === "untimed") {
          void (async () => {
            const result = currentQuestion?.result ?? (await reviewCurrentQuestion());

            if (result && currentIndex < questions.length - 1) {
              flushQuestionTime(currentIndex);
              questionStartedAtRef.current = Date.now();
              setCurrentIndex(currentIndex + 1);
            }
          })();
          return;
        }

        if (currentIndex < questions.length - 1) {
          flushQuestionTime(currentIndex);
          questionStartedAtRef.current = Date.now();
          setCurrentIndex(currentIndex + 1);
        }
      }}
      onSubmit={() => void submitExam(false)}
      onToggleFlag={() => {
        applyQuestionUpdate(currentIndex, (question) => ({
          ...question,
          flagged: !question.flagged
        }));
        void runImpact(ImpactStyle.Light);
      }}
      onToggleOption={(optionId) =>
        applyQuestionUpdate(currentIndex, (question) => ({
          ...question,
          selectedOptionIds: question.selectedOptionIds.includes(optionId)
            ? question.selectedOptionIds.filter((item) => item !== optionId)
            : [...question.selectedOptionIds, optionId],
          result: null
        }))
      }
      onUpdateAnswerText={(value) =>
        applyQuestionUpdate(currentIndex, (question) => ({
          ...question,
          answerText: value,
          result: null
        }))
      }
      onUpdateConfidence={(value) =>
        applyQuestionUpdate(currentIndex, (question) => ({
          ...question,
          confidenceLevel: value,
          result: null
        }))
      }
      onUpdateSelfScore={(value) =>
        applyQuestionUpdate(currentIndex, (question) => ({
          ...question,
          selfScore: value,
          result: null
        }))
      }
      questions={questions}
      timerLabel={timerLabel}
    />
  );
}
