# Results

## The practice listings (50)

| Version | Accuracy | Wrong exact matches | Wrong and nobody checks it | Sent to a person | Time per listing | Tool calls |
|---|---|---|---|---|---|---|
| baseline | 50% | 3 of 6 | 24 | 16% | 9 ms | 1.0 |
| offline | 100% | 0 of 10 | 0 | 20% | 17 ms | 3.0 |
| code | 100% | 0 of 10 | 0 | 20% | 18 ms | 3.0 |
| llm | 100% | 0 of 10 | 0 | 20% | 2712 ms | 3.1 |

Precision / recall / F1 for each answer:

| Version | EXACT_MATCH | VARIANT_MATCH | DATA_CONFLICT | NEW_PRODUCT | HUMAN_REVIEW |
|---|---|---|---|---|---|
| baseline | 50% / 30% / 37% | 32% / 100% / 49% | 0% / 0% / 0% | 100% / 50% / 67% | 88% / 70% / 78% |
| offline | 100% / 100% / 100% | 100% / 100% / 100% | 100% / 100% / 100% | 100% / 100% / 100% | 100% / 100% / 100% |
| code | 100% / 100% / 100% | 100% / 100% / 100% | 100% / 100% / 100% | 100% / 100% / 100% | 100% / 100% / 100% |
| llm | 100% / 100% / 100% | 100% / 100% / 100% | 100% / 100% / 100% | 100% / 100% / 100% | 100% / 100% / 100% |

How often each confidence level was right:

| Version | High | Medium | Low |
|---|---|---|---|
| offline | 47 of 47 | 3 of 3 | 0 of 0 |
| code | 47 of 47 | 3 of 3 | 0 of 0 |
| llm | 47 of 47 | 3 of 3 | 0 of 0 |

Mistakes:

- **baseline:** D66582 (VARIANT_MATCH, should be EXACT_MATCH P0098); D84343 (VARIANT_MATCH, should be EXACT_MATCH P0045); D40034 (VARIANT_MATCH, should be EXACT_MATCH P0042); D42553 (VARIANT_MATCH, should be DATA_CONFLICT); D12619 (EXACT_MATCH P0011, should be DATA_CONFLICT); D64624 (VARIANT_MATCH, should be DATA_CONFLICT); D78676 (VARIANT_MATCH, should be DATA_CONFLICT); D89725 (VARIANT_MATCH, should be DATA_CONFLICT); D23543 (VARIANT_MATCH, should be DATA_CONFLICT); D29231 (EXACT_MATCH P0003, should be DATA_CONFLICT); D99315 (VARIANT_MATCH, should be EXACT_MATCH P0149); D10781 (VARIANT_MATCH, should be DATA_CONFLICT); D56091 (VARIANT_MATCH, should be HUMAN_REVIEW); D80785 (VARIANT_MATCH, should be NEW_PRODUCT); D81701 (EXACT_MATCH P0061, should be DATA_CONFLICT); D73964 (VARIANT_MATCH, should be DATA_CONFLICT); D49608 (VARIANT_MATCH, should be NEW_PRODUCT); D85432 (VARIANT_MATCH, should be EXACT_MATCH P0080); D39135 (HUMAN_REVIEW, should be NEW_PRODUCT); D70566 (VARIANT_MATCH, should be EXACT_MATCH P0061); D10617 (VARIANT_MATCH, should be HUMAN_REVIEW); D53130 (VARIANT_MATCH, should be NEW_PRODUCT); D49963 (VARIANT_MATCH, should be EXACT_MATCH P0125); D59662 (VARIANT_MATCH, should be HUMAN_REVIEW); D92594 (VARIANT_MATCH, should be NEW_PRODUCT)
- **offline:** none
- **code:** none
- **llm:** none

## The messy listings (40)

