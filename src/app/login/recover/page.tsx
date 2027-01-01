import type { Metadata } from 'next';
import { getAuthContext } from '@/lib/auth/server';
import { privateMetadata } from '@/lib/seo';
import { PasswordRecoveryView } from './components/password-recovery-view';

export const dynamic = 'force-dynamic';
type RecoveryProps = {
  searchParams: Promise<{
    token?: string | string[];
    error?: string | string[];
  }>;
};

export async function generateMetadata({
  searchParams,
}: RecoveryProps): Promise<Metadata> {
  const { token, error } = await searchParams;
  return {
    ...privateMetadata(
      typeof token === 'string' && token && !error
        ? 'Đặt lại mật khẩu'
        : 'Quên mật khẩu',
    ),
    referrer: 'no-referrer',
  };
}

export default async function PasswordRecoveryPage({
  searchParams,
}: RecoveryProps) {
  const [query, context] = await Promise.all([searchParams, getAuthContext()]);
  return (
    <PasswordRecoveryView
      available={context?.canRecoverPassword ?? false}
      token={
        typeof query.token === 'string' && !query.error
          ? query.token
          : undefined
      }
      invalidLink={Boolean(query.error)}
    />
  );
}
