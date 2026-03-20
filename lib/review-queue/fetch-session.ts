import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ReviewQueueCard } from "@/lib/review-queue/types";

type ReviewQueueCardRow = {
  id: string;
  due_at: string;
  review_type: "retry" | "spaced_repetition" | "quick_quiz";
  vocabulary:
    | {
        word_name_en: string | null;
        word_name_ja: string | null;
        definition: string | null;
        exam_tips: string | null;
      }
    | Array<{
        word_name_en: string | null;
        word_name_ja: string | null;
        definition: string | null;
        exam_tips: string | null;
      }>
    | null;
  missions:
    | {
        title: string | null;
      }
    | Array<{
        title: string | null;
      }>
    | null;
};

function normalizeSingle<T>(value: T | T[] | null) {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value;
}

export async function fetchReviewSession(userId: string) {
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("review_queue")
    .select(
      "id, due_at, review_type, vocabulary:vocabulary_id(word_name_en, word_name_ja, definition, exam_tips), missions:mission_id(title)"
    )
    .eq("user_id", userId)
    .eq("status", "pending")
    .order("due_at", { ascending: true })
    .limit(12);

  if (error) {
    throw error;
  }

  const now = Date.now();

  return ((data ?? []) as ReviewQueueCardRow[]).map<ReviewQueueCard>((row) => {
    const vocabulary = normalizeSingle(row.vocabulary);
    const mission = normalizeSingle(row.missions);

    return {
      id: row.id,
      dueAt: row.due_at,
      reviewType: row.review_type,
      vocabularyLabel: vocabulary?.word_name_ja || vocabulary?.word_name_en || "復習項目",
      missionTitle: mission?.title ?? null,
      definition: vocabulary?.definition || "説明はまだ準備中です。",
      examTips: vocabulary?.exam_tips ?? null,
      isDueNow: new Date(row.due_at).getTime() <= now
    };
  });
}