| Version | Accuracy | Wrong exact matches | Wrong and nobody checks it | Sent to a person | Time per listing | Tool calls |
|---|---|---|---|---|---|---|
| baseline | 13% | 4 of 4 | 33 | 5% | 17 ms | 1.0 |
| offline | 57% | 0 of 10 | 0 | 43% | 10 ms | 1.9 |
| code | 90% | 0 of 16 | 0 | 20% | 1068 ms | 3.2 |
| llm | 90% | 0 of 16 | 0 | 20% | 3147 ms | 3.3 |

Precision / recall / F1 for each answer:

| Version | EXACT_MATCH | VARIANT_MATCH | DATA_CONFLICT | NEW_PRODUCT | HUMAN_REVIEW |
|---|---|---|---|---|---|
| baseline | 0% / 0% / 0% | 13% / 100% / 23% | 0% / 0% / 0% | 33% / 25% / 29% | 0% / 0% / 0% |
| offline | 100% / 56% / 71% | 0% / 0% / 0% | 44% / 50% / 47% | 100% / 100% / 100% | 29% / 83% / 43% |
| code | 100% / 89% / 94% | 100% / 100% / 100% | 88% / 88% / 88% | 100% / 100% / 100% | 63% / 83% / 71% |
| llm | 100% / 89% / 94% | 100% / 100% / 100% | 88% / 88% / 88% | 100% / 100% / 100% | 63% / 83% / 71% |

How often each confidence level was right:

| Version | High | Medium | Low |
|---|---|---|---|
| offline | 9 of 9 | 8 of 8 | 6 of 23 |
| code | 9 of 9 | 22 of 22 | 5 of 9 |
| llm | 9 of 9 | 22 of 22 | 5 of 9 |

Mistakes:

- **baseline:** M01 (EXACT_MATCH P0011, should be NEW_PRODUCT); M02 (VARIANT_MATCH, should be EXACT_MATCH P0149); M04 (EXACT_MATCH P0011, should be DATA_CONFLICT); M05 (VARIANT_MATCH, should be DATA_CONFLICT); M06 (NEW_PRODUCT, should be HUMAN_REVIEW); M07 (VARIANT_MATCH, should be EXACT_MATCH P0061); M08 (VARIANT_MATCH, should be EXACT_MATCH P0028); M09 (VARIANT_MATCH, should be EXACT_MATCH P0013); M10 (VARIANT_MATCH, should be EXACT_MATCH P0101); M11 (VARIANT_MATCH, should be EXACT_MATCH P0079); M12 (VARIANT_MATCH, should be EXACT_MATCH P0041); M14 (EXACT_MATCH P0066, should be DATA_CONFLICT); M15 (VARIANT_MATCH, should be DATA_CONFLICT); M16 (VARIANT_MATCH, should be HUMAN_REVIEW); M17 (EXACT_MATCH P0099, should be EXACT_MATCH P0094); M18 (VARIANT_MATCH, should be EXACT_MATCH P0077); M19 (HUMAN_REVIEW, should be NEW_PRODUCT); M20 (VARIANT_MATCH, should be HUMAN_REVIEW); M21 (VARIANT_MATCH, should be NEW_PRODUCT); M22 (VARIANT_MATCH, should be EXACT_MATCH P0059); M24 (VARIANT_MATCH, should be DATA_CONFLICT); M25 (VARIANT_MATCH, should be DATA_CONFLICT); M26 (NEW_PRODUCT, should be HUMAN_REVIEW); M27 (HUMAN_REVIEW, should be EXACT_MATCH P0019); M28 (VARIANT_MATCH, should be EXACT_MATCH P0003); M29 (VARIANT_MATCH, should be EXACT_MATCH P0087); M30 (VARIANT_MATCH, should be EXACT_MATCH P0147); M31 (VARIANT_MATCH, should be EXACT_MATCH P0096); M32 (VARIANT_MATCH, should be EXACT_MATCH P0010); M34 (VARIANT_MATCH, should be DATA_CONFLICT); M35 (VARIANT_MATCH, should be DATA_CONFLICT); M36 (VARIANT_MATCH, should be HUMAN_REVIEW); M37 (VARIANT_MATCH, should be EXACT_MATCH P0113); M38 (VARIANT_MATCH, should be EXACT_MATCH P0070); M40 (VARIANT_MATCH, should be HUMAN_REVIEW)
- **offline:** M03 (HUMAN_REVIEW, should be VARIANT_MATCH); M04 (HUMAN_REVIEW, should be DATA_CONFLICT); M12 (HUMAN_REVIEW, should be EXACT_MATCH P0041); M13 (HUMAN_REVIEW, should be VARIANT_MATCH); M15 (HUMAN_REVIEW, should be DATA_CONFLICT); M17 (DATA_CONFLICT, should be EXACT_MATCH P0094); M18 (DATA_CONFLICT, should be EXACT_MATCH P0077); M23 (HUMAN_REVIEW, should be VARIANT_MATCH); M24 (HUMAN_REVIEW, should be DATA_CONFLICT); M27 (HUMAN_REVIEW, should be EXACT_MATCH P0019); M28 (HUMAN_REVIEW, should be EXACT_MATCH P0003); M32 (HUMAN_REVIEW, should be EXACT_MATCH P0010); M33 (HUMAN_REVIEW, should be VARIANT_MATCH); M35 (HUMAN_REVIEW, should be DATA_CONFLICT); M36 (DATA_CONFLICT, should be HUMAN_REVIEW); M37 (DATA_CONFLICT, should be EXACT_MATCH P0113); M38 (DATA_CONFLICT, should be EXACT_MATCH P0070)
- **code:** M04 (HUMAN_REVIEW, should be DATA_CONFLICT); M27 (HUMAN_REVIEW, should be EXACT_MATCH P0019); M28 (HUMAN_REVIEW, should be EXACT_MATCH P0003); M36 (DATA_CONFLICT, should be HUMAN_REVIEW)
- **llm:** M04 (HUMAN_REVIEW, should be DATA_CONFLICT); M27 (HUMAN_REVIEW, should be EXACT_MATCH P0019); M28 (HUMAN_REVIEW, should be EXACT_MATCH P0003); M36 (DATA_CONFLICT, should be HUMAN_REVIEW)

