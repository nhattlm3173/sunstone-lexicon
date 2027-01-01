-- Rebuild the derived catalog with stable integer rowids for external-content FTS5.
DROP TRIGGER catalog_search_word_insert;
DROP TRIGGER catalog_search_word_update;
DROP TRIGGER catalog_search_word_delete;
DROP TRIGGER catalog_search_topic_insert;
DROP TRIGGER catalog_search_topic_update;
DROP TRIGGER catalog_search_topic_delete;
DROP VIEW catalog_search_folded;
DROP VIEW catalog_search_source;
DROP TABLE catalog_search_entries;

CREATE TABLE catalog_search_entries (
  search_id INTEGER PRIMARY KEY,
  kind TEXT NOT NULL,
  id TEXT NOT NULL,
  term TEXT NOT NULL,
  meaning TEXT NOT NULL,
  UNIQUE (kind, id)
);

CREATE INDEX catalog_search_kind_term_idx
  ON catalog_search_entries (kind, term, search_id);

CREATE VIEW catalog_search_source AS
SELECT 'word' AS kind, id, term, meaning_vi AS meaning FROM vocabulary
UNION ALL
SELECT 'topic', id, name, replace(name, ' & ', ' và ') FROM vocabulary_topics;

-- Fold accents, turn punctuation into word boundaries, and collapse whitespace.
-- The topic meaning keeps the '&' alias as Vietnamese "và" before folding.
CREATE VIEW catalog_search_folded AS
SELECT source.kind, source.id,
  (
    WITH RECURSIVE folded(position, value) AS (
      VALUES (1, '')
      UNION ALL
      SELECT position + 1, value || CASE
        WHEN unicode(substr(source.term, position, 1)) BETWEEN 768 AND 879 THEN ''
        WHEN instr('!"#$%&''()*+,-./:;<=>?@[\]^_`{|}~‘’‚‛“”„‟‐‑‒–—―−', substr(source.term, position, 1)) > 0
          THEN CASE WHEN substr(value, -1) = ' ' THEN '' ELSE ' ' END
        WHEN substr(source.term, position, 1) IN (' ', char(9), char(10), char(13), char(160))
          THEN CASE WHEN substr(value, -1) = ' ' THEN '' ELSE ' ' END
        ELSE coalesce(
          (SELECT folded FROM catalog_search_letters WHERE letter = substr(source.term, position, 1)),
          lower(substr(source.term, position, 1))
        )
      END FROM folded WHERE position <= length(source.term)
    )
    SELECT trim(value) FROM folded WHERE position > length(source.term)
  ) AS term,
  (
    WITH RECURSIVE folded(position, value) AS (
      VALUES (1, '')
      UNION ALL
      SELECT position + 1, value || CASE
        WHEN unicode(substr(source.meaning, position, 1)) BETWEEN 768 AND 879 THEN ''
        WHEN instr('!"#$%&''()*+,-./:;<=>?@[\]^_`{|}~‘’‚‛“”„‟‐‑‒–—―−', substr(source.meaning, position, 1)) > 0
          THEN CASE WHEN substr(value, -1) = ' ' THEN '' ELSE ' ' END
        WHEN substr(source.meaning, position, 1) IN (' ', char(9), char(10), char(13), char(160))
          THEN CASE WHEN substr(value, -1) = ' ' THEN '' ELSE ' ' END
        ELSE coalesce(
          (SELECT folded FROM catalog_search_letters WHERE letter = substr(source.meaning, position, 1)),
          lower(substr(source.meaning, position, 1))
        )
      END FROM folded WHERE position <= length(source.meaning)
    )
    SELECT trim(value) FROM folded WHERE position > length(source.meaning)
  ) AS meaning
FROM catalog_search_source source;

INSERT INTO catalog_search_entries (kind, id, term, meaning)
SELECT kind, id, term, meaning FROM catalog_search_folded;

