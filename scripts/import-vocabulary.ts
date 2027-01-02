import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import {
  mkdtempSync,
  readFileSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, extname, join } from 'node:path';
import { parse } from 'csv-parse/sync';
import { z } from 'zod';
import { studyConfig } from '../src/lib/app-config';

const optionalText = z
  .union([z.string().trim().max(1000), z.null()])
  .optional()
  .transform((value) => value || null);
const wordSchema = z
  .object({
    key: z
      .string()
      .trim()
      .regex(
        /^[a-z0-9][a-z0-9-]{1,99}$/,
        'key chỉ dùng chữ thường, số, dấu gạch ngang',
      ),
    term: z.string().trim().min(1).max(120),
    part_of_speech: z.string().trim().min(1).max(60),
    meaning_vi: z.string().trim().min(1).max(studyConfig.maxMeaningLength),
    example_en: optionalText,
    example_vi: optionalText,
    ipa: optionalText,
    collocation: optionalText,
    topic: z.string().trim().min(1).max(80),
    level: z.enum(['basic', 'intermediate', 'advanced', 'unrated']),
    source_title: optionalText,
    source_url: z
      .union([z.literal(''), z.null(), z.url({ protocol: /^https?$/ })])
      .optional()
      .transform((value) => value || null),
    source_license: optionalText,
  })
  .strict();

type Word = z.infer<typeof wordSchema>;

function literal(value: string | null) {
  return value === null ? 'NULL' : `'${value.replaceAll("'", "''")}'`;
}

function makeImport(words: Word[]) {
  const statements: string[] = [];
  const topics = new Set<string>();
  const headwords = new Set<string>();
  for (const word of words) {
    const term = word.term.normalize('NFKC').trim().replace(/\s+/g, ' ');
    const normalized = term.toLowerCase();
    if (!topics.has(word.topic)) {
      topics.add(word.topic);
      statements.push(
        `INSERT INTO vocabulary_topics (id, name) VALUES (${literal(randomUUID())}, ${literal(word.topic)}) ON CONFLICT (name) DO NOTHING;`,
      );
    }
    if (!headwords.has(normalized)) {
      headwords.add(normalized);
      statements.push(
        `INSERT INTO vocabulary_headwords (id, term, normalized_term) VALUES (${literal(randomUUID())}, ${literal(term)}, ${literal(normalized)}) ON CONFLICT (normalized_term) DO NOTHING;`,
      );
    }
    statements.push(`
      INSERT INTO vocabulary (
        id, key, term, part_of_speech, meaning_vi, example_en, example_vi, ipa, collocation, topic,
        topic_id, headword_id, level, source_title, source_url, source_license
      ) VALUES (
        ${[
          randomUUID(),
          word.key,
          word.term,
          word.part_of_speech,
          word.meaning_vi,
          word.example_en,
          word.example_vi,
          word.ipa,
          word.collocation,
          word.topic,
        ]
          .map(literal)
          .join(', ')},
        (SELECT id FROM vocabulary_topics WHERE name = ${literal(word.topic)}),
        (SELECT id FROM vocabulary_headwords WHERE normalized_term = ${literal(normalized)}),
        ${[word.level, word.source_title, word.source_url, word.source_license].map(literal).join(', ')}
      )
      ON CONFLICT (key) DO UPDATE SET
        term = excluded.term, part_of_speech = excluded.part_of_speech, meaning_vi = excluded.meaning_vi,
        example_en = excluded.example_en, example_vi = excluded.example_vi, ipa = excluded.ipa,
        collocation = excluded.collocation, topic = excluded.topic, topic_id = excluded.topic_id,
        headword_id = excluded.headword_id, level = excluded.level, source_title = excluded.source_title,
        source_url = excluded.source_url, source_license = excluded.source_license,
        updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now');
    `);
  }
  return statements.join('\n');
}

function main() {
  const args = process.argv.slice(2);
  const input = args.find((arg) => !arg.startsWith('--'));
  const dryRun = args.includes('--check-only') || args.includes('--dry-run');
  if (!input) {
    console.error(
      'Cách dùng: npm run validate:vocab -- data/words.csv hoặc npm run import:vocab -- data/words.csv',
    );
    process.exit(1);
  }

  const path = resolve(input);
  const raw = readFileSync(path, 'utf8');
  const extension = extname(path).toLowerCase();
  const rows: unknown[] =
    extension === '.json'
      ? JSON.parse(raw)
      : extension === '.csv'
        ? parse(raw, {
            columns: true,
            skip_empty_lines: true,
            bom: true,
            trim: true,
          })
        : (() => {
            throw new Error('Chỉ hỗ trợ CSV hoặc JSON.');
          })();

  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error('Tệp import phải chứa ít nhất một từ.');
  }

  const words = rows.map((row, index) => {
    const result = wordSchema.safeParse(row);
    if (!result.success) {
      throw new Error(`Dòng ${index + 2}: ${z.prettifyError(result.error)}`);
    }
    return result.data;
  });

  const keys = new Set<string>();
  for (const word of words) {
    if (keys.has(word.key))
      throw new Error(`key bị trùng trong tệp: ${word.key}`);
    keys.add(word.key);
  }

  console.log(
    `Đã kiểm tra ${words.length} từ. ${dryRun ? 'Chỉ kiểm tra, chưa ghi dữ liệu.' : 'Đang import...'}`,
  );

  if (!dryRun) {
    const temporaryDirectory = mkdtempSync(
      join(tmpdir(), 'sunstone-vocabulary-'),
    );
    const sqlPath = join(temporaryDirectory, 'vocabulary.sql');
    try {
      writeFileSync(sqlPath, makeImport(words), 'utf8');
      const target = args.includes('--remote') ? '--remote' : '--local';
      const result = spawnSync(
        process.execPath,
        [
          resolve('node_modules/wrangler/bin/wrangler.js'),
          'd1',
          'execute',
          'DB',
          target,
          '--file',
          sqlPath,
          '--yes',
        ],
        { stdio: 'inherit' },
      );
      if (result.error) throw result.error;
      if (result.status !== 0)
        throw new Error('Không import được từ vựng vào D1.');
    } finally {
      try {
        unlinkSync(sqlPath);
      } finally {
        rmdirSync(temporaryDirectory);
      }
    }
    console.log(`Đã import ${words.length} từ.`);
  }
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
