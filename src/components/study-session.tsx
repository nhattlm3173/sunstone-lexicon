"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Alert, Button, Card, Progress, Tag } from "antd";
import { ArrowRight, Bookmark, BookmarkCheck, Check, RotateCcw, X } from "lucide-react";
import { answerAction, setReviewWordAction } from "@/app/actions";
import { createQuizSeed, shuffleWithSeed } from "@/lib/quiz-shuffle";
import { levelLabel, type Vocabulary } from "@/lib/types";

function score(text: string) {
  let value = 0;
  for (let i = 0; i < text.length; i++) value = ((value << 5) - value + text.charCodeAt(i)) | 0;
  return value >>> 0;
}

function choicesFor(word: Vocabulary, pool: Vocabulary[], seed: number) {
  const others = [...new Set(pool.map((item) => item.meaning_vi))]
    .filter((meaning) => meaning !== word.meaning_vi)
    .sort((a, b) => score(word.id + a) - score(word.id + b))
    .slice(0, 3);
  return shuffleWithSeed([word.meaning_vi, ...others], seed ^ score(word.id));
}

function safeSourceUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch { return null; }
}

type Feedback = { correct: boolean; selected: string };
type SessionMode = "learn" | "review" | "practice" | "cards" | "queue";
type Props = {
  title: string;
  words: Vocabulary[];
  pool: Vocabulary[];
  shuffleSeed: number;
  demo?: boolean;
  mode?: SessionMode;
  markedWordIds?: string[];
  returnHref?: string;
};

function startsWithCards(mode: SessionMode) {
  return mode === "learn" || mode === "cards";
}

function createRound(words: Vocabulary[], mode: SessionMode, seed: number) {
  return { words: startsWithCards(mode) ? words : shuffleWithSeed(words, seed), seed };
}

