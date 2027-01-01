import { readPublicFolders } from "@/lib/public-catalog-data";
import { PublicTopicCabinet } from "./public-topic-cabinet";

export function TopicPreviewSection() {
  return <PublicTopicCabinet initialPage={readPublicFolders()} />;
}
