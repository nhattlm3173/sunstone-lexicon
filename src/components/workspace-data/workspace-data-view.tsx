'use client';

import { httpStatus } from '@/lib/app-config';
import { DataState } from '@/components/data-state';
import { RoutePreviewContext } from '@/components/navigation-loading-context';
import { Empty } from '@/components/ui/empty';
import { Layout } from '@/components/ui/layout';
import { Text } from '@/components/ui/typography';
import { useWorkspaceData } from './use-workspace-data';
import type { WorkspaceData } from '@/app/api/workspace/readers';
import { useContext, type ReactNode } from 'react';
import styles from './workspace-data-view.module.css';

export function WorkspaceSkeleton({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const preview = useContext(RoutePreviewContext);
  return (
    <Layout
      className={styles.placeholder}
      role={preview ? undefined : 'status'}
      data-workspace-skeleton=""
    >
      {!preview && <Text className="sr-only">{label}</Text>}
      <Layout aria-hidden="true">{children}</Layout>
    </Layout>
  );
}

export function WorkspaceDataStatus({
  error,
  retry,
  label = 'Đang tải dữ liệu…',
  fallback,
}: {
  error?: { status?: number };
  retry: () => void;
  label?: string;
  fallback: ReactNode;
}) {
  if (!error || error.status === httpStatus.unauthorized)
    return <WorkspaceSkeleton label={label}>{fallback}</WorkspaceSkeleton>;
  return (
    <Empty className="empty-state">
      <DataState
        heading="h2"
        title="Chưa tải được dữ liệu"
        hint="Kiểm tra kết nối rồi thử lại nhé."
        retry={retry}
      />
    </Empty>
  );
}

export function WorkspaceDataView<V extends keyof WorkspaceData>({
  userId,
  view,
  id,
  children,
  label,
  fallback,
}: {
  userId?: string;
  view: V;
  id?: string;
  label?: string;
  fallback: ReactNode;
  children: (data: WorkspaceData[V]) => ReactNode;
}) {
  const { data, error, mutate } = useWorkspaceData(userId ?? '', view, id);
  if (data && error?.status !== httpStatus.unauthorized) return children(data);
  return (
    <WorkspaceDataStatus
      error={error}
      retry={() => void mutate()}
      label={label}
      fallback={fallback}
    />
  );
}
