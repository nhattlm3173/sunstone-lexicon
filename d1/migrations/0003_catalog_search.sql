CREATE TABLE catalog_search_letters (
  letter TEXT PRIMARY KEY,
  folded TEXT NOT NULL
) WITHOUT ROWID;

WITH RECURSIVE
  groups(folded, letters) AS (VALUES
    ('a', 'àáảãạâầấẩẫậăằắẳẵặäåāÀÁẢÃẠÂẦẤẨẪẬĂẰẮẲẴẶÄÅĀ'),
    ('e', 'èéẻẽẹêềếểễệëēÈÉẺẼẸÊỀẾỂỄỆËĒ'),
    ('i', 'ìíỉĩịïīÌÍỈĨỊÏĪ'),
    ('o', 'òóỏõọôồốổỗộơờớởỡợöōøÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÖŌØ'),
    ('u', 'ùúủũụưừứửữựüūÙÚỦŨỤƯỪỨỬỮỰÜŪ'),
    ('y', 'ỳýỷỹỵÿỲÝỶỸỴŸ'),
    ('d', 'đĐ'), ('c', 'çÇ'), ('n', 'ñÑ')
  ),
  characters(folded, letters, position) AS (
    SELECT folded, letters, 1 FROM groups
    UNION ALL
    SELECT folded, letters, position + 1 FROM characters WHERE position < length(letters)
  )
INSERT INTO catalog_search_letters SELECT substr(letters, position, 1), folded FROM characters;

CREATE TABLE catalog_search_entries (
  kind TEXT NOT NULL,
  id TEXT NOT NULL,
  term TEXT NOT NULL,
  meaning TEXT NOT NULL,
  PRIMARY KEY (kind, id)
) WITHOUT ROWID;

-- Correlating the fold with a source row lets each trigger refresh one entry
-- while the initial backfill uses the same normalization.
CREATE VIEW catalog_search_source AS
SELECT 'word' AS kind, id, term, meaning_vi AS meaning FROM vocabulary
UNION ALL
SELECT 'topic', id, name, replace(name, ' & ', ' và ') FROM vocabulary_topics;

CREATE VIEW catalog_search_folded AS
SELECT source.kind, source.id,
  (
    WITH RECURSIVE folded(position, value) AS (
      VALUES (1, '')
      UNION ALL
      SELECT position + 1, value || CASE
        WHEN unicode(substr(source.term, position, 1)) BETWEEN 768 AND 879 THEN ''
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

INSERT INTO catalog_search_entries SELECT kind, id, term, meaning FROM catalog_search_folded;

CREATE TRIGGER catalog_search_word_insert AFTER INSERT ON vocabulary
BEGIN
  INSERT INTO catalog_search_entries SELECT kind, id, term, meaning FROM catalog_search_folded
  WHERE kind = 'word' AND id = NEW.id;
END;

CREATE TRIGGER catalog_search_word_update AFTER UPDATE OF term, meaning_vi ON vocabulary
WHEN OLD.term <> NEW.term OR OLD.meaning_vi <> NEW.meaning_vi
BEGIN
  REPLACE INTO catalog_search_entries SELECT kind, id, term, meaning FROM catalog_search_folded
  WHERE kind = 'word' AND id = NEW.id;
END;

CREATE TRIGGER catalog_search_word_delete AFTER DELETE ON vocabulary
BEGIN
  DELETE FROM catalog_search_entries WHERE kind = 'word' AND id = OLD.id;
END;

CREATE TRIGGER catalog_search_topic_insert AFTER INSERT ON vocabulary_topics
BEGIN
  INSERT INTO catalog_search_entries SELECT kind, id, term, meaning FROM catalog_search_folded
  WHERE kind = 'topic' AND id = NEW.id;
END;

CREATE TRIGGER catalog_search_topic_update AFTER UPDATE OF name ON vocabulary_topics
WHEN OLD.name <> NEW.name
BEGIN
  REPLACE INTO catalog_search_entries SELECT kind, id, term, meaning FROM catalog_search_folded
  WHERE kind = 'topic' AND id = NEW.id;
END;

CREATE TRIGGER catalog_search_topic_delete AFTER DELETE ON vocabulary_topics
BEGIN
  DELETE FROM catalog_search_entries WHERE kind = 'topic' AND id = OLD.id;
END;
