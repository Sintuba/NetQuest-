import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { GradeAnswerInput, GradeAnswerResponse } from "@/lib/ai/types";

export async function gradeAnswer(input: GradeAnswerInput) {
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await supabase.functions.invoke<GradeAnswerResponse>("grade-answer", {
    body: input
  });

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error("No grading response was returned.");
  }

  return data;
}
