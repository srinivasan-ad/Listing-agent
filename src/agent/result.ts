// Builds the final JSON answer, with the evidence and the confidence
import { products, SKU_FIELDS } from '../catalogue'
import type { Decision, Evidence, Product, Result, State, Verdict } from '../types'
import { hasUsed, valuesOf } from './state'

export function buildResult(state: State, verdict: Verdict): Result {
  const decision = verdict.decision ?? 'HUMAN_REVIEW'
  const exact = state.comparisons.find((item) => item.different.length === 0 && item.missing.length === 0)
  const product_id = decision === 'EXACT_MATCH' && exact ? exact.product_id : ''
  const candidates = product_id ? [product_id] : findCandidates(state, decision)
  const confidence = howSure(state, decision)

  return {
    listing_id: state.listing.listing_id,
    decision,
    product_id,
    family_id: findFamilyId(state),
    candidate_products: candidates,
    evidence: collectEvidence(state, candidates[0]),
    reason: verdict.reason,
    confidence_level: confidence.level,
    confidence_reason: confidence.reason,
    recommended_action: nextAction(decision, product_id, verdict.reason),
    requires_human_review: decision === 'HUMAN_REVIEW' || decision === 'DATA_CONFLICT' || confidence.level === 'low',
    tool_calls: state.steps.length,
  }
}

function findFamilyId(state: State) {
  const brands = valuesOf(state, 'brand')
  const models = valuesOf(state, 'model')
  if (brands.length !== 1 || models.length !== 1) return ''
  const product = products.find((item) => item.brand === brands[0] && item.model_family === models[0])
  return product ? product.family_id : ''
}

function findCandidates(state: State, decision: Decision) {
  if (decision === 'NEW_PRODUCT') return []
  const possible = state.found.filter((product) => couldBe(state, product))
  if (possible.length > 0) return possible.map((product) => product.product_id)

  const closest = [...state.comparisons].sort((a, b) => a.different.length - b.different.length)
  return closest.slice(0, 3).map((item) => item.product_id)
}

function couldBe(state: State, product: Product) {
  const models = valuesOf(state, 'model')
  if (!models.includes(product.model_family)) return false
  return SKU_FIELDS[product.category].every((field) => {
    const values = valuesOf(state, field)
    return values.length === 0 || values.includes(product[field])
  })
}

function collectEvidence(state: State, bestProductId?: string): Evidence[] {
  const best = products.find((product) => product.product_id === bestProductId)
  const fields = [...new Set(state.facts.map((fact) => fact.field))]
  return fields.map((attribute) => {
    const inTitle = state.facts.filter((fact) => fact.field === attribute && fact.source === 'title')
    const inDescription = state.facts.filter((fact) => fact.field === attribute && fact.source === 'description')
    return {
      attribute,
      listing_title: inTitle.map((fact) => fact.value).join(' / ') || null,
      listing_description: inDescription.map((fact) => fact.value).join(' / ') || null,
      catalogue: best ? best[attribute === 'model' ? 'model_family' : attribute] || null : null,
    }
  })
}

function howSure(state: State, decision: Decision): { level: Result['confidence_level']; reason: string } {
  if (state.unknownWords.length > 0) return { level: 'low', reason: 'Some words could not be explained' }
  if (state.steps.length >= 8 && decision === 'HUMAN_REVIEW') return { level: 'low', reason: 'The agent ran out of tool calls' }
  if (hasUsed(state, 'explain_words')) return { level: 'medium', reason: 'The LLM had to explain some words' }
  const newBrand = valuesOf(state, 'brand').some((brand) => !products.some((product) => product.brand === brand))
  if (newBrand) return { level: 'medium', reason: 'We have never seen this brand before' }

  const listingText = `${state.listing.title} ${state.listing.description}`.toLowerCase()
  const fixedTypo = state.facts.some((fact) => !listingText.includes(fact.text))
  if (fixedTypo) return { level: 'medium', reason: 'We had to correct a spelling in a name' }
  return { level: 'high', reason: 'Every detail was read directly from the listing' }
}

function nextAction(decision: Decision, productId: string, reason: string) {
  if (decision === 'EXACT_MATCH') return `Link this listing to ${productId}`
  if (decision === 'VARIANT_MATCH') return 'Add this version to the product family'
  if (decision === 'NEW_PRODUCT') return 'Create a new product in the catalogue'
  if (decision === 'DATA_CONFLICT') return 'Ask the seller which detail is correct'
  return `Send to a person. ${reason}`
}
