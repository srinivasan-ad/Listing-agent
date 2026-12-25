// The agent: picks a tool, runs it, saves what it found, checks the rules, and repeats
import { explainWords } from '../ai/explainWords'
import { compareProducts } from '../tools/compareProducts'
import { extractAttributes } from '../tools/extractAttributes'
import { getProductDetails } from '../tools/getProductDetails'
import { searchCatalogue } from '../tools/searchCatalogue'
import { searchProductFamily } from '../tools/searchProductFamily'
import type { Action, Listing, Mode, State, Step } from '../types'
import { decide } from './decide'
import { pickNextTool } from './planner'
import { buildResult } from './result'
import { addFound, newState, notCompared } from './state'

const MAX_TOOL_CALLS = 8

const READ_LISTING: Action = { tool: 'extract_attributes', input: 'the listing', why: 'Always read the listing first' }
const EXPLAIN_WORDS: Action = { tool: 'explain_words', input: 'the words we could not read', why: 'Code did not understand every word' }

export async function investigate(listing: Listing, mode: Mode = 'llm') {
  const state = newState(listing)
  await callTool(state, READ_LISTING, 'code')
  if (state.unknownWords.length > 0 && mode !== 'offline') await callTool(state, EXPLAIN_WORDS, 'code')
  let verdict = decide(state)

  while (!verdict.decision && state.steps.length < MAX_TOOL_CALLS) {
    const { action, pickedBy } = await pickNextTool(state, verdict.reason, mode)
    await callTool(state, action, pickedBy)
    verdict = decide(state)
  }

  if (!verdict.decision) {
    verdict = { decision: 'HUMAN_REVIEW', reason: `No answer after ${MAX_TOOL_CALLS} tool calls. ${verdict.reason}` }
  }
  return { state, verdict, result: buildResult(state, verdict) }
}

async function callTool(state: State, action: Action, pickedBy: 'code' | 'llm') {
  const step: Step = { ...action, pickedBy, result: '', ms: 0 }
  const start = Date.now()

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      step.result = await runTool(state, action)
      step.error = undefined
      break
    } catch (error) {
      step.error = (error as Error).message
    }
  }

  step.ms = Date.now() - start
  state.steps.push(step)
}

async function runTool(state: State, action: Action): Promise<string> {
  if (action.tool === 'extract_attributes') {
    const { facts, unknownWords } = extractAttributes(state.listing)
    state.facts = facts
    state.unknownWords = unknownWords
    return facts.map((fact) => `${fact.field} = ${fact.value}`).join(', ')
  }

  if (action.tool === 'explain_words') {
    const answers = await explainWords(state)
    return `${answers.join('; ') || 'no answers'}. Still unknown: ${state.unknownWords.join(', ') || 'nothing'}`
  }

  if (action.tool === 'search_catalogue') {
    const results = await searchCatalogue(action.input)
    const found = results.map((result) => result.product)
    addFound(state, found)
    return found.map((product) => `${product.product_id} ${product.canonical_title}`).join('; ')
  }

  if (action.tool === 'search_product_family') {
    const family = await searchProductFamily(action.input)
    addFound(state, family)
    return `${family[0].brand} ${family[0].model_family}: ${family.map((product) => product.product_id).join(', ')}`
  }

  if (action.tool === 'get_product_details') {
    const product = getProductDetails(action.input)
    addFound(state, [product])
    return product.canonical_title
  }

  const comparisons = compareProducts(state.facts, notCompared(state))
  state.comparisons.push(...comparisons)
  return comparisons.map((item) => `${item.product_id}: ${item.different.length} different, ${item.missing.length} missing`).join('; ')
}
