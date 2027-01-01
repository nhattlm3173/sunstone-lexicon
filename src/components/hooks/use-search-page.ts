"use client";

import { useEffect, useEffectEvent, useState } from "react";
import useSWRInfinite from "swr/infinite";
import { useDebounce } from "@/components/hooks/use-debounce";
import { appRoutes, httpStatus, workspaceConfig } from "@/lib/app-config";
import { catalogRefreshEvent, type CatalogPage, type CatalogRequest } from "@/lib/catalog-pagination";
import { normalizeSearch } from "@/lib/vocabulary-search";

type SearchOptions<T> = {
  scope: CatalogRequest["scope"];
  userId?: string;
  id?: string;
  filter?: CatalogRequest["filter"];
  initialPage?: CatalogPage<T>;
  enabled?: boolean;
  searchOnly?: boolean;
};

type Key = readonly [url: string, userId: string];

class CatalogError extends Error {
  constructor(readonly status: number) {
    super("Không tải được danh sách.");
  }
}

async function fetchPage<T>([url, userId]: Key): Promise<CatalogPage<T>> {
  const response = await fetch(url, {
    cache: "no-store", headers: userId ? { [workspaceConfig.userHeader]: userId } : undefined,
  });
  if (!response.ok) throw new CatalogError(response.status);
  return response.json();
}

export function useSearchPage<T>({ scope, userId = "", id = "", filter = "all", initialPage, enabled = true, searchOnly }: SearchOptions<T>) {
  const [value, setValue] = useState("");
  const draft = normalizeSearch(value);
  // Flush a clear immediately so typing again cannot restore the previous search.
  const q = useDebounce(draft, draft ? 300 : 0);
  const waiting = draft !== q;
  const resetKey = JSON.stringify([scope, userId, id, q, filter]);
  const active = enabled && (!searchOnly || Boolean(q));
  const getKey = (index: number, previous: CatalogPage<T> | null): Key | null => {
    if (!active || (index > 0 && !previous?.nextCursor)) return null;
    const params = new URLSearchParams({ scope, q, id, filter });
    if (previous?.nextCursor) params.set("cursor", previous.nextCursor);
    return [`/api/catalog?${params}`, userId];
  };

  const pages = useSWRInfinite<CatalogPage<T>, CatalogError>(getKey, fetchPage<T>, {
    fallbackData: !q && filter === "all" && initialPage ? [initialPage] : undefined,
    persistSize: false,
    revalidateFirstPage: false,
    revalidateOnFocus: false,
    revalidateOnMount: !initialPage || Boolean(q),
    shouldRetryOnError: false,
    onError(error) {
      if (userId && error.status === httpStatus.unauthorized) window.location.replace(appRoutes.login);
    },
  });
  const revalidate = useEffectEvent(() => { void pages.mutate(); });
  useEffect(() => {
    if (!userId || !active) return;
    window.addEventListener(catalogRefreshEvent, revalidate);
    return () => window.removeEventListener(catalogRefreshEvent, revalidate);
  }, [active, userId]);
  // The input changes immediately. The cabinet stays on its current SWR key until debounce ends.
  const data = active ? pages.data : undefined;
  const lastPage = data?.at(-1);
  const loading = active && pages.isValidating && !data;
  const loadingNext = Boolean(pages.isValidating && data && pages.size > data.length);
  const error = active && !pages.isValidating ? pages.error : undefined;
  const hasMore = Boolean(lastPage?.nextCursor);
  const retry = () => void pages.mutate();

  function loadMore() {
    if (!waiting && data && hasMore && !loadingNext && !pages.error) void pages.setSize(data.length + 1);
  }

  return {
    value, setValue, query: q, waiting, resetKey,
    entries: data?.flatMap(({ entries }) => entries) ?? [],
    total: data?.[0]?.total ?? 0,
    loading, loadingNext, hasMore: !waiting && !error && hasMore, loadMore,
    busy: loading,
    error,
    retry, retryPage: error && data?.[0]?.entries.length ? retry : undefined,
  };
}
