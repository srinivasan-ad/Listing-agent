# Listing agent

An AI agent that checks seller listings against a product catalogue. It reads a listing, collects evidence with its tools, and gives one of five answers:

| Answer | Meaning |
|---|---|
| `EXACT_MATCH` | We already have this exact product |
| `VARIANT_MATCH` | We have this model, but not this version |
| `DATA_CONFLICT` | The listing contradicts itself |
| `NEW_PRODUCT` | We don't have this model at all |
| `HUMAN_REVIEW` | There isn't enough evidence, so a person should check |

**The main idea: the LLM investigates, code decides.** The LLM explains wording that code can't read, and picks the next tool. The final answer always comes from plain rules that check the evidence.

**Jump to:** [Setup](#setup) · [Test your own listings](#test-your-own-listings) · [How it works](#how-it-works) · [Design decisions and trade-offs](#design-decisions-and-trade-offs) · [Results](#results) · [Known limitations](#known-limitations) · [What I would improve next](#what-i-would-improve-next) · [How I used AI](#how-i-used-ai)

## Setup

You need [Node.js](https://nodejs.org) 22 or newer. No paid API is needed.

**1. Install.** Download or clone this project, open a terminal in its folder, and run:

```bash
npm install
```

**2. Get the LLM (optional).** Install [Ollama](https://ollama.com), keep it open, and run:

```bash
ollama pull qwen3.5:4b
```

Without the LLM, everything still works, but code picks the tools, and wording that code can't read goes to a person. I ran this model on a graphics card with 8 GB of memory.

**3. Check the setup.**

```bash
npm run check
```

You should see something like this. The embedding model (about 23 MB) downloads by itself the first time.

```
OK   data - 150 products, 50 listings
OK   embedding model - turned text into 384 numbers
OK   LLM - it answered "512"
```

If the LLM line says `FAIL`, you can still use the agent without it.

**4. Try one listing.**

```bash
npm start D28077
```

It shows every step, and then the answer: `EXACT_MATCH` with product `P0011`.

## Test your own listings

**One listing.** Give it the title and the description:

```bash
npm start "Nivora Pulse X6, Midnight Black" "Smartphone. 128 GB storage, 8 GB RAM."
```

**A file of listings.** Make a CSV file with these three columns, and put it in the project folder or in `data/`:

```csv
listing_id,title,description
T001,"Nivora Pulse X6, Midnight Black","Smartphone. 128 GB storage, 8 GB RAM."
T002,Kestavo Comet V5 Black,Smartphone with 128 GB storage and 8 GB RAM.
```

Then run it with the path to your file:

```bash
npm start my_listings.csv
```

The answers are saved in `predictions.csv`, and the evidence for each one in `predictions.json`. Every run replaces these two files.

**Listings where you know the right answer.** Add them as new rows at the end of `data/messy_listings.csv`, and they are scored too:

```csv
M41,Nivora Pulse X6 Midnight Black 128GB 8GB RAM,Smartphone.,EXACT_MATCH,P0011,my own test
```

```bash
npm run evaluate messy
```

The columns are the listing ID, title, description, right answer, right product (only for `EXACT_MATCH`) and a note about what it tests.

**Another catalogue.** Replace `data/master_catalogue.csv`, and keep the same columns. The agent reads the brands, models and colours from that file. The details that matter for each type of product are listed in `src/catalogue.ts`.

## All the options

Add `code` or `offline` at the end of `npm start` to change who does the thinking:

| Version | Who picks the tools | Who explains odd wording |
|---|---|---|
| `llm` (default) | The LLM | The LLM |
| `code` | Code | The LLM |
| `offline` | Code | Nobody, so a person checks it |

To test and score it:

```bash
npm run evaluate                    # every version on every test set, about 10 minutes
npm run evaluate practice offline   # only some of them, a few seconds
npm test
npm run typecheck
```

`npm run evaluate` saves the scores in [`reports/results.md`](reports/results.md), and every step of every listing in `traces/`. Every full run replaces these files.

**Another LLM.** To use another Ollama model, pull it, and set `LLM_MODEL` first. With 8 GB of graphics memory, I would use `qwen3.5:9b`, because [it got 2 more of the harder listings right](#would-a-bigger-llm-help).

```bash
$env:LLM_MODEL = "qwen3.5:9b"; npm start D28077   # Windows PowerShell
LLM_MODEL=qwen3.5:9b npm start D28077             # macOS and Linux
```

**A second LLM for the hard wording.** Set `LLM_STRONG_MODEL`, and that model is only asked about wording the first one couldn't explain. It's off by default, because it was slower on my computer.

```bash
# Windows PowerShell
$env:LLM_STRONG_MODEL = "qwen3.5:9b"; npm start "Nivora Pulse X5 8/256 Midnight Black" "Smartphone."
# macOS and Linux
LLM_STRONG_MODEL=qwen3.5:9b npm start "Nivora Pulse X5 8/256 Midnight Black" "Smartphone."
```

In PowerShell, these settings stay on until you close the terminal. `npm run check` always tests the default model.

## What the answer looks like

This is a real answer from the practice set, shortened. The title says Graphite, but the description says Silver.

```json
{
  "listing_id": "D42553",
  "decision": "DATA_CONFLICT",
  "product_id": "",
  "family_id": "F008",
  "candidate_products": ["P0037", "P0039"],
  "evidence": [
    {
      "attribute": "color",
      "listing_title": "Graphite",
      "listing_description": "Silver",
      "catalogue": "Graphite"
    }
  ],
  "reason": "The listing gives two answers for color (Graphite or Silver)",
  "confidence_level": "high",
  "confidence_reason": "Every detail was read directly from the listing",
  "recommended_action": "Ask the seller which detail is correct",
  "requires_human_review": true,
  "tool_calls": 2
}
```

## How it works

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 35, "rankSpacing": 32}}}%%
flowchart TD
    A["Seller's listing<br/>title + description"] --> B["<b>1. Read</b> (extract_attributes)<br/>brand, model and details"]
    B --> C{"Any words<br/>left over?"}
    C -- yes --> D["<b>2. Explain</b> (explain_words)<br/>the LLM explains,<br/>code checks it"]
    C -- no --> E
    D --> E{"<b>3. Rulebook</b><br/>enough evidence?"}
    E -- "no, and this is missing" --> F["<b>4. Planner</b><br/>the LLM picks the next tool,<br/>code is the backup"]
    F --> G["<b>5. Run the tool</b><br/>search_catalogue,<br/>search_product_family,<br/>get_product_details<br/>or compare_products"]
    K[("<b>Catalogue</b><br/>150 products")] -.-> G
    G --> H[("<b>Notebook</b><br/>facts, products,<br/>comparisons, steps")]
    H --> E
    E -- yes --> I["<b>Answer as JSON</b><br/>decision, evidence,<br/>reason, confidence"]
    E -- "8 tool calls used" --> J["<b>HUMAN_REVIEW</b><br/>a person checks"]

    classDef code fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef llm fill:#ede9fe,stroke:#7c3aed,color:#111827
    classDef person fill:#ffedd5,stroke:#ea580c,color:#111827
    classDef plain fill:#f3f4f6,stroke:#6b7280,color:#111827
    class B,C,E,G,H,K code
    class D,F llm
    class J person
    class A,I plain
```

Blue is code, purple is where the LLM helps, and orange is a person. If the diagram shows up as code, [open it as a picture](docs/architecture-diagram.png).

1. **Read.** Code reads the title and description and crosses out everything it understands: brand, model, colour, sizes and so on. It also fixes small typos in brand and model names.
2. **Explain.** If some words are left over, like "half a terabyte", the LLM explains them. Code checks the explanation before using it.
3. **Rulebook.** Code asks: is there enough evidence for an answer? If not, it says what is missing.
4. **Planner.** The LLM sees what we know and what is missing, and picks the next tool. If the LLM fails, repeats itself, or still has no answer after 4 tool calls, code picks instead.
5. **Run the tool.** The result goes into the notebook, and the rulebook looks again.

So the path depends on the listing. In my last run, 149 listings took 14 different paths, with 2 to 6 tool calls each. [Here are six of them, step by step](docs/example-traces.md).

### The tools

| Tool | What it does | How |
|---|---|---|
| `extract_attributes` | Reads the brand, model and details | Code: patterns and word lists |
| `search_catalogue` | Finds the 5 closest products | Embeddings (MiniLM) plus matching words |
| `search_product_family` | Finds every version of one product | The same search, then the whole family |
| `get_product_details` | Shows one product | Code |
| `compare_products` | Says what is the same, different or missing | Code |
| `explain_words` | Explains wording that code can't read | The LLM, checked by code |

`get_product_details` wasn't needed for any of my 149 test listings, because the search already returns the full product.

### The rules

`src/agent/decide.ts` asks these questions in order, and stops at the first answer:

1. Does the listing give two answers for one detail? `DATA_CONFLICT`
2. Is there a word nobody could explain? `HUMAN_REVIEW`
3. Is there no model name? `HUMAN_REVIEW`
4. Is the model not in our catalogue? `NEW_PRODUCT`, after checking in two ways. If there is no brand, or it looks like a typo of one of our models, `HUMAN_REVIEW`
5. Is it our model, but with another brand? `HUMAN_REVIEW`. With another type of product? `DATA_CONFLICT`
6. Is an important detail missing? `HUMAN_REVIEW`
7. Does one product match on everything? `EXACT_MATCH`
8. Did we compare every version, and none of them match? `VARIANT_MATCH`

Only the details that matter for that type of product count. For a phone, that's colour, storage and RAM.

### How sure is it?

The confidence comes from how we got the evidence. The LLM is never asked how sure it is.

| Confidence | When | How often it was right |
|---|---|---|
| High | Code read every detail by itself | 69 of 72 |
| Medium | The LLM explained something, we fixed a spelling, or the brand is new to us | 39 of 42 |
| Low | Some words are still unexplained, or we ran out of tool calls | 22 of 35 |

### When something goes wrong

- A tool that fails gets one more try, and the error is saved in the trace.
- After 8 tool calls without an answer, the listing goes to a person.
- The LLM has 60 seconds to answer. After two timeouts in a row, we stop asking it, and code takes over.
- If the embedding model can't load, the search uses matching words only.
- Empty or broken rows in a CSV file don't stop the run, and answers are saved after every listing.

## Where each requirement is

| Requirement | Where |
|---|---|
| An ML or embedding component | `src/ai/embeddings.ts`, used by both search tools |
| Picks tools based on what it finds | `src/agent/planner.ts` |
| More than one path | 14 paths in the last run, [six examples](docs/example-traces.md) |
| Keeps state between tool calls | The notebook, `src/agent/state.ts` |
| Unclear, conflicting or missing information | The rules, `src/agent/decide.ts` |
| Evidence in the output | `src/agent/result.ts` |
| Asks a person when there isn't enough evidence | `HUMAN_REVIEW`, and `requires_human_review` in the JSON |
| Tool failures and a limit on tool calls | `src/agent/loop.ts` |

From the optional list:

- **Choosing the model by difficulty:** a small LLM explains odd wording first, and a stronger one can take over what it couldn't explain. I built and tested this. It's off by default, and [the test shows why](#would-a-bigger-llm-help).
- **Malicious instructions:** the LLM can't give the final answer, and code checks what it explains. Four of my test listings try to give it orders, and none of them worked.
- **Checking the evidence:** every explanation from the LLM has to pass checks in code. For example, it can't give a storage size when the phrase has no number in it.
- **Cost:** the LLM only explains wording that code can't read. None of the 50 practice listings needed that, and 40 of the 99 harder ones didn't either.

## Design decisions and trade-offs

| Decision | Why | What it costs |
|---|---|---|
| The LLM investigates, code decides | The same evidence always gives the same answer, and I can explain every decision | I have to write the rules by hand |
| Code reads first, and the LLM only explains what is left | Tidy listings don't need an LLM | The word lists need looking after |
| Never guess about a word we don't understand | A wrong match that nobody sees is worse than an extra check | More listings go to a person |
| Search by meaning and by words together | Each one alone missed 1 of 28 products in its top 5. Together they found all 28 | A small model to load, about 1 second |
| Keep the catalogue in memory | With 150 products, a database adds work and no benefit | A very big catalogue would need a vector database |
| A small local LLM | Free, private, and no API key | It makes more mistakes, so code has to check it |
| One agent, not several | Each extra agent means more LLM calls, and the final answer comes from rules anyway | No second opinion when the LLM explains something |

## Results

These numbers come from one run of `npm run evaluate` with `qwen3.5:4b`.

**The full scores are in a separate file, [`reports/results.md`](reports/results.md).** For each of the three test sets, it shows all the measurements below, how often each confidence level was right, and every mistake with the right answer next to it. (`reports/results.json` has the same numbers for programs to read.)

The agent is compared with a **simple search**: it finds the closest product once, and then only the score decides. I chose its score limits on the same 50 practice listings, to give it the best possible chance.

### The 50 practice listings

| | Simple search | Agent without the LLM | Agent with the LLM |
|---|---|---|---|
| Accuracy | 50% | **100%** | **100%** |
| Wrong exact matches | 3 of 6 | 0 of 10 | 0 of 10 |
| Human review rate | 16% | 20% | 20% |
| Time per listing | 9 ms | 17 ms | 2,712 ms |
| Tool calls | 1.0 | 3.0 | 3.1 |

Precision, recall and F1 for each answer:

| Answer | Simple search | Agent, with and without the LLM |
|---|---|---|
| `EXACT_MATCH` | 50% / 30% / 37% | 100% / 100% / 100% |
| `VARIANT_MATCH` | 32% / 100% / 49% | 100% / 100% / 100% |
| `DATA_CONFLICT` | 0% / 0% / 0% | 100% / 100% / 100% |
| `NEW_PRODUCT` | 100% / 50% / 67% | 100% / 100% / 100% |
| `HUMAN_REVIEW` | 88% / 70% / 78% | 100% / 100% / 100% |

### Harder listings

The practice listings are tidy, so I added 99 harder ones: 40 with messy wording, and 59 that try to break the system.

| Accuracy | Messy (40) | Attack (59) |
|---|---|---|
| Simple search | 13% | 12% |
| Agent without the LLM (`offline`) | 57% | 64% |
| Agent, code picks the tools (`code`) | 90% | 75% |
| Agent, the LLM picks the tools (`llm`) | 90% | 75% |

No version of the agent made a wrong exact match on any of the 149 listings, or any other mistake that a person wouldn't see. Every mistake was a `HUMAN_REVIEW` or a `DATA_CONFLICT`, and a person checks both.

### Where the agent helps, and where something simpler is just as good

- **Simple search is good at finding, but not at deciding.** For all 28 exact matches in the practice and messy sets, the right product was in its top 5. So the agent uses the same search as a tool. But it never compares the details, so it missed every contradiction.
- **On tidy listings, the LLM adds nothing.** Code alone also gets 100%, and it's about 150 times faster.
- **On messy listings, the LLM helps a lot.** It explains wording like "half a terabyte", and accuracy goes from 57% to 90%.
- **Letting the LLM pick the tools didn't improve any score**, and it made the harder listings 2 to 3 times slower. In real use, I would run the `code` version. The `llm` version is the default because this assignment is about an agent that picks its own tools.

### Would a bigger LLM help?

I tested `qwen3.5:9b` on the 99 harder listings in two ways: only for the wording that the small model couldn't explain, and for everything. Code picked the tools.

| | Right, out of 99 | Mistakes a person wouldn't see | Time for all 99 | Listings sent to the 9B |
|---|---|---|---|---|
| [4B only](reports/results.md) (the default) | 80 | 0 | 2 minutes | 0 |
| [4B first, 9B for the hard wording](reports/results-4b-and-9b.md) | 82 | 0 | 9 minutes | 29 |
| [9B only](reports/results-9b.md) | 82 | 0 | 3 minutes | 59 |

Code reads the other 40 listings by itself, so they never need an LLM.

- **Choosing the model by difficulty saves calls, not time.** It got the same score as the 9B alone, with half the calls to it. With a paid model, that would save about half the cost. On my 8 GB graphics card it took 3 times longer than the 9B alone, because the card can't hold both models and has to keep swapping them.
- **The default is still the 4B.** It's about half the download (3.4 GB instead of 6.6 GB), and it runs on smaller graphics cards.
- **A bigger model didn't help with the attack listings.** For example, neither one could explain "180g" in a phone's title. They can call wording a detail, filler, something else or unsure, but none of those means "that's just the weight". So I think the LLM needs a better question, not more power.

## Known limitations

- **Only English.** Text in another alphabet is skipped, so a note like "only the empty box" in Hindi isn't noticed.
- **Some typos can't be noticed.** "40 mm" instead of "42 mm" is a real size, and "Echo H04" instead of "Echo H40" looks like a new model.
- **Two connections at once.** A watch with "LTE + Bluetooth" or a tablet with "Wi-Fi + 5G" is called a contradiction.
- **Labels before the number.** "RAM 64GB storage 512GB" is read wrongly, and ends as a contradiction.
- **The small LLM gives up on some wording**, like "sealed" or "8/256". Those listings go to a person. (The 9B could explain both.)
- **The LLM can change its answer between runs**, even at temperature 0. Two of the harder listings did, so the scores on those sets can move by one or two.
- **The harder listings were made up for this project**, and I fixed problems after seeing the results. So those scores are a bit generous.

## What I would improve next

1. Ask the LLM a better question. It can't say "this is a real detail, but not one we compare", like a weight ("180g") or a processor ("Core i7"). Those listings go to a person now, and [a bigger model didn't change that](#would-a-bigger-llm-help).
2. Learn from the people who review listings, by turning their answers into new patterns and new test listings.
3. Support other languages.
4. Save the notebook to disk, so an investigation can stop and continue later.
5. Use a vector database if the catalogue grows a lot.

## Project structure

```
data/        the catalogue, the practice listings, and my messy and attack listings
src/
  agent/     the loop, the notebook, the planner, the rules and the final answer
  tools/     the tools the agent can use
  ai/        the embeddings, the LLM, and explaining odd wording
  baseline/  the simple search I compare the agent with
  eval/      the scoring
  cli.ts     where the program starts
tests/       automatic tests
docs/        six example traces, and the diagram as a picture
reports/     the full scores: the last run (results.md), and the two tests with the 9B
traces/      every step of every listing, for the same three runs
```

My assumptions are in [Assumptions.md](Assumptions.md).

## How I used AI

I used an AI assistant, Claude, while building this, as the assignment allows.

- **Design:** I worked out the design with it, and used it to look for flaws. After a few iterations I settled on one design, started building from it, and kept improving it as the project progressed.
- **Development:** because the workflow was clear from the start, it helped me write the code faster and with more clarity.
- **Testing:** I had it attack the finished system, to find edge cases, limits and the places where it breaks. What is left is under [known limitations](#known-limitations).
- **Evaluation script:** it set up the project with separate scripts for checking, running, scoring and testing. It also wrote the evaluation script that scores every version, and the automatic tests. That saved me a lot of time.
- **Documents:** it drafted them from my input and the real results.
