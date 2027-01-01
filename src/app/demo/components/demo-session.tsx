'use client';

import { appRoutes } from '@/lib/app-config';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { SessionTopbar } from '@/components/session-topbar';
import { StudySession } from '@/components/study-session';
import { demoWords } from '@/lib/demo-words';
import { useDemoSession } from '../hooks/use-demo-session';

const demoMeanings = demoWords.map((word) => word.meaning_vi);

export function DemoSession() {
  const { mode, shuffleSeed, changeMode } = useDemoSession();

  return (
    <>
      <SessionTopbar href={appRoutes.home}>
        <ToggleGroup
          type="single"
          className="session-mode"
          aria-label="Chế độ xem thử"
          value={mode}
          onValueChange={changeMode}
        >
          <ToggleGroupItem value="learn">Học từ mới</ToggleGroupItem>
          <ToggleGroupItem value="review">Ôn tập</ToggleGroupItem>
        </ToggleGroup>
      </SessionTopbar>
      <StudySession
        key={mode}
        title="Công việc"
        words={demoWords}
        meanings={demoMeanings}
        shuffleSeed={shuffleSeed}
        demo
        mode={mode}
      />
    </>
  );
}
