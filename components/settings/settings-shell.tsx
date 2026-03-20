"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Bell, CalendarDays, CircleCheck, LogOut, Save, UserRound } from "lucide-react";
import { AuthGate } from "@/components/auth/auth-gate";
import { useReviewNotifications } from "@/components/providers/review-notifications-provider";
import { ReviewNotificationPanel } from "@/components/review-notifications/review-notification-panel";
import { DAILY_REMINDER_TIME_LABEL } from "@/lib/native/local-notifications";
import { updateProfile } from "@/lib/profile/update-profile";
import { ImpactStyle, runImpact } from "@/lib/native/haptics";

const levelOptions = [
  { value: 1, label: "Lv.1 基礎固め" },
  { value: 2, label: "Lv.2 理解を広げる" },
  { value: 3, label: "Lv.3 模試で固める" }
] as const;

function ToggleRow({
  label,
  note,
  checked,
  onChange
}: {
  label: string;
  note: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-start justify-between gap-4 rounded-[1.4rem] bg-ink/5 px-4 py-4">
      <div className="min-w-0">
        <div className="font-display text-lg text-ink">{label}</div>
        <div className="mt-1 text-sm leading-6 text-ink/58">{note}</div>
      </div>
      <input
        checked={checked}
        className="mt-1 h-5 w-5 shrink-0 accent-[#4f8cff]"
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
    </label>
  );
}

export function SettingsShell() {
  return (
    <AuthGate loadingLabel="設定を開いています" loadingNote="プロフィールと通知設定を読み込んでいます">
      {({ user, profile, signOut, refreshProfile }) => (
        <SettingsWorkspace
          profile={profile}
          refreshProfile={refreshProfile}
          signOut={signOut}
          userEmail={user.email ?? ""}
          userId={user.id}
        />
      )}
    </AuthGate>
  );
}

