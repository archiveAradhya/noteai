import {
  BrainCircuit,
  CheckCircle2,
  ClipboardList,
  FileQuestion,
  Layers3,
  ListChecks,
} from 'lucide-react'
import OutputCard from './OutputCard'

export default function OutputSection({ note }) {
  if (!note) return null
  const sections = note.sections || {}
  const summary = sections.summary || []
  const keyPoints = sections.keyPoints || []
  const importantQuestions = sections.importantQuestions || []
  const flashcards = sections.flashcards || []
  const revisionNotes = sections.revisionNotes || []
  const mcqs = sections.mcqs || []
  const stats = note.stats || {}

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-indigo-200">Generated output</p>
          <h2 className="mt-1 text-2xl font-semibold text-white">{note.title}</h2>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center text-xs text-slate-400 sm:min-w-80">
          <div className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
            <p className="text-white">{stats.confidence || 'Ready'}</p>
            <p>Confidence</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
            <p className="text-white">{stats.readingTime || '5 min'}</p>
            <p>Read</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
            <p className="text-white">{stats.quizItems || mcqs.length}</p>
            <p>MCQs</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <OutputCard title="Summary" eyebrow="Clean notes" icon={ClipboardList}>
          <div className="space-y-3">
            {summary.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </div>
        </OutputCard>

        <OutputCard title="Key Points" eyebrow="High signal" icon={ListChecks}>
          <ul className="space-y-2">
            {keyPoints.map((item) => (
              <li key={item} className="flex gap-2">
                <CheckCircle2 className="mt-1 size-4 shrink-0 text-emerald-300" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </OutputCard>

        <OutputCard title="Important Questions" eyebrow="Exam cues" icon={FileQuestion}>
          <ol className="space-y-2">
            {importantQuestions.map((item, index) => (
              <li key={item} className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-md bg-white/[0.06] text-xs text-slate-400">
                  {index + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </OutputCard>

        <OutputCard title="Flashcards" eyebrow="Active recall" icon={BrainCircuit}>
          <div className="grid gap-3 sm:grid-cols-2">
            {flashcards.slice(0, 4).map((card) => (
              <div key={card.front} className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
                <p className="font-medium text-white">{card.front}</p>
                <p className="mt-2 text-slate-400">{card.back}</p>
              </div>
            ))}
          </div>
        </OutputCard>

        <OutputCard title="Exam Revision Notes" eyebrow="One-page prep" icon={Layers3}>
          <div className="space-y-3">
            {revisionNotes.map((item) => (
              <div key={item} className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
                {item}
              </div>
            ))}
          </div>
        </OutputCard>

        <OutputCard title="MCQs" eyebrow="Quiz generator" icon={FileQuestion}>
          <div className="space-y-3">
            {mcqs.slice(0, 4).map((mcq) => (
              <div key={mcq.question} className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
                <p className="font-medium text-white">{mcq.question}</p>
                <p className="mt-2 text-slate-400">Answer: {mcq.answer}</p>
              </div>
            ))}
          </div>
        </OutputCard>
      </div>
    </section>
  )
}
