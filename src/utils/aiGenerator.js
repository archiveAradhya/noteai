export const defaultLecture = ''
export const emptyNotesMessage = 'Please upload or enter notes first.'

const modeProfiles = {
  'Short Notes': {
    readingTime: '4 min',
    summaryCount: 2,
    keyPointCount: 4,
  },
  'Detailed Notes': {
    readingTime: '8 min',
    summaryCount: 4,
    keyPointCount: 6,
  },
  'Exam Mode': {
    readingTime: '6 min',
    summaryCount: 3,
    keyPointCount: 6,
  },
}

const stopWords = new Set([
  'about',
  'after',
  'again',
  'also',
  'because',
  'before',
  'between',
  'could',
  'every',
  'from',
  'have',
  'into',
  'more',
  'notes',
  'only',
  'other',
  'should',
  'source',
  'study',
  'than',
  'that',
  'their',
  'there',
  'these',
  'this',
  'through',
  'using',
  'what',
  'when',
  'where',
  'which',
  'while',
  'with',
  'would',
])

function makeId() {
  return `note-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function titleCase(value) {
  return value
    .split(' ')
    .filter(Boolean)
    .slice(0, 5)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

function cleanLine(line) {
  return line
    .replace(/^[-*•]\s*/, '')
    .replace(/^\d+[.)]\s*/, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function unique(items) {
  return [...new Set(items.filter(Boolean))]
}

function normalizeOption(value, maxLength = 128) {
  const clean = value.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxLength) return clean
  return `${clean.slice(0, maxLength - 1).trim()}…`
}

export function normalizeNotesText(input = '') {
  return input
    .replace(/\r/g, '\n')
    .split('\n')
    .map(cleanLine)
    .filter((line) => {
      const lower = line.toLowerCase()
      return (
        line &&
        !lower.startsWith('uploaded source:') &&
        !lower.startsWith('attached source:') &&
        !lower.includes('generate structured notes from this uploaded source')
      )
    })
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export function hasUsableNotes(input = '') {
  const text = normalizeNotesText(input)
  const words = text.match(/[a-zA-Z0-9]+/g) || []
  return words.length >= 6
}

export function extractSentences(input = '', limit = 10) {
  const text = normalizeNotesText(input)
  if (!text) return []

  const sentenceParts = text
    .replace(/\n+/g, '. ')
    .split(/(?<=[.!?])\s+|;\s+|\s+-\s+/)
    .map(cleanLine)
    .filter((sentence) => sentence.length >= 18)

  if (sentenceParts.length) return unique(sentenceParts).slice(0, limit)

  const words = text.split(/\s+/).filter(Boolean)
  const chunks = []
  for (let index = 0; index < words.length; index += 18) {
    chunks.push(words.slice(index, index + 18).join(' '))
  }
  return chunks.slice(0, limit)
}

export function extractKeywords(input = '', limit = 10) {
  const counts = new Map()
  const words = normalizeNotesText(input)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 3 && !stopWords.has(word))

  words.forEach((word) => counts.set(word, (counts.get(word) || 0) + 1))

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([word]) => word)
}

export function deriveTopic(input = '') {
  const keywords = extractKeywords(input, 4)
  return titleCase(keywords.join(' ')) || 'Study Notes'
}

function findSentenceForKeyword(sentences, keyword) {
  return sentences.find((sentence) => sentence.toLowerCase().includes(keyword)) || sentences[0] || ''
}

function makeDistractor(correctSentence, keywords, index) {
  const cleanCorrect = normalizeOption(correctSentence)
  const keyword = keywords[index % Math.max(keywords.length, 1)] || 'topic'
  const alternate = keywords[(index + 2) % Math.max(keywords.length, 1)] || 'detail'

  if (index % 3 === 0) {
    return normalizeOption(cleanCorrect.replace(new RegExp(`\\b${keyword}\\b`, 'i'), alternate))
  }

  if (index % 3 === 1) {
    return normalizeOption(`The notes say ${alternate} is unrelated to ${keyword}.`)
  }

  return normalizeOption(`${titleCase(alternate)} is the only required fact in this section.`)
}

export function shuffleOptions(options, correctAnswer) {
  const shuffled = [...options]
    .map((option) => ({ option, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ option }) => option)

  if (shuffled[0] === correctAnswer && shuffled.length > 1) {
    shuffled.push(shuffled.shift())
  }

  return shuffled
}

export function generateQuizFromText(input = '', count = 6) {
  if (!hasUsableNotes(input)) return []

  const sentences = extractSentences(input, count + 4)
  const keywords = extractKeywords(input, count + 4)

  return sentences.slice(0, count).map((sentence, index) => {
    const keyword = keywords[index % Math.max(keywords.length, 1)] || `point ${index + 1}`
    const answer = normalizeOption(sentence)
    const distractors = unique([
      makeDistractor(sentence, keywords, index),
      normalizeOption(sentences[(index + 1) % sentences.length] || makeDistractor(sentence, keywords, index + 1)),
      makeDistractor(sentence, keywords, index + 2),
    ]).filter((option) => option !== answer).slice(0, 3)

    const fallbackOptions = [
      `The notes do not mention ${keyword}.`,
      `${titleCase(keyword)} is described as optional only.`,
      `${titleCase(keyword)} replaces all other ideas in this topic.`,
    ]

    const options = shuffleOptions(unique([answer, ...distractors, ...fallbackOptions]).slice(0, 4), answer)

    return {
      id: `quiz-${index}-${keyword}`,
      question: `Which statement is supported by the notes about ${keyword}?`,
      options,
      answer,
      sourceSentence: sentence,
    }
  })
}

export function answerQuestionFromNotes(question = '', input = '') {
  const prompt = question.trim()
  const lowerPrompt = prompt.toLowerCase()

  if (!prompt) return ''

  if (/^(hi|hello|hey|yo|good morning|good afternoon|good evening)[!.\s]*$/i.test(prompt)) {
    return 'Hello! I’m ready to help you with your notes. What do you want to study?'
  }

  if (!hasUsableNotes(input)) {
    return `${emptyNotesMessage} I can answer once you paste, upload, or dictate notes.`
  }

  const sentences = extractSentences(input, 12)
  const queryWords = lowerPrompt
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 3 && !stopWords.has(word))

  const wantsSummary = /\b(summary|summarize|overview|explain all|full explanation|whole note|all notes)\b/.test(lowerPrompt)

  if (wantsSummary) {
    return sentences.slice(0, 4).join(' ')
  }

  const ranked = sentences
    .map((sentence) => {
      const lowerSentence = sentence.toLowerCase()
      const score = queryWords.reduce((total, word) => total + (lowerSentence.includes(word) ? 1 : 0), 0)
      return { sentence, score }
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)

  if (!ranked.length) {
    return 'I do not see that in the current notes. Ask about a term that appears in your notes, or add more context.'
  }

  return ranked.slice(0, 2).map((item) => item.sentence).join(' ')
}

export function generateAiNotes({ input = '', mode = 'Detailed Notes', sourceName = 'Lecture input' } = {}) {
  const rawText = normalizeNotesText(input)

  if (!hasUsableNotes(rawText)) {
    return null
  }

  const profile = modeProfiles[mode] || modeProfiles['Detailed Notes']
  const topic = deriveTopic(rawText)
  const sentences = extractSentences(rawText, 12)
  const keywords = extractKeywords(rawText, 10)
  const keyPoints = unique(sentences.slice(0, profile.keyPointCount))
  const quizItems = generateQuizFromText(rawText, 6)
  const flashcards = keywords.slice(0, 6).map((keyword, index) => {
    const sentence = findSentenceForKeyword(sentences, keyword)
    return {
      front: `What do the notes say about ${keyword}?`,
      back: sentence || keyPoints[index % Math.max(keyPoints.length, 1)] || rawText,
    }
  })

  return {
    id: makeId(),
    title: `${topic} Notes`,
    source: sourceName || 'Lecture input',
    mode,
    rawText,
    createdAt: new Date().toISOString(),
    stats: {
      confidence: `${Math.min(98, 82 + Math.max(quizItems.length, keyPoints.length) * 2)}%`,
      readingTime: profile.readingTime,
      flashcards: flashcards.length,
      quizItems: quizItems.length,
    },
    sections: {
      summary: sentences.slice(0, profile.summaryCount),
      keyPoints,
      importantQuestions: keywords.slice(0, 5).map((keyword) => `Explain ${keyword} using the details from these notes.`),
      flashcards,
      revisionNotes: [
        `Core topic: ${topic}.`,
        `Key terms: ${keywords.slice(0, 6).join(', ') || 'Review the main definitions from your notes'}.`,
        ...sentences.slice(0, 3),
      ],
      mcqs: quizItems,
    },
  }
}

export function getNoteSourceText(note) {
  if (!note) return ''
  if (note.rawText) return note.rawText

  return [
    ...(note.sections?.summary || []),
    ...(note.sections?.keyPoints || []),
    ...(note.sections?.revisionNotes || []),
  ].join('\n')
}

export function createStarterNotes() {
  return []
}

export function formatDate(value) {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value))
}

export function formatNoteAsMarkdown(note) {
  if (!note) return ''
  const sections = note.sections || {}
  const summary = sections.summary || []
  const keyPoints = sections.keyPoints || []
  const importantQuestions = sections.importantQuestions || []
  const flashcards = sections.flashcards || []
  const revisionNotes = sections.revisionNotes || []
  const mcqs = sections.mcqs || []

  const lines = [
    `# ${note.title || 'NoteAI Notes'}`,
    '',
    `Mode: ${note.mode || 'Detailed Notes'}`,
    `Source: ${note.source || 'Lecture input'}`,
    '',
    '## Summary',
    ...(summary.length ? summary.map((item) => `- ${item}`) : ['- No summary generated.']),
    '',
    '## Key Points',
    ...(keyPoints.length ? keyPoints.map((item) => `- ${item}`) : ['- No key points generated.']),
    '',
    '## Important Questions',
    ...(importantQuestions.length ? importantQuestions.map((item) => `- ${item}`) : ['- No questions generated.']),
    '',
    '## Flashcards',
    ...(flashcards.length ? flashcards.map((card) => `- Q: ${card.front}\n  A: ${card.back}`) : ['- No flashcards generated.']),
    '',
    '## Exam Revision Notes',
    ...(revisionNotes.length ? revisionNotes.map((item) => `- ${item}`) : ['- No revision notes generated.']),
    '',
    '## MCQs',
    ...(mcqs.length ? mcqs.map((mcq) => `- ${mcq.question}\n  Options: ${(mcq.options || []).join(' | ')}\n  Answer: ${mcq.answer}`) : ['- No MCQs generated.']),
  ]

  return lines.join('\n')
}

export function formatQuizAsText(title, quizItems = []) {
  if (!quizItems.length) return emptyNotesMessage

  return [
    `# ${title || 'NoteAI Quiz'}`,
    '',
    ...quizItems.map((item, index) => [
      `${index + 1}. ${item.question}`,
      ...(item.options || []).map((option, optionIndex) => `   ${String.fromCharCode(65 + optionIndex)}. ${option}`),
      `   Answer: ${item.answer}`,
    ].join('\n')),
  ].join('\n\n')
}
