// Tool: reads the brand, model and details from a listing
import { products } from '../catalogue'
import { isOneTypoApart, isRealSize, toWords, unique } from '../helpers'
import type { Fact, Field, Listing } from '../types'

const BRANDS = unique(products.map((product) => product.brand))
const MODELS = unique(products.map((product) => product.model_family))
const COLORS = unique(products.map((product) => product.color)).sort((a, b) => b.length - a.length)

const PATTERNS: { field: Field; pattern: RegExp; value?: string }[] = [
  { field: 'noise_cancellation', value: 'No ANC', pattern: /\b(without|no|non)[ -](active )?(noise cancel\w+|anc)\b/g },
  { field: 'noise_cancellation', value: 'No ANC', pattern: /\b(noise cancel\w+|anc)(:? no| not included)\b/g },
  { field: 'noise_cancellation', value: 'ANC', pattern: /\b((active )?noise cancel\w+|anc)\b/g },

  { field: 'connectivity', value: 'Wired', pattern: /\bwired( connection)?\b/g },
  { field: 'connectivity', value: 'Bluetooth', pattern: /\b(bt|bluetooth)( wireless)?\b/g },
  { field: 'connectivity', value: 'LTE', pattern: /\b(4g )?lte( cellular)?\b|\b4g\b(?! (ram|memory|storage))/g },
  { field: 'connectivity', value: '5G', pattern: /\b5g( cellular)?\b/g },
  { field: 'connectivity', value: 'Wi-Fi', pattern: /\bwi[ -]?fi\b/g },

  { field: 'resolution', value: 'FHD', pattern: /\b(fhd|full hd|1080p)\b/g },
  { field: 'resolution', value: 'QHD', pattern: /\b(qhd|quad hd|1440p)\b/g },
  { field: 'refresh_hz', pattern: /\b(\d+) ?hz( refresh)?( rate)?\b/g },
  { field: 'size_mm', pattern: /\b(\d+) ?mm( case)?\b/g },

  { field: 'ram_gb', pattern: /\b(\d+) ?(gb|g) (ram|memory)\b/g },
  { field: 'storage_gb', pattern: /\b(\d+(?:\.\d+)?) ?(tb|gb|g) (storage|ssd)\b/g },
  { field: 'ram_gb', pattern: /\b(4|6|8|12|16|24|32) ?(gb|g)\b/g },
  { field: 'storage_gb', pattern: /\b(\d+(?:\.\d+)?) ?(tb|gb|g)\b(?! (ram|memory))/g },

  { field: 'category', value: 'Smartphone', pattern: /\bsmart ?phones?\b/g },
  { field: 'category', value: 'Laptop', pattern: /\blaptops?\b/g },
  { field: 'category', value: 'Tablet', pattern: /\btablets?\b/g },
  { field: 'category', value: 'Headphones', pattern: /\bheadphones?\b/g },
  { field: 'category', value: 'Smartwatch', pattern: /\bsmart ?watch(es)?\b/g },
  { field: 'category', value: 'Monitor', pattern: /\bmonitors?\b/g },
]

const FILLER_PHRASES =
  /other specifications not supplied|factory sealed|retail packaging|heart rate monitor|headphone jack|black friday|up to \d+ ?(tb|gb)/g
const FILLER_WORDS = [
  'a', 'and', 'by', 'in', 'of', 'the', 'with',
  'brand', 'model', 'category', 'color', 'colour', 'storage', 'ram', 'memory', 'gb',
  'connectivity', 'resolution', 'refresh', 'rate', 'hz', 'size', 'mm',
]

const NOT_A_BRAND = [...FILLER_WORDS, 'new', 'original', 'genuine', 'official', 'latest', 'used', 'refurbished', 'unlocked', 'sealed']

const MODEL_NAME = /(?:\b([a-z]+) )?\b([a-z]{3,}) ([a-z]\d{1,2})\b(?: (pro|plus|max|air|ultra|mini|lite)\b)?/g

