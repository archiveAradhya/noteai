import { motion } from 'framer-motion'
import { CheckCircle2, Download, FileQuestion, LoaderCircle, Shuffle, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useToast } from '../hooks/useToast'
import { downloadQuizText } from '../utils/downloads'
import {
  createStarterNotes,
  emptyNotesMessage,
  generateQuizFromText,
  getNoteSourceText,
  hasUsableNotes,
} from '../utils/aiGenerator'

export default function QuizGenerator() {
  const [notes] = useLocalStorage('noteai-history', createStarterNotes)
  const [draftNotes] = useLocalStorage('noteai-draft', '')
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [quizItems, setQuizItems] = useState([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const { showToast } = useToast()
  const safeNotes = Array.isArray(notes) ? notes : []
  const latestNote = safeNotes[0]
  const sourceText = useMemo(() => getNoteSourceText(latestNote) || draftNotes, [draftNotes, latestNote])
  const hasNotes = hasUsableNotes(sourceText)
  const visibleQuiz = quizItems.length ? quizItems : latestNote?.sections?.mcqs || []

  function handleGenerateQuiz() {
    if (!hasNotes) {
      showToast(emptyNotesMessage, 'error')
      return
    }

    setIsGenerating(true)
    window.setTimeout(() => {
      setQuizItems(generateQuizFromText(sourceText, 6))
      setSelectedAnswers({})
      setIsGenerating(false)
      showToast('Quiz generated from your current notes.', 'success')
    }, 450)
  }

  function handleDownloadQuiz() {
    if (!visibleQuiz.length) {
      showToast('Generate a quiz before downloading.', 'error')
      return
    }

    setIsDownloading(true)
    downloadQuizText(latestNote?.title || 'NoteAI Quiz', visibleQuiz, 'noteai-quiz.txt')
    window.setTimeout(() => setIsDownloading(false), 350)
    showToast('Quiz downloaded as noteai-quiz.txt.', 'success')
  }

  return (
    <div className="space-y-6">
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="grid size-12 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-sky-200">
              <FileQuestion className="size-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm text-indigo-200">Quiz Mode</p>
              <h1 className="mt-1 text-3xl font-semibold text-white">Quiz Generator</h1>
              <p className="mt-2 text-sm text-slate-400">
                {latestNote?.title || (hasNotes ? 'Draft notes ready' : emptyNotesMessage)}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={handleGenerateQuiz}
              disabled={isGenerating}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-300 via-sky-300 to-emerald-300 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-70"
            >
              {isGenerating ? <LoaderCircle className="size-4 animate-spin" /> : <Shuffle className="size-4" />}
              Generate Quiz
            </button>
            <button
              type="button"
              onClick={handleDownloadQuiz}
              disabled={isDownloading || !visibleQuiz.length}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.045] px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/[0.08] disabled:opacity-50"
            >
              {isDownloading ? <LoaderCircle className="size-4 animate-spin" /> : <Download className="size-4" />}
              Download
            </button>
          </div>
        </div>
      </section>

      {!hasNotes ? (
        <section className="premium-card rounded-xl p-6 text-sm text-slate-400">
          {emptyNotesMessage}
        </section>
      ) : null}

      <section className="grid gap-4 xl:grid-cols-2">
        {visibleQuiz.map((mcq, index) => {
          const selected = selectedAnswers[index]
          const answered = Boolean(selected)

          return (
            <motion.article
              key={mcq.id || mcq.question}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              className="premium-card rounded-xl p-5"
            >
              <div className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-sm text-slate-300">
                  {index + 1}
                </span>
                <h2 className="text-base font-semibold leading-7 text-white">{mcq.question}</h2>
              </div>
              <div className="mt-5 grid gap-2">
                {(mcq.options || []).map((option) => {
                  const isSelected = selected === option
                  const isCorrect = answered && option === mcq.answer

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setSelectedAnswers((current) => ({ ...current, [index]: option }))
                        showToast(option === mcq.answer ? 'Correct answer.' : 'Answer saved. The correct option is highlighted.', option === mcq.answer ? 'success' : 'info')
                      }}
                      className={[
                        'flex min-h-11 items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-sm transition',
                        isCorrect
                          ? 'border-emerald-200/35 bg-emerald-300/10 text-[var(--text-strong)]'
                          : isSelected
                            ? 'border-rose-200/35 bg-rose-300/10 text-[var(--text-strong)]'
                            : 'border-white/10 bg-white/[0.035] text-slate-300 hover:bg-white/[0.06]',
                      ].join(' ')}
                    >
                      <span>{option}</span>
                      {isCorrect ? <CheckCircle2 className="size-4 text-emerald-300" aria-hidden="true" /> : null}
                    </button>
                  )
                })}
              </div>
            </motion.article>
          )
        })}
      </section>

      {hasNotes && !visibleQuiz.length ? (
        <section className="premium-card rounded-xl p-6 text-sm text-slate-400">
          <div className="mb-3 flex items-center gap-2 text-white">
            <Sparkles className="size-4 text-sky-200" />
            Ready to generate
          </div>
          Click Generate Quiz to create questions from your current notes.
        </section>
      ) : null}
    </div>
  )
}
