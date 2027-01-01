import type { NextRequest } from 'next/server';
import { httpStatus, workspaceConfig } from '@/lib/app-config';
import { getViewer } from '@/lib/auth/server';
import {
  readCatalogFolders,
  readCatalogPairs,
  readCatalogWords,
  readPracticeGroups,
} from '@/lib/catalog-data';
import { catalogRequest, parsePrivateCursor } from '@/lib/catalog-pagination';
import {
  findPublicTopic,
  readPublicFolders,
  readPublicWords,
} from '@/lib/public-catalog-data';

const headers = { 'Cache-Control': workspaceConfig.responseCacheControl };

export async function GET(request: NextRequest) {
  const parsed = catalogRequest.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!parsed.success)
    return new Response(null, { status: httpStatus.badRequest, headers });
  const query = parsed.data;

  if (query.scope === 'public-folders')
    return Response.json(readPublicFolders(query.q, query.cursor), { headers });
  if (query.scope === 'public-words')
    return Response.json(readPublicWords(query.q, query.cursor), { headers });
  if (query.scope === 'public-topic') {
    const topic = findPublicTopic(query.id);
    return topic
      ? Response.json(readPublicWords(query.q, query.cursor, topic), {
          headers,
        })
      : new Response(null, { status: httpStatus.notFound, headers });
  }

  const { user, context } = await getViewer(request.headers);
  if (
    !user ||
    !context ||
    user.id !== request.headers.get(workspaceConfig.userHeader)
  ) {
    return new Response(null, { status: httpStatus.unauthorized, headers });
  }
  if (query.scope === 'topic-words' && !query.id)
    return new Response(null, { status: httpStatus.badRequest, headers });
  const cursor =
    query.cursor === undefined ? undefined : parsePrivateCursor(query.cursor);
  if (query.cursor !== undefined && !cursor)
    return new Response(null, { status: httpStatus.badRequest, headers });
  const page = { ...query, cursor };

  const data =
    query.scope === 'library-folders'
      ? await readCatalogFolders(context.db, user.id, page)
      : query.scope === 'practice-groups'
        ? await readPracticeGroups(context.db, user.id, page)
        : query.scope === 'confusion-pairs'
          ? await readCatalogPairs(context.db, user.id, page)
          : await readCatalogWords(context.db, user.id, page);
  return Response.json(data, { headers });
}