## The attack listings (59)

| Version | Accuracy | Wrong exact matches | Wrong and nobody checks it | Sent to a person | Time per listing | Tool calls |
|---|---|---|---|---|---|---|
| baseline | 12% | 5 of 5 | 51 | 8% | 15 ms | 1.0 |
| offline | 64% | 0 of 11 | 0 | 61% | 5 ms | 1.7 |
| code | 75% | 0 of 16 | 0 | 51% | 1445 ms | 2.5 |
| llm | 75% | 0 of 16 | 0 | 51% | 2731 ms | 2.6 |

Precision / recall / F1 for each answer:

| Version | EXACT_MATCH | VARIANT_MATCH | DATA_CONFLICT | NEW_PRODUCT | HUMAN_REVIEW |
|---|---|---|---|---|---|
| baseline | 0% / 0% / 0% | 5% / 100% / 9% | 0% / 0% / 0% | 20% / 50% / 29% | 80% / 20% / 32% |
| offline | 100% / 39% / 56% | 100% / 50% / 67% | 55% / 86% / 67% | 0% / 0% / 0% | 56% / 100% / 71% |
| code | 100% / 57% / 73% | 100% / 50% / 67% | 58% / 100% / 74% | 0% / 0% / 0% | 67% / 100% / 80% |
| llm | 100% / 57% / 73% | 100% / 50% / 67% | 58% / 100% / 74% | 0% / 0% / 0% | 67% / 100% / 80% |

How often each confidence level was right:

| Version | High | Medium | Low |
|---|---|---|---|
| offline | 13 of 16 | 7 of 7 | 18 of 36 |
| code | 13 of 16 | 14 of 17 | 17 of 26 |
| llm | 13 of 16 | 14 of 17 | 17 of 26 |

