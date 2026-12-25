// Tool: finds every version of one product
import { getFamily } from '../catalogue'
import type { Product } from '../types'
import { searchCatalogue } from './searchCatalogue'

export async function searchProductFamily(query: string): Promise<Product[]> {
  const results = await searchCatalogue(query)
  const bestProduct = results[0].product
  return getFamily(bestProduct.family_id)
}
