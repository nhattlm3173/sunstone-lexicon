import type { ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { ActionLink } from '@/components/action-link';
import { DataState } from '@/components/data-state';
import { Button } from '@/components/ui/button';
import { Layout } from '@/components/ui/layout';
import { Heading, Text } from '@/components/ui/typography';
import type { Props as StudySessionProps } from '../hooks/use-study-session';

const resultTitles = {
  learn: 'Đã xong lượt học',
  review: 'Đã xong lượt ôn',
  practice: 'Đã xong lượt luyện',
  cards: 'Đã xem xong bộ thẻ',
  queue: 'Đã ôn xong lượt này',
};

type Props = {
  mode: NonNullable<StudySessionProps['mode']>;
  demo: boolean;
  savesProgress: boolean;
  wordCount: number;
  correctCount: number;
  savePending: boolean;
  saveError: string | null;
  saved: boolean;
  exit?: { href: string; label: string };
  onRepeat: () => void;
  onRetrySave: () => void;
  focusAfterChange: (element: HTMLElement | null) => void;
  children: ReactNode;
};

export function StudyResult({
  mode,
  demo,
  savesProgress,
  wordCount,
  correctCount,
  savePending,
  saveError,
  saved,
  exit,
  onRepeat,
  onRetrySave,
  focusAfterChange,
  children,
}: Props) {
  const reduceMotion = useReducedMotion();
  const cardsOnly = mode === 'cards';
  const title = saveError
    ? 'Kết quả lượt học'
    : savePending
      ? 'Đang lưu kết quả…'
      : resultTitles[mode];

  return (
    <Layout className="session-result">
      <m.section
        className="session-complete"
        aria-labelledby="session-title"
        initial={reduceMotion ? false : { opacity: 0.9, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        <Heading
          as={demo ? 'h2' : 'h1'}
          id="session-title"
          tabIndex={-1}
          ref={focusAfterChange}
        >
          {title}
        </Heading>
        {cardsOnly ? (
          <Text as="p">
            Bạn đã xem <Text as="strong">{wordCount}</Text> thẻ từ.
          </Text>
        ) : (
          <Text as="p">
            Bạn trả lời đúng{' '}
            <Text as="strong">
              {correctCount}/{wordCount}
            </Text>{' '}
            {demo ? 'câu' : 'từ'}.
          </Text>
        )}
        {savesProgress && correctCount < wordCount && (
          <Text as="p">
            Từ chưa nhớ sẽ xuất hiện lại sớm hơn trong phần ôn tập.
          </Text>
        )}
        {savePending && (
          <Text as="p" role="status">
            Đang lưu toàn bộ câu trả lời của lượt này.
          </Text>
        )}
        {saveError && (
          <DataState
            heading="h2"
            title="Chưa lưu được lượt học"
            hint={saveError}
            retry={onRetrySave}
            retryLabel="Thử lưu lại"
          />
        )}
        {saved && (
          <Layout className="complete-actions">
            <Button size="lg" onClick={onRepeat}>
              {demo
                ? 'Thử lại'
                : cardsOnly
                  ? 'Xem lại bộ thẻ'
                  : 'Ôn lại lượt này'}
            </Button>
            {exit && (
              <ActionLink variant="outline" href={exit.href}>
                {exit.label}
              </ActionLink>
            )}
          </Layout>
        )}
      </m.section>
      {children}
    </Layout>
  );
}
