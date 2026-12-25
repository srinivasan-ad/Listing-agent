// Small functions used in more than one file
import type { Field } from './types'

export function toWords(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9]+/g) ?? []
}

const REAL_SIZES: Partial<Record<Field, number[]>> = {
  storage_gb: [16, 32, 64, 128, 256, 512, 1024, 2048, 4096],
  ram_gb: [2, 3, 4, 6, 8, 12, 16, 18, 24, 32, 48, 64, 128],
  size_mm: [38, 40, 41, 42, 43, 44, 45, 46, 47, 49],
  refresh_hz: [60, 75, 90, 100, 120, 144, 165, 180, 240, 360],
}

export function isRealSize(field: Field, value: string) {
  const sizes = REAL_SIZES[field]
  return !sizes || sizes.includes(Number(value))
}

export function unique(values: string[]) {
  return [...new Set(values)]
}

export function isOneTypoApart(a: string, b: string) {
  if (a === b) return true

  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  const restA = a.slice(i)
  const restB = b.slice(i)

  if (restA.slice(1) === restB.slice(1)) return true
  if (restA.slice(1) === restB) return true
  if (restA === restB.slice(1)) return true

  return restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2)
}
