import { writeFile } from 'node:fs/promises';
import { parse } from 'csv-parse/sync';

const origin = 'https://www.newgeneralservicelist.com';
const sources = [
  {
    code: 'TSL',
    page: 'toeic-service-list',
    file: 'TSL_12_stats.csv',
    total: 1250,
  },
  {
    code: 'NGSL',
    page: 'new-general-service-list',
    file: 'NGSL_12_stats.csv',
    total: 2809,
  },
  {
    code: 'BSL',
    page: 'business-service-list',
    file: 'BSL_120_stats.csv',
    total: 1744,
  },
];

async function readRanks({
  code,
  page,
  file,
  total,
}: (typeof sources)[number]) {
  const csvUrl = `${origin}/s/${file}`;
  const response = await fetch(csvUrl, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok)
    throw new Error(
      `${code}: CSV download failed with HTTP ${response.status}.`,
    );
  const bytes = await response.arrayBuffer();
  let csv: string;
  try {
    csv = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    csv = new TextDecoder('windows-1252').decode(bytes);
  }
  const [header, ...rows] = parse(csv, {
    bom: true,
    relax_column_count: true,
    skip_empty_lines: true,
  }) as string[][];
  if (!header?.[1]?.endsWith('Rank'))
    throw new Error(`${code}: Expected the source rank in the second column.`);

  const ranked = rows.flatMap(([word, rank]) =>
    word?.trim() && /^[1-9]\d*$/.test(rank?.trim() ?? '')
      ? [
          {
            word: word.normalize('NFKC').trim().toLowerCase(),
            rank: Number(rank),
          },
        ]
      : [],
  );
  ranked.sort((a, b) => a.rank - b.rank);
  if (
    ranked.length !== total ||
    ranked.some(({ rank }, index) => rank !== index + 1)
  ) {
    throw new Error(`${code}: Expected ${total} consecutive ranks.`);
  }
  const headwords = ranked.map(({ word }) => word);
  if (new Set(headwords).size !== total)
    throw new Error(`${code}: Duplicate headwords.`);

  return [
    code,
    { version: '1.2', sourceUrl: `${origin}/${page}`, csvUrl, headwords },
  ] as const;
}

async function main() {
  const rankedSources = await Promise.all(sources.map(readRanks));
  const headwordCount = new Set(
    rankedSources.flatMap(([, source]) => source.headwords),
  ).size;
  if (headwordCount !== 5228)
    throw new Error(
      `Expected 5228 distinct headwords, found ${headwordCount}.`,
    );
  const output = new URL('../data/vocabulary-frequency.json', import.meta.url);
  await writeFile(
    output,
    `${JSON.stringify(Object.fromEntries(rankedSources), null, 2)}\n`,
  );
  console.log(`Đã tạo dữ liệu thứ hạng cho ${headwordCount} từ.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