export function extractAttributes(listing: Listing) {
  const title = readText(listing.title, 'title')
  const description = readText(listing.description, 'description')
  const facts = [...title.facts, ...description.facts]

  const models = facts.filter((fact) => fact.field === 'model')
  const strange = models.some(hasOurName) ? models.filter((fact) => !hasOurName(fact)) : []
  return {
    facts: facts.filter((fact) => !strange.includes(fact)),
    unknownWords: [...title.unknownWords, ...description.unknownWords, ...strange.flatMap((fact) => toWords(fact.text))],
  }
}

function hasOurName(fact: Fact) {
  return MODELS.some((model) => model.split(' ')[0] === fact.value.split(' ')[0])
}

function readText(original: string, source: 'title' | 'description') {
  const facts: Fact[] = []
  let text = tidy(original).replace(FILLER_PHRASES, ' | ')

  function save(field: Field, value: string, words: string) {
    facts.push({ field, value, text: words.trim(), source, readBy: 'code' })
    return ' | '
  }

  for (const { field, pattern, value } of PATTERNS) {
    text = text.replace(pattern, (words, number, unit) => {
      const found = value ?? toGb(number, unit)
      return isRealSize(field, found) ? save(field, found, words) : words
    })
  }
  for (const color of COLORS) {
    text = text.replace(nameToPattern(color), (words) => save('color', color, words))
  }
  for (const brand of BRANDS) {
    text = text.replace(nameToPattern(brand), (words) => save('brand', brand, words))
  }

  text = text.replace(MODEL_NAME, (words, wordBefore = '', name, code, suffix, position) => {
    if (FILLER_WORDS.includes(name)) return words
    const found = [name, code, suffix].filter(Boolean).join(' ')
    const model = capitalize(found)
    save('model', model, found)

    const brandFound = facts.some((fact) => fact.field === 'brand')
    const startsTitle = source === 'title' && position === 0
    if (wordBefore && startsTitle && !brandFound && !MODELS.includes(model) && !NOT_A_BRAND.includes(wordBefore)) {
      return save('brand', capitalize(wordBefore), wordBefore)
    }
    return ` ${wordBefore} | `
  })

  return { facts, unknownWords: toWords(text).filter((word) => !FILLER_WORDS.includes(word)) }
}

function tidy(original: string) {
  let text = original.toLowerCase().replace(/gray/g, 'grey')
  text = text.replace(/[❌✗✘🚫]/gu, ' no ')
  text = text.replace(/\s+/g, ' ').trim()
  text = text.replace(/\b(\d{1,2}),(\d{3}) ?gb\b/g, '$1$2 gb')
  text = text.replace(/noise cancel\w+ ?: ?(?=no anc|anc)/g, '')

  const names = [...BRANDS, ...MODELS.map((model) => model.split(' ')[0])].map((name) => name.toLowerCase())
  text = text.replace(/\b[a-z]{4,}\b/g, (word) => names.find((name) => isOneTypoApart(word, name)) ?? word)

  for (const model of MODELS) {
    const [name, code] = model.toLowerCase().split(' ')
    const pattern = new RegExp(`\\b${name}[ -]?${code[0]}[ -]?${code.slice(1)}\\b`, 'g')
    text = text.replace(pattern, `${name} ${code}`)
  }

  text = text.replace(/([a-z]\d{1,2})\+/g, '$1 plus ')
  text = text.replace(/([a-z]\d{1,2})[ -]\(?(pro|plus|max|air|ultra|mini|lite)\b\)?/g, '$1 $2')
  text = text.replace(/([a-z]\d{1,2}) \+/g, '$1 | plus')
  return text
}

function nameToPattern(name: string) {
  return new RegExp(`\\b${name.toLowerCase().replace(' ', '[ -]?')}\\b`, 'g')
}

function toGb(number: string, unit?: string) {
  return unit === 'tb' ? String(Number(number) * 1024) : number
}

function capitalize(words: string) {
  return words.replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
}
