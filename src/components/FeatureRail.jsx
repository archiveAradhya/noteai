import { BrainCircuit, FileQuestion, MessageSquareText, Mic2, ShieldCheck, Zap } from 'lucide-react'

const features = [
  { label: 'Chat with Notes', icon: MessageSquareText },
  { label: 'Voice Notes', icon: Mic2 },
  { label: 'Quiz Mode', icon: FileQuestion },
  { label: 'Flashcard Generator', icon: BrainCircuit },
  { label: 'One-click Exam Prep', icon: Zap },
  { label: 'Local Save', icon: ShieldCheck },
]

export default function FeatureRail() {
  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {features.map((feature) => {
        const Icon = feature.icon

        return (
          <div
            key={feature.label}
            className="flex min-h-16 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3"
          >
            <div className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-sky-200">
              <Icon className="size-4" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-slate-200">{feature.label}</p>
          </div>
        )
      })}
    </section>
  )
}
