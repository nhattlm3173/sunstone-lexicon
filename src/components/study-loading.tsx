import { StudyLoadingContent } from "@/components/study-loading-content";

export function StudyLoading({ focused = false, label = "Đang mở sổ học của bạn…" }: {
  focused?: boolean;
  label?: string;
}) {
  return (
    <main className={focused ? "focused-main" : "container page-main"} id="main-content">
      <StudyLoadingContent label={label} />
    </main>
  );
}
