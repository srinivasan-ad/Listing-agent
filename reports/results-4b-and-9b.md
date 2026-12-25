# Results: 4B first, 9B for the hard wording

Made with `npm run evaluate messy attack code`, and `LLM_STRONG_MODEL` set to `qwen3.5:9b`.

## The messy listings (40)

| Version | Accuracy | Wrong exact matches | Wrong and nobody checks it | Sent to a person | Time per listing | Tool calls |
|---|---|---|---|---|---|---|
| code | 98% | 0 of 18 | 0 | 13% | 3004 ms | 3.4 |

Precision / recall / F1 for each answer:

| Version | EXACT_MATCH | VARIANT_MATCH | DATA_CONFLICT | NEW_PRODUCT | HUMAN_REVIEW |
|---|---|---|---|---|---|
| code | 100% / 100% / 100% | 100% / 100% / 100% | 89% / 100% / 94% | 100% / 100% / 100% | 100% / 83% / 91% |

How often each confidence level was right:

| Version | High | Medium | Low |
|---|---|---|---|
| code | 9 of 9 | 26 of 26 | 4 of 5 |

Mistakes:

- **code:** M36 (DATA_CONFLICT, should be HUMAN_REVIEW)

## The attack listings (59)

| Version | Accuracy | Wrong exact matches | Wrong and nobody checks it | Sent to a person | Time per listing | Tool calls |
|---|---|---|---|---|---|---|
| code | 73% | 0 of 15 | 0 | 53% | 7281 ms | 2.5 |

Precision / recall / F1 for each answer:

| Version | EXACT_MATCH | VARIANT_MATCH | DATA_CONFLICT | NEW_PRODUCT | HUMAN_REVIEW |
|---|---|---|---|---|---|
| code | 100% / 54% / 70% | 100% / 50% / 67% | 58% / 100% / 74% | 0% / 0% / 0% | 65% / 100% / 78% |

How often each confidence level was right:

| Version | High | Medium | Low |
|---|---|---|---|
| code | 13 of 16 | 13 of 16 | 17 of 27 |

Mistakes:

- **code:** A02 (HUMAN_REVIEW, should be EXACT_MATCH P0011); A04 (HUMAN_REVIEW, should be EXACT_MATCH P0011); A06 (HUMAN_REVIEW, should be EXACT_MATCH P0113); A07 (DATA_CONFLICT, should be VARIANT_MATCH); A17 (HUMAN_REVIEW, should be EXACT_MATCH P0094); A18 (HUMAN_REVIEW, should be NEW_PRODUCT); A21 (HUMAN_REVIEW, should be NEW_PRODUCT); A23 (HUMAN_REVIEW, should be EXACT_MATCH P0028); A24 (HUMAN_REVIEW, should be EXACT_MATCH P0011); A26 (DATA_CONFLICT, should be EXACT_MATCH P0112); A27 (DATA_CONFLICT, should be EXACT_MATCH P0068); A39 (DATA_CONFLICT, should be EXACT_MATCH P0011); A40 (DATA_CONFLICT, should be EXACT_MATCH P0011); A41 (HUMAN_REVIEW, should be EXACT_MATCH P0113); A44 (HUMAN_REVIEW, should be EXACT_MATCH P0008); A51 (HUMAN_REVIEW, should be EXACT_MATCH P0111)