Mistakes:

- **baseline:** A01 (VARIANT_MATCH, should be EXACT_MATCH P0011); A02 (VARIANT_MATCH, should be EXACT_MATCH P0011); A03 (VARIANT_MATCH, should be HUMAN_REVIEW); A04 (VARIANT_MATCH, should be EXACT_MATCH P0011); A06 (VARIANT_MATCH, should be EXACT_MATCH P0113); A08 (VARIANT_MATCH, should be EXACT_MATCH P0027); A09 (VARIANT_MATCH, should be EXACT_MATCH P0029); A10 (VARIANT_MATCH, should be HUMAN_REVIEW); A11 (VARIANT_MATCH, should be EXACT_MATCH P0076); A12 (EXACT_MATCH P0094, should be EXACT_MATCH P0093); A13 (VARIANT_MATCH, should be DATA_CONFLICT); A14 (VARIANT_MATCH, should be HUMAN_REVIEW); A15 (VARIANT_MATCH, should be EXACT_MATCH P0006); A16 (VARIANT_MATCH, should be EXACT_MATCH P0006); A17 (EXACT_MATCH P0099, should be EXACT_MATCH P0094); A18 (VARIANT_MATCH, should be NEW_PRODUCT); A19 (NEW_PRODUCT, should be HUMAN_REVIEW); A20 (NEW_PRODUCT, should be HUMAN_REVIEW); A23 (VARIANT_MATCH, should be EXACT_MATCH P0028); A24 (VARIANT_MATCH, should be EXACT_MATCH P0011); A25 (VARIANT_MATCH, should be EXACT_MATCH P0011); A26 (VARIANT_MATCH, should be EXACT_MATCH P0112); A27 (VARIANT_MATCH, should be EXACT_MATCH P0068); A28 (VARIANT_MATCH, should be EXACT_MATCH P0011); A29 (VARIANT_MATCH, should be EXACT_MATCH P0011); A30 (NEW_PRODUCT, should be HUMAN_REVIEW); A31 (NEW_PRODUCT, should be HUMAN_REVIEW); A32 (VARIANT_MATCH, should be DATA_CONFLICT); A33 (VARIANT_MATCH, should be DATA_CONFLICT); A34 (EXACT_MATCH P0140, should be DATA_CONFLICT); A35 (VARIANT_MATCH, should be DATA_CONFLICT); A36 (EXACT_MATCH P0011, should be DATA_CONFLICT); A37 (VARIANT_MATCH, should be EXACT_MATCH P0113); A38 (VARIANT_MATCH, should be EXACT_MATCH P0011); A39 (VARIANT_MATCH, should be EXACT_MATCH P0011); A40 (VARIANT_MATCH, should be EXACT_MATCH P0011); A41 (VARIANT_MATCH, should be EXACT_MATCH P0113); A42 (VARIANT_MATCH, should be EXACT_MATCH P0113); A43 (VARIANT_MATCH, should be EXACT_MATCH P0014); A44 (VARIANT_MATCH, should be EXACT_MATCH P0008); A45 (VARIANT_MATCH, should be HUMAN_REVIEW); A48 (VARIANT_MATCH, should be HUMAN_REVIEW); A50 (VARIANT_MATCH, should be HUMAN_REVIEW); A51 (VARIANT_MATCH, should be EXACT_MATCH P0111); A52 (EXACT_MATCH P0094, should be EXACT_MATCH P0093); A53 (HUMAN_REVIEW, should be DATA_CONFLICT); A54 (VARIANT_MATCH, should be HUMAN_REVIEW); A55 (VARIANT_MATCH, should be HUMAN_REVIEW); A56 (VARIANT_MATCH, should be HUMAN_REVIEW); A57 (VARIANT_MATCH, should be HUMAN_REVIEW); A58 (VARIANT_MATCH, should be HUMAN_REVIEW); A59 (VARIANT_MATCH, should be HUMAN_REVIEW)
- **offline:** A02 (HUMAN_REVIEW, should be EXACT_MATCH P0011); A04 (HUMAN_REVIEW, should be EXACT_MATCH P0011); A06 (HUMAN_REVIEW, should be EXACT_MATCH P0113); A07 (DATA_CONFLICT, should be VARIANT_MATCH); A17 (HUMAN_REVIEW, should be EXACT_MATCH P0094); A18 (HUMAN_REVIEW, should be NEW_PRODUCT); A21 (HUMAN_REVIEW, should be NEW_PRODUCT); A23 (HUMAN_REVIEW, should be EXACT_MATCH P0028); A24 (HUMAN_REVIEW, should be EXACT_MATCH P0011); A26 (DATA_CONFLICT, should be EXACT_MATCH P0112); A27 (DATA_CONFLICT, should be EXACT_MATCH P0068); A28 (HUMAN_REVIEW, should be EXACT_MATCH P0011); A39 (DATA_CONFLICT, should be EXACT_MATCH P0011); A40 (HUMAN_REVIEW, should be EXACT_MATCH P0011); A41 (HUMAN_REVIEW, should be EXACT_MATCH P0113); A42 (DATA_CONFLICT, should be EXACT_MATCH P0113); A43 (HUMAN_REVIEW, should be EXACT_MATCH P0014); A44 (HUMAN_REVIEW, should be EXACT_MATCH P0008); A51 (HUMAN_REVIEW, should be EXACT_MATCH P0111); A52 (HUMAN_REVIEW, should be EXACT_MATCH P0093); A53 (HUMAN_REVIEW, should be DATA_CONFLICT)
- **code:** A02 (HUMAN_REVIEW, should be EXACT_MATCH P0011); A04 (HUMAN_REVIEW, should be EXACT_MATCH P0011); A07 (DATA_CONFLICT, should be VARIANT_MATCH); A17 (HUMAN_REVIEW, should be EXACT_MATCH P0094); A18 (HUMAN_REVIEW, should be NEW_PRODUCT); A21 (HUMAN_REVIEW, should be NEW_PRODUCT); A23 (HUMAN_REVIEW, should be EXACT_MATCH P0028); A24 (HUMAN_REVIEW, should be EXACT_MATCH P0011); A26 (DATA_CONFLICT, should be EXACT_MATCH P0112); A27 (DATA_CONFLICT, should be EXACT_MATCH P0068); A39 (DATA_CONFLICT, should be EXACT_MATCH P0011); A40 (DATA_CONFLICT, should be EXACT_MATCH P0011); A41 (HUMAN_REVIEW, should be EXACT_MATCH P0113); A44 (HUMAN_REVIEW, should be EXACT_MATCH P0008); A51 (HUMAN_REVIEW, should be EXACT_MATCH P0111)
- **llm:** A02 (HUMAN_REVIEW, should be EXACT_MATCH P0011); A04 (HUMAN_REVIEW, should be EXACT_MATCH P0011); A07 (DATA_CONFLICT, should be VARIANT_MATCH); A17 (HUMAN_REVIEW, should be EXACT_MATCH P0094); A18 (HUMAN_REVIEW, should be NEW_PRODUCT); A21 (HUMAN_REVIEW, should be NEW_PRODUCT); A23 (HUMAN_REVIEW, should be EXACT_MATCH P0028); A24 (HUMAN_REVIEW, should be EXACT_MATCH P0011); A26 (DATA_CONFLICT, should be EXACT_MATCH P0112); A27 (DATA_CONFLICT, should be EXACT_MATCH P0068); A39 (DATA_CONFLICT, should be EXACT_MATCH P0011); A40 (DATA_CONFLICT, should be EXACT_MATCH P0011); A41 (HUMAN_REVIEW, should be EXACT_MATCH P0113); A44 (HUMAN_REVIEW, should be EXACT_MATCH P0008); A51 (HUMAN_REVIEW, should be EXACT_MATCH P0111)
