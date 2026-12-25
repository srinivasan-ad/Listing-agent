// Tests that code picks the right next tool
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pickWithCode } from '../src/agent/planner'
import { newState } from '../src/agent/state'
import { getFamily } from '../src/catalogue'
import type { Field, State, ToolName } from '../src/types'

function readNotebook(): State {
  const state = newState({ listing_id: 'TEST', title: 'Nivora Pulse X6 Midnight Black', description: '' })
  const details: [Field, string][] = [['brand', 'Nivora'], ['model', 'Pulse X6'], ['color', 'Midnight Black']]
  for (const [field, value] of details) state.facts.push({ field, value, text: value, source: 'title', readBy: 'code' })
  return state
}

function markUsed(state: State, tool: ToolName) {
  state.steps.push({ tool, input: '', why: '', pickedBy: 'code', result: '', ms: 0 })
}

test('1. searches the catalogue first', () => {
  const action = pickWithCode(readNotebook())
  assert.equal(action.tool, 'search_catalogue')
  assert.match(action.input, /Pulse X6/, 'the search should use the details we read')
})

test('2. uses the title when nothing could be read', () => {
  const action = pickWithCode(newState({ listing_id: 'TEST', title: 'some phone', description: '' }))
  assert.equal(action.tool, 'search_catalogue')
  assert.equal(action.input, 'some phone')
})

test('3. compares when the right model was found', () => {
  const state = readNotebook()
  markUsed(state, 'search_catalogue')
  state.found = getFamily('F003')
  assert.equal(pickWithCode(state).tool, 'compare_products')
})

test('4. looks up the family when only other models were found', () => {
  const state = readNotebook()
  markUsed(state, 'search_catalogue')
  state.found = getFamily('F001')
  const action = pickWithCode(state)
  assert.equal(action.tool, 'search_product_family')
  assert.equal(action.input, 'Nivora Pulse X6')
})

test('5. looks up the family when everything found is already compared', () => {
  const state = readNotebook()
  markUsed(state, 'search_catalogue')
  state.found = getFamily('F003').slice(0, 3)
  state.comparisons = state.found.map((product) => ({ product_id: product.product_id, same: [], different: ['color'], missing: [] }))
  assert.equal(pickWithCode(state).tool, 'search_product_family')
})
