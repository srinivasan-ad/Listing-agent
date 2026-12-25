// Where the program starts: checks one listing, or a whole CSV file
import { readFileSync, writeFileSync } from 'node:fs'
import { parse } from 'csv-parse/sync'
import { investigate } from './agent/loop'
import type { Listing, Mode } from './types'

const args = process.argv.slice(2)
const lastWord = args.at(-1) ?? ''
const mode = ['llm', 'code', 'offline'].includes(lastWord) ? (args.pop() as Mode) : 'llm'
const [first = 'D28077', second] = args

if (first.endsWith('.csv')) await checkFile(first)
else await checkOne()

async function checkOne() {
  const listing = second
    ? { listing_id: 'TEST', title: first, description: second }
    : load('data/development_listings.csv').find((item) => item.listing_id === first)
  if (!listing) return console.log(`There is no practice listing called ${first}`)

  const { state, result } = await investigate(listing, mode)
  console.log('Title:      ', listing.title)
  console.log('Description:', listing.description)

  state.steps.forEach((step, i) => {
    console.log(`\n${i + 1}. ${step.tool}  (picked by ${step.pickedBy})`)
    console.log('   why:   ', step.why)
    console.log('   result:', step.error ? `FAILED: ${step.error}` : step.result)
  })
  console.log('\nAnswer:')
  console.log(JSON.stringify(result, null, 2))
}

async function checkFile(file: string) {
  const lines = ['listing_id,decision,product_id,family_id']
  const results = []
  for (const listing of load(file)) {
    const { result } = await investigate(listing, mode)
    lines.push([result.listing_id, result.decision, result.product_id, result.family_id].join(','))
    results.push(result)
    console.log(result.listing_id, result.decision, result.product_id)

    writeFileSync('predictions.csv', lines.join('\n') + '\n')
    writeFileSync('predictions.json', JSON.stringify(results, null, 2))
  }
  console.log(`\nSaved ${results.length} answers in predictions.csv, with the evidence in predictions.json`)
}

function load(file: string): Listing[] {
  const options = { bom: true, trim: true, skip_empty_lines: true, relax_column_count: true, relax_quotes: true }
  const [header, ...rows]: string[][] = parse(readFileSync(file), options)
  const names = header.map((name) => name.toLowerCase())
  if (!names.includes('listing_id') || !names.includes('title')) throw new Error(`${file} needs the columns listing_id, title and description`)

  return rows.map((row) => {
    const get = (name: string) => row[names.indexOf(name)] ?? ''
    const extra = row.slice(header.length)
    return { listing_id: get('listing_id'), title: get('title'), description: [get('description'), ...extra].join(', ') }
  })
}
