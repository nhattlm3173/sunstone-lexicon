import { useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import { useSearchPage } from '@/components/hooks/use-search-page';
import type { PracticeScope } from '../lib/get-practice-model';

export function usePracticeScopePicker(
  userId: string,
  selected: string,
  onSelect: (scope: PracticeScope) => void,
) {
  const search = useSearchPage<PracticeScope>({
    scope: 'practice-groups',
    userId,
  });
  const group = useRef<HTMLDivElement>(null);
  const keyboardTarget = useRef<string>(null);

  useLayoutEffect(() => {
    if (keyboardTarget.current !== selected) return;
    keyboardTarget.current = null;
    group.current
      ?.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]')
      ?.focus();
  }, [selected]);

  function changeScope(id: string) {
    const scope = search.entries.find((entry) => entry.id === id);
    if (scope?.count) onSelect(scope);
  }

  function moveScope(event: KeyboardEvent<HTMLDivElement>) {
    const forward = event.key === 'ArrowDown' || event.key === 'ArrowRight';
    const backward = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
    if (!(forward || backward || event.key === 'Home' || event.key === 'End'))
      return;
    const id =
      event.target instanceof HTMLElement && event.target.dataset.scopeId;
    if (!id) return;
    const options = search.entries.filter(
      (entry) => entry.count > 0 || entry.id === selected,
    );
    const index = options.findIndex((entry) => entry.id === id);
    const target =
      event.key === 'Home'
        ? options[0]
        : event.key === 'End'
          ? options.at(-1)
          : options[
              (index + options.length + (forward ? 1 : -1)) % options.length
            ];
    event.preventDefault();
    event.stopPropagation();
    if (!target?.count || target.id === selected) return;
    keyboardTarget.current = target.id;
    onSelect(target);
  }

  return {
    search,
    group,
    selectedIndex: search.entries.findIndex(({ id }) => id === selected),
    changeScope,
    moveScope,
  };
}
