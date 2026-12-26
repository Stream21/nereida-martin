import { motion } from 'framer-motion'

const listVariants = {
  animate: { transition: { staggerChildren: 0.1 } },
}

const itemVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
}

export default function TopTreatmentsCard({ treatments }) {
  if (!treatments?.length) {
    return (
      <div className="bg-surface-container-low rounded-2xl p-4 text-sm text-on-surface-variant">
        Sin servicios contratados todavía.
      </div>
    )
  }

  const maxCount = Math.max(...treatments.map((item) => item.bookingCount || 0), 1)

  return (
    <div className="bg-surface-container-lowest rounded-3xl p-4 sm:p-5 shadow-[0_4px_20px_rgba(28,25,23,0.06)] border border-outline-variant/30 h-full">
      <h3 className="font-headline text-xl text-on-surface">Top servicios contratados</h3>
      <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5 mb-3">
        Citas confirmadas, incluidas las futuras
      </p>
      <motion.ul
        className="space-y-2"
        variants={listVariants}
        initial="initial"
        animate="animate"
      >
        {treatments.map((treatment, index) => {
          const width = Math.max(8, Math.round(((treatment.bookingCount || 0) / maxCount) * 100))
          return (
            <motion.li
              key={treatment.treatmentId}
              variants={itemVariants}
              className="rounded-xl bg-surface-container-low px-3 py-2"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-on-surface truncate">
                  {index + 1}. {treatment.treatmentName}
                </p>
                <p className="text-sm font-medium text-primary shrink-0 tabular-nums">
                  {treatment.bookingCount} {treatment.bookingCount === 1 ? 'cita' : 'citas'}
                </p>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-surface-container overflow-hidden">
                <div className="h-full rounded-full bg-primary" style={{ width: `${width}%` }} />
              </div>
            </motion.li>
          )
        })}
      </motion.ul>
    </div>
  )
}
