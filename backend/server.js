import cors from 'cors'
import express from 'express'
import { emptyNotesMessage, generateAiNotes, hasUsableNotes } from '../src/utils/aiGenerator.js'

const app = express()
const port = process.env.PORT || 5174

app.use(cors())
app.use(express.json({ limit: '2mb' }))

app.get('/api/health', (_request, response) => {
  response.json({ ok: true, service: 'Note AI backend' })
})

app.post('/api/generate', async (request, response) => {
  const { input, mode, sourceName } = request.body || {}

  await new Promise((resolve) => setTimeout(resolve, 650))

  if (!hasUsableNotes(input || '')) {
    response.status(400).json({ error: emptyNotesMessage })
    return
  }

  response.json({
    note: generateAiNotes({ input, mode, sourceName }),
  })
})

app.listen(port, (error) => {
  if (error) {
    console.error(`Note AI backend failed to start: ${error.message}`)
    process.exit(1)
  }

  console.log(`Note AI backend running on http://localhost:${port}`)
})
