# Vocabulary frequency sources

`vocabulary-frequency.json` records the published headword ranks in the New General Service List Project's three version 1.2 frequency files. Each headword's position in its source array, starting at 1, is its published rank. The registry holds 5,228 distinct headwords across the three lists and retains each source's rank when a headword appears in more than one list.

| Source                              | Authors                                            | Ranked headwords | Official files                                                                                                                               |
| ----------------------------------- | -------------------------------------------------- | ---------------: | -------------------------------------------------------------------------------------------------------------------------------------------- |
| TOEIC Service List (TSL) 1.2        | Charles Browne and Brent Culligan                  |            1,250 | [Project](https://www.newgeneralservicelist.com/toeic-service-list) · [CSV](https://www.newgeneralservicelist.com/s/TSL_12_stats.csv)        |
| New General Service List (NGSL) 1.2 | Charles Browne, Brent Culligan and Joseph Phillips |            2,809 | [Project](https://www.newgeneralservicelist.com/new-general-service-list) · [CSV](https://www.newgeneralservicelist.com/s/NGSL_12_stats.csv) |
| Business Service List (BSL) 1.2     | Charles Browne and Brent Culligan                  |            1,744 | [Project](https://www.newgeneralservicelist.com/business-service-list) · [CSV](https://www.newgeneralservicelist.com/s/BSL_120_stats.csv)    |

The registry adapts the sources by normalizing headword spelling for lookups, retaining ranks, and omitting the other CSV columns. It is distributed under the same [Creative Commons Attribution-ShareAlike 4.0 International license](https://creativecommons.org/licenses/by-sa/4.0/). Each rank comes from its own corpus and applies to the headword across senses.

Regenerate the registry with `npx tsx scripts/build-vocabulary-frequency.ts`. The generator checks the versions' ranked row counts, contiguous ranks, and combined headword count before replacing the file.
