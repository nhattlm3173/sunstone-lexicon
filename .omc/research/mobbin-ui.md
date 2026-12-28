# Mobbin UI research — TOEIC vocabulary app

## Scope and access

Research date: 2026-12-28. These notes use the public titles, descriptions, and pattern tags on Mobbin screen pages. The Mobbin connection is not active in this chat, so full screen imagery and multi-step flows have not been inspected. Treat the ideas below as candidates, not copied layouts.

## Relevant references

| Reference | Publicly visible pattern | Implication for Mỗi Ngày |
| --- | --- | --- |
| [Babbel review dashboard](https://mobbin.com/explore/screens/acf4f27b-af64-4076-b5b9-d763f3449846) | A “Time to review” card with a prominent review action. | Keep due reviews as the first useful action on the signed-in home. Already present. |
| [Duolingo lesson start](https://mobbin.com/explore/screens/7d8cf8a3-a457-4071-b45a-38bb079aa5bf) | Brief lesson description and one start action. | Consider a compact session summary before the first question: topic, number of new words, estimated effort. Do not add a separate page unless it reduces confusion. |
| [LookUp quiz question](https://mobbin.com/explore/screens/ff0519fb-db16-4014-a9c0-91f15bfccba5) | One multiple-choice question with a progress indicator. | Keep one word per view and progress visible; current quiz already follows this pattern. |
| [Quizlet card view](https://mobbin.com/explore/screens/2327f459-e7aa-4ea4-835d-e1a7971c12a5) | A study-set detail with a prominent card. | Explore a separate study-card mode before recall questions. The public page does not establish its full interaction sequence. |
| [Duolingo web section list](https://mobbin.com/explore/screens/e6c84d9e-112b-4f4f-9247-7a13c22ba7b7) | A stacked section list with progress indicators. | Add a compact visual progress indicator to topic rows, alongside the existing `studied / total` text. |

## Priority for this project

1. Preserve due-review priority and the single-question quiz. These already support the learning flow.
2. Add a lightweight study-card step so a new word is introduced before the first quiz question. Verify the actual Mobbin flow before settling the interaction details.
3. Show per-topic progress on each library row without making the list harder to scan.
4. Keep the chosen pale-blush, dark-ink visual language; borrow interaction structure, not brand colors, illustrations, or exact screen layouts.

## Next research pass

Once Mobbin is connected, inspect complete flows for new-word study, wrong-answer feedback, review completion, and topic progress. Record the screen sequence and interaction states before changing code.
