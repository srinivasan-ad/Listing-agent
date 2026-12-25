# Example traces

Six real traces from the main version (`llm`), where the LLM picks the tools. They show that the path depends on the listing.

The "why" is written by whoever picked the tool. When the LLM picked it, these are the LLM's own words. I shortened the search results to product IDs and removed repeated details. The full logs of every listing are in [`traces/`](../traces).

| Path | Example |
|---|---|
| read → search → compare | [Exact match](#1-exact-match) |
| read → search → compare → family → compare | [Variant match](#2-variant-match) |
| read → search → family | [New product](#3-new-product) |
| read → family → compare → search | [Contradiction](#4-contradiction) |
| read → family | [Missing details](#5-missing-details) |
| read → explain → search → compare | [The LLM explains a phrase](#6-the-llm-explains-a-phrase) |

## 1. Exact match

The easy case. One search finds the product, and the comparison confirms it. The typo in the brand ("Niovra") is fixed while reading.

**Listing D28077**
- Title: Niovra Pulse X6 | Midnight Black
- Description: Smartphone. Nivora model Pulse X6; 128 GB storage; 8 GB RAM.

| Step | Tool | Picked by | Why | What it found |
|---|---|---|---|---|
| 1 | `extract_attributes` | Code | Always read the listing first | color = Midnight Black, brand = Nivora, model = Pulse X6, ram_gb = 8, storage_gb = 128, category = Smartphone |
| 2 | `search_catalogue` | LLM | This tool will retrieve similar products from our catalogue to check if we already stock this specific smartphone. | The closest products: P0011, P0012, P0013, P0003, P0001 |
| 3 | `compare_products` | LLM | This tool directly checks if the listing matches any of the previously found products without needing to search again. | P0011: 0 different; P0012: 1 different; P0013: 2 different; P0003: 2 different; P0001: 1 different |

**Answer: `EXACT_MATCH P0011`**, high confidence. Every detail matches P0011.
Next step: Link this listing to P0011.

## 2. Variant match

No product fits, so the agent looks at the whole family. It only says "variant" after comparing every version.

**Listing D50900**
- Title: Tab Z4 by Veylan | 5G
- Description: 128 GB storage; Mint Green.

| Step | Tool | Picked by | Why | What it found |
|---|---|---|---|---|
| 1 | `extract_attributes` | Code | Always read the listing first | connectivity = 5G, brand = Veylan, model = Tab Z4, storage_gb = 128, color = Mint Green |
| 2 | `search_catalogue` | LLM | This tool will search for products matching all specific attributes to find if we already have this exact item. | The closest products: P0069, P0075, P0070, P0074, P0073 |
| 3 | `compare_products` | LLM | This tool directly compares the listing against all found products to identify exact matches or differences. | P0069: 1 different; P0075: 1 different; P0070: 1 different; P0074: 2 different; P0073: 3 different |
| 4 | `search_product_family` | LLM | The listing specifies 'Tab Z4' but the catalogue search returned mixed results including 'Pro' variants, so searching by family ensures we capture all possible versions of this model. | Every Veylan Tab Z4: P0068, P0066, P0069, P0070, P0067 |
| 5 | `compare_products` | Code | Check the details against Tab Z4 | P0068: 1 different; P0066: 3 different; P0067: 2 different |

**Answer: `VARIANT_MATCH`**, high confidence. We have Tab Z4, but none of its 5 versions match these details.
Next step: Add this version to the product family.

## 3. New product

A search that finds nothing is not enough proof. The agent also checks the closest family before it says the product is new.

**Listing D24821**
- Title: Auralis Nimbus R6 | Ivory, wired connection
- Description: Headphones, model Nimbus R6, active noise cancelling.

| Step | Tool | Picked by | Why | What it found |
|---|---|---|---|---|
| 1 | `extract_attributes` | Code | Always read the listing first | connectivity = Wired, color = Ivory, brand = Auralis, model = Nimbus R6, noise_cancellation = ANC, category = Headphones |
| 2 | `search_catalogue` | LLM | Searching by brand, model, and color is the most direct way to find if this exact product exists in our catalogue. | The closest products: P0094, P0095, P0093, P0099, P0100 |
| 3 | `search_product_family` | LLM | The specific model 'Nimbus R6' was not found in the general search, so I need to find all versions of this product family. | Every Auralis Wave B2: P0094, P0093, P0091, P0092, P0095 |

**Answer: `NEW_PRODUCT`**, high confidence. Auralis Nimbus R6 is not in the catalogue.
Next step: Create a new product in the catalogue.

## 4. Contradiction

The title and the description name two different models. The agent looks up both, so the person who checks it can see which products the seller could mean.

**Listing D12619**
- Title: Nivora Pulse X6 - Midnight Black, 128 GB storage, 8 GB RAM
- Description: Nivora Pulse X5; Midnight Black, 128 GB storage, 8 GB RAM.

| Step | Tool | Picked by | Why | What it found |
|---|---|---|---|---|
| 1 | `extract_attributes` | Code | Always read the listing first | ram_gb = 8, storage_gb = 128, color = Midnight Black, brand = Nivora, model = Pulse X6, model = Pulse X5 |
| 2 | `search_product_family` | LLM | The listing contains conflicting model names (X6 vs X5), so searching by brand and model will retrieve all versions of this product line to identify the correct match. | Every Nivora Pulse X5: P0004, P0003, P0005, P0002, P0001 |
| 3 | `compare_products` | LLM | The listing contains conflicting model numbers (X6 vs X5), so I need to compare it against all available family members to find the correct match. | P0004: 2 different; P0003: 2 different; P0005: 4 different; P0002: 2 different; P0001: 1 different |
| 4 | `search_catalogue` | LLM | The listing contains conflicting model numbers (X6 vs X5), so I need to search the general catalogue for products matching the specific attributes to find which one is correct. | The closest products: P0011, P0012, P0001, P0006, P0003 |

**Answer: `DATA_CONFLICT`**, high confidence. The listing gives two answers for model (Pulse X6 or Pulse X5).
Next step: Ask the seller which detail is correct.

## 5. Missing details

The colour and the storage are missing, and several laptops could fit. The agent doesn't guess. It sends the listing to a person, with the products that could fit.

**Listing D54416**
- Title: Arvexa Forge L14 - 32GB memory
- Description: Laptop. 32GB memory. Other specifications not supplied.

| Step | Tool | Picked by | Why | What it found |
|---|---|---|---|---|
| 1 | `extract_attributes` | Code | Always read the listing first | ram_gb = 32, brand = Arvexa, model = Forge L14, category = Laptop |
| 2 | `search_product_family` | LLM | This tool will retrieve all versions of this specific laptop model to check if any match our catalogue. | Every Arvexa Forge L14: P0028, P0029, P0027, P0026, P0030 |

**Answer: `HUMAN_REVIEW`**, high confidence. The listing doesn't say: color, storage_gb.
Next step: Send to a person. The listing doesn't say: color, storage_gb.

## 6. The LLM explains a phrase

This one is from the harder listings I added. Code can't read "half a terabyte", so it asks the LLM. The LLM says 0.5 TB, and code turns that into 512 GB.

**Listing M12**
- Title: Tenvio Slate N7 Graphite, half a terabyte, 16GB memory
- Description: Laptop.

| Step | Tool | Picked by | Why | What it found |
|---|---|---|---|---|
| 1 | `extract_attributes` | Code | Always read the listing first | ram_gb = 16, color = Graphite, brand = Tenvio, model = Slate N7, category = Laptop |
| 2 | `explain_words` | Code | Code did not understand every word | "half a terabyte" = storage_gb 0.5 TB. Still unknown: nothing |
| 3 | `search_catalogue` | LLM | This search will find similar products in our catalogue to check if we already stock this specific laptop. | The closest products: P0043, P0042, P0041, P0046, P0048 |
| 4 | `compare_products` | LLM | We need to verify if our specific listing matches any of the found products by comparing their attributes. | P0043: 2 different; P0042: 1 different; P0041: 0 different; P0046: 1 different; P0048: 3 different |

**Answer: `EXACT_MATCH P0041`**, medium confidence. Every detail matches P0041.
Next step: Link this listing to P0041.
