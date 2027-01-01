CREATE TABLE vocabulary_topics (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL UNIQUE CHECK (length(name) BETWEEN 1 AND 80)
);

CREATE TABLE vocabulary_headwords (
  id TEXT PRIMARY KEY NOT NULL,
  term TEXT NOT NULL,
  normalized_term TEXT NOT NULL UNIQUE
);

CREATE TABLE vocabulary (
  id TEXT PRIMARY KEY NOT NULL,
  key TEXT NOT NULL UNIQUE CHECK (length(key) BETWEEN 2 AND 100),
  term TEXT NOT NULL CHECK (length(term) BETWEEN 1 AND 120),
  part_of_speech TEXT NOT NULL CHECK (length(part_of_speech) BETWEEN 1 AND 60),
  meaning_vi TEXT NOT NULL CHECK (length(meaning_vi) BETWEEN 1 AND 300),
  example_en TEXT,
  example_vi TEXT,
  ipa TEXT,
  collocation TEXT,
  topic TEXT NOT NULL CHECK (length(topic) BETWEEN 1 AND 80),
  topic_id TEXT NOT NULL REFERENCES vocabulary_topics (id),
  headword_id TEXT NOT NULL REFERENCES vocabulary_headwords (id),
  level TEXT NOT NULL CHECK (level IN ('basic', 'intermediate', 'advanced', 'unrated')),
  source_title TEXT,
  source_url TEXT,
  source_license TEXT,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX vocabulary_topic_idx ON vocabulary (topic_id, id) WHERE is_published = 1;
CREATE INDEX vocabulary_headword_idx ON vocabulary (headword_id, id) WHERE is_published = 1;
CREATE INDEX vocabulary_meaning_idx ON vocabulary (meaning_vi) WHERE is_published = 1;

CREATE TABLE user_word_progress (
  user_id TEXT NOT NULL REFERENCES "user" (id) ON DELETE CASCADE,
  word_id TEXT NOT NULL REFERENCES vocabulary (id) ON DELETE CASCADE,
  repetitions INTEGER NOT NULL CHECK (repetitions BETWEEN 0 AND 7),
  interval_days INTEGER NOT NULL CHECK (interval_days >= 0),
  due_at TEXT NOT NULL,
  correct_count INTEGER NOT NULL CHECK (correct_count >= 0),
  wrong_count INTEGER NOT NULL CHECK (wrong_count >= 0),
  last_reviewed_at TEXT,
  PRIMARY KEY (user_id, word_id)
);

CREATE INDEX user_word_progress_due_idx ON user_word_progress (user_id, due_at);

CREATE TABLE review_attempts (
  id INTEGER PRIMARY KEY,
  client_attempt_id TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES "user" (id) ON DELETE CASCADE,
  word_id TEXT NOT NULL REFERENCES vocabulary (id) ON DELETE CASCADE,
  correct INTEGER NOT NULL CHECK (correct IN (0, 1)),
  scheduled_due_at TEXT NOT NULL,
  reviewed_at TEXT NOT NULL,
  UNIQUE (user_id, client_attempt_id)
);

CREATE TABLE user_review_words (
  user_id TEXT NOT NULL REFERENCES "user" (id) ON DELETE CASCADE,
  word_id TEXT NOT NULL REFERENCES vocabulary (id) ON DELETE CASCADE,
  reason TEXT NOT NULL CHECK (reason IN ('incorrect', 'manual')),
  added_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (user_id, word_id, reason)
);

CREATE TABLE vocabulary_confusion_attempts (
  user_id TEXT NOT NULL REFERENCES "user" (id) ON DELETE CASCADE,
  attempt_id TEXT NOT NULL,
  prompt_word_id TEXT NOT NULL REFERENCES vocabulary (id) ON DELETE CASCADE,
  chosen_word_id TEXT NOT NULL REFERENCES vocabulary (id) ON DELETE CASCADE,
  confused_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (user_id, attempt_id),
  CHECK (prompt_word_id <> chosen_word_id)
);

CREATE TRIGGER apply_review_attempt
AFTER INSERT ON review_attempts
BEGIN
  INSERT INTO user_word_progress (
    user_id, word_id, repetitions, interval_days, due_at, correct_count, wrong_count, last_reviewed_at
  )
  VALUES (
    NEW.user_id, NEW.word_id, NEW.correct,
    round(julianday(NEW.scheduled_due_at) - julianday(NEW.reviewed_at)),
    NEW.scheduled_due_at, NEW.correct, 1 - NEW.correct, NEW.reviewed_at
  )
  ON CONFLICT (user_id, word_id) DO UPDATE SET
    repetitions = CASE WHEN NEW.correct = 1 THEN min(repetitions + 1, 7) ELSE 0 END,
    interval_days = excluded.interval_days,
    due_at = excluded.due_at,
    correct_count = correct_count + excluded.correct_count,
    wrong_count = wrong_count + excluded.wrong_count,
    last_reviewed_at = excluded.last_reviewed_at;

  INSERT INTO user_review_words (user_id, word_id, reason, added_at)
  SELECT NEW.user_id, NEW.word_id, 'incorrect', NEW.reviewed_at
  WHERE NEW.correct = 0
  ON CONFLICT (user_id, word_id, reason) DO NOTHING;
END;
