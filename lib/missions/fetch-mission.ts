import { mockMission } from "@/lib/missions/mock-mission";
import { normalizeMission, type MissionRow } from "@/lib/missions/normalize";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export async function fetchLearningMission(missionId?: string | null) {
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    return mockMission;
  }

  let query = supabase
    .from("missions")
    .select(
      "id, title, scenario_body, canonical_answer, why_it_matters, mission_type, difficulty_level, estimated_time_sec, options, domains(name), mission_vocabulary(vocabulary_id, is_required, display_order, vocabulary:vocabulary_id(word_name_en, word_name_ja, definition, exam_tips))"
    )
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(1);

  if (missionId) {
    query = query.eq("id", missionId);
  }

  const { data, error } = await query;

  if (error || !data || data.length === 0) {
    return mockMission;
  }

  return normalizeMission(data[0] as MissionRow);
}
