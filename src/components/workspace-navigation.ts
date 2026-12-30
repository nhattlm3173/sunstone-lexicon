export type SiteSection = "home" | "library" | "practice" | "review";

export function getWorkspaceSection(pathname: string): SiteSection | undefined {
  const path = pathname.replace(/\/$/, "");
  if (!path) return "home";
  if (path === "/library" || /^\/(learn|words)\/[^/]+$/.test(path)) return "library";
  if (path === "/practice") return "practice";
  if (path === "/review") return "review";
}

export function getWorkspaceDestination(target: URL): SiteSection | undefined {
  const section = getWorkspaceSection(target.pathname);
  const query = target.searchParams;
  const mode = query.get("mode");

  if (target.pathname.startsWith("/learn/") && (mode === "new" || mode === "cards" || mode === "quiz")) return;
  if (target.pathname.startsWith("/words/") && mode === "quiz") return;
  if (section === "review" && (mode === "scheduled" || mode === "queue" || mode === "practice")) return;
  if (section === "practice") {
    const count = query.get("count");
    if (query.has("first") || query.has("second") || (query.has("scope") && (count === "5" || count === "10"))) return;
  }

  return section;
}
