'use client';

import {
  useRef,
  useState,
  type ChangeEvent,
  type CompositionEvent,
} from 'react';

export function useSearchInput(
  value: string,
  onChange: (value: string) => void,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [composition, setComposition] = useState<string | null>(null);

  function clearQuery() {
    setComposition(null);
    onChange('');
    inputRef.current?.focus();
  }

  return {
    clearQuery,
    inputProps: {
      ref: inputRef,
      value: composition ?? value,
      onCompositionStart(event: CompositionEvent<HTMLInputElement>) {
        setComposition(event.currentTarget.value);
      },
      onCompositionEnd(event: CompositionEvent<HTMLInputElement>) {
        setComposition(null);
        onChange(event.currentTarget.value);
      },
      onChange(event: ChangeEvent<HTMLInputElement>) {
        if (composition === null) onChange(event.currentTarget.value);
        else setComposition(event.currentTarget.value);
      },
    },
  };
}
