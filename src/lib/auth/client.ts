'use client';

import { createAuthClient } from 'better-auth/client';
import { appRoutes } from '@/lib/app-config';

export const authClient = createAuthClient({ basePath: appRoutes.authApi });
