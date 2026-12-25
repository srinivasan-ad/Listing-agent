// Checks the setup: the data files, the embedding model and the LLM
import { readFileSync } from 'node:fs'
import { parse } from 'csv-parse/sync'
import { pipeline } from '@huggingface/transformers'

const MODEL = 'qwen3.5:4b'

async function check(name: string, hint: string, run: () => string | Promise<string>) {
  try {
    console.log('OK  ', name, '-', await run())
  } catch (error) {
    console.log('FAIL', name, '-', (error as Error).message)
    console.log('      ', hint)
  }
}

await check('data', 'Put both CSV files in the data folder.', () => {
  const products = parse(readFileSync('data/master_catalogue.csv'), { columns: true })
  const listings = parse(readFileSync('data/development_listings.csv'), { columns: true })
  return `${products.length} products, ${listings.length} listings`
})

await check('embedding model', 'It downloads on the first run, so check your internet.', async () => {
  const embed = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', { dtype: 'q8' })
  const result = await embed('Nivora Pulse X6', { pooling: 'mean', normalize: true })
  return `turned text into ${result.data.length} numbers`
})

await check('LLM', 'Is Ollama open? Is MODEL spelled exactly as in: ollama list', async () => {
  const response = await fetch('http://localhost:11434/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      reasoning_effort: 'none',
      messages: [{ role: 'user', content: 'How many GB is half a terabyte, if 1 TB = 1024 GB? Reply with the number only.' }],
    }),
  })
  if (!response.ok) throw new Error(`Ollama replied ${response.status}: ${await response.text()}`)
  const data = await response.json()
  return `it answered "${data.choices[0].message.content.trim()}"`
})
