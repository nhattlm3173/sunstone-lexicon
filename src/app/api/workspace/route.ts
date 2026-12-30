import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { workspaceReaders } from "./readers";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const view = query.get("view");
  if (!view || !Object.hasOwn(workspaceReaders, view)) return new Response(null, { status: 400, headers });

  const client = await createClient();
  const { data: { user }, error } = await client.auth.getUser();
  // A tab may still have the old account's key after another tab signs in.
  if (error || !user || user.id !== request.headers.get("X-Workspace-User")) {
    return new Response(null, { status: 401, headers });
  }
  const read = workspaceReaders[view as keyof typeof workspaceReaders];
  const data = await read(client, user.id, query.get("id") ?? "");
  return data ? Response.json(data, { headers }) : new Response(null, { status: 404, headers });
}
