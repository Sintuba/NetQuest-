import type { ExamHistoryEntry } from "@/lib/exam/types";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type ExamHistoryRow = {
  id: string;
  mode: "timed" | "untimed";
  status: "in_progress" | "submitted" | "abandoned";
  score: number | null;
  started_at: string;
  ended_at: string | null;
  duration_sec: number | null;
  exam_session_items: { id: string }[] | null;
};

function buildMockHistory(): ExamHistoryEntry[] {
  const now = Date.now();

  return [
    {
      sessionId: "mock-history-1",
      mode: "timed",
      status: "submitted",
      score: 78,
      startedAt: new Date(now - 1000 * 60 * 60 * 26).toISOString(),
      endedAt: new Date(now - 1000 * 60 * 60 * 24.6).toISOString(),
      durationSec: 5400,
      itemCount: 10
    },
    {
      sessionId: "mock-history-2",
      mode: "untimed",
      status: "submitted",
      score: 84,
      startedAt: new Date(now - 1000 * 60 * 60 * 53).toISOString(),
      endedAt: new Date(now - 1000 * 60 * 60 * 51.8).toISOString(),
      durationSec: null,
      itemCount: 5
    },
    {
      sessionId: "mock-history-3",
      mode: "timed",
      status: "abandoned",
      score: null,
      startedAt: new Date(now - 1000 * 60 * 60 * 80).toISOString(),
      endedAt: null,
      durationSec: 5400,
      itemCount: 10
    }
  ];
}

function normalizeHistory(rows: ExamHistoryRow[]): ExamHistoryEntry[] {
  return rows.map((row) => ({
    sessionId: row.id,
    mode: row.mode,
    status: row.status,
    score: row.score,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    durationSec: row.duration_sec,
    itemCount: row.exam_session_items?.length ?? 0
  }));
}

export async function fetchExamHistory(userId: string, limit = 8): Promise<ExamHistoryEntry[]> {
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    return buildMockHistory().slice(0, limit);
  }

  const { data, error } = await supabase
    .from("exam_sessions")
    .select("id, mode, status, score, started_at, ended_at, duration_sec, exam_session_items(id)")
    .eq("user_id", userId)
    .order("started_at", { ascending: false })
    .limit(limit);

  if (error || !data) {
    return buildMockHistory().slice(0, limit);
  }

  return normalizeHistory(data as ExamHistoryRow[]);
}
