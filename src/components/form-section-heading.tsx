import type { ReactNode } from "react";

// Adapted from BonVoye's compact heading for groups of related form fields.
export function FormSectionHeading({ description, icon, title }: {
  description?: string;
  icon: ReactNode;
  title: string;
}) {
  return <div className="form-section-heading">
    <span aria-hidden="true" className="form-section-heading-icon">{icon}</span>
    <div><p className="form-section-heading-title">{title}</p>{description && <p className="form-section-heading-description">{description}</p>}</div>
  </div>;
}
