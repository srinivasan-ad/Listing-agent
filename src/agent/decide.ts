// The rulebook: checks the evidence and gives one of the five answers
import { products, SKU_FIELDS } from '../catalogue'
import type { Field, State, Verdict } from '../types'
import { hasUsed, valuesOf } from './state'

const ALL_FIELDS: Field[] = [
  'brand', 'model', 'category', 'color', 'storage_gb', 'ram_gb',
  'connectivity', 'noise_cancellation', 'size_mm', 'resolution', 'refresh_hz',
]

export function decide(state: State): Verdict {
  const brand = valuesOf(state, 'brand')[0]
  const model = valuesOf(state, 'model')[0]
  const searched = hasUsed(state, 'search_catalogue')

  const type = products.find((product) => product.model_family === model)?.category ?? valuesOf(state, 'category')[0]
  const fields: Field[] = type ? ['brand', 'model', 'category', ...SKU_FIELDS[type]] : ALL_FIELDS
  const conflicts = fields.filter((field) => valuesOf(state, field).length > 1)
  if (conflicts.length > 0) {
    if (!searched) return { decision: null, reason: 'The listing disagrees with itself. Find the products it could mean.' }
    const details = conflicts.map((field) => `${field} (${valuesOf(state, field).join(' or ')})`)
    return { decision: 'DATA_CONFLICT', reason: `The listing gives two answers for ${details.join(', ')}` }
  }

  if (state.unknownWords.length > 0) {
    return { decision: 'HUMAN_REVIEW', reason: `We don't understand these words: ${state.unknownWords.join(', ')}` }
  }

  if (!model) {
    if (!searched) return { decision: null, reason: 'There is no model name. See which products look similar.' }
    return { decision: 'HUMAN_REVIEW', reason: 'The listing never says which model it is' }
  }

  const family = products.filter((product) => product.model_family === model)
  if (family.length === 0) {
    if (!/\d/.test(model)) return { decision: 'HUMAN_REVIEW', reason: `${model} is not a full model name` }

    const checkedTwice = searched && hasUsed(state, 'search_product_family')
    if (!checkedTwice) return { decision: null, reason: `${model} has not been found yet. Check the catalogue and the closest family.` }
    if (!brand) return { decision: 'HUMAN_REVIEW', reason: `${model} is not in the catalogue, and the listing doesn't name a brand` }
    const similar = findSimilarModel(state, brand, model)
    if (similar) return { decision: 'HUMAN_REVIEW', reason: `${model} is not in the catalogue, but it looks like ${similar}` }
    return { decision: 'NEW_PRODUCT', reason: `${brand} ${model} is not in the catalogue` }
  }

  if (brand && brand !== family[0].brand) {
    return { decision: 'HUMAN_REVIEW', reason: `${model} is made by ${family[0].brand}, but the listing says ${brand}` }
  }
  const category = valuesOf(state, 'category')[0]
  if (category && category !== family[0].category) {
    return { decision: 'DATA_CONFLICT', reason: `${model} is a ${family[0].category}, but the listing says ${category}` }
  }
  if (!state.found.some((product) => product.model_family === model)) {
    return { decision: null, reason: `Find ${model} in the catalogue` }
  }

  const needed: Field[] = ['brand', ...SKU_FIELDS[family[0].category]]
  const missing = needed.filter((field) => valuesOf(state, field).length === 0)
  if (missing.length > 0) {
    return { decision: 'HUMAN_REVIEW', reason: `The listing doesn't say: ${missing.join(', ')}` }
  }

  const exact = state.comparisons.find((item) => item.different.length === 0 && item.missing.length === 0)
  if (exact) {
    return { decision: 'EXACT_MATCH', reason: `Every detail matches ${exact.product_id}` }
  }

  const comparedIds = state.comparisons.map((item) => item.product_id)
  if (family.every((product) => comparedIds.includes(product.product_id))) {
    return { decision: 'VARIANT_MATCH', reason: `We have ${model}, but none of its ${family.length} versions match these details` }
  }

  return { decision: null, reason: `Compare the listing with every version of ${model}` }
}

function findSimilarModel(state: State, brand: string, model: string) {
  const [name, code] = model.split(' ')
  const readByLlm = state.facts.some((fact) => fact.field === 'model' && fact.readBy === 'llm')

  const similar = products.find((product) => {
    const [ourName, ourCode] = product.model_family.split(' ')
    const sameCode = product.brand === brand && ourCode === code && ourName !== name
    const extraWords = readByLlm && model.includes(product.model_family)
    return sameCode || extraWords
  })
  return similar?.model_family
}
