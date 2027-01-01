import { locales, studyConfig } from '@/lib/app-config';
import { Check, X } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { ExternalLink } from '@/components/external-link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Layout } from '@/components/ui/layout';
import { Heading, Text } from '@/components/ui/typography';
import type { Vocabulary } from '@/lib/types';
import type { QuizQuestion } from '../lib/quiz-question';
import styles from './quiz-card.module.css';

type Feedback = { correct: boolean; selected: string };

type Props = {
  word: Vocabulary;
  question: QuizQuestion;
  feedback: Feedback | null;
  revealed: boolean;
  demo: boolean;
  savesProgress: boolean;
  sourceUrl: string | null;
  onSubmit: (meaning: string) => void;
  onReveal: () => void;
  focusAfterChange: (element: HTMLElement | null) => void;
};

function MeaningChoices({
  options,
  meaning,
  feedback,
  onSubmit,
}: Pick<Props, 'feedback' | 'onSubmit'> & {
  options: string[];
  meaning: string;
}) {
  return (
    <Layout className="choices">
      <Layout className="choice-grid">
        {options.map((option) => {
          const isCorrect = feedback && option === meaning;
          const isWrong =
            feedback && option === feedback.selected && !feedback.correct;

          return (
            <Button
              variant="outline"
              key={option}
              className={`choice-button ${isCorrect ? 'choice-correct' : ''} ${isWrong ? 'choice-wrong' : ''}`}
              onClick={() => onSubmit(option)}
              disabled={Boolean(feedback)}
            >
              <Text>{option}</Text>
              {isCorrect && <Check size={18} aria-hidden="true" />}
              {isWrong && <X size={18} aria-hidden="true" />}
            </Button>
          );
        })}
      </Layout>
    </Layout>
  );
}

function MeaningSelfCheck({
  meaning,
  revealed,
  answered,
  onSubmit,
  onReveal,
  focusAfterChange,
}: Pick<Props, 'revealed' | 'onSubmit' | 'onReveal' | 'focusAfterChange'> & {
  meaning: string;
  answered: boolean;
}) {
  return (
    <Layout className="self-check">
      {!revealed ? (
        <Button onClick={onReveal}>Xem nghĩa</Button>
      ) : (
        <>
          <Layout
            className="revealed-meaning"
            tabIndex={-1}
            ref={focusAfterChange}
          >
            {meaning}
          </Layout>
          <Layout className="self-check-actions">
            <Button
              variant="outline"
              onClick={() => onSubmit(studyConfig.incorrectChoice)}
              disabled={answered}
            >
              Chưa nhớ
            </Button>
            <Button onClick={() => onSubmit(meaning)} disabled={answered}>
              Đã nhớ
            </Button>
          </Layout>
        </>
      )}
    </Layout>
  );
}

function AnswerFeedback({
  word,
  correct,
  contextual,
  demo,
  savesProgress,
  sourceUrl,
  focusAfterChange,
}: Pick<
  Props,
  'word' | 'demo' | 'savesProgress' | 'sourceUrl' | 'focusAfterChange'
> & { correct: boolean; contextual: boolean }) {
  const reduceMotion = useReducedMotion();
  const englishExample = contextual ? null : word.example_en;

  return (
    <m.div
      className={`answer-feedback ${correct ? 'is-correct' : 'is-wrong'}`}
      initial={reduceMotion ? false : { opacity: 0.85, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
    >
      <Text as="strong" tabIndex={-1} ref={focusAfterChange}>
        {correct ? 'Đúng' : 'Chưa đúng'}
      </Text>
      <Text>Nghĩa: {word.meaning_vi}</Text>
      {(englishExample || word.example_vi) && (
        <Text as="p">
          {englishExample && (
            <Text lang={locales.english}>{englishExample}</Text>
          )}
          {word.example_vi && (
            <Text as="small" lang={locales.vietnamese}>
              {word.example_vi}
            </Text>
          )}
        </Text>
      )}
      {word.collocation && (
        <Text as="small">
          Cụm từ: <Text lang={locales.english}>{word.collocation}</Text>
        </Text>
      )}
      {(word.source_title || word.source_license) && (
        <Text as="small" className="source-credit">
          Nguồn:{' '}
          {sourceUrl ? (
            <ExternalLink href={sourceUrl}>
              {word.source_title || word.source_url}
            </ExternalLink>
          ) : (
            word.source_title || 'Nguồn tham khảo'
          )}
          {word.source_license ? ` · ${word.source_license}` : ''}
        </Text>
      )}
      {!correct && !demo && (
        <Text as="small">
          Từ này sẽ được thêm vào Từ cần ôn lại khi bạn hoàn thành lượt.
          {savesProgress && ' Từ này sẽ đến hạn ôn theo lịch sau 10 phút.'}
        </Text>
      )}
    </m.div>
  );
}

export function QuizCard({
  word,
  question,
  feedback,
  revealed,
  demo,
  savesProgress,
  sourceUrl,
  onSubmit,
  onReveal,
  focusAfterChange,
}: Props) {
  const { prompt, example, options } = question;
  return (
    <Card className="session-card">
      <CardContent>
        <Layout className="word-prompt">
          <Heading
            key={word.id}
            lang={locales.english}
            tabIndex={-1}
            ref={focusAfterChange}
          >
            {word.term}
          </Heading>
          <Layout className="word-meta">
            <Text lang={locales.english}>{word.part_of_speech}</Text>
            {word.ipa && <Text>{word.ipa}</Text>}
          </Layout>
        </Layout>
        <Layout className={styles.question}>
          <Heading as="h3">{prompt}</Heading>
          {example && (
            <Text as="p" lang={locales.english} className={styles.context}>
              {example}
            </Text>
          )}
        </Layout>
        {options.length > 1 ? (
          <MeaningChoices
            options={options}
            meaning={word.meaning_vi}
            feedback={feedback}
            onSubmit={onSubmit}
          />
        ) : (
          <MeaningSelfCheck
            meaning={word.meaning_vi}
            revealed={revealed}
            answered={Boolean(feedback)}
            onSubmit={onSubmit}
            onReveal={onReveal}
            focusAfterChange={focusAfterChange}
          />
        )}
        <Layout role="status">
          {feedback && (
            <AnswerFeedback
              word={word}
              correct={feedback.correct}
              contextual={Boolean(example)}
              demo={demo}
              savesProgress={savesProgress}
              sourceUrl={sourceUrl}
              focusAfterChange={focusAfterChange}
            />
          )}
        </Layout>
      </CardContent>
    </Card>
  );
}
