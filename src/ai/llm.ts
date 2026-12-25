// Sends a question to the LLM and returns its answer as JSON
const LLM_URL = process.env.LLM_URL ?? 'http://localhost:11434/v1/chat/completions'
export const LLM_MODEL = process.env.LLM_MODEL ?? 'qwen3.5:4b'
export const STRONG_MODEL = process.env.LLM_STRONG_MODEL ?? ''

let timeouts = 0

export async function askLlm<T>(prompt: string, schema: object, model = LLM_MODEL): Promise<T> {
  if (timeouts >= 2) throw new Error('The LLM is frozen, so we stopped asking')
  const response = await sendPrompt(prompt, schema, model).catch((error: Error) => {
    if (error.name === 'TimeoutError') timeouts++
    throw error
  })
  timeouts = 0
  if (!response.ok) throw new Error(`The LLM replied with ${response.status}: ${await response.text()}`)

  const data = await response.json()
  return JSON.parse(data.choices[0].message.content)
}

function sendPrompt(prompt: string, schema: object, model: string) {
  return fetch(LLM_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      temperature: 0,
      reasoning_effort: 'none',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_schema', json_schema: { name: 'answer', schema } },
    }),
    signal: AbortSignal.timeout(60_000),
  })
}
