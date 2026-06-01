import { motion } from 'framer-motion'

export default function OutputCard({ title, eyebrow, icon: Icon, children, className = '' }) {
  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className={`premium-card overflow-hidden rounded-xl p-5 ${className}`}
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase text-slate-500">{eyebrow}</p>
          <h3 className="mt-1 text-base font-semibold text-white">{title}</h3>
        </div>
        {Icon ? (
          <div className="grid size-10 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.055] text-indigo-200">
            <Icon className="size-5" aria-hidden="true" />
          </div>
        ) : null}
      </div>
      <div className="text-sm leading-6 text-slate-300">{children}</div>
    </motion.article>
  )
}
