import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import { parseArgs } from 'node:util';
import { createGunzip } from 'node:zlib';
import { parse } from 'csv-parse/sync';

const archiveUrl =
  'https://kaikki.org/dictionary/downloads/vi/vi-extract.jsonl.gz';
const archiveSha256 =
  'f2139c262f45cbe32dbc8e7478369fbc936ff6640deec0d2b6e7ad647d58f273';
const sourceTitle =
  'Vietnamese Wiktionary contributors via Kaikki / Wiktextract';
const partOfSpeech = {
  noun: 'noun',
  verb: 'verb',
  adj: 'adjective',
  adv: 'adverb',
  pron: 'pronoun',
  prep: 'preposition',
  conj: 'conjunction',
  intj: 'interjection',
  det: 'determiner',
  article: 'article',
  num: 'numeral',
  phrase: 'phrase',
  abbrev: 'abbreviation',
} as const;
const excludedTags = new Set([
  'alt-of',
  'archaic',
  'dated',
  'derogatory',
  'form-of',
  'historical',
  'misspelling',
  'no-gloss',
  'nonstandard',
  'obsolete',
  'offensive',
  'proscribed',
  'rare',
  'slur',
  'vulgar',
]);
const themes = {
  TSL: 'Từ trong danh sách TOEIC',
  BSL: 'Tiếng Anh công việc',
  NGSL: 'Tiếng Anh nền tảng',
} as const;
const sourceOrder = ['TSL', 'BSL', 'NGSL'] as const;
const packSize = 80;
const vietnameseText =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/iu;
const unaccentedGlosses = new Set([
  'ai',
  'anh',
  'ba',
  'cam',
  'cha',
  'chim',
  'chung',
  'em',
  'hai',
  'hay',
  'heo',
  'in',
  'lo',
  'mai',
  'nem',
  'tay',
  'sen',
  'theo',
  'tim',
  'tin',
  'trai',
  'tre',
  'trong',
  'xe',
]);
const badMarkup =
  /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffd{}<>]|\[\[|\]\]|https?:\/\//iu;
const questionableUsage =
  /(?:^|[\s(,;])(?:tiếng lóng|từ cổ|từ cũ|tiếng cổ|từ hiếm|nghĩa cổ|tục tĩu|miệt thị|chửi tục|thô tục|lỗi chính tả|dạng viết tắt|viết tắt của|số nhiều của|quá khứ của|phân từ của|một cách viết khác)(?=$|[\s),.;:])/iu;
const sentencePredicate =
  /\b(?:(?:am|is|are|was|were|have|has|had|do|does|did|can|could|will|would|shall|should|may|might|must|keep|look|make|meet|reach|say|see|seem|take|thank|think|want|work)|[a-z]{3,}(?:ed|ing))\b|\b(?:i'm|it's|don't|won't)\b/iu;
const partOfSpeechCorrections: Record<string, string> = {
  'at:noun': 'preposition',
  'either:noun': 'pronoun',
  'themselves:noun': 'pronoun',
};
const rejectedSenseIds = new Set([
  'bone:noun:dương vật cương cứng',
  'bone:verb:giao cấu',
  'husband:noun:người làm ruộng',
  'husband:verb:cày cấy ruộng đất',
  'invoice:noun:chuyến hàng gửi',
  'invoice:noun:danh đơn hàng gửi có giá và tiền gửi',
  'reach:verb:giúp đỡ',
]);

type RankSource = (typeof sourceOrder)[number];
type Course = { topic: string };
type Example = {
  text?: string;
  translation?: string;
  ref?: string;
  source?: string;
  type?: string;
};
type Sense = {
  glosses?: string[];
  tags?: string[];
  raw_tags?: string[];
  form_of?: unknown[];
  alt_of?: unknown[];
  examples?: Example[];
};
type Entry = {
  word: string;
  lang_code: string;
  pos: keyof typeof partOfSpeech;
  tags?: string[];
  raw_tags?: string[];
  sounds?: { ipa?: string }[];
  senses?: Sense[];
};
type WordRow = {
  key: string;
  term: string;
  part_of_speech: string;
  meaning_vi: string;
  example_en: string;
  example_vi: string;
  ipa: string;
  collocation: string;
  topic: string;
  level: string;
  source_title: string;
  source_url: string;
  source_license: string;
};
type RankedLists = Record<RankSource, { headwords: string[] }>;

const columns: (keyof WordRow)[] = [
  'key',
  'term',
  'part_of_speech',
  'meaning_vi',
  'example_en',
  'example_vi',
  'ipa',
  'collocation',
  'topic',
  'level',
  'source_title',
  'source_url',
  'source_license',
];

function cleanText(text: string) {
  return text.normalize('NFKC').replace(/\s+/gu, ' ').trim();
}

function canonicalWord(text: string) {
  return cleanText(text)
    .replace(/[‘’]/gu, "'")
    .replace(/[‐‑]/gu, '-')
    .toLowerCase();
}

