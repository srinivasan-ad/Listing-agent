// Calculates the scores, and writes them as tables
import type { Decision, Listing } from '../types'

const DECISIONS: Decision[] = ['EXACT_MATCH', 'VARIANT_MATCH', 'DATA_CONFLICT', 'NEW_PRODUCT', 'HUMAN_REVIEW']

export type Answer = {
  decision: Decision
  product_id: string
  expected: Listing & { expected_decision: Decision; expected_product_id: string }
  ms: number
  tool_calls: number
  confidence: string
}

export function measure(set: string, version: string, answers: Answer[]) {
  const total = answers.length
  const right = answers.filter(isRight)
  const saidExact = answers.filter((answer) => answer.decision === 'EXACT_MATCH')
  const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length

  return {
    set,
    version,
    total,
    right: right.length,
    accuracy: right.length / total,
    wrongExact: saidExact.filter((answer) => !isRight(answer)).length,
    saidExact: saidExact.length,
    unnoticed: answers.filter((answer) => !isRight(answer) && !goesToPerson(answer)).length,
    humanReviewRate: answers.filter((answer) => answer.decision === 'HUMAN_REVIEW').length / total,
    averageMs: average(answers.map((answer) => answer.ms)),
    averageToolCalls: average(answers.map((answer) => answer.tool_calls)),
    perDecision: DECISIONS.map((decision) => measureOne(decision, answers)),
    perConfidence: ['high', 'medium', 'low'].map((level) => {
      const group = answers.filter((answer) => answer.confidence === level)
      return { level, total: group.length, right: group.filter(isRight).length }
    }),
    mistakes: answers.filter((answer) => !isRight(answer)).map((answer) => ({
      listing_id: answer.expected.listing_id,
      expected: `${answer.expected.expected_decision} ${answer.expected.expected_product_id}`.trim(),
      got: `${answer.decision} ${answer.product_id}`.trim(),
    })),
  }
}

function isRight(answer: Answer) {
  if (answer.decision !== answer.expected.expected_decision) return false
  return answer.decision !== 'EXACT_MATCH' || answer.product_id === answer.expected.expected_product_id
}

function goesToPerson(answer: Answer) {
  return answer.decision === 'HUMAN_REVIEW' || answer.decision === 'DATA_CONFLICT'
}

function measureOne(decision: Decision, answers: Answer[]) {
  const said = answers.filter((answer) => answer.decision === decision)
  const real = answers.filter((answer) => answer.expected.expected_decision === decision)
  const right = said.filter(isRight).length
  const precision = said.length > 0 ? right / said.length : 0
  const recall = real.length > 0 ? right / real.length : 0
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0
  return { decision, precision, recall, f1 }
}

type Score = ReturnType<typeof measure>

export function toMarkdown(scores: Score[]) {
  const percent = (value: number) => `${Math.round(value * 100)}%`
  const lines = ['# Results', '']

  for (const set of new Set(scores.map((score) => score.set))) {
    const group = scores.filter((score) => score.set === set)
    lines.push(`## The ${set} listings (${group[0].total})`, '')
    lines.push('| Version | Accuracy | Wrong exact matches | Wrong and nobody checks it | Sent to a person | Time per listing | Tool calls |', '|---|---|---|---|---|---|---|')
    for (const score of group) {
      const wrongExact = `${score.wrongExact} of ${score.saidExact}`
      lines.push(`| ${score.version} | ${percent(score.accuracy)} | ${wrongExact} | ${score.unnoticed} | ${percent(score.humanReviewRate)} | ${Math.round(score.averageMs)} ms | ${score.averageToolCalls.toFixed(1)} |`)
    }

    lines.push('', 'Precision / recall / F1 for each answer:', '')
    lines.push(`| Version | ${DECISIONS.join(' | ')} |`, `|---|${DECISIONS.map(() => '---|').join('')}`)
    for (const score of group) {
      const cells = score.perDecision.map((item) => `${percent(item.precision)} / ${percent(item.recall)} / ${percent(item.f1)}`)
      lines.push(`| ${score.version} | ${cells.join(' | ')} |`)
    }

    lines.push('', 'How often each confidence level was right:', '')
    lines.push('| Version | High | Medium | Low |', '|---|---|---|---|')
    for (const score of group.filter((item) => item.version !== 'baseline')) {
      lines.push(`| ${score.version} | ${score.perConfidence.map((item) => `${item.right} of ${item.total}`).join(' | ')} |`)
    }

    lines.push('', 'Mistakes:', '')
    for (const score of group) {
      const list = score.mistakes.map((item) => `${item.listing_id} (${item.got}, should be ${item.expected})`)
      lines.push(`- **${score.version}:** ${list.join('; ') || 'none'}`)
    }
    lines.push('')
  }
  return lines.join('\n')
}
