export const defaultLecture =
  'Photosynthesis converts light energy into chemical energy inside chloroplasts. The light reactions create ATP and NADPH, while the Calvin cycle uses carbon dioxide to build glucose. Limiting factors include light intensity, carbon dioxide concentration, temperature, and water availability.'

const modeProfiles = {
  'Short Notes': {
    summaryDepth: 'compressed',
    readingTime: '4 min',
    tone: 'fast review',
  },
  'Detailed Notes': {
    summaryDepth: 'expanded',
    readingTime: '9 min',
    tone: 'deep study',
  },
  'Exam Mode': {
    summaryDepth: 'exam focused',
    readingTime: '7 min',
    tone: 'high yield',
  },
}

const stopWords = new Set([
  'about',
  'after',
  'also',
  'and',
  'are',
  'because',
  'between',
  'from',
  'have',
  'into',
  'that',
  'their',
  'there',
  'this',
  'through',
  'uses',
  'with',
])

function titleCase(value) {
  return value
    .split(' ')
    .filter(Boolean)
    .slice(0, 5)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

function deriveTopic(input) {
  const words = input
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 4 && !stopWords.has(word.toLowerCase()))

  return titleCase(words.slice(0, 3).join(' ')) || 'Study Session'
}

function makeId() {
  return `note-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function generateAiNotes({ input = defaultLecture, mode = 'Detailed Notes', sourceName = 'Lecture input' } = {}) {
  const safeInput = input.trim() || defaultLecture
  const topic = deriveTopic(safeInput)
  const profile = modeProfiles[mode] || modeProfiles['Detailed Notes']
  const source = sourceName || 'Lecture input'

  return {
    id: makeId(),
    title: `${topic} Notes`,
    source,
    mode,
    createdAt: new Date().toISOString(),
    stats: {
      confidence: mode === 'Exam Mode' ? '96%' : '94%',
      readingTime: profile.readingTime,
      flashcards: 6,
      quizItems: 6,
    },
    sections: {
      summary: [
        `${topic} centers on the core process, vocabulary, and cause-effect relationships in the source material.`,
        `The ${profile.summaryDepth} pass groups rough lecture content into clean study blocks with definitions, sequence, examples, and recall prompts.`,
        `Use this as a ${profile.tone} layer before moving into flashcards, MCQs, and the one-page revision sheet.`,
      ],
      keyPoints: [
        `${topic} has a main mechanism, supporting conditions, and measurable outcomes.`,
        'Definitions are separated from examples so the material is easier to scan before exams.',
        'High-value facts are promoted into questions, cards, and revision bullets.',
        'Weak areas should be reviewed by turning each bullet into a self-test prompt.',
        'The best exam prep path is summary, long notes, flashcards, then MCQs.',
      ],
      importantQuestions: [
        `Explain the main stages involved in ${topic}.`,
        `Which factors can increase or limit performance in ${topic}?`,
        `Compare short-term recall facts with deeper conceptual links for ${topic}.`,
        'How would this topic appear as a 5-mark exam answer?',
        'What diagram, formula, or sequence should be memorized first?',
      ],
      flashcards: [
        {
          front: `What is the core idea of ${topic}?`,
          back: 'It is the main concept extracted from the lecture and reorganized into a clear study framework.',
        },
        {
          front: 'What should be reviewed first?',
          back: 'Start with definitions and sequence, then move to examples and exceptions.',
        },
        {
          front: 'How do you convert this into exam prep?',
          back: 'Write short notes, expand into long notes, answer important questions, then test with MCQs.',
        },
        {
          front: 'What makes a flashcard strong?',
          back: 'One precise prompt, one answer, and no extra context that hides the target memory.',
        },
        {
          front: 'When should long notes be used?',
          back: 'Use them when you need explanation, diagrams, cause-effect chains, and comparison points.',
        },
        {
          front: 'What is the one-page revision goal?',
          back: 'Compress the full topic into definitions, key steps, formulas, examples, and likely questions.',
        },
      ],
      revisionNotes: [
        `Short notes: ${topic} is the headline concept. Memorize the definition, sequence, and limiting factors.`,
        'Long notes: add context, examples, and a diagram-friendly explanation for each stage.',
        'Exam sheet: keep one column for terms, one for processes, and one for likely questions.',
        'Last 10 minutes: cover the answer column and recall each key point aloud.',
      ],
      mcqs: [
        {
          question: `Which study asset should be generated first for ${topic}?`,
          options: ['Short Notes', 'Random quotes', 'Unsorted transcript', 'Raw file name'],
          answer: 'Short Notes',
        },
        {
          question: 'What is the purpose of Exam Mode?',
          options: ['Prioritize high-yield review', 'Remove all questions', 'Disable flashcards', 'Make the text longer only'],
          answer: 'Prioritize high-yield review',
        },
        {
          question: 'Which format is best for active recall?',
          options: ['Flashcards', 'Decorative headings', 'A long title', 'A folder name'],
          answer: 'Flashcards',
        },
        {
          question: 'Which output helps with fast final revision?',
          options: ['One-page revision sheet', 'Blank upload area', 'Profile avatar', 'Navigation menu'],
          answer: 'One-page revision sheet',
        },
        {
          question: 'What should important questions test?',
          options: ['Definitions, sequences, and application', 'Only spelling', 'Only file size', 'Only dates'],
          answer: 'Definitions, sequences, and application',
        },
        {
          question: 'Why save generated notes?',
          options: ['To build searchable study history', 'To clear all context', 'To hide the output', 'To disable export'],
          answer: 'To build searchable study history',
        },
      ],
    },
  }
}

export function createStarterNotes() {
  return [
    generateAiNotes({
      input: defaultLecture,
      mode: 'Exam Mode',
      sourceName: 'Biology lecture.pdf',
    }),
  ]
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

  const lines = [
    `# ${note.title}`,
    '',
    `Mode: ${note.mode}`,
    `Source: ${note.source}`,
    '',
    '## Summary',
    ...note.sections.summary.map((item) => `- ${item}`),
    '',
    '## Key Points',
    ...note.sections.keyPoints.map((item) => `- ${item}`),
    '',
    '## Important Questions',
    ...note.sections.importantQuestions.map((item) => `- ${item}`),
    '',
    '## Flashcards',
    ...note.sections.flashcards.map((card) => `- Q: ${card.front}\n  A: ${card.back}`),
    '',
    '## Exam Revision Notes',
    ...note.sections.revisionNotes.map((item) => `- ${item}`),
    '',
    '## MCQs',
    ...note.sections.mcqs.map((mcq) => `- ${mcq.question}\n  Answer: ${mcq.answer}`),
  ]

  return lines.join('\n')
}
