# Vietnamese Wiktionary vocabulary seed

`vocabulary-viwiktionary.csv` contains reviewable English–Vietnamese senses for the app's ranked headwords. Each CSV row is one meaning with its own part of speech and stable key. The frequency lists rank headwords across their senses and provide the candidate words. Wiktionary provides the meanings and optional pronunciation and example data. [Vocabulary frequency sources](vocabulary-frequency.md)

## Attribution and reuse

The glosses and included usage examples come from Vietnamese Wiktionary contributors. Each row links to its original English entry on Vietnamese Wiktionary and records the license. The structured source is the Kaikki extract of Vietnamese Wiktionary produced with Tatu Ylönen's Wiktextract. The build selects and normalizes entries, removes unsuitable material and duplicates, corrects a few verified source labels, and groups the resulting rows for study. [Vietnamese Wiktionary](https://vi.wiktionary.org/) · [Kaikki downloads](https://kaikki.org/dictionary/rawdata.html) · [Wiktextract](https://github.com/tatuylonen/wiktextract)

The seed is distributed under [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/). When redistributing it, keep the contributor attribution and source links, identify modifications, and use the same license for adapted data. Wiktionary's reuse terms describe when individual content may have additional attribution requirements. The builder omits cited quotations and audio files. [Wikimedia Terms of Use](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use#7._Licensing_of_Content)

The TOEIC Service List and Business Service List are by Charles Browne and Brent Culligan. The New General Service List is by Charles Browne, Brent Culligan, and Joseph Phillips. The three ranked lists also use CC BY-SA 4.0. The course labels describe the selection source and frequency band. They carry no word-level CEFR or ETS assessment claim. [TSL](https://www.newgeneralservicelist.com/toeic-service-list) · [BSL](https://www.newgeneralservicelist.com/business-service-list) · [NGSL](https://www.newgeneralservicelist.com/new-general-service-list)

## Selection and review

- The builder uses ranked frequency lists in the order TSL, BSL, then NGSL for words found in several lists. Each course uses fixed ranges of 80 source ranks. Imported dictionary senses have level `unrated` until an editor assigns a difficulty. The app uses its existing study-session batch sizes inside a course.
- The source must supply an English entry with a supported part of speech and a usable Vietnamese gloss. The builder removes variant forms, glossary markup, entries explicitly tagged obsolete or otherwise unsuitable, and a small set of verified source errors. The seed retains distinct senses. Repeated rows and overlaps with the original and contextual starter files are compared by normalized headword, part of speech, and gloss. Alternate phrasing can still describe the same meaning.
- Usage examples stay with the dictionary sense that supplied them. The builder keeps paired sentences with consistent formatting and leaves the example fields blank for fragments, unpaired examples, and quoted material. IPA is optional and imported only when the source supplies a recognizable transcription.
- This is a structurally screened dictionary expansion. It still warrants per-sense review for context, modern usage, translation accuracy, and quiz distractors before broad publication. Ranked headwords beyond the seed need new sourcing or editorial work.

The built CSV has **24,719 senses** for **5,100 of 5,228 ranked headwords**. It contains 86 paired examples, 18,729 IPA values, and 74 sets. The largest set contains 781 senses. Five exact matches with the curated starter files were skipped.

## Reproduce and validate

The pinned input is Kaikki's Vietnamese Wiktionary compressed extract served with Last-Modified `2026-10-30T20:51:15Z` and ETag `"6ae50343-20d46d4"`. It contains 34,424,532 bytes. The builder verifies SHA-256 `f2139c262f45cbe32dbc8e7478369fbc936ff6640deec0d2b6e7ad647d58f273` before reading the source. The upstream URL can move to a newer snapshot. Keep a copy of the pinned file outside the repository for exact regeneration. [Compressed snapshot URL](https://kaikki.org/dictionary/downloads/vi/vi-extract.jsonl.gz)

```sh
npx tsx scripts/build-vocabulary-seed.ts --archive /path/to/vi-extract.jsonl.gz
npm run validate:vocab -- data/vocabulary-viwiktionary.csv
```

Omitting `--archive` downloads the current source and still checks the pinned hash. Use `--output` to write to a separate file for comparison. Keep the ranked registry and both curated starter files fixed when comparing outputs. The validation command checks the import schema locally.