function meaningSignature(text: string) {
  return canonicalWord(text)
    .replace(/^(?:\([^()]*\)\s*)+/u, '')
    .replace(/[\p{P}\p{S}]+/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim();
}

function senseSignature(term: string, pos: string, meaning: string) {
  return [
    canonicalWord(term),
    canonicalWord(pos),
    meaningSignature(meaning),
  ].join('\u0000');
}

function hasVietnamese(text: string) {
  return (
    vietnameseText.test(text) || unaccentedGlosses.has(meaningSignature(text))
  );
}

function filteredGloss(sense: Sense, term: string) {
  if (sense.form_of?.length || sense.alt_of?.length) return '';
  if (
    sense.tags?.some((tag) => excludedTags.has(tag)) ||
    sense.raw_tags?.some((tag) => questionableUsage.test(tag))
  )
    return '';
  // Wiktextract lists nested glosses from broad parent to specific child.
  const raw = sense.glosses?.at(-1) ?? '';
  const gloss = cleanText(raw).replace(/^#\s*/u, '').replace(/\.$/u, '');
  if (
    gloss.length < 2 ||
    gloss.length > 220 ||
    /^[,.;:]/u.test(gloss) ||
    badMarkup.test(raw) ||
    questionableUsage.test(gloss)
  )
    return '';
  if (
    !hasVietnamese(gloss) ||
    meaningSignature(gloss) === meaningSignature(term)
  )
    return '';
  return gloss;
}

function fullUsageExample(examples: Example[] | undefined, term: string) {
  const wordPattern = canonicalWord(term).replace(
    /[.*+?^${}()|[\]\\]/gu,
    '\\$&',
  );
  const headword = new RegExp(
    `(?<!\\p{L})${wordPattern}(?:s|es|ed|ing)?(?!\\p{L})`,
    'u',
  );
  for (const example of examples ?? []) {
    if (
      example.ref ||
      example.source ||
      (example.type && example.type !== 'example')
    )
      continue;
    const en = cleanText(example.text ?? '');
    const vi = cleanText(example.translation ?? '');
    if (
      en.length > 220 ||
      vi.length > 250 ||
      badMarkup.test(en) ||
      badMarkup.test(vi)
    )
      continue;
    if (
      !/^[A-Z].*[.!?]$/u.test(en) ||
      !sentencePredicate.test(en) ||
      !/^\p{Lu}/u.test(vi) ||
      !vietnameseText.test(vi)
    )
      continue;
    if (
      en.split(' ').length < 6 ||
      vi.split(' ').length < 5 ||
      !headword.test(canonicalWord(en))
    )
      continue;
    if (
      /\.\.\.|…|[\[\]{}=]|(?:^|\s)(?:sb|sth|s\.o\.|s\.t\.|etc\.|v\.v\.)(?:\s|$)/iu.test(
        `${en} ${vi}`,
      )
    )
      continue;
    return { example_en: en, example_vi: /[.!?]$/u.test(vi) ? vi : `${vi}.` };
  }
  return { example_en: '', example_vi: '' };
}

function sourceIpa(entry: Entry) {
  for (const sound of entry.sounds ?? []) {
    const ipa = cleanText(sound.ipa ?? '');
    if (!ipa || ipa.length > 85 || badMarkup.test(ipa)) continue;
    if (/^\/[^/]+\/$/u.test(ipa)) return ipa;
    if (/[ːˈˌəɪʊʃʒθðæŋɹɛɒʌ]/u.test(ipa) && /^[\p{L}\p{M}ːˈˌ. -]+$/u.test(ipa))
      return `/${ipa}/`;
  }
  return '';
}

function readCourses(lists: RankedLists) {
  const courses = new Map<string, Course>();
  for (const source of sourceOrder) {
    const headwords = lists[source].headwords;
    headwords.forEach((entry, index) => {
      const term = canonicalWord(entry);
      if (courses.has(term)) return;
      const pack = Math.floor(index / packSize) + 1;
      courses.set(term, {
        topic: `${themes[source]} · Bộ ${String(pack).padStart(2, '0')}`,
      });
    });
  }
  if (courses.size !== 5228)
    throw new Error(
      `Expected 5,228 ranked headwords, received ${courses.size}.`,
    );
  return courses;
}

function wordKey(term: string, pos: string, signature: string) {
  const slug =
    term
      .normalize('NFKD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/gu, '-')
      .replace(/^-|-$/gu, '')
      .slice(0, 50) || 'word';
  const id = createHash('sha256').update(signature).digest('hex').slice(0, 16);
  return `viwikt-${slug}-${pos}-${id}`;
}

async function readArchive(path: string | undefined) {
  if (path) return readFile(path);
  const response = await fetch(archiveUrl, {
    signal: AbortSignal.timeout(90_000),
  });
  if (!response.ok)
    throw new Error(`Kaikki download failed with HTTP ${response.status}.`);
  return Buffer.from(await response.arrayBuffer());
}

async function readOptionalStarter(path: URL) {
  try {
    return await readFile(path, 'utf8');
  } catch (error: unknown) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT')
      return '';
    throw error;
  }
}

async function main() {
  const { values } = parseArgs({
    options: { archive: { type: 'string' }, output: { type: 'string' } },
  });
  const frequencyUrl = new URL(
    '../data/vocabulary-frequency.json',
    import.meta.url,
  );
  const starterUrl = new URL('../data/toeic-starter-50.csv', import.meta.url);
  const contextStarterUrl = new URL(
    '../data/vocabulary-context-starter.csv',
    import.meta.url,
  );
  const [frequency, starterFile, contextStarter, archive] = await Promise.all([
    readFile(frequencyUrl, 'utf8'),
    readFile(starterUrl, 'utf8'),
    readOptionalStarter(contextStarterUrl),
    readArchive(values.archive),
  ]);
  if (createHash('sha256').update(archive).digest('hex') !== archiveSha256) {
    throw new Error(
      'Kaikki snapshot SHA-256 mismatch. Supply the pinned archive with --archive or review the new snapshot.',
    );
  }
  const courses = readCourses(JSON.parse(frequency) as RankedLists);
  const starter = [starterFile, contextStarter].flatMap(
    (file) =>
      parse(file, {
        columns: true,
        bom: true,
        skip_empty_lines: true,
      }) as WordRow[],
  );
  const starterSignatures = new Set(
    starter.map((row) =>
      senseSignature(row.term, row.part_of_speech, row.meaning_vi),
    ),
  );
  const words = new Map<string, WordRow>();
  let starterMatches = 0;
  const lines = createInterface({
    input: Readable.from([archive]).pipe(createGunzip()),
    crlfDelay: Infinity,
  });
  for await (const line of lines) {
    if (!line) continue;
    const entry = JSON.parse(line) as Entry;
    if (entry.lang_code !== 'en') continue;
    const term = cleanText(entry.word);
    const headword = canonicalWord(term);
    const course = courses.get(headword);
    if (!course || !Object.hasOwn(partOfSpeech, entry.pos)) continue;
    if (
      entry.tags?.some((tag) => excludedTags.has(tag)) ||
      entry.raw_tags?.some((tag) => questionableUsage.test(tag))
    )
      continue;
    const listedPos = partOfSpeech[entry.pos];
    const pos =
      partOfSpeechCorrections[`${headword}:${listedPos}`] ?? listedPos;
    if (headword === 'a' && pos !== 'article') continue;
    for (const sense of entry.senses ?? []) {
      const meaning = filteredGloss(sense, term);
      if (!meaning) continue;
      if (
        rejectedSenseIds.has(`${headword}:${pos}:${meaningSignature(meaning)}`)
      )
        continue;
      const signature = senseSignature(term, pos, meaning);
      if (starterSignatures.has(signature)) {
        starterMatches += 1;
        continue;
      }
      const examples = fullUsageExample(sense.examples, term);
      const previous = words.get(signature);
      const ipa = sourceIpa(entry);
      if (previous) {
        if (!previous.example_en && examples.example_en)
          Object.assign(previous, examples);
        if (!previous.ipa) previous.ipa = ipa;
        continue;
      }
      words.set(signature, {
        key: wordKey(term, pos, signature),
        term,
        part_of_speech: pos,
        meaning_vi: meaning,
        ...examples,
        ipa,
        collocation: '',
        ...course,
        level: 'unrated',
        source_title: sourceTitle,
        source_url: `https://vi.wiktionary.org/wiki/${encodeURIComponent(entry.word.replace(/ /gu, '_'))}#Ti%E1%BA%BFng_Anh`,
        source_license: 'CC BY-SA 4.0',
      });
    }
  }
  const rows = [...words.values()].sort((first, second) =>
    first.key < second.key ? -1 : first.key > second.key ? 1 : 0,
  );
  if (!rows.length)
    throw new Error('No vocabulary matched the ranked headword registry.');
  const csv = [
    columns.join(','),
    ...rows.map((row) =>
      columns.map((field) => `"${row[field].replace(/"/gu, '""')}"`).join(','),
    ),
  ].join('\n');
  const output =
    values.output ??
    new URL('../data/vocabulary-viwiktionary.csv', import.meta.url);
  await writeFile(output, `${csv}\n`);
  const wordCount = new Set(rows.map(({ term }) => canonicalWord(term))).size;
  const topicCount = new Set(rows.map(({ topic }) => topic)).size;
  const exampleCount = rows.filter(({ example_en }) => example_en).length;
  console.log(
    `Built ${rows.length} senses for ${wordCount}/${courses.size} headwords in ${topicCount} sets. ${exampleCount} paired examples. Skipped ${starterMatches} starter sense matches.`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
