'use client';

import { LoaderCircle, Search, X } from 'lucide-react';
import { useId } from 'react';
import { useSearchInput } from '@/components/hooks/use-search-input';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import { Label } from '@/components/ui/label';
import { Layout } from '@/components/ui/layout';
import styles from './vocabulary-search.module.css';

export function SearchInput({
  value,
  onChange,
  label = 'Tìm từ tiếng Anh hoặc nghĩa tiếng Việt',
  disabled,
  busy,
  placeholder = 'Ví dụ: deadline, hạn chót',
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  disabled?: boolean;
  busy?: boolean;
  placeholder?: string;
}) {
  const id = useId();
  const { clearQuery, inputProps } = useSearchInput(value, onChange);
  return (
    <Layout
      className={styles.search}
      role="search"
      aria-label={label}
      aria-busy={busy || undefined}
    >
      <Label htmlFor={id}>{label}</Label>
      <InputGroup className={styles.searchField}>
        <InputGroupAddon aria-hidden="true" className={styles.searchStart}>
          <Search className={styles.searchIcon} />
        </InputGroupAddon>
        <InputGroupInput
          id={id}
          disabled={disabled}
          maxLength={120}
          className={styles.searchInput}
          type="search"
          {...inputProps}
          inputMode="search"
          autoComplete="off"
          placeholder={placeholder}
        />
        {busy && (
          <InputGroupAddon
            align="inline-end"
            className={styles.busy}
            aria-hidden="true"
          >
            <LoaderCircle className={styles.busyIcon} />
          </InputGroupAddon>
        )}
        {inputProps.value && (
          <InputGroupAddon align="inline-end" className={styles.searchEnd}>
            <InputGroupButton
              type="button"
              size="icon-sm"
              className={styles.clearSearch}
              aria-label="Xóa tìm kiếm"
              onClick={clearQuery}
            >
              <X aria-hidden="true" />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
    </Layout>
  );
}
