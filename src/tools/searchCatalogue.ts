// Tool: finds the 5 products closest to some text, by meaning and by matching words
import { embed, similarity } from '../ai/embeddings'
import { products } from '../catalogue'
import type { Product } from '../types'

export type SearchResult = { product: Product; score: number }

let productNumbers: number[][] | undefined

function toWords(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9]+/g) ?? []
}

function wordScore(query: string, title: string) {
  let queryList: string[] = toWords(query)
  let titleList: string[] = toWords(title)
  let commonCount: string[] = titleList.filter((title) => queryList.includes(title));
  return commonCount.length / titleList.length
}

async function meaningScores(query: string): Promise<number[]> {
  try {
    let topScores: number[] = [];
    if (!productNumbers || productNumbers.length == 0) {
      productNumbers = await embed(products.map((products) => products.canonical_title))
    }
    const queryNumber = await embed([query])
    for (let i = 0; i < productNumbers.length; i++) {
      topScores.push(similarity(queryNumber[0], productNumbers[i]));
    }
    return topScores;
  } catch (e) {
    console.log(e);
    return products.map(() => 0)
  }
}

export async function searchCatalogue(query: string): Promise<SearchResult[]> {
  const meaning = await meaningScores(query)
  const results: SearchResult[] = []
  for (let i = 0; i < products.length; i++) {
    results.push({ product: products[i], score: meaning[i] + wordScore(query, products[i].canonical_title) })
  }
  results.sort((x, y) => y.score - x.score)
  return results.slice(0, 5);
}
