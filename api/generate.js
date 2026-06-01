import { generateAiNotes } from '../src/utils/aiGenerator.js'

export default function handler(request, response) {
  if (request.method !== 'POST') {
    response.status(405).json({ error: 'Method not allowed' })
    return
  }

  const { input, mode, sourceName } = request.body || {}
  response.status(200).json({
    note: generateAiNotes({ input, mode, sourceName }),
  })
}
