import { motion } from 'framer-motion'
import { CheckCircle2, FileQuestion, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useToast } from '../hooks/useToast'
import { createStarterNotes } from '../utils/aiGenerator'

export default function QuizGenerator() {
  const [notes] = useLocalStorage('noteai-history', createStarterNotes)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const { showToast } = useToast()
  const safeNotes = Array.isArray(notes) ? notes : []
  const latestNote = safeNotes[0]
  const mcqs = latestNote?.sections.mcqs || []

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
              <p className="mt-2 text-sm text-slate-400">{latestNote?.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => showToast('Exam prep is ready: review notes, cards, and MCQs from the dashboard.', 'success')}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-300 via-sky-300 to-emerald-300 px-4 py-2 text-sm font-semibold text-slate-950"
          >
            <Sparkles className="size-4" aria-hidden="true" />
            One-click Exam Prep
          </button>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        {mcqs.map((mcq, index) => {
          const selected = selectedAnswers[index]

          return (
            <motion.article
              key={mcq.question}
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
                {mcq.options.map((option) => {
                  const isSelected = selected === option
                  const isCorrect = selected && option === mcq.answer

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setSelectedAnswers((current) => ({ ...current, [index]: option }))
                        showToast(option === mcq.answer ? 'Correct answer.' : 'Answer saved. Check the highlighted correct option.', option === mcq.answer ? 'success' : 'info')
                      }}
                      className={[
                        'flex min-h-11 items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-sm transition',
                        isCorrect
                          ? 'border-emerald-200/35 bg-emerald-300/10 text-emerald-50'
                          : isSelected
                            ? 'border-rose-200/35 bg-rose-300/10 text-rose-50'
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
    </div>
  )
}
