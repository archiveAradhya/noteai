import { generateAiNotes } from '../src/utils/aiGenerator.js'

function parseBody(body) {
  if (!body) return {}
  if (typeof body === 'string') {
    try {
      return JSON.parse(body)
    } catch {
      return {}
    }
  }

  return body
}

export default function handler(request, response) {
  if (request.method !== 'POST') {
    response.status(405).json({ error: 'Method not allowed' })
    return
  }

  const { input, mode, sourceName } = parseBody(request.body)
  response.status(200).json({
    note: generateAiNotes({ input, mode, sourceName }),
  })
}
