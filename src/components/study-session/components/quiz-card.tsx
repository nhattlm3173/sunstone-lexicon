import { Check, X } from "lucide-react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { ExternalLink } from "@/components/external-link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Layout } from "@/components/ui/layout";
import { Heading, Text } from "@/components/ui/typography";
import type { Vocabulary } from "@/lib/types";

type Feedback = { correct: boolean; selected: string };

type Props = {
  word: Vocabulary;
  options: string[];
  feedback: Feedback | null;
  revealed: boolean;
  demo: boolean;
  savesProgress: boolean;
  sourceUrl: string | null;
  onSubmit: (meaning: string) => void;
  onReveal: () => void;
  focusAfterChange: (element: HTMLElement | null) => void;
};

function MeaningChoices({ options, meaning, feedback, onSubmit }: Pick<Props, "options" | "feedback" | "onSubmit"> & { meaning: string }) {
  return (
    <Layout className="choices">
      <Heading as="h3">Chọn nghĩa đúng</Heading>
      <Layout className="choice-grid">
        {options.map((option) => {
          const isCorrect = feedback && option === meaning;
          const isWrong = feedback && option === feedback.selected && !feedback.correct;

          return (
            <Button
              variant="outline"
              key={option}
              className={`choice-button ${isCorrect ? "choice-correct" : ""} ${isWrong ? "choice-wrong" : ""}`}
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

function MeaningSelfCheck({ meaning, revealed, answered, onSubmit, onReveal, focusAfterChange }:
  Pick<Props, "revealed" | "onSubmit" | "onReveal" | "focusAfterChange"> & { meaning: string; answered: boolean }) {
  return (
    <Layout className="self-check">
      <Heading as="h3">Tự nhớ nghĩa của từ</Heading>
      {!revealed ? <Button onClick={onReveal}>Xem nghĩa</Button> : (
        <>
          <Layout className="revealed-meaning" tabIndex={-1} ref={focusAfterChange}>{meaning}</Layout>
          <Layout className="self-check-actions">
            <Button variant="outline" onClick={() => onSubmit("__incorrect__")} disabled={answered}>Chưa nhớ</Button>
            <Button onClick={() => onSubmit(meaning)} disabled={answered}>Đã nhớ</Button>
          </Layout>
        </>
      )}
    </Layout>
  );
}

function AnswerFeedback({ word, correct, demo, savesProgress, sourceUrl, focusAfterChange }:
  Pick<Props, "word" | "demo" | "savesProgress" | "sourceUrl" | "focusAfterChange"> & { correct: boolean }) {
  const reduceMotion = useReducedMotion();

  return (
    <m.div
      className={`answer-feedback ${correct ? "is-correct" : "is-wrong"}`}
      initial={reduceMotion ? false : { opacity: 0.85, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
    >
      <Text as="strong" tabIndex={-1} ref={focusAfterChange}>{correct ? "Đúng" : "Chưa đúng"}</Text>
      <Text>Nghĩa: {word.meaning_vi}</Text>
      {word.example_en && (
        <Text as="p">
          <Text lang="en">{word.example_en}</Text>
          {word.example_vi && <Text as="small">{word.example_vi}</Text>}
        </Text>
      )}
      {word.collocation && <Text as="small">Cụm từ: <Text lang="en">{word.collocation}</Text></Text>}
      {(word.source_title || word.source_license) && (
        <Text as="small" className="source-credit">
          Nguồn: {sourceUrl
            ? <ExternalLink href={sourceUrl}>{word.source_title || word.source_url}</ExternalLink>
            : (word.source_title || "Nguồn tham khảo")}
          {word.source_license ? ` · ${word.source_license}` : ""}
        </Text>
      )}
      {!correct && !demo && (
        <Text as="small">Từ này sẽ được thêm vào Từ cần ôn lại khi bạn hoàn thành lượt.{savesProgress && " Từ này sẽ đến hạn ôn theo lịch sau 10 phút."}</Text>
      )}
    </m.div>
  );
}

export function QuizCard({ word, options, feedback, revealed, demo, savesProgress, sourceUrl, onSubmit, onReveal, focusAfterChange }: Props) {
  return (
    <Card className="session-card">
      <CardContent>
        <Layout className="word-prompt">
          <Heading key={word.id} lang="en" tabIndex={-1} ref={focusAfterChange}>{word.term}</Heading>
          <Layout className="word-meta"><Text lang="en">{word.part_of_speech}</Text>{word.ipa && <Text>{word.ipa}</Text>}</Layout>
        </Layout>
        {options.length > 1 ? (
          <MeaningChoices options={options} meaning={word.meaning_vi} feedback={feedback} onSubmit={onSubmit} />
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
