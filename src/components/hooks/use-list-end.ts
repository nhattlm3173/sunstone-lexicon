import { useEffect, useEffectEvent, useState } from "react";
import type { CatalogPaging } from "@/lib/catalog-pagination";

export function useListEnd({ hasMore, loadMore }: CatalogPaging, resetKey: string, length: number) {
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const [end, setEnd] = useState<HTMLDivElement | null>(null);
  const requestMore = useEffectEvent(loadMore);
  useEffect(() => {
    if (!root || !end || !hasMore || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) requestMore();
    }, { root, rootMargin: "0px 0px 120px" });
    observer.observe(end);
    return () => observer.disconnect();
  }, [root, end, hasMore, resetKey, length]);
  return { setRoot, setEnd };
}
