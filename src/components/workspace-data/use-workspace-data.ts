'use client';

import { appRoutes, httpStatus, workspaceConfig } from '@/lib/app-config';
import { catalogRefreshEvent } from '@/lib/catalog-pagination';
import { useSyncExternalStore } from 'react';
import useSWR, { mutate, unload } from 'swr';
import type { WorkspaceData } from '@/app/api/workspace/readers';

type View = keyof WorkspaceData;
export type Viewer = { userId: string; displayName?: string };
type Key = readonly [typeof workspaceConfig.cacheKey, string, View, string];
const { storagePrefix } = workspaceConfig;
const subscribe = () => () => {};
const serverSnapshot = () => null;

// Only two bounded snapshots survive reloads in this tab. Never persist the
// full search index, review queue, answers, credentials or account details.
function readSnapshot(slot: string | null) {
  try {
    return slot ? sessionStorage.getItem(slot) : null;
  } catch {
    return null;
  }
}

function parseSnapshot<T>(
  raw: string | null,
  userId: string,
  id: string,
): T | undefined {
  if (!raw) return;
  try {
    const snapshot: unknown = JSON.parse(raw);
    if (
      snapshot &&
      typeof snapshot === 'object' &&
      'userId' in snapshot &&
      snapshot.userId === userId &&
      'id' in snapshot &&
      snapshot.id === id &&
      'expires' in snapshot &&
      typeof snapshot.expires === 'number' &&
      snapshot.expires > Date.now() &&
      'data' in snapshot
    )
      return snapshot.data as T;
  } catch {
    // Ignore corrupt storage and let SWR fetch a fresh copy.
  }
}

function clearSnapshots() {
  try {
    sessionStorage.removeItem(storagePrefix + 'overview');
    sessionStorage.removeItem(storagePrefix + 'topic');
  } catch {
    // Storage may be disabled.
  }
}

export function clearWorkspaceData() {
  clearSnapshots();
  unload({ revalidate: false });
}

export function refreshStudyData() {
  clearSnapshots();
  window.dispatchEvent(new Event(catalogRefreshEvent));
  // Discard requests started before the write, but keep the previous UI until
  // the next response. Inactive views revalidate on their next mount.
  void mutate(
    (key) => Array.isArray(key) && key[0] === workspaceConfig.cacheKey,
    (previous: unknown) => previous,
    { revalidate: true },
  );
}

class WorkspaceError extends Error {
  constructor(readonly status: number) {
    super('Không tải được dữ liệu học.');
  }
}

async function fetchWorkspace<T>([, userId, view, id]: Key): Promise<T> {
  const query = new URLSearchParams({ view });
  if (id) query.set('id', id);
  const response = await fetch(`/api/workspace?${query.toString()}`, {
    cache: workspaceConfig.requestCacheMode,
    headers: { [workspaceConfig.userHeader]: userId },
  });
  if (!response.ok) throw new WorkspaceError(response.status);
  return response.json() as Promise<T>;
}

function useSnapshot<V extends View>(userId: string, view: V, id: string) {
  const slot =
    view === 'overview' || view === 'topic' ? storagePrefix + view : null;
  const raw = useSyncExternalStore(
    subscribe,
    () => readSnapshot(slot),
    serverSnapshot,
  );
  return {
    slot,
    fallbackData: parseSnapshot<WorkspaceData[V]>(raw, userId, id),
  };
}

// Read the folder already shown to this learner without starting another query.
export function useCachedOverview(userId: string) {
  const { fallbackData } = useSnapshot(userId, 'overview', '');
  const key: Key = [workspaceConfig.cacheKey, userId, 'overview', ''];
  return useSWR<WorkspaceData['overview']>(key, null, { fallbackData }).data;
}

export function useWorkspaceData<V extends View>(
  userId: string,
  view: V,
  id = '',
  enabled = true,
) {
  const { slot, fallbackData } = useSnapshot(userId, view, id);
  const key: Key | null =
    enabled && userId ? [workspaceConfig.cacheKey, userId, view, id] : null;
  const result = useSWR<WorkspaceData[V], WorkspaceError>(
    key,
    fetchWorkspace<WorkspaceData[V]>,
    {
      fallbackData,
      dedupingInterval: workspaceConfig.dedupingIntervalMs,
      revalidateOnMount: true,
      errorRetryCount: workspaceConfig.errorRetryCount,
      shouldRetryOnError: (error) =>
        !error.status || error.status >= httpStatus.internalServerError,
      onSuccess(data) {
        if (!slot) return;
        try {
          const value = JSON.stringify({
            userId,
            id,
            expires: Date.now() + workspaceConfig.snapshotLifetimeMs,
            data,
          });
          if (value.length < workspaceConfig.snapshotMaxLength)
            sessionStorage.setItem(slot, value);
        } catch {
          // SWR still caches in memory if the browser denies storage.
        }
      },
      onError(error) {
        if (error.status === httpStatus.unauthorized) {
          clearWorkspaceData();
          window.location.replace(appRoutes.login);
        } else if (error.status === httpStatus.notFound && slot) {
          clearSnapshots();
        }
      },
    },
  );

  return result;
}
