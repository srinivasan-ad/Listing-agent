// Tool: compares a listing with products, one detail at a time
import { SKU_FIELDS } from '../catalogue'
import type { Comparison, Fact, Field, Product } from '../types'

export function compareProducts(facts: Fact[], products: Product[]): Comparison[] {
  return products.map((product) => compareOne(facts, product))
}

function compareOne(facts: Fact[], product: Product): Comparison {
  const result: Comparison = { product_id: product.product_id, same: [], different: [], missing: [] }
  const fields: Field[] = ['brand', 'model', ...SKU_FIELDS[product.category]]

  for (const field of fields) {
    const fact = facts.find((item) => item.field === field)
    if (!fact) {
      result.missing.push(field)
      continue
    }
    const productValue = getValue(product, field)
    if (fact.value === productValue) result.same.push(field)
    else result.different.push(field)
  }
  return result
}

function getValue(product: Product, field: Field) {
  if (field === 'model') return product.model_family
  return product[field]
}
