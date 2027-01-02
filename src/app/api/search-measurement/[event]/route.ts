import { getServerEnv } from '@/lib/server-env';
import { isSearchEvent } from '@/lib/search-measurement';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ event: string }> },
) {
  const { event } = await params;
  if (!isSearchEvent(event)) return new Response(null, { status: 404 });
  if (request.headers.get('origin') !== new URL(request.url).origin)
    return new Response(null, { status: 403 });
  const { searchAnalytics } = await getServerEnv();
  searchAnalytics?.writeDataPoint({ blobs: [event] });
  return new Response(null, { status: 204 });
}
