"use client";

import { AppLink as Link } from "@/components/app-link";
import { Alert, AlertAction, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, Bookmark, BookmarkCheck, Check, RotateCcw, X } from "lucide-react";
import { levelLabel } from "@/lib/types";
import { useStudySession, type Props } from "./study-session/hooks/use-study-session";

export function StudySession(props: Props) {
  const { title, demo = false, mode: initialMode = "learn", returnHref } = props;
  const {
    words, mode, cardsOnly, savesProgress, index, phase, flipped, feedback, revealed,
    correctCount, savePending, saveError, saved, markPending, markError, focusAfterChange,
    word, marked, options, toggleDifficultWord, submit, reset, advance, flipCard,
    revealMeaning, showQuiz, retrySave, sourceUrl,
  } = useStudySession(props);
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
          <h1 id="session-title" tabIndex={-1} ref={focusAfterChange}>{saveError ? "Chưa lưu được lượt học" : savePending ? "Đang lưu kết quả…" : resultTitle}</h1>
          {cardsOnly
            ? <p>Bạn đã xem <strong>{words.length}</strong> thẻ từ.</p>
            : <p>Bạn trả lời đúng <strong>{correctCount}/{words.length}</strong> từ.</p>}
          {savesProgress && correctCount < words.length && <p>Từ chưa nhớ sẽ xuất hiện lại sớm hơn trong phần ôn tập.</p>}
          {savePending && <p role="status">Đang lưu toàn bộ câu trả lời của lượt này.</p>}
          {saveError && <Alert className="session-error" variant="destructive"><AlertTitle>{saveError}</AlertTitle><AlertAction><Button variant="outline" onClick={retrySave}>Thử lưu lại</Button></AlertAction></Alert>}
          {saved && <div className="complete-actions">
            <Button size="lg" onClick={() => reset(0, savesProgress ? "practice" : mode)}>
              {demo ? "Thử lại" : cardsOnly ? "Xem lại bộ thẻ" : "Ôn lại lượt này"}
            </Button>
            {!demo && (returnHref || initialMode !== "practice") && (
              <Link className="button button-secondary" href={exitHref}>{exitLabel}</Link>
            )}
          </div>}
        </section>
        {note}
      </div>
    );
  }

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
                variant="ghost"
                className="session-mark"
                aria-pressed={marked}
                aria-label="Đánh dấu từ khó"
                title={marked ? "Bỏ đánh dấu từ khó" : "Thêm vào Từ cần ôn lại"}
                disabled={markPending}
                onClick={toggleDifficultWord}
              >
                {marked ? <BookmarkCheck size={18} aria-hidden="true" /> : <Bookmark size={18} aria-hidden="true" />} Từ khó
              </Button>
            )}
          </div>
        </div>
        {markError && <p className="session-mark-error" role="status">Chưa cập nhật được dấu từ khó. Hãy thử lại.</p>}
        <Progress
          value={Math.round(completedCount / words.length * 100)}
          aria-label="Tiến độ lượt học"
        />
      </div>
      {phase === "flash" ? (
        <div className={`flash-scene ${flipped ? "is-flipped" : ""}`}>
          <button
            type="button"
            className="flash-card"
            ref={focusAfterChange}
            onClick={flipCard}
          >
            <span className="flash-face flash-front" aria-hidden={flipped}>
              <span className="word-meta">
                <Badge variant="secondary">{levelLabel[word.level]}</Badge>
                <Badge variant="outline" lang="en">{word.part_of_speech}</Badge>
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
        <Card className="session-card">
          <CardContent>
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
                    variant="outline"
                    key={option}
                    className={`choice-button ${isCorrect ? "choice-correct" : ""} ${isWrong ? "choice-wrong" : ""}`}
                    onClick={() => submit(option)}
                    disabled={!!feedback}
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
            {!revealed ? <Button onClick={revealMeaning}>Xem nghĩa</Button> : <>
              <div className="revealed-meaning" tabIndex={-1} ref={focusAfterChange}>{word.meaning_vi}</div>
              <div className="self-check-actions">
                <Button variant="outline" onClick={() => submit("__incorrect__")} disabled={!!feedback}>Chưa nhớ</Button>
                <Button onClick={() => submit(word.meaning_vi)} disabled={!!feedback}>Đã nhớ</Button>
              </div>
            </>}
          </div>}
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
                <small>Từ này sẽ được thêm vào Từ cần ôn lại khi bạn hoàn thành lượt.{savesProgress && " Từ này sẽ đến hạn ôn theo lịch sau 10 phút."}</small>
              )}
            </div>}
          </div>
          </CardContent>
        </Card>
      )}
      <div className="session-footer">
        {cardsOnly ? (
          <div className="session-next">
            <Button size="lg" disabled={markPending} onClick={advance}>
              {index + 1 === words.length ? "Hoàn thành" : "Từ tiếp theo"} <ArrowRight size={17} aria-hidden="true" />
            </Button>
          </div>
        ) : phase === "flash" ? flipped && (
          <div className="session-next">
            <Button
              size="lg"
              onClick={showQuiz}
            >
              Kiểm tra <ArrowRight size={17} aria-hidden="true" />
            </Button>
          </div>
        ) : feedback && (
          <div className="session-next">
            <Button size="lg" disabled={markPending} onClick={advance}>
              {index + 1 === words.length ? "Xem kết quả" : "Từ tiếp theo"} <ArrowRight size={17} aria-hidden="true" />
            </Button>
          </div>
        )}
        {note}
        {!demo && !cardsOnly && <p className="demo-note">Câu trả lời sẽ được lưu khi hoàn thành lượt.</p>}
      </div>
    </section>
  );
}
