'use client';

import { appRoutes } from '@/lib/app-config';
import { Layout } from '@/components/ui/layout';
import { Text } from '@/components/ui/typography';
import { FlashTicket } from './study-session/components/flash-ticket';
import { QuizCard } from './study-session/components/quiz-card';
import { SessionFooter } from './study-session/components/session-footer';
import { SessionHeading } from './study-session/components/session-heading';
import { StudyResult } from './study-session/components/study-result';
import {
  useStudySession,
  type Props,
} from './study-session/hooks/use-study-session';

export function StudySession(props: Props) {
  const {
    title,
    demo = false,
    mode: initialMode = 'learn',
    returnHref,
    returnLabel,
  } = props;
  const {
    words,
    mode,
    cardsOnly,
    savesProgress,
    index,
    phase,
    ticketRevealed,
    feedback,
    revealed,
    correctCount,
    savePending,
    saveError,
    saved,
    markPending,
    markError,
    focusAfterChange,
    word,
    marked,
    question,
    toggleDifficultWord,
    submit,
    reset,
    advance,
    revealTicket,
    revealMeaning,
    showQuiz,
    retrySave,
    sourceUrl,
  } = useStudySession(props);

  const wordCount = words.length;
  const note = demo ? (
    <Text as="p" className="demo-note">
      {wordCount} thẻ minh họa · Không lưu tiến độ
    </Text>
  ) : (
    !savesProgress &&
    !cardsOnly && (
      <Text as="p" className="demo-note">
        Luyện thêm · Không đổi lịch ôn
      </Text>
    )
  );

  if (!word || !question) {
    const exitHref =
      returnHref ??
      (initialMode === 'review' ? appRoutes.library : appRoutes.home);
    const exitLabel =
      returnLabel ??
      (returnHref
        ? returnHref === appRoutes.review
          ? 'Về mục Ôn tập'
          : 'Về chủ đề'
        : initialMode === 'review'
          ? 'Học từ mới'
          : 'Về tổng quan');
    const exit =
      !demo && (returnHref || initialMode !== 'practice')
        ? { href: exitHref, label: exitLabel }
        : undefined;

    return (
      <StudyResult
        mode={mode}
        demo={demo}
        savesProgress={savesProgress}
        wordCount={wordCount}
        correctCount={correctCount}
        savePending={savePending}
        saveError={saveError}
        saved={saved}
        exit={exit}
        onRepeat={() => reset(0, savesProgress ? 'practice' : mode)}
        onRetrySave={() => void retrySave()}
        focusAfterChange={focusAfterChange}
      >
        {note}
      </StudyResult>
    );
  }

  const position = index + 1;
  const completedCount = index + Number(Boolean(feedback));
  const advanceLabel =
    position < wordCount
      ? 'Từ tiếp theo'
      : cardsOnly
        ? 'Hoàn thành'
        : 'Xem kết quả';
  const action =
    cardsOnly || feedback
      ? { label: advanceLabel, disabled: markPending, onClick: advance }
      : phase === 'flash' && ticketRevealed
        ? { label: 'Kiểm tra', onClick: showQuiz }
        : undefined;

  return (
    <Layout
      as="section"
      className="session-shell"
      aria-labelledby="session-title"
    >
      <SessionHeading
        title={title}
        position={position}
        wordCount={wordCount}
        progress={Math.round((completedCount / wordCount) * 100)}
        unit={demo ? 'Thẻ' : 'Từ'}
        bookmark={
          demo
            ? undefined
            : {
                marked,
                pending: markPending,
                error: markError,
                toggle: () => void toggleDifficultWord(),
              }
        }
      />
      {phase === 'flash' ? (
        <FlashTicket
          key={word.id}
          word={word}
          meaningVisible={ticketRevealed}
          onTear={revealTicket}
          focusAfterChange={focusAfterChange}
        />
      ) : (
        <QuizCard
          word={word}
          question={question}
          feedback={feedback}
          revealed={revealed}
          demo={demo}
          savesProgress={savesProgress}
          sourceUrl={sourceUrl}
          onSubmit={submit}
          onReveal={revealMeaning}
          focusAfterChange={focusAfterChange}
        />
      )}
      <SessionFooter
        action={action}
        reserveAction={phase === 'flash'}
        showSaveNote={!demo && !cardsOnly}
      >
        {note}
      </SessionFooter>
    </Layout>
  );
}
