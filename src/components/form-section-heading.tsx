import { Layout } from '@/components/ui/layout';
import { Text } from '@/components/ui/typography';
import type { ReactNode } from 'react';

// Adapted from BonVoye's compact heading for groups of related form fields.
export function FormSectionHeading({
  description,
  icon,
  title,
}: {
  description?: string;
  icon: ReactNode;
  title: string;
}) {
  return (
    <Layout className="form-section-heading">
      <Text aria-hidden="true" className="form-section-heading-icon">
        {icon}
      </Text>
      <Layout>
        <Text as="p" className="form-section-heading-title">
          {title}
        </Text>
        {description && (
          <Text as="p" className="form-section-heading-description">
            {description}
          </Text>
        )}
      </Layout>
    </Layout>
  );
}
