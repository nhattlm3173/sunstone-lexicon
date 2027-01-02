import { LibraryView } from './components/library-view';
import { requireUser } from '@/lib/data';
import { privateMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = privateMetadata('Thư viện từ vựng TOEIC');

export default async function LibraryPage() {
  const { user } = await requireUser();
  return <LibraryView userId={user.id} displayName={user.name} />;
}
