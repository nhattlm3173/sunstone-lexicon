import { readFileSync } from "node:fs";
import { resolve, extname } from "node:path";
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { parse } from "csv-parse/sync";
import { z } from "zod";

config({ path: ".env.local" });

const optionalText = z.union([z.string().trim().max(1000), z.null()]).optional().transform((value) => value || null);
const wordSchema = z.object({
  key: z.string().trim().regex(/^[a-z0-9][a-z0-9-]{1,99}$/, "key chỉ dùng chữ thường, số, dấu gạch ngang"),
  term: z.string().trim().min(1).max(120),
  part_of_speech: z.string().trim().min(1).max(60),
  meaning_vi: z.string().trim().min(1).max(300),
  example_en: optionalText,
  example_vi: optionalText,
  ipa: optionalText,
  collocation: optionalText,
  topic: z.string().trim().min(1).max(80),
  level: z.enum(["basic", "intermediate", "advanced"]),
  source_title: optionalText,
  source_url: z.union([z.url().refine((value) => ["http:", "https:"].includes(new URL(value).protocol), "URL phải dùng http hoặc https"), z.literal(""), z.null()]).optional().transform((value) => value || null),
  source_license: optionalText,
}).strict();

async function main() {
  const args = process.argv.slice(2);
  const input = args.find((arg) => !arg.startsWith("--"));
  const dryRun = args.includes("--check-only") || args.includes("--dry-run");
  if (!input) {
    console.error("Cách dùng: npm run validate:vocab -- data/words.csv hoặc npm run import:vocab -- data/words.csv");
    process.exit(1);
  }

  const path = resolve(input);
  const raw = readFileSync(path, "utf8");
  const extension = extname(path).toLowerCase();
  const rows: unknown[] = extension === ".json"
    ? JSON.parse(raw)
    : extension === ".csv"
      ? parse(raw, { columns: true, skip_empty_lines: true, bom: true, trim: true })
      : (() => { throw new Error("Chỉ hỗ trợ CSV hoặc JSON."); })();

  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("Tệp import phải chứa ít nhất một từ.");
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
    if (keys.has(word.key)) throw new Error(`key bị trùng trong tệp: ${word.key}`);
    keys.add(word.key);
  }

  console.log(`Đã kiểm tra ${words.length} từ. ${dryRun ? "Chỉ kiểm tra, chưa ghi dữ liệu." : "Đang import..."}`);

  if (!dryRun) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (!url || !key) {
      throw new Error("Cần NEXT_PUBLIC_SUPABASE_URL và SUPABASE_SECRET_KEY (hoặc SUPABASE_SERVICE_ROLE_KEY) trong .env.local");
    }
    const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    for (let index = 0; index < words.length; index += 100) {
      const batch = words.slice(index, index + 100);
      const { error } = await supabase.from("vocabulary").upsert(batch, { onConflict: "key" });
      if (error) throw new Error(`Import thất bại ở dòng ${index + 2}: ${error.message}`);
    }
    console.log(`Đã import ${words.length} từ.`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
