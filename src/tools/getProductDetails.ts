// Tool: gets one product by its ID
import { getProduct } from '../catalogue'

export function getProductDetails(productId: string) {
  const product = getProduct(productId)
  if (!product) throw new Error(`There is no product called ${productId}`)
  return product
}
