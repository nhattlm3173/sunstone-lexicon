import { locales } from '@/lib/app-config';
import { Scissors } from 'lucide-react';
import { div as MotionLayout } from 'motion/react-m';
import { useId } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Canvas } from '@/components/ui/canvas';
import { Layout } from '@/components/ui/layout';
import { Heading, Text } from '@/components/ui/typography';
import { levelLabel, type Vocabulary } from '@/lib/types';
import { ticketCorners, useTicketTear } from '../hooks/use-ticket-tear';
import styles from './flash-ticket.module.css';

type Props = {
  word: Vocabulary;
  meaningVisible: boolean;
  onTear: () => void;
  focusAfterChange: (element: HTMLElement | null) => void;
};

const peelHint = 'Kéo một góc vào giữa để xé vé';
const tearLabel = 'Xé vé xem nghĩa';

function TicketMeaning({
  word,
  meaningVisible,
  focusAfterChange,
}: Omit<Props, 'onTear'>) {
  return (
    <Layout
      className={styles.meaning}
      inert={!meaningVisible}
      data-ticket-meaning
    >
      <Heading
        as="h3"
        className={styles.definition}
        tabIndex={-1}
        ref={meaningVisible ? focusAfterChange : undefined}
      >
        {word.meaning_vi}
      </Heading>
      {(word.example_en || word.example_vi) && (
        <Text as="p" className={styles.example}>
          {word.example_en && (
            <Text lang={locales.english}>{word.example_en}</Text>
          )}
          {word.example_vi && (
            <Text as="small" className={styles.translation}>
              {word.example_vi}
            </Text>
          )}
        </Text>
      )}
      {word.collocation && (
        <Text as="p" className={styles.collocation}>
          Cụm từ:{' '}
          <Text as="strong" lang={locales.english}>
            {word.collocation}
          </Text>
        </Text>
      )}
    </Layout>
  );
}

export function FlashTicket({
  word,
  meaningVisible,
  onTear,
  focusAfterChange,
}: Props) {
  const guessId = useId();
  const { corner, paperStyle, paperRef, opacity, readyToTear, buttonHandlers } =
    useTicketTear(onTear);

  return (
    <Layout className={styles.ticket} data-study-ticket>
      <Layout className={styles.upper}>
        <Layout className={styles.metadata}>
          {word.level !== 'unrated' && (
            <Badge variant="secondary">{levelLabel[word.level]}</Badge>
          )}
          <Badge variant="outline" lang={locales.english}>
            {word.part_of_speech}
          </Badge>
        </Layout>
        <Layout className={styles.prompt}>
          <Heading className={styles.term} lang={locales.english}>
            {word.term}
          </Heading>
          {word.ipa && (
            <Text as="p" className={styles.ipa}>
              {word.ipa}
            </Text>
          )}
        </Layout>
      </Layout>
      <MotionLayout
        className={styles.lower}
        style={paperStyle}
        data-peel-corner={corner}
        data-revealed={meaningVisible || undefined}
      >
        <Layout className={styles.surface}>
          <Layout className={styles.answerPaper}>
            <TicketMeaning
              word={word}
              meaningVisible={meaningVisible}
              focusAfterChange={focusAfterChange}
            />
          </Layout>
          <Layout className={styles.peel} aria-hidden="true">
            <Layout className={styles.cover}>
              <Layout className={styles.coverCopy}>
                {ticketCorners.map((position) => (
                  <Text
                    key={position}
                    className={styles.cornerMark}
                    data-corner={position}
                  />
                ))}
                <Text
                  className={styles.guess}
                  data-tear-ready={readyToTear || undefined}
                >
                  {readyToTear ? 'Thả để xé vé' : peelHint}
                </Text>
                <Text className={styles.tearLabel}>
                  <Scissors size={17} /> {tearLabel}
                </Text>
              </Layout>
            </Layout>
          </Layout>
        </Layout>
        <MotionLayout
          className={styles.foldShadow}
          aria-hidden="true"
          style={{ opacity }}
        >
          <Canvas ref={paperRef} className={styles.fold} />
        </MotionLayout>
        {!meaningVisible && (
          <Button
            type="button"
            size={null}
            variant="ghost"
            className={styles.tearButton}
            aria-label={tearLabel}
            aria-describedby={guessId}
            ref={focusAfterChange}
            {...buttonHandlers}
          >
            <Text id={guessId} className="sr-only">
              {peelHint}
            </Text>
            {ticketCorners.map((position) => (
              <Text
                key={position}
                className={styles.cornerTarget}
                data-corner={position}
                aria-hidden="true"
              />
            ))}
          </Button>
        )}
      </MotionLayout>
    </Layout>
  );
}
