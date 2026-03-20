import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export async function completeReviewQueueItem(reviewQueueId: string) {
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { error } = await supabase
    .from("review_queue")
    .update({
      status: "completed",
      completed_at: new Date().toISOString()
    })
    .eq("id", reviewQueueId);

  if (error) {
    throw error;
  }
}

export async function snoozeReviewQueueItem(reviewQueueId: string, days = 1) {
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const nextDueAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

  const { error } = await supabase
    .from("review_queue")
    .update({
      due_at: nextDueAt
    })
    .eq("id", reviewQueueId);

  if (error) {
    throw error;
  }
}
