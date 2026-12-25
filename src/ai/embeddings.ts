// Turns text into numbers (embeddings), and compares them to see how close two texts are
import { pipeline, type FeatureExtractionPipeline } from '@huggingface/transformers'

let model: FeatureExtractionPipeline | undefined

export async function embed(texts: string[]): Promise<number[][]> {
  if (!model) model = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', { dtype: 'q8' })

  const result = await model(texts, { pooling: 'mean', normalize: true })
  return result.tolist()
}

export function similarity(a: number[], b: number[]) {
  let dotProd: number = 0;
  for (let i = 0; i < a.length; i++) {
    dotProd += a[i] * b[i];
  }
  return dotProd
}
