// The shapes of the data used in this project
export type Product = {
  product_id: string
  family_id: string
  category: string
  brand: string
  model_family: string
  canonical_title: string
  color: string
  storage_gb: string
  ram_gb: string
  connectivity: string
  noise_cancellation: string
  size_mm: string
  resolution: string
  refresh_hz: string
}

export type Listing = {
  listing_id: string
  title: string
  description: string
}

export type SkuField =
  | 'color'
  | 'storage_gb'
  | 'ram_gb'
  | 'connectivity'
  | 'noise_cancellation'
  | 'size_mm'
  | 'resolution'
  | 'refresh_hz'

export type Field = 'brand' | 'model' | 'category' | SkuField

export type Fact = {
  field: Field
  value: string
  text: string
  source: 'title' | 'description'
  readBy: 'code' | 'llm'
}

export type Comparison = {
  product_id: string
  same: Field[]
  different: Field[]
  missing: Field[]
}

export type Decision = 'EXACT_MATCH' | 'VARIANT_MATCH' | 'DATA_CONFLICT' | 'NEW_PRODUCT' | 'HUMAN_REVIEW'

export type Verdict = {
  decision: Decision | null
  reason: string
}

export type ToolName =
  | 'extract_attributes'
  | 'search_catalogue'
  | 'search_product_family'
  | 'get_product_details'
  | 'compare_products'
  | 'explain_words'

export type Mode = 'llm' | 'code' | 'offline'

export type Action = {
  tool: ToolName
  input: string
  why: string
}

export type Step = Action & {
  pickedBy: 'code' | 'llm'
  result: string
  error?: string
  ms: number
}

export type State = {
  listing: Listing
  facts: Fact[]
  unknownWords: string[]
  found: Product[]
  comparisons: Comparison[]
  steps: Step[]
}

export type Result = {
  listing_id: string
  decision: Decision
  product_id: string
  family_id: string
  candidate_products: string[]
  evidence: Evidence[]
  reason: string
  confidence_level: 'high' | 'medium' | 'low'
  confidence_reason: string
  recommended_action: string
  requires_human_review: boolean
  tool_calls: number
}

export type Evidence = {
  attribute: Field
  listing_title: string | null
  listing_description: string | null
  catalogue: string | null
}
