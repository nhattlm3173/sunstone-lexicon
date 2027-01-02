'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { setReviewWordAction, submitAnswersAction } from '@/app/actions';
import { refreshStudyData } from '@/components/workspace-data/use-workspace-data';
import type { AnswerMode } from '@/lib/app-config';
import { createQuizSeed, shuffleWithSeed } from '@/lib/quiz-shuffle';
import { recordSearchEvent } from '@/lib/search-measurement';
import type { StudyAnswer, Vocabulary } from '@/lib/types';
import { getQuizQuestion, type QuizSenseCandidate } from '../lib/quiz-question';

function safeSourceUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:'
      ? url.href
      : null;
  } catch {
    return null;
  }
}

type Feedback = { correct: boolean; selected: string };
type SessionMode = AnswerMode | 'cards';
export type Props = {
  title: string;
  words: Vocabulary[];
  meanings: string[];
  senseCandidates?: readonly QuizSenseCandidate[];
  shuffleSeed: number;
  demo?: boolean;
  mode?: SessionMode;
  markedWordIds?: string[];
  returnHref?: string;
  returnLabel?: string;
};

function startsWithCards(mode: SessionMode) {
  return mode === 'learn' || mode === 'cards';
}

function createRound(words: Vocabulary[], mode: SessionMode, seed: number) {
  return {
    words: startsWithCards(mode) ? words : shuffleWithSeed(words, seed),
    seed,
  };
}

export function useStudySession({
  words: initialWords,
  meanings,
  senseCandidates = initialWords,
  shuffleSeed,
  demo = false,
  mode: initialMode = 'learn',
  markedWordIds = [],
}: Props) {
  const [{ words, seed }, setRound] = useState(() =>
    createRound(initialWords, initialMode, shuffleSeed),
  );
  const [mode, setMode] = useState(initialMode);
  const cardsOnly = mode === 'cards';
  const savesProgress = !demo && (mode === 'learn' || mode === 'review');
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<'flash' | 'quiz'>(
    startsWithCards(initialMode) ? 'flash' : 'quiz',
  );
  const [ticketRevealed, setTicketRevealed] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [savePending, setSavePending] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(demo || initialMode === 'cards');
  const [markedIds, setMarkedIds] = useState(() => new Set(markedWordIds));
  const [markPending, setMarkPending] = useState(false);
  const [markError, setMarkError] = useState(false);
  const markingRef = useRef(false);
  const answersRef = useRef<StudyAnswer[]>([]);
  const savingRef = useRef(false);
  const focusRequested = useRef(false);
  const focusAfterChange = useCallback((element: HTMLElement | null) => {
    if (element && focusRequested.current) {
      focusRequested.current = false;
      element.focus();
    }
  }, []);
  const word = words[index];
  const marked = word ? markedIds.has(word.id) : false;
  const question = useMemo(
    () =>
      word ? getQuizQuestion(word, meanings, senseCandidates, seed) : undefined,
    [word, meanings, senseCandidates, seed],
  );

  async function toggleDifficultWord() {
    if (!word || demo || markingRef.current) return;
    const wordId = word.id;
    markingRef.current = true;
    setMarkPending(true);
    setMarkError(false);
    try {
      const { enabled } = await setReviewWordAction(wordId, 'manual', !marked);
      refreshStudyData();
      setMarkedIds((ids) => {
        const nextIds = new Set(ids);
        if (enabled) nextIds.add(wordId);
        else nextIds.delete(wordId);
        return nextIds;
      });
    } catch {
      setMarkError(true);
    } finally {
      setMarkPending(false);
      markingRef.current = false;
    }
  }

  function submit(selected: string) {
    if (!word || feedback) return;
    const correct = selected === word.meaning_vi;
    if (demo) recordSearchEvent('demo_start');
    if (!demo)
      answersRef.current.push({
        wordId: word.id,
        selectedMeaning: selected,
        attemptId: crypto.randomUUID(),
      });
    focusRequested.current = true;
    setFeedback({ correct, selected });
    if (correct) setCorrectCount((count) => count + 1);
  }

  async function saveAnswers() {
    if (demo || mode === 'cards' || saved || savingRef.current) return;
    if (answersRef.current.length !== words.length) {
      setSaveError('Chưa đủ câu trả lời để lưu lượt học.');
      return;
    }
    savingRef.current = true;
    setSavePending(true);
    setSaveError(null);
    try {
      const result = await submitAnswersAction(answersRef.current, mode);
      refreshStudyData();
      setCorrectCount(result.correctCount);
      answersRef.current = [];
      setSaved(true);
    } catch {
      setSaveError('Hãy thử lại trước khi rời trang.');
    } finally {
      setSavePending(false);
      savingRef.current = false;
    }
  }

  function reset(nextIndex: number, nextMode = mode) {
    focusRequested.current = true;
    setIndex(nextIndex);
    setMode(nextMode);
    setPhase(startsWithCards(nextMode) ? 'flash' : 'quiz');
    setTicketRevealed(false);
    setFeedback(null);
    setRevealed(false);
    setMarkError(false);
    if (nextIndex === 0) {
      setRound(createRound(words, nextMode, createQuizSeed()));
      setCorrectCount(0);
      answersRef.current = [];
      setSaved(demo || nextMode === 'cards');
      setSaveError(null);
    }
  }

  function advance() {
    const nextIndex = index + 1;
    reset(nextIndex);
    if (nextIndex >= words.length) {
      if (demo) recordSearchEvent('demo_complete');
      else void saveAnswers();
    }
  }

  function revealTicket() {
    if (demo) recordSearchEvent('demo_start');
    focusRequested.current = true;
    setTicketRevealed(true);
  }

  function revealMeaning() {
    if (demo) recordSearchEvent('demo_start');
    focusRequested.current = true;
    setRevealed(true);
  }
  function showQuiz() {
    focusRequested.current = true;
    setPhase('quiz');
  }
  return {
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
    retrySave: saveAnswers,
    sourceUrl: word ? safeSourceUrl(word.source_url) : null,
  };
}
