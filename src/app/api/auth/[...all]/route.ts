import { httpStatus } from '@/lib/app-config';
import { getAuthContext } from '@/lib/auth/server';

async function handleAuth(request: Request) {
  const context = await getAuthContext();
  if (!context)
    return new Response(null, { status: httpStatus.serviceUnavailable });
  return context.auth.handler(request);
}

export { handleAuth as GET, handleAuth as POST };
