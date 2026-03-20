"use client";

import { startTransition, useEffect, useState } from "react";
import { fetchLearningMission } from "@/lib/missions/fetch-mission";
import { mockMission } from "@/lib/missions/mock-mission";
import type { LearningMission } from "@/lib/missions/types";

export function useLearningMission(missionId?: string | null) {
  const [mission, setMission] = useState<LearningMission>(mockMission);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let disposed = false;

    setIsLoading(true);

    void fetchLearningMission(missionId)
      .then((nextMission) => {
        if (disposed) {
          return;
        }

        startTransition(() => {
          setMission(nextMission);
          setIsLoading(false);
        });
      })
      .catch(() => {
        if (disposed) {
          return;
        }

        startTransition(() => {
          setMission(mockMission);
          setIsLoading(false);
        });
      });

    return () => {
      disposed = true;
    };
  }, [missionId, reloadKey]);

  return {
    mission,
    isLoading,
    reloadMission() {
      setReloadKey((current) => current + 1);
    }
  };
}