function SettingsWorkspace({
  userId,
  userEmail,
  profile,
  refreshProfile,
  signOut
}: {
  userId: string;
  userEmail: string;
  profile: {
    display_name: string | null;
    exam_target_date: string | null;
    current_level: number;
    study_goal_minutes: number;
    daily_notification_enabled: boolean;
    review_notification_enabled: boolean;
  } | null;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}) {
  const { syncNotifications } = useReviewNotifications();
  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [examTargetDate, setExamTargetDate] = useState(profile?.exam_target_date ?? "");
  const [studyGoalMinutes, setStudyGoalMinutes] = useState(String(profile?.study_goal_minutes ?? 20));
  const [currentLevel, setCurrentLevel] = useState(profile?.current_level ?? 1);
  const [dailyNotificationEnabled, setDailyNotificationEnabled] = useState(
    profile?.daily_notification_enabled ?? true
  );
  const [reviewNotificationEnabled, setReviewNotificationEnabled] = useState(
    profile?.review_notification_enabled ?? true
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDisplayName(profile?.display_name ?? "");
    setExamTargetDate(profile?.exam_target_date ?? "");
    setStudyGoalMinutes(String(profile?.study_goal_minutes ?? 20));
    setCurrentLevel(profile?.current_level ?? 1);
    setDailyNotificationEnabled(profile?.daily_notification_enabled ?? true);
    setReviewNotificationEnabled(profile?.review_notification_enabled ?? true);
  }, [profile]);

  async function handleSave() {
    setIsSaving(true);
    setError(null);
    setMessage(null);

    try {
      const nextGoal = Math.max(10, Math.min(180, Number(studyGoalMinutes) || 20));

      await updateProfile({
        userId,
        displayName,
        examTargetDate: examTargetDate || null,
        studyGoalMinutes: nextGoal,
        currentLevel,
        dailyNotificationEnabled,
        reviewNotificationEnabled
      });

      await refreshProfile();
      await syncNotifications({
        requestPermission: reviewNotificationEnabled
      });

      await runImpact(ImpactStyle.Medium);
      setStudyGoalMinutes(String(nextGoal));
      setMessage("設定を保存しました。ホームに戻ると最新のプロフィール表示に反映されます。");
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "設定の保存に失敗しました。");
    } finally {
      setIsSaving(false);
    }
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

        <div className="mt-5 rounded-[2.2rem] border border-white/78 bg-white/68 px-5 py-6 shadow-float backdrop-blur-xl">
          <p className="text-[0.65rem] uppercase tracking-[0.28em] text-ink/42">Settings</p>
          <h1 className="mt-3 max-w-[16rem] font-display text-[2.45rem] leading-[0.98] tracking-tight text-ink">
            学習設定を整える
          </h1>
          <p className="mt-4 max-w-[18rem] text-sm leading-7 text-ink/66">
            表示名、目標日、通知の入り方を整えておくと、ホームの表示や復習の流れが安定します。
          </p>
        </div>
      </section>

      <section className="grid gap-4">
        <div className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-ink/5 p-3 text-ink">
              <UserRound size={18} />
            </div>
            <div>
              <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">プロフィール</div>
              <div className="mt-1 font-display text-2xl text-ink">学習の見え方を整える</div>
            </div>
          </div>

          <div className="mt-5 grid gap-4">
            <label className="grid gap-2">
              <span className="text-xs uppercase tracking-[0.26em] text-ink/45">Display Name</span>
              <input
                className="rounded-2xl border border-ink/10 bg-white px-4 py-4 text-base text-ink outline-none transition focus:border-reef"
                maxLength={32}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder={userEmail.split("@")[0] || "Learner"}
                value={displayName}
              />
            </label>

            <label className="grid gap-2">
              <span className="text-xs uppercase tracking-[0.26em] text-ink/45">Exam Target</span>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" size={18} />
                <input
                  className="w-full rounded-2xl border border-ink/10 bg-white py-4 pl-12 pr-4 text-base text-ink outline-none transition focus:border-reef"
                  onChange={(event) => setExamTargetDate(event.target.value)}
                  type="date"
                  value={examTargetDate}
                />
              </div>
            </label>

            <label className="grid gap-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs uppercase tracking-[0.26em] text-ink/45">Study Goal</span>
                <span className="text-xs text-ink/55">{studyGoalMinutes || 20} 分 / 日</span>
              </div>
              <input
                className="h-2 w-full accent-[#4f8cff]"
                max="180"
                min="10"
                onChange={(event) => setStudyGoalMinutes(event.target.value)}
                step="5"
                type="range"
                value={studyGoalMinutes}
              />
            </label>

            <div className="grid gap-2">
              <span className="text-xs uppercase tracking-[0.26em] text-ink/45">Current Focus</span>
              <div className="grid gap-2">
                {levelOptions.map((option) => (
                  <button
                    key={option.value}
                    className={`rounded-[1.3rem] border px-4 py-4 text-left text-sm transition ${
                      currentLevel === option.value
                        ? "border-reef bg-reef/10 text-ink shadow-sm"
                        : "border-ink/10 bg-white text-ink/65"
                    }`}
                    onClick={() => setCurrentLevel(option.value)}
                    type="button"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-[2rem] border border-white/75 bg-white/88 px-5 py-6 shadow-panel">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-gold/20 p-3 text-ink">
              <Bell size={18} />
            </div>
            <div>
              <div className="text-[0.72rem] tracking-[0.12em] text-ink/42">通知</div>
              <div className="mt-1 font-display text-2xl text-ink">復習の入り方を整える</div>
            </div>
          </div>

          <div className="mt-5 grid gap-3">
            <ToggleRow
              checked={reviewNotificationEnabled}
              label="復習通知を使う"
              note="3日後・7日後の復習キューを端末へ同期します。"
              onChange={setReviewNotificationEnabled}
            />
            <ToggleRow
              checked={dailyNotificationEnabled}
              label="日次リマインドを使う"
              note={`毎日 ${DAILY_REMINDER_TIME_LABEL} に、短い学習リマインドを端末へ送ります。`}
              onChange={setDailyNotificationEnabled}
            />
          </div>

          <div className="mt-5">
            <ReviewNotificationPanel variant="compact" />
          </div>
        </div>

        {error ? (
          <div className="rounded-[1.6rem] border border-rose/20 bg-rose/10 px-4 py-4 text-sm leading-6 text-rose">
            {error}
          </div>
        ) : null}

        {message ? (
          <div className="rounded-[1.6rem] border border-reef/15 bg-reef/10 px-4 py-4 text-sm leading-6 text-ink">
            <span className="inline-flex items-center gap-2">
              <CircleCheck size={16} />
              {message}
            </span>
          </div>
        ) : null}
      </section>

      <div className="app-bottom-bar fixed inset-x-0 bottom-0 mx-auto w-full max-w-md px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="rounded-[1.75rem] bg-ink px-3 py-3 shadow-float">
          <button
            className="flex w-full items-center justify-center gap-2 rounded-[1.2rem] bg-white px-4 py-4 text-sm font-medium text-ink"
            disabled={isSaving}
            onClick={handleSave}
            type="button"
          >
            <Save size={16} />
            {isSaving ? "保存中..." : "設定を保存"}
          </button>
        </div>
      </div>

      <div aria-hidden="true" className="h-[7rem] shrink-0" />
    </main>
  );
}
