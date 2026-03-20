import type { ExamDraft } from "@/lib/exam/types";

const DRAFT_VERSION = 1;

function getDraftKey(userId: string) {
  return `netquest.exam.draft.${userId}`;
}

export function loadExamDraft(userId: string) {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(getDraftKey(userId));

    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as ExamDraft | null;

    if (!parsed || parsed.version !== DRAFT_VERSION || !Array.isArray(parsed.questions)) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function saveExamDraft(userId: string, draft: Omit<ExamDraft, "version">) {
  if (typeof window === "undefined") {
    return;
  }

  const payload: ExamDraft = {
    version: DRAFT_VERSION,
    ...draft
  };

  window.localStorage.setItem(getDraftKey(userId), JSON.stringify(payload));
}

export function clearExamDraft(userId: string) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(getDraftKey(userId));
}
