// Scores every version of the agent on the three test sets
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { parse } from 'csv-parse/sync'
import { investigate } from '../agent/loop'
import { askLlm } from '../ai/llm'
import { findBestLimits, runBaseline } from '../baseline/baseline'
import type { Decision, Listing, Mode } from '../types'
import { type Answer, measure, toMarkdown } from './metrics'

type Labelled = Listing & { expected_decision: Decision; expected_product_id: string }

const SETS: Record<string, string> = {
  practice: 'data/development_listings.csv',
  messy: 'data/messy_listings.csv',
  attack: 'data/attack_listings.csv',
}
const VERSIONS = ['baseline', 'offline', 'code', 'llm']

const args = process.argv.slice(2)
const chosenSets = Object.keys(SETS).filter((name) => args.includes(name))
const chosenVersions = VERSIONS.filter((name) => args.includes(name))
const sets = chosenSets.length > 0 ? chosenSets : Object.keys(SETS)
let versions = chosenVersions.length > 0 ? chosenVersions : VERSIONS

if (!(await isLlmOn())) {
  console.log('The LLM is not running, so the "code" and "llm" versions are skipped.')
  versions = versions.filter((name) => name !== 'code' && name !== 'llm')
}

const limits = await findBestLimits(load(SETS.practice))
await investigate(load(SETS.practice)[0], 'offline')

const scores = []
for (const set of sets) {
  for (const version of versions) {
    const answers: Answer[] = []
    const log: object[] = []

    for (const item of load(SETS[set])) {
      const listing: Listing = { listing_id: item.listing_id, title: item.title, description: item.description }
      const start = performance.now()

      if (version === 'baseline') {
        const result = await runBaseline(listing, limits)
        answers.push({ ...result, expected: item, ms: performance.now() - start, tool_calls: 1, confidence: '-' })
      } else {
        const { state, result } = await investigate(listing, version as Mode)
        answers.push({ ...result, expected: item, ms: performance.now() - start, confidence: result.confidence_level })
        log.push({ listing, result, steps: state.steps })
      }
      process.stdout.write('.')
    }

    const score = measure(set, version, answers)
    scores.push(score)
    console.log(` ${set} / ${version}: ${score.right} of ${score.total} right, ${score.wrongExact} wrong exact matches`)
    if (log.length > 0) save(`traces/${set}-${version}.json`, JSON.stringify(log, null, 2))
  }
}

const name = args.length > 0 ? `results-${args.join('-')}` : 'results'
save(`reports/${name}.md`, toMarkdown(scores))
save(`reports/${name}.json`, JSON.stringify({ baselineLimits: limits, scores }, null, 2))
console.log(`\nSaved reports/${name}.md, and every step in traces/`)

function load(file: string): Labelled[] {
  return parse(readFileSync(file), { columns: true })
}

function save(file: string, text: string) {
  mkdirSync(file.split('/')[0], { recursive: true })
  writeFileSync(file, text)
}

async function isLlmOn() {
  try {
    await askLlm('Say yes.', { type: 'object', properties: { answer: { type: 'string' } }, required: ['answer'] })
    return true
  } catch {
    return false
  }
}
