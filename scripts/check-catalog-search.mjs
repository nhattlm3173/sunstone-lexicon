import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { normalizeSearch } from '../src/lib/vocabulary-search.ts';
import {
  catalogPageSize,
  parsePrivateCursor,
} from '../src/lib/catalog-pagination.ts';
import {
  getPublicWord,
  getStudyNotes,
  listPublicFolders,
  listPublicWords,
  publicTopics,
  searchPublicWords,
} from '../src/lib/public-vocabulary.ts';

const db = new DatabaseSync(':memory:');
const migrate = (name) =>
  db.exec(readFileSync(`d1/migrations/${name}.sql`, 'utf8'));
for (const name of ['0001_auth', '0002_vocabulary', '0003_catalog_search'])
  migrate(name);

// A deployed database already has entries when 0004 runs.
db.exec(`
  INSERT INTO vocabulary_topics (id, name) VALUES ('t', 'Tài chính & Kế toán');
  INSERT INTO vocabulary_headwords (id, term, normalized_term) VALUES ('h', 'invoice', 'invoice');
  INSERT INTO vocabulary (id, key, term, part_of_speech, meaning_vi, topic, topic_id, headword_id, level)
  VALUES ('w', 'invoice', 'Invoice', 'noun', 'Hóa-đơn!', 'Tài chính & Kế toán', 't', 'h', 'basic');
`);
migrate('0004_catalog_fts');

const lookup = db.prepare(`
  SELECT s.id, s.search_id FROM catalog_search_fts
  JOIN catalog_search_entries s ON s.search_id = catalog_search_fts.rowid
  WHERE catalog_search_fts MATCH ?
`);
const find = (q) => lookup.all(`"${normalizeSearch(q)}"`);
const invoice = find('voi');
assert.equal(invoice.length, 1);
assert.equal(invoice[0].id, 'w');
for (const q of [
  'INVOICE!',
  'hóa đơn',
  'HOA,  DON',
  'hoá—đơn',
  'hoá đơn'.normalize('NFD'),
]) {
  assert.deepEqual(find(q), invoice);
}
assert.equal(find('tai chinh va ke toan')[0].id, 't');
db.exec("UPDATE vocabulary SET meaning_vi = 'Chứng từ' WHERE id = 'w'");
assert.deepEqual(find('hoa don'), []);
assert.deepEqual(find('chung tu'), invoice);
db.exec("DELETE FROM vocabulary WHERE id = 'w'");
assert.deepEqual(find('invoice'), []);

const insert = db.prepare(
  'INSERT INTO vocabulary_topics(id, name) VALUES (?, ?)',
);
for (const name of [
  'Check-in',
  'Giá / vé',
  'Thư‘mời’',
  'HỒ SƠ...',
  'Công   việc',
]) {
  insert.run(name, name);
  const row = db
    .prepare('SELECT term FROM catalog_search_entries WHERE id = ?')
    .get(name);
  assert.equal(row?.term, normalizeSearch(name));
}
db.exec(
  "UPDATE vocabulary_topics SET name = 'Văn phòng' WHERE id = 'Check-in'",
);
assert.deepEqual(find('check in'), []);
assert.equal(find('van phong').length, 1);
db.exec("DELETE FROM vocabulary_topics WHERE id = 'Check-in'");
assert.deepEqual(find('van phong'), []);
db.exec(
  "INSERT INTO catalog_search_fts(catalog_search_fts, rank) VALUES('integrity-check', 1)",
);
db.close();

assert.equal(catalogPageSize, 20);
assert.deepEqual(parsePrivateCursor('["0invoice","id",22]'), [
  '0invoice',
  'id',
  22,
]);
assert.equal(parsePrivateCursor('["0invoice","id",-1]'), undefined);
assert.equal(parsePrivateCursor('invalid'), undefined);
const order = listPublicWords(undefined, 'ĐẶT-MUA!').find(
  ({ tile }) => tile.term === 'order',
);
assert.equal(order?.tile.meaning, 'đặt mua');
assert.equal(order?.tile.part, 'động từ');
assert.ok(
  listPublicWords(undefined, 'in').every(({ tile }) =>
    tile.term.startsWith('in'),
  ),
);
const sample = searchPublicWords();
assert.deepEqual(
  listPublicFolders()
    .map(({ href }) => href)
    .sort(),
  [
    '/topics/finance-and-accounting',
    '/topics/office-and-meetings',
    '/topics/orders-and-shipping',
    '/topics/recruitment-and-human-resources',
    '/topics/travel-and-transportation',
  ],
);
for (const { id, href } of sample) assert.equal(href, `/vocabulary/${id}`);
assert.equal(new Set(sample.map(({ id }) => id)).size, sample.length);
assert.ok(sample.length > catalogPageSize);
assert.equal(searchPublicWords('HAN CHOT')[0]?.id, 'deadline');
assert.equal(searchPublicWords('dat mua')[0]?.meaning, 'đặt mua');
for (const topic of publicTopics) {
  assert.deepEqual(
    searchPublicWords('', topic).map(({ id }) => id),
    topic.words,
  );
}
const deadline = getPublicWord('deadline');
assert.equal(deadline?.level, 'basic');
assert.equal(deadline?.source?.license, 'CC BY-SA 4.0');
const studyWord = {
  term: 'deadline',
  part_of_speech: 'noun',
  meaning_vi: 'hạn chót',
};
assert.ok(getStudyNotes(studyWord).note);
assert.ok(getStudyNotes(studyWord).extraExample);
assert.equal(
  getStudyNotes({ ...studyWord, meaning_vi: 'đường giới hạn' }).note,
  undefined,
);
assert.equal(
  getStudyNotes({ ...studyWord, part_of_speech: 'verb' }).note,
  undefined,
);
console.log('Catalog search checks passed.');
