"use client";

import { startTransition, useEffect, useState } from "react";
import {
  getDashboardSnapshotCache,
  refreshDashboardSnapshot,
  subscribeDashboardSnapshot
} from "@/lib/dashboard/store";
import { mockDashboardData } from "@/lib/mock-dashboard";
import type { DashboardSnapshot } from "@/lib/types";

export function useDashboardSnapshot(userId: string | null | undefined) {
  const [data, setData] = useState<DashboardSnapshot>(() =>
    userId ? getDashboardSnapshotCache(userId) ?? mockDashboardData : mockDashboardData
  );
  const [isLoading, setIsLoading] = useState(() => (userId ? getDashboardSnapshotCache(userId) === null : false));

  useEffect(() => {
    if (!userId) {
      startTransition(() => {
        setData(mockDashboardData);
        setIsLoading(false);
      });
      return;
    }

    let disposed = false;
    const cachedSnapshot = getDashboardSnapshotCache(userId);

    startTransition(() => {
      if (cachedSnapshot) {
        setData(cachedSnapshot);
        setIsLoading(false);
      } else {
        setIsLoading(true);
      }
    });

    const unsubscribe = subscribeDashboardSnapshot(userId, (snapshot) => {
      if (disposed) {
        return;
      }

      startTransition(() => {
        setData(snapshot);
        setIsLoading(false);
      });
    });

    void refreshDashboardSnapshot(userId)
      .then((snapshot) => {
        if (disposed) {
          return;
        }

        startTransition(() => {
          setData(snapshot);
          setIsLoading(false);
        });
      })
      .catch(() => {
        if (disposed) {
          return;
        }

        if (cachedSnapshot) {
          startTransition(() => {
            setData(cachedSnapshot);
            setIsLoading(false);
          });
          return;
        }

        startTransition(() => {
          setData(mockDashboardData);
          setIsLoading(false);
        });
      });

    return () => {
      disposed = true;
      unsubscribe();
    };
  }, [userId]);

  return {
    data,
    isLoading
  };
}
