import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ReviewQueueItem } from "@/lib/review-queue/types";

type ReviewQueueRow = {
  id: string;
  due_at: string;
  review_type: "retry" | "spaced_repetition" | "quick_quiz";
  vocabulary:
    | {
        word_name_en: string | null;
        word_name_ja: string | null;
      }
    | Array<{
        word_name_en: string | null;
        word_name_ja: string | null;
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

export async function fetchPendingReviewQueue(userId: string) {
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("review_queue")
    .select("id, due_at, review_type, vocabulary:vocabulary_id(word_name_en, word_name_ja), missions:mission_id(title)")
    .eq("user_id", userId)
    .eq("status", "pending")
    .gte("due_at", new Date().toISOString())
    .order("due_at", { ascending: true })
    .limit(24);

  if (error) {
    throw error;
  }

  return ((data ?? []) as ReviewQueueRow[]).map<ReviewQueueItem>((entry) => {
    const vocabulary = normalizeSingle(entry.vocabulary);
    const mission = normalizeSingle(entry.missions);

    return {
      id: entry.id,
      dueAt: entry.due_at,
      reviewType: entry.review_type,
      vocabularyLabel: vocabulary?.word_name_ja || vocabulary?.word_name_en || "復習項目",
      missionTitle: mission?.title ?? null
    };
  });
}

