"use client";

import { useEffect, useState } from "react";
import type { FoundationModuleId } from "@/lib/curriculum/catalog";

export type FoundationProgress = Partial<Record<FoundationModuleId, string>>;

function getStorageKey(userId: string) {
  return `netquest-foundations:${userId}`;
}

function readProgress(userId: string): FoundationProgress {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));

    if (!raw) {
      return {};
    }

    const parsed = JSON.parse(raw);

    if (!parsed || typeof parsed !== "object") {
      return {};
    }

    return parsed as FoundationProgress;
  } catch {
    return {};
  }
}

function writeProgress(userId: string, progress: FoundationProgress) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(getStorageKey(userId), JSON.stringify(progress));
}

export function useFoundationProgress(userId: string) {
  const [progress, setProgress] = useState<FoundationProgress>({});

  useEffect(() => {
    setProgress(readProgress(userId));
  }, [userId]);

  function completeFoundation(moduleId: FoundationModuleId) {
    setProgress((current) => {
      const next = {
        ...current,
        [moduleId]: current[moduleId] ?? new Date().toISOString()
      };

      writeProgress(userId, next);
      return next;
    });
  }

  function resetFoundations() {
    setProgress({});
    writeProgress(userId, {});
  }

  return {
    progress,
    completeFoundation,
    resetFoundations
  };
}
