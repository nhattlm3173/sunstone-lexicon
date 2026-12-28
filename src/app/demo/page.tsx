import { DemoSession } from "@/components/demo-session";

export const metadata = { title: "Xem thử bài học" };

export default function DemoPage() {
  return <main className="focused-main" id="main-content"><DemoSession /></main>;
}
