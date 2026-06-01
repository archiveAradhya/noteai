import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'

export default function LoadingPulse() {
  return (
    <div className="premium-card overflow-hidden rounded-xl p-6">
      <div className="flex items-center gap-3">
        <div className="grid size-10 place-items-center rounded-lg border border-indigo-300/20 bg-indigo-300/10">
          <Sparkles className="size-5 text-indigo-200" aria-hidden="true" />
        </div>
        <div>
          <p className="font-medium text-white">Generating study system</p>
          <p className="text-sm text-slate-500">Structuring notes, cards, questions, and exam prep</p>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-3 overflow-hidden rounded-full bg-white/[0.06]">
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut', delay: item * 0.12 }}
              className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-indigo-200/70 to-transparent"
            />
          </div>
        ))}
      </div>
    </div>
  )
}
