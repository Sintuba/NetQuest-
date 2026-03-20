import { getMockExamMissions } from "@/lib/exam/mock-exam";
import type { ExamMode, ExamSessionSeed } from "@/lib/exam/types";
import { normalizeMission, type MissionRow } from "@/lib/missions/normalize";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const MISSION_SELECT =
  "id, title, scenario_body, canonical_answer, why_it_matters, mission_type, difficulty_level, estimated_time_sec, options, domains(name), mission_vocabulary(vocabulary_id, is_required, display_order, vocabulary:vocabulary_id(word_name_en, word_name_ja, definition, exam_tips))";

const TIMED_DURATION_SEC = 90 * 60;
const TIMED_QUESTION_COUNT = 10;
const UNTIMED_QUESTION_COUNT = 5;

function createLocalItemId(displayOrder: number) {
  return `local-exam-item-${displayOrder}-${crypto.randomUUID()}`;
}

export async function initializeExamSession({
  userId,
  mode
}: {
  userId: string;
  mode: ExamMode;
}): Promise<ExamSessionSeed> {
  const supabase = getSupabaseBrowserClient();
  const durationSec = mode === "timed" ? TIMED_DURATION_SEC : null;
  const questionCount = mode === "timed" ? TIMED_QUESTION_COUNT : UNTIMED_QUESTION_COUNT;
  const startedAt = new Date().toISOString();

  if (!supabase) {
    return {
      sessionId: null,
      mode,
      durationSec,
      startedAt,
      source: "mock",
      items: getMockExamMissions(questionCount).map((mission, index) => ({
        itemId: createLocalItemId(index + 1),
        displayOrder: index + 1,
        mission
      }))
    };
  }

  const { data: missionRows, error: missionError } = await supabase
    .from("missions")
    .select(MISSION_SELECT)
    .eq("status", "published")
    .order("difficulty_level", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(questionCount);

  const missions =
    !missionError && missionRows && missionRows.length > 0
      ? (missionRows as MissionRow[]).map(normalizeMission)
      : getMockExamMissions(questionCount);
  const source = !missionError && missionRows && missionRows.length > 0 ? "supabase" : "mock";

  if (source === "mock") {
    return {
      sessionId: null,
      mode,
      durationSec,
      startedAt,
      source,
      items: missions.map((mission, index) => ({
        itemId: createLocalItemId(index + 1),
        displayOrder: index + 1,
        mission
      }))
    };
  }

  const { data: sessionRow } = await supabase
    .from("exam_sessions")
    .insert({
      user_id: userId,
      mode,
      duration_sec: durationSec
    })
    .select("id")
    .single<{ id: string }>();

  const sessionId = sessionRow?.id ?? null;

  if (!sessionId) {
    return {
      sessionId: null,
      mode,
      durationSec,
      startedAt,
      source,
      items: missions.map((mission, index) => ({
        itemId: createLocalItemId(index + 1),
        displayOrder: index + 1,
        mission
      }))
    };
  }

  const { data: itemRows } = await supabase
    .from("exam_session_items")
    .insert(
      missions.map((mission, index) => ({
        exam_session_id: sessionId,
        mission_id: mission.id,
        display_order: index + 1
      }))
    )
    .select("id, display_order");

  const itemIdByOrder = new Map<number, string>();

  for (const row of itemRows ?? []) {
    itemIdByOrder.set(row.display_order, row.id);
  }

  return {
    sessionId,
    mode,
    durationSec,
    startedAt,
    source,
    items: missions.map((mission, index) => ({
      itemId: itemIdByOrder.get(index + 1) ?? createLocalItemId(index + 1),
      displayOrder: index + 1,
      mission
    }))
  };
}

export async function finalizeExamSession({
  sessionId,
  score,
  items
}: {
  sessionId: string | null;
  score: number;
  items: Array<{
    itemId: string;
    answerId: string | null;
    flagged: boolean;
  }>;
}) {
  const supabase = getSupabaseBrowserClient();

  if (!supabase || !sessionId) {
    return;
  }

  await supabase
    .from("exam_sessions")
    .update({
      status: "submitted",
      ended_at: new Date().toISOString(),
      score
    })
    .eq("id", sessionId);

  for (const item of items) {
    await supabase
      .from("exam_session_items")
      .update({
        answer_id: item.answerId,
        flagged: item.flagged
      })
      .eq("id", item.itemId);
  }
}

export async function abandonExamSession(sessionId: string | null) {
  const supabase = getSupabaseBrowserClient();

  if (!supabase || !sessionId) {
    return;
  }

  await supabase
    .from("exam_sessions")
    .update({
      status: "abandoned",
      ended_at: new Date().toISOString()
    })
    .eq("id", sessionId)
    .eq("status", "in_progress");
}
