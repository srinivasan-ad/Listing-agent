// Loads the product catalogue, and lists the three details that matter for each type of product
import { readFileSync } from 'node:fs'
import { parse } from 'csv-parse/sync'
import type { Product, SkuField } from './types'

export const products: Product[] = parse(readFileSync('data/master_catalogue.csv'), { columns: true })

export const SKU_FIELDS: Record<string, SkuField[]> = {
  Smartphone: ['color', 'storage_gb', 'ram_gb'],
  Laptop: ['color', 'storage_gb', 'ram_gb'],
  Tablet: ['color', 'storage_gb', 'connectivity'],
  Headphones: ['color', 'connectivity', 'noise_cancellation'],
  Smartwatch: ['color', 'size_mm', 'connectivity'],
  Monitor: ['color', 'resolution', 'refresh_hz'],
}

export function getProduct(productId: string) {
  return products.find((product) => product.product_id === productId)
}

export function getFamily(familyId: string) {
  return products.filter((product) => product.family_id === familyId)
}
