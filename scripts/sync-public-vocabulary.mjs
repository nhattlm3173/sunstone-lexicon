import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'csv-parse/sync';

const starter = new URL('../data/toeic-starter-50.csv', import.meta.url);
const output = new URL('../data/public-toeic-starter.json', import.meta.url);
const rows = parse(readFileSync(starter), {
  bom: true,
  columns: true,
  skip_empty_lines: true,
});

const words = rows.map((row) => {
  const fields = [
    'key',
    'term',
    'topic',
    'part_of_speech',
    'meaning_vi',
    'example_en',
    'example_vi',
    'collocation',
    'source_title',
    'source_url',
    'source_license',
  ];
  for (const field of fields) {
    if (!row[field])
      throw new Error(`Missing ${field} in ${row.key ?? 'starter row'}`);
  }
  return [
    row.key,
    {
      term: row.term,
      topic: row.topic,
      level: row.level,
      ipa: row.ipa,
      part: row.part_of_speech,
      meaning: row.meaning_vi,
      example: row.example_en,
      translation: row.example_vi,
      phrase: row.collocation,
      source: {
        title: row.source_title,
        href: row.source_url,
        license: row.source_license,
      },
    },
  ];
});
if (new Set(words.map(([id]) => id)).size !== words.length)
  throw new Error('Duplicate starter vocabulary IDs');
const json = JSON.stringify(Object.fromEntries(words), null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (readFileSync(output, 'utf8').replaceAll('\r\n', '\n') !== json)
    throw new Error('Run npm run vocab:sync-public');
} else {
  writeFileSync(output, json);
}
