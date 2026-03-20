"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Flag, ShieldCheck, Target } from "lucide-react";
import { AuthGate } from "@/components/auth/auth-gate";
import { AppTabBar } from "@/components/navigation/app-tab-bar";
import { fetchExamSessionDetail } from "@/lib/exam/detail";
import type { ExamSessionDetail } from "@/lib/exam/types";

function formatDateTime(value: string | null) {
  if (!value) {
    return "--";
  }

  return new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function formatStatus(status: ExamSessionDetail["status"]) {
  if (status === "submitted") {
    return "提出完了";
  }

  if (status === "abandoned") {
    return "中断";
  }

  return "進行中";
}

function formatTimer(totalSeconds: number | null) {
  if (typeof totalSeconds !== "number") {
    return "--";
  }

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function formatItemState(item: ExamSessionDetail["items"][number]) {
  const hasContent = item.answerText.trim().length > 0 || item.selectedOptionIds.length > 0;

  if (!hasContent) {
    return "未回答";
  }

  return item.isCorrect ? "正解" : "要再挑戦";
}

export function ExamDetailShell() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session");

  return (
    <AuthGate loadingLabel="試験分析を開いています" loadingNote="設問ごとの結果と解説を読み込んでいます">
      {({ user }) => <ExamDetailWorkspace sessionId={sessionId} userId={user.id} />}
    </AuthGate>
  );
}

function ExamDetailWorkspace({
  userId,
  sessionId
}: {
  userId: string;
  sessionId: string | null;
}) {
  const [detail, setDetail] = useState<ExamSessionDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadDetail() {
      if (!sessionId) {
        setError("表示する試験セッションが見つかりません。");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const nextDetail = await fetchExamSessionDetail(userId, sessionId);

        if (cancelled) {
          return;
        }

        setDetail(nextDetail);
      } catch (nextError) {
        if (cancelled) {
          return;
        }

        setError(nextError instanceof Error ? nextError.message : "試験分析の読み込みに失敗しました。");
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadDetail();

    return () => {
      cancelled = true;
    };
  }, [sessionId, userId]);

  return (
    <main className="safe-top safe-bottom safe-x mx-auto flex min-h-screen w-full max-w-md flex-col pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <div className="flex items-center justify-between">
        <Link
          className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/80 px-4 py-2 text-sm text-ink shadow-sm"
          href="/exam/history"
        >
          <ArrowLeft size={16} />
          履歴へ
        </Link>
      </div>

      {isLoading ? (
        <section className="mt-6 rounded-[2rem] border border-white/75 bg-white/88 px-5 py-5 text-sm text-ink/68 shadow-float">
          試験分析を読み込んでいます。
        </section>
      ) : null}

      {error ? (
        <section className="mt-6 rounded-[2rem] border border-rose/20 bg-rose/10 px-5 py-5 text-sm leading-7 text-rose shadow-float">
          {error}
        </section>
      ) : null}

      {!isLoading && !error && detail ? (
        <>
          <section className="mt-6 rounded-[2rem] border border-white/75 bg-white/90 px-5 py-5 shadow-float">
            <div className="text-[0.65rem] uppercase tracking-[0.26em] text-ink/45">Exam Analysis</div>
            <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
              <div>
                <h1 className="font-display text-5xl text-ink">{detail.score ?? "--"}</h1>
                <p className="mt-2 text-sm text-ink/62">
                  {detail.mode === "timed" ? "Timed" : "Explain"} / {formatStatus(detail.status)}
                </p>
              </div>
              <div className="rounded-[1.5rem] bg-ink px-4 py-3 text-right text-white">
                <div className="text-[0.65rem] uppercase tracking-[0.24em] text-white/55">Started</div>
                <div className="mt-2 text-sm">{formatDateTime(detail.startedAt)}</div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-[1.3rem] bg-ink/5 px-3 py-3">
                <div className="text-xs uppercase tracking-[0.2em] text-ink/45">Answered</div>
                <div className="mt-2 font-display text-2xl text-ink">{detail.answeredCount}</div>
              </div>
              <div className="rounded-[1.3rem] bg-ink/5 px-3 py-3">
                <div className="text-xs uppercase tracking-[0.2em] text-ink/45">Correct</div>
                <div className="mt-2 font-display text-2xl text-ink">{detail.correctCount}</div>
              </div>
              <div className="rounded-[1.3rem] bg-ink/5 px-3 py-3">
                <div className="text-xs uppercase tracking-[0.2em] text-ink/45">Confidence</div>
                <div className="mt-2 text-sm text-ink">{detail.averageConfidence ?? "--"}</div>
              </div>
              <div className="rounded-[1.3rem] bg-ink/5 px-3 py-3">
                <div className="text-xs uppercase tracking-[0.2em] text-ink/45">Avg Time</div>
                <div className="mt-2 text-sm text-ink">{formatTimer(detail.averageTimeSec)}</div>
              </div>
            </div>
          </section>

          <section className="mt-5 rounded-[2rem] border border-white/75 bg-white/88 px-5 py-5 shadow-panel">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-reef/10 p-3 text-reef">
                <Target size={18} />
              </div>
              <div>
                <div className="text-[0.65rem] uppercase tracking-[0.26em] text-ink/45">Domain Breakdown</div>
                <div className="mt-1 font-display text-2xl text-ink">ドメインごとの正答率</div>
              </div>
            </div>
            <div className="mt-4 grid gap-3">
              {detail.domainBreakdown.map((domain) => {
                const percentage =
                  domain.answeredCount > 0 ? Math.round((domain.correctCount / domain.answeredCount) * 100) : 0;

                return (
                  <div key={domain.label} className="rounded-[1.5rem] bg-ink/5 px-4 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="font-display text-lg text-ink">{domain.label}</div>
                      <div className="text-sm text-ink/62">
                        {domain.correctCount}/{domain.answeredCount} 正解
                      </div>
                    </div>
                    <div className="mt-3 h-2 rounded-full bg-white">
                      <div className="h-2 rounded-full bg-[#4f8cff]" style={{ width: `${Math.max(8, percentage)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="mt-5 rounded-[2rem] border border-white/75 bg-white/88 px-5 py-5 shadow-panel">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-gold/20 p-3 text-ink">
                <ShieldCheck size={18} />
              </div>
              <div>
                <div className="text-[0.65rem] uppercase tracking-[0.26em] text-ink/45">Question Review</div>
                <div className="mt-1 font-display text-2xl text-ink">設問ごとの振り返り</div>
              </div>
            </div>
            <div className="mt-4 grid gap-4">
              {detail.items.map((item) => (
                <div key={item.itemId} className="rounded-[1.7rem] border border-ink/10 bg-white px-4 py-4 shadow-sm">
                  <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
                    <div>
                      <div className="text-[0.65rem] uppercase tracking-[0.22em] text-ink/45">
                        Q{item.displayOrder} / {item.domainLabel}
                      </div>
                      <div className="mt-2 font-display text-xl text-ink">{item.title}</div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                      {item.flagged ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-gold/20 px-3 py-1 text-xs text-ink">
                          <Flag size={12} />
                          Flag
                        </span>
                      ) : null}
                      <span className="rounded-full bg-ink/5 px-3 py-1 text-xs text-ink">{formatItemState(item)}</span>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-[1.2rem] bg-ink/5 px-3 py-3">
                      <div className="text-xs uppercase tracking-[0.18em] text-ink/45">AI Score</div>
                      <div className="mt-2 text-sm text-ink">{item.aiScore ?? "--"}</div>
                    </div>
                    <div className="rounded-[1.2rem] bg-ink/5 px-3 py-3">
                      <div className="text-xs uppercase tracking-[0.18em] text-ink/45">Time</div>
                      <div className="mt-2 text-sm text-ink">{formatTimer(item.timeTakenSec)}</div>
                    </div>
                    <div className="col-span-2 rounded-[1.2rem] bg-ink/5 px-3 py-3">
                      <div className="text-xs uppercase tracking-[0.18em] text-ink/45">Confidence</div>
                      <div className="mt-2 text-sm text-ink">{item.confidenceLevel ?? "--"}</div>
                    </div>
                  </div>

                  {item.answerText.trim() ? (
                    <div className="mt-4 rounded-[1.3rem] bg-ink/5 px-4 py-4">
                      <div className="text-[0.65rem] uppercase tracking-[0.22em] text-ink/45">Your Answer</div>
                      <p className="mt-3 text-sm leading-7 text-ink/72">{item.answerText}</p>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-[1.3rem] bg-rose/10 px-4 py-4 text-sm text-rose">未回答のまま提出されています。</div>
                  )}

                  <div className="mt-4 rounded-[1.3rem] bg-reef/10 px-4 py-4">
                    <div className="text-[0.65rem] uppercase tracking-[0.22em] text-ink/45">Reasoning Summary</div>
                    <p className="mt-3 text-sm leading-7 text-ink/72">{item.reasoningSummary}</p>
                  </div>

                  {item.logicPath.length > 0 ? (
                    <div className="mt-4 grid gap-2">
                      {item.logicPath.map((step) => (
                        <div key={step} className="rounded-[1.2rem] bg-white/90 px-3 py-3 text-sm text-ink/72">
                          {step}
                        </div>
                      ))}
                    </div>
                  ) : null}

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[1.3rem] bg-white/85 px-4 py-4">
                      <div className="text-[0.65rem] uppercase tracking-[0.22em] text-ink/45">Strengths</div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {item.strengths.length > 0 ? (
                          item.strengths.map((strength) => (
                            <span key={strength} className="rounded-full bg-reef/10 px-3 py-2 text-sm text-ink">
                              {strength}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-ink/55">今回は明確な強みメモはありません。</span>
                        )}
                      </div>
                    </div>
                    <div className="rounded-[1.3rem] bg-white/85 px-4 py-4">
                      <div className="text-[0.65rem] uppercase tracking-[0.22em] text-ink/45">Gaps</div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {item.gaps.length > 0 ? (
                          item.gaps.map((gap) => (
                            <span key={gap} className="rounded-full bg-rose/10 px-3 py-2 text-sm text-ink">
                              {gap}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-ink/55">大きな抜けは見えていません。</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 rounded-[1.3rem] bg-gold/20 px-4 py-4 text-sm leading-7 text-ink">
                    次の一手: {item.nextStep}
                  </div>

                  <div className="mt-4 rounded-[1.3rem] bg-ink px-4 py-4 text-sm leading-7 text-white">
                    <div className="text-[0.65rem] uppercase tracking-[0.22em] text-white/55">Reference Answer</div>
                    <p className="mt-3 text-white/78">{item.canonicalAnswer}</p>
                    <p className="mt-3 text-white/62">{item.whyItMatters}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : null}
      <AppTabBar />
    </main>
  );
}
