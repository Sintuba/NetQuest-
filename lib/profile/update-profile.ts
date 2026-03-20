import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export type UpdateProfileInput = {
  userId: string;
  displayName: string;
  examTargetDate: string | null;
  studyGoalMinutes: number;
  currentLevel: number;
  dailyNotificationEnabled: boolean;
  reviewNotificationEnabled: boolean;
};

export async function updateProfile(input: UpdateProfileInput) {
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    throw new Error("Supabase の公開キーが未設定です。");
  }

  const payload = {
    user_id: input.userId,
    display_name: input.displayName.trim() || null,
    exam_target_date: input.examTargetDate,
    study_goal_minutes: input.studyGoalMinutes,
    current_level: input.currentLevel,
    daily_notification_enabled: input.dailyNotificationEnabled,
    review_notification_enabled: input.reviewNotificationEnabled
  };

  const { error } = await supabase.from("profiles").upsert(payload, {
    onConflict: "user_id"
  });

  if (error) {
    throw error;
  }
}
