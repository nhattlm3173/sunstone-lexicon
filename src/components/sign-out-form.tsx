'use client';

import { clearWorkspaceData } from '@/components/workspace-data/use-workspace-data';
import { LogOut } from 'lucide-react';
import { signOutAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { FormElement } from '@/components/ui/form-element';

export function SignOutForm() {
  return (
    <FormElement action={signOutAction} onSubmit={clearWorkspaceData}>
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        className="icon-button"
        aria-label="Đăng xuất"
        title="Đăng xuất"
      >
        <LogOut size={18} aria-hidden="true" />
      </Button>
    </FormElement>
  );
}
