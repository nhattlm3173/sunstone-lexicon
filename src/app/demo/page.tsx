import { DemoSession } from "./components/demo-session";
import { PageMain } from "@/components/page-main";

export const metadata = { title: "Xem thử bài học" };

export default function DemoPage() {
  return <PageMain layout="focused" navigationKey="/demo"><DemoSession /></PageMain>;
}
