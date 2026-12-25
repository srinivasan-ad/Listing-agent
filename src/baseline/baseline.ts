// The simple search we compare the agent with: one search, and then only the score decides
import { searchCatalogue } from '../tools/searchCatalogue'
import type { Decision, Listing } from '../types'

export type Limits = { exact: number; variant: number; review: number }

export async function runBaseline(listing: Listing, limits: Limits) {
  const [best] = await searchCatalogue(`${listing.title} ${listing.description}`)
  const decision = decideByScore(best.score, limits)
  return {
    decision,
    product_id: decision === 'EXACT_MATCH' ? best.product.product_id : '',
    family_id: decision === 'NEW_PRODUCT' ? '' : best.product.family_id,
  }
}

function decideByScore(score: number, limits: Limits): Decision {
  if (score >= limits.exact) return 'EXACT_MATCH'
  if (score >= limits.variant) return 'VARIANT_MATCH'
  if (score >= limits.review) return 'HUMAN_REVIEW'
  return 'NEW_PRODUCT'
}

export async function findBestLimits(listings: (Listing & { expected_decision: string })[]): Promise<Limits> {
  const scored = []
  for (const listing of listings) {
    const [best] = await searchCatalogue(`${listing.title} ${listing.description}`)
    scored.push({ score: best.score, expected: listing.expected_decision })
  }

  let bestLimits: Limits = { exact: 2, variant: 2, review: 2 }
  let mostRight = 0
  for (let exact = 0; exact <= 2; exact += 0.05) {
    for (let variant = 0; variant <= exact; variant += 0.05) {
      for (let review = 0; review <= variant; review += 0.05) {
        const limits = { exact, variant, review }
        const right = scored.filter((item) => decideByScore(item.score, limits) === item.expected).length
        if (right > mostRight) {
          mostRight = right
          bestLimits = limits
        }
      }
    }
  }
  return bestLimits
}
