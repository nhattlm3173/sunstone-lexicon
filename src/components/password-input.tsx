'use client';

import * as React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import { cn } from '@/lib/utils';
import { usePasswordVisibility } from '@/components/hooks/use-password-visibility';

type PasswordInputProps = Omit<
  React.ComponentProps<typeof InputGroupInput>,
  'type'
> & {
  hideLabel: string;
  showLabel: string;
};

// Adapted from BonVoye's local visibility toggle for the TOEIC sign-in form.
export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  PasswordInputProps
>(function PasswordInput(
  { className, disabled, hideLabel, showLabel, ...props },
  ref,
) {
  const { visible, toggle } = usePasswordVisibility();

  return (
    <InputGroup className="password-field">
      <InputGroupInput
        {...props}
        ref={ref}
        type={visible ? 'text' : 'password'}
        disabled={disabled}
        className={cn('password-field-input', className)}
      />
      <InputGroupAddon align="inline-end" className="password-field-addon">
        <InputGroupButton
          size="icon-sm"
          className="password-field-toggle"
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
          disabled={disabled}
          onClick={toggle}
        >
          {visible ? (
            <EyeOff size={17} aria-hidden="true" />
          ) : (
            <Eye size={17} aria-hidden="true" />
          )}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
});
