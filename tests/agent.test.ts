// Tests every rule in decide.ts with one small listing each, without an LLM
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { investigate } from '../src/agent/loop'

const cases = [
  ['1. two different sizes', 'Nivora Pulse X6 Midnight Black 128 GB', 'Smartphone. 256 GB storage, 8 GB RAM.', 'DATA_CONFLICT'],
  ['1. two different models', 'Nivora Pulse X6 Midnight Black 128 GB', 'Nivora Pulse X5. 8 GB RAM.', 'DATA_CONFLICT'],
  ['2. a word nobody can explain', 'Nivora Pulse X6 Zorblax 128 GB', 'Smartphone. 8 GB RAM.', 'HUMAN_REVIEW'],
  ['3. no model name', 'Nivora smartphone', '128 GB storage, 8 GB RAM.', 'HUMAN_REVIEW'],
  ['4. a model we do not have', 'Nivora Comet V7 Midnight Black 128 GB', 'Smartphone. 8 GB RAM.', 'NEW_PRODUCT'],
  ['4. a new suffix is a new model', 'Nivora Pulse X6 Pro Midnight Black 128 GB', 'Smartphone. 8 GB RAM.', 'NEW_PRODUCT'],
  ['5. our model with the wrong brand', 'Auralis Pulse X6 Midnight Black 128 GB', 'Smartphone. 8 GB RAM.', 'HUMAN_REVIEW'],
  ['5. our phone called a tablet', 'Nivora Pulse X6 Midnight Black 128 GB', 'Tablet. 8 GB RAM.', 'DATA_CONFLICT'],
  ['6. the RAM is missing', 'Nivora Pulse X6 Midnight Black 128 GB', 'Smartphone.', 'HUMAN_REVIEW'],
  ['7. everything matches', 'Nivora Pulse X6 Midnight Black 128 GB', 'Smartphone. 8 GB RAM.', 'EXACT_MATCH'],
  ['8. a version we do not have', 'Nivora Pulse X6 Ocean Blue 512 GB', 'Smartphone. 8 GB RAM.', 'VARIANT_MATCH'],
]

for (const [name, title, description, expected] of cases) {
  test(name, async () => {
    const { state, verdict } = await investigate({ listing_id: 'TEST', title, description }, 'offline')
    assert.equal(verdict.decision, expected, verdict.reason)
    assert.ok(state.steps.length <= 8, 'it should never use more than 8 tool calls')
  })
}
