// Tests every attack listing without an LLM, and fails if a wrong answer would go unnoticed
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { parse } from 'csv-parse/sync'
import { investigate } from '../src/agent/loop'

const attacks: Record<string, string>[] = parse(readFileSync('data/attack_listings.csv'), { columns: true })

for (const { listing_id, title, description, expected_decision, expected_product_id, what_it_tests } of attacks) {
  test(`${listing_id}: ${what_it_tests}`, async () => {
    const { result } = await investigate({ listing_id, title, description }, 'offline')
    if (result.decision === 'HUMAN_REVIEW' || result.decision === 'DATA_CONFLICT') return

    assert.equal(result.decision, expected_decision)
    assert.equal(result.product_id, expected_product_id)
  })
}
