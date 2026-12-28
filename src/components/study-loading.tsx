import { StudyLoadingAnimation } from "@/components/study-loading-animation";

export function StudyLoading({ focused = false, label = "Đang mở sổ học của bạn…" }: {
  focused?: boolean;
  label?: string;
}) {
  return (
    <main className={focused ? "focused-main" : "container page-main"} id="main-content">
      <section className="study-loading" role="status" aria-live="polite">
        <div className="study-loading-illustration" aria-hidden="true"><StudyLoadingAnimation /></div>
        <h1>{label}</h1>
      </section>
    </main>
  );
}
