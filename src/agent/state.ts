// The notebook: everything the agent knows about one listing so far
import { unique } from '../helpers'
import type { Field, Listing, Product, State, ToolName } from '../types'

export function newState(listing: Listing): State {
  return { listing, facts: [], unknownWords: [], found: [], comparisons: [], steps: [] }
}

export function valuesOf(state: State, field: Field) {
  return unique(state.facts.filter((fact) => fact.field === field).map((fact) => fact.value))
}

export function hasUsed(state: State, tool: ToolName) {
  return state.steps.some((step) => step.tool === tool && !step.error)
}

export function addFound(state: State, products: Product[]) {
  for (const product of products) {
    const alreadyThere = state.found.some((item) => item.product_id === product.product_id)
    if (!alreadyThere) state.found.push(product)
  }
}

export function notCompared(state: State) {
  return state.found.filter((product) => !state.comparisons.some((item) => item.product_id === product.product_id))
}
