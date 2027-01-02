import type { NextRequest } from 'next/server';
import { httpStatus, workspaceConfig } from '@/lib/app-config';
import { getViewer } from '@/lib/auth/server';
import { workspaceReaders } from './readers';

const headers = { 'Cache-Control': workspaceConfig.responseCacheControl };

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const view = query.get('view');
  if (!view || !Object.hasOwn(workspaceReaders, view))
    return new Response(null, { status: httpStatus.badRequest, headers });

  const { context, user } = await getViewer(request.headers);
  // A tab may still have the old account's key after another tab signs in.
  if (
    !context ||
    !user ||
    user.id !== request.headers.get(workspaceConfig.userHeader)
  ) {
    return new Response(null, { status: httpStatus.unauthorized, headers });
  }
  const read = workspaceReaders[view as keyof typeof workspaceReaders];
  const data = await read(context.db, user.id, query.get('id') ?? '');
  return data
    ? Response.json(data, { headers })
    : new Response(null, { status: httpStatus.notFound, headers });
}
