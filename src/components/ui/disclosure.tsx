import type { ComponentProps, ReactNode } from 'react';

export function Disclosure({
  label,
  children,
  ...props
}: ComponentProps<'details'> & { label: ReactNode }) {
  return (
    <details {...props}>
      <summary>{label}</summary>
      {children}
    </details>
  );
}
