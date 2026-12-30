import { LibraryView } from "./components/library-view";
import { requireUser } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function LibraryPage() {
  const { user } = await requireUser();
  return <LibraryView userId={user.id} email={user.email} />;
}