export function StudySession({
  title,
  words: initialWords,
  pool,
  shuffleSeed,
  demo = false,
  mode: initialMode = "learn",
  markedWordIds = [],
  returnHref,
}: Props) {
  const [{ words, seed }, setRound] = useState(() => createRound(initialWords, initialMode, shuffleSeed));
  const [mode, setMode] = useState(initialMode);
  const cardsOnly = mode === "cards";
  const savesProgress = !demo && (mode === "learn" || mode === "review");
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"flash" | "quiz">(startsWithCards(initialMode) ? "flash" : "quiz");
  const [flipped, setFlipped] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [markedIds, setMarkedIds] = useState(() => new Set(markedWordIds));
  const [markPending, setMarkPending] = useState(false);
  const [markError, setMarkError] = useState(false);
  const submittingRef = useRef(false);
  const markingRef = useRef(false);
  const attemptIdRef = useRef<string | null>(null);
  const selectedRef = useRef<string | null>(null);
  const focusRequested = useRef(false);
  const focusAfterChange = useCallback((element: HTMLElement | null) => {
    if (element && focusRequested.current) {
      focusRequested.current = false;
      element.focus();
    }
  }, []);
  const word = words[index];
  const marked = word ? markedIds.has(word.id) : false;
  const options = useMemo(() => word ? choicesFor(word, pool, seed) : [], [word, pool, seed]);

  async function toggleDifficultWord() {
    if (!word || demo || markingRef.current) return;
    const wordId = word.id;
    markingRef.current = true;
    setMarkPending(true);
    setMarkError(false);
    try {
      const { enabled } = await setReviewWordAction(wordId, "manual", !marked);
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

  async function submit(selected: string) {
    if (!word || feedback || submittingRef.current) return;
    submittingRef.current = true;
    setPending(true);
    setError(null);
    selectedRef.current ??= selected;
    try {
      let correct = selectedRef.current === word.meaning_vi;
      if (savesProgress) {
        attemptIdRef.current ??= crypto.randomUUID();
        const result = await answerAction(word.id, selectedRef.current, attemptIdRef.current);
        correct = result.correct;
      } else if (!demo && (!correct || mode === "queue")) {
        await setReviewWordAction(word.id, "incorrect", !correct);
      }
      focusRequested.current = true;
      setFeedback({ correct, selected: selectedRef.current });
      if (correct) setCorrectCount((count) => count + 1);
    } catch {
      focusRequested.current = true;
      setError("Chưa lưu được câu trả lời. Hãy thử lại; đáp án đã chọn được giữ nguyên.");
    } finally {
      setPending(false);
      submittingRef.current = false;
    }
  }

  function reset(nextIndex: number, nextMode = mode) {
    focusRequested.current = true;
    setIndex(nextIndex);
    setMode(nextMode);
    setPhase(startsWithCards(nextMode) ? "flash" : "quiz");
    setFlipped(false);
    setFeedback(null);
    setRevealed(false);
    setError(null);
    setMarkError(false);
    attemptIdRef.current = null;
    selectedRef.current = null;
    if (nextIndex === 0) {
      setRound(createRound(words, nextMode, createQuizSeed()));
      setCorrectCount(0);
    }
  }

  const note = demo
    ? <p className="demo-note">{words.length} từ minh họa · Không lưu tiến độ</p>
    : !savesProgress && !cardsOnly && <p className="demo-note">Luyện thêm · Không đổi lịch ôn</p>;

  if (!word) {
    const resultTitle = {
      learn: "Đã xong lượt học",
      review: "Đã xong lượt ôn",
      practice: "Đã xong lượt luyện",
      cards: "Đã xem xong bộ thẻ",
      queue: "Đã ôn xong lượt này",
    }[mode];
    const exitHref = returnHref ?? (initialMode === "review" ? "/library" : "/");
    const exitLabel = returnHref
      ? (returnHref === "/review" ? "Về mục Ôn tập" : "Về chủ đề")
      : (initialMode === "review" ? "Học từ mới" : "Về tổng quan");
    return (
      <div className="session-result">
        <section className="session-complete" aria-labelledby="session-title">
          <h1 id="session-title" tabIndex={-1} ref={focusAfterChange}>{resultTitle}</h1>
          {cardsOnly
            ? <p>Bạn đã xem <strong>{words.length}</strong> thẻ từ.</p>
            : <p>Bạn trả lời đúng <strong>{correctCount}/{words.length}</strong> từ.</p>}
          {savesProgress && correctCount < words.length && <p>Từ chưa nhớ sẽ xuất hiện lại sớm hơn trong phần ôn tập.</p>}
          <div className="complete-actions">
            <Button type="primary" size="large" onClick={() => reset(0, savesProgress ? "practice" : mode)}>
              {demo ? "Thử lại" : cardsOnly ? "Xem lại bộ thẻ" : "Ôn lại lượt này"}
            </Button>
            {!demo && (returnHref || initialMode !== "practice") && (
              <Link className="button button-secondary" href={exitHref}>{exitLabel}</Link>
            )}
          </div>
        </section>
        {note}
      </div>
    );
  }

  const sourceUrl = safeSourceUrl(word.source_url);
  const completedCount = index + Number(Boolean(feedback));
  return (
    <section className="session-shell" aria-labelledby="session-title">
      <div className="session-context">
        <div className="session-heading">
          <h1 id="session-title">{title}</h1>
          <div className="session-heading-actions">
            <span className="session-count">Từ {index + 1} / {words.length}</span>
            {!demo && (
              <Button
                type="text"
                className="session-mark"
                aria-pressed={marked}
                aria-label="Đánh dấu từ khó"
                title={marked ? "Bỏ đánh dấu từ khó" : "Thêm vào Từ cần ôn lại"}
                loading={markPending}
                onClick={toggleDifficultWord}
                icon={marked ? <BookmarkCheck size={18} aria-hidden="true" /> : <Bookmark size={18} aria-hidden="true" />}
              >
                Từ khó
              </Button>
            )}
          </div>
        </div>
        {markError && <p className="session-mark-error" role="status">Chưa cập nhật được dấu từ khó. Hãy thử lại.</p>}
        <Progress
          percent={Math.round(completedCount / words.length * 100)}
          showInfo={false}
          strokeColor="#8c3957"
          railColor="#e9dce1"
          aria-label="Tiến độ lượt học"
        />
      </div>
      {phase === "flash" ? (
        <div className={`flash-scene ${flipped ? "is-flipped" : ""}`}>
          <button
            type="button"
            className="flash-card"
            ref={focusAfterChange}
            onClick={() => setFlipped((value) => !value)}
          >
            <span className="flash-face flash-front" aria-hidden={flipped}>
              <span className="word-meta">
                <Tag color="magenta">{levelLabel[word.level]}</Tag>
                <Tag lang="en">{word.part_of_speech}</Tag>
              </span>
              <span className="flash-prompt">
                <strong lang="en">{word.term}</strong>
                {word.ipa && <span className="ipa">{word.ipa}</span>}
              </span>
              <span className="flip-hint"><RotateCcw size={16} aria-hidden="true" /> Lật thẻ để xem nghĩa</span>
            </span>
            <span className="flash-face flash-back" aria-hidden={!flipped}>
              <span className="flash-prompt">
                <strong>{word.meaning_vi}</strong>
                {word.example_en && <span className="flash-example">
                  <span lang="en">{word.example_en}</span>
                  {word.example_vi && <small>{word.example_vi}</small>}
                </span>}
                {word.collocation && <small>Cụm từ: <span lang="en">{word.collocation}</span></small>}
              </span>
              <span className="flip-hint"><RotateCcw size={16} aria-hidden="true" /> Lật lại mặt từ</span>
            </span>
          </button>
        </div>
      ) : (
        <Card className="session-card" variant="outlined">
          <div className="word-prompt">
            <h2 key={word.id} lang="en" tabIndex={-1} ref={focusAfterChange}>{word.term}</h2>
            <div className="word-meta"><span lang="en">{word.part_of_speech}</span>{word.ipa && <span>{word.ipa}</span>}</div>
          </div>
          {options.length > 1 ? <div className="choices">
            <h3>Chọn nghĩa đúng</h3>
            <div className="choice-grid">
              {options.map((option) => {
                const isCorrect = feedback && option === word.meaning_vi;
                const isWrong = feedback && option === feedback.selected && !feedback.correct;
                return (
                  <Button
                    block
                    key={option}
                    className={`choice-button ${isCorrect ? "choice-correct" : ""} ${isWrong ? "choice-wrong" : ""}`}
                    onClick={() => submit(option)}
                    disabled={pending || !!feedback || !!error}
                  >
                    <span>{option}</span>
                    {isCorrect && <Check size={18} aria-hidden="true" />}
                    {isWrong && <X size={18} aria-hidden="true" />}
                  </Button>
                );
              })}
            </div>
          </div> : <div className="self-check">
            <h3>Tự nhớ nghĩa của từ</h3>
            {!revealed ? <Button onClick={() => {
              focusRequested.current = true;
              setRevealed(true);
            }}>Xem nghĩa</Button> : <>
              <div className="revealed-meaning" tabIndex={-1} ref={focusAfterChange}>{word.meaning_vi}</div>
              <div className="self-check-actions">
                <Button onClick={() => submit("__incorrect__")} disabled={pending || !!feedback || !!error}>Chưa nhớ</Button>
                <Button type="primary" onClick={() => submit(word.meaning_vi)} disabled={pending || !!feedback || !!error}>Đã nhớ</Button>
              </div>
            </>}
          </div>}
          {pending && !error && <p className="saving-status" role="status">{savesProgress ? "Đang lưu câu trả lời…" : "Đang kiểm tra…"}</p>}
          {error && <Alert className="session-error" type="error" showIcon title={error} action={
            <Button ref={focusAfterChange} onClick={() => submit(selectedRef.current ?? "")} disabled={pending}>Thử lại</Button>
          } />}
          <div role="status">
            {feedback && <div className={`answer-feedback ${feedback.correct ? "is-correct" : "is-wrong"}`}>
              <strong tabIndex={-1} ref={focusAfterChange}>{feedback.correct ? "Đúng" : "Chưa đúng"}</strong>
              <span>Nghĩa: {word.meaning_vi}</span>
              {word.example_en && <p><span lang="en">{word.example_en}</span>{word.example_vi && <small>{word.example_vi}</small>}</p>}
              {word.collocation && <small>Cụm từ: <span lang="en">{word.collocation}</span></small>}
              {(word.source_title || word.source_license) && <small className="source-credit">
                Nguồn: {sourceUrl ? <a href={sourceUrl} target="_blank" rel="noopener noreferrer">{word.source_title || word.source_url}</a> : (word.source_title || "Nguồn tham khảo")}
                {word.source_license ? ` · ${word.source_license}` : ""}
              </small>}
              {!feedback.correct && !demo && (
                <small>Đã thêm vào Từ cần ôn lại.{savesProgress && " Từ này sẽ đến hạn ôn theo lịch sau 10 phút."}</small>
              )}
            </div>}
          </div>
        </Card>
      )}
      <div className="session-footer">
        {cardsOnly ? (
          <div className="session-next">
            <Button type="primary" size="large" disabled={markPending} onClick={() => reset(index + 1)} icon={<ArrowRight size={17} aria-hidden="true" />} iconPlacement="end">
              {index + 1 === words.length ? "Hoàn thành" : "Từ tiếp theo"}
            </Button>
          </div>
        ) : phase === "flash" ? flipped && (
          <div className="session-next">
            <Button
              type="primary"
              size="large"
              onClick={() => {
                focusRequested.current = true;
                setPhase("quiz");
              }}
              icon={<ArrowRight size={17} aria-hidden="true" />}
              iconPlacement="end"
            >
              Kiểm tra
            </Button>
          </div>
        ) : feedback && (
          <div className="session-next">
            <Button type="primary" size="large" disabled={markPending} onClick={() => reset(index + 1)} icon={<ArrowRight size={17} aria-hidden="true" />} iconPlacement="end">
              {index + 1 === words.length ? "Xem kết quả" : "Từ tiếp theo"}
            </Button>
          </div>
        )}
        {note}
      </div>
    </section>
  );
}