CREATE VIRTUAL TABLE catalog_search_fts USING fts5(
  term,
  meaning,
  content='catalog_search_entries',
  content_rowid='search_id',
  tokenize='trigram'
);

CREATE TRIGGER catalog_search_entries_insert AFTER INSERT ON catalog_search_entries BEGIN
  INSERT INTO catalog_search_fts (rowid, term, meaning)
  VALUES (NEW.search_id, NEW.term, NEW.meaning);
END;

CREATE TRIGGER catalog_search_entries_delete AFTER DELETE ON catalog_search_entries BEGIN
  INSERT INTO catalog_search_fts (catalog_search_fts, rowid, term, meaning)
  VALUES ('delete', OLD.search_id, OLD.term, OLD.meaning);
END;

CREATE TRIGGER catalog_search_entries_update AFTER UPDATE OF term, meaning ON catalog_search_entries BEGIN
  INSERT INTO catalog_search_fts (catalog_search_fts, rowid, term, meaning)
  VALUES ('delete', OLD.search_id, OLD.term, OLD.meaning);
  INSERT INTO catalog_search_fts (rowid, term, meaning)
  VALUES (NEW.search_id, NEW.term, NEW.meaning);
END;

-- Populate the external-content index from the completed backfill.
INSERT INTO catalog_search_fts (catalog_search_fts) VALUES ('rebuild');

CREATE TRIGGER catalog_search_word_insert AFTER INSERT ON vocabulary BEGIN
  INSERT INTO catalog_search_entries (kind, id, term, meaning)
  SELECT kind, id, term, meaning FROM catalog_search_folded
  WHERE kind = 'word' AND id = NEW.id
  ON CONFLICT (kind, id) DO UPDATE SET term = excluded.term, meaning = excluded.meaning;
END;

CREATE TRIGGER catalog_search_word_update AFTER UPDATE OF id, term, meaning_vi ON vocabulary
WHEN OLD.id <> NEW.id OR OLD.term <> NEW.term OR OLD.meaning_vi <> NEW.meaning_vi BEGIN
  DELETE FROM catalog_search_entries
  WHERE kind = 'word' AND id = OLD.id AND OLD.id <> NEW.id;
  INSERT INTO catalog_search_entries (kind, id, term, meaning)
  SELECT kind, id, term, meaning FROM catalog_search_folded
  WHERE kind = 'word' AND id = NEW.id
  ON CONFLICT (kind, id) DO UPDATE SET term = excluded.term, meaning = excluded.meaning;
END;

CREATE TRIGGER catalog_search_word_delete AFTER DELETE ON vocabulary BEGIN
  DELETE FROM catalog_search_entries WHERE kind = 'word' AND id = OLD.id;
END;

CREATE TRIGGER catalog_search_topic_insert AFTER INSERT ON vocabulary_topics BEGIN
  INSERT INTO catalog_search_entries (kind, id, term, meaning)
  SELECT kind, id, term, meaning FROM catalog_search_folded
  WHERE kind = 'topic' AND id = NEW.id
  ON CONFLICT (kind, id) DO UPDATE SET term = excluded.term, meaning = excluded.meaning;
END;

CREATE TRIGGER catalog_search_topic_update AFTER UPDATE OF id, name ON vocabulary_topics
WHEN OLD.id <> NEW.id OR OLD.name <> NEW.name BEGIN
  DELETE FROM catalog_search_entries
  WHERE kind = 'topic' AND id = OLD.id AND OLD.id <> NEW.id;
  INSERT INTO catalog_search_entries (kind, id, term, meaning)
  SELECT kind, id, term, meaning FROM catalog_search_folded
  WHERE kind = 'topic' AND id = NEW.id
  ON CONFLICT (kind, id) DO UPDATE SET term = excluded.term, meaning = excluded.meaning;
END;

CREATE TRIGGER catalog_search_topic_delete AFTER DELETE ON vocabulary_topics BEGIN
  DELETE FROM catalog_search_entries WHERE kind = 'topic' AND id = OLD.id;
END;
