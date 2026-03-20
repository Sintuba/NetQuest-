import { fetchDashboardSnapshot } from "@/lib/dashboard/snapshot";
import type { DashboardSnapshot } from "@/lib/types";

type DashboardSnapshotListener = (snapshot: DashboardSnapshot) => void;

const dashboardSnapshotCache = new Map<string, DashboardSnapshot>();
const dashboardSnapshotListeners = new Map<string, Set<DashboardSnapshotListener>>();

function notifyDashboardSnapshotListeners(userId: string, snapshot: DashboardSnapshot) {
  const listeners = dashboardSnapshotListeners.get(userId);

  if (!listeners) {
    return;
  }

  listeners.forEach((listener) => listener(snapshot));
}

export function getDashboardSnapshotCache(userId: string) {
  return dashboardSnapshotCache.get(userId) ?? null;
}

export function setDashboardSnapshotCache(userId: string, snapshot: DashboardSnapshot) {
  dashboardSnapshotCache.set(userId, snapshot);
  notifyDashboardSnapshotListeners(userId, snapshot);
  return snapshot;
}

export function patchDashboardSnapshotCache(
  userId: string,
  updater: (current: DashboardSnapshot) => DashboardSnapshot
) {
  const current = dashboardSnapshotCache.get(userId);

  if (!current) {
    return null;
  }

  return setDashboardSnapshotCache(userId, updater(current));
}

export function subscribeDashboardSnapshot(userId: string, listener: DashboardSnapshotListener) {
  const listeners = dashboardSnapshotListeners.get(userId) ?? new Set<DashboardSnapshotListener>();
  listeners.add(listener);
  dashboardSnapshotListeners.set(userId, listeners);

  return () => {
    const nextListeners = dashboardSnapshotListeners.get(userId);

    if (!nextListeners) {
      return;
    }

    nextListeners.delete(listener);

    if (nextListeners.size === 0) {
      dashboardSnapshotListeners.delete(userId);
    }
  };
}

export async function refreshDashboardSnapshot(userId: string) {
  const snapshot = await fetchDashboardSnapshot(userId);
  return setDashboardSnapshotCache(userId, snapshot);
}
