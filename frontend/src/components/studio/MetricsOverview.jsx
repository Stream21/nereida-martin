import { motion } from 'framer-motion'

function formatEuro(value, fractionDigits = 0) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value || 0)
}

function formatDelta(value, { suffix = '%', pts = false } = {}) {
  const amount = Number(value) || 0
  const sign = amount > 0 ? '+' : ''
  if (pts) return `${sign}${amount} pts`
  if (suffix === '€') return `${sign}${formatEuro(amount, 2)}`
  return `${sign}${amount}${suffix}`
}

function deltaClass(value) {
  if (value > 0) return 'text-emerald-800'
  if (value < 0) return 'text-amber-800'
  return 'text-on-surface-variant'
}

const listVariants = {
  animate: { transition: { staggerChildren: 0.1 } },
}

const itemVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
}

function KpiCard({ label, value, hint, delta, note, caption }) {
  return (
    <motion.article
      variants={itemVariants}
      className="bg-surface-container-lowest rounded-2xl p-4 sm:p-5 shadow-[0_4px_20px_rgba(28,25,23,0.06)] border border-outline-variant/30"
    >
      <p className="text-xs uppercase tracking-wide text-on-surface-variant">{label}</p>
      <p className="font-headline text-2xl sm:text-3xl text-on-surface mt-1">{value}</p>
      {caption && <p className="text-xs mt-1 text-on-surface-variant">{caption}</p>}
      {note && <p className="text-sm mt-1 text-amber-800">{note}</p>}
      {hint && (
        <p className={`text-sm mt-1 ${delta != null ? deltaClass(delta) : 'text-on-surface-variant'}`}>
          {hint}
        </p>
      )}
    </motion.article>
  )
}

function GoalBar({ label, currentLabel, targetLabel, ratio }) {
  const width = Math.max(0, Math.min(100, Math.round((ratio || 0) * 100)))
  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-sm mb-1.5">
        <span className="text-on-surface-variant">{label}</span>
        <strong className="text-on-surface font-medium">
          {currentLabel} / {targetLabel}
        </strong>
      </div>
      <div className="h-2.5 rounded-full bg-surface-container-low overflow-hidden">
        <div className="h-full rounded-full bg-primary" style={{ width: `${width}%` }} />
      </div>
    </div>
  )
}

const PERIODS = [
  { id: 'month', label: 'Este mes' },
  { id: 'prev', label: 'Mes anterior' },
  { id: 'year', label: 'Este año' },
]

export default function MetricsOverview({
  overview,
  goals = [],
  periodKey,
  onPeriodChange,
  onOpenAgenda,
  onOpenServices,
  onOpenPending,
}) {
  if (!overview) return null

  const snapshot = overview.periods?.[periodKey] || overview.periods?.month
  if (!snapshot) return null

  const compare = snapshot.compareLabel
  const goalMap = Object.fromEntries((goals || []).map((goal) => [goal.metricKey, goal.targetValue]))
  const revenueGoal = periodKey === 'year' ? goalMap.yearly_revenue : goalMap.monthly_revenue
  const bookingsGoal = periodKey === 'year' ? null : goalMap.monthly_bookings
  const newClientsGoal = periodKey === 'year' ? null : goalMap.new_clients

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-headline text-2xl sm:text-3xl text-on-surface">Cómo va el estudio</h2>
        <p className="text-sm text-on-surface-variant mt-1">
          {snapshot.label} · lectura rápida entre citas
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Periodo">
        {PERIODS.map((period) => {
          const active = period.id === periodKey
          return (
            <motion.button
              key={period.id}
              type="button"
              role="tab"
              aria-selected={active}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              onClick={() => onPeriodChange(period.id)}
              className={`cursor-pointer shrink-0 min-h-11 rounded-full px-4 text-sm border ${
                active
                  ? 'bg-primary-fixed border-primary text-on-primary-container font-semibold'
                  : 'bg-surface-container-lowest border-outline-variant/50 text-on-surface'
              }`}
            >
              {period.label}
            </motion.button>
          )
        })}
      </div>

      <motion.div
        className="grid grid-cols-2 xl:grid-cols-4 gap-3"
        variants={listVariants}
        initial="initial"
        animate="animate"
      >
        <KpiCard
          label={periodKey === 'year' ? 'Ingresos del año' : 'Ingresos realizados'}
          value={formatEuro(snapshot.revenue)}
          hint={`${formatDelta(snapshot.revenueDelta)} vs ${compare}`}
          delta={snapshot.revenueDelta}
        />
        <KpiCard
          label={periodKey === 'year' ? 'Contratado este año' : 'Ingresos contratados'}
          value={formatEuro(snapshot.contractedRevenue)}
          hint={`${formatDelta(snapshot.contractedDelta)} vs ${compare}`}
          delta={snapshot.contractedDelta}
        />
        <KpiCard
          label="Ticket medio"
          value={formatEuro(snapshot.averageTicket, 2)}
          hint={`${formatDelta(snapshot.ticketDelta, { suffix: '€' })} vs ${compare}`}
          delta={snapshot.ticketDelta}
        />
        <KpiCard
          label="Ocupación de citas"
          value={`${snapshot.occupancy ?? 0}%`}
          caption="Solo citas de la app, sin importadas de Google"
          note={
            snapshot.occupancyOvertime > 0
              ? `${snapshot.occupancyOvertime}% sobreesfuerzo`
              : null
          }
          hint={`${formatDelta(snapshot.occupancyDelta, { pts: true })} vs ${compare}`}
          delta={snapshot.occupancyDelta}
        />
      </motion.div>

      <section className="space-y-2">
        <h3 className="font-headline text-xl text-on-surface">Para atender hoy</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            onClick={onOpenPending || onOpenAgenda}
            className="cursor-pointer min-h-14 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-left flex items-center justify-between gap-3"
          >
            <span>
              <strong className="block text-sm text-on-surface">Citas en revisión</strong>
              <span className="text-xs text-on-surface-variant">Toca para ver y aceptar el tratamiento</span>
            </span>
            <span className="min-w-7 h-7 rounded-full bg-primary text-on-primary text-sm font-semibold grid place-items-center px-2">
              {overview.pendingReviewBookings ?? 0}
            </span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            onClick={onOpenServices}
            className="cursor-pointer min-h-14 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-left flex items-center justify-between gap-3"
          >
            <span>
              <strong className="block text-sm text-on-surface">Sin precio asignado</strong>
              <span className="text-xs text-on-surface-variant">Citas web confirmadas</span>
            </span>
            <span className="min-w-7 h-7 rounded-full bg-primary text-on-primary text-sm font-semibold grid place-items-center px-2">
              {overview.bookingsWithoutPrice ?? 0}
            </span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            onClick={onOpenAgenda}
            className="cursor-pointer min-h-14 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-left flex items-center justify-between gap-3"
          >
            <span>
              <strong className="block text-sm text-on-surface">Próximos 7 días</strong>
              <span className="text-xs text-on-surface-variant">Abrir agenda</span>
            </span>
            <span className="min-w-7 h-7 rounded-full bg-primary text-on-primary text-sm font-semibold grid place-items-center px-2">
              {overview.upcomingWeekBookings ?? 0}
            </span>
          </motion.button>
        </div>
      </section>

      {periodKey !== 'prev' && (
      <section className="bg-surface-container-lowest rounded-3xl p-4 sm:p-5 border border-outline-variant/30 shadow-[0_4px_20px_rgba(28,25,23,0.06)] space-y-4">
        <h3 className="font-headline text-xl text-on-surface">
          {periodKey === 'year' ? `Objetivos de ${snapshot.label}` : `Objetivos de ${snapshot.label}`}
        </h3>
        {revenueGoal || bookingsGoal || newClientsGoal ? (
          <>
            {revenueGoal ? (
              <GoalBar
                label={periodKey === 'year' ? 'Ingresos del año' : 'Ingresos del mes'}
                currentLabel={formatEuro(snapshot.revenue)}
                targetLabel={formatEuro(revenueGoal)}
                ratio={snapshot.revenue / revenueGoal}
              />
            ) : null}
            {bookingsGoal ? (
              <GoalBar
                label="Citas del mes"
                currentLabel={String(snapshot.bookings ?? 0)}
                targetLabel={String(bookingsGoal)}
                ratio={(snapshot.bookings || 0) / bookingsGoal}
              />
            ) : null}
            {newClientsGoal ? (
              <GoalBar
                label="Altas del mes"
                currentLabel={String(snapshot.newClients ?? 0)}
                targetLabel={String(newClientsGoal)}
                ratio={(snapshot.newClients || 0) / newClientsGoal}
              />
            ) : null}
          </>
        ) : (
          <p className="text-sm text-on-surface-variant">
            Aún no hay objetivos. Puedes definirlos en Ajustes.
          </p>
        )}
      </section>
      )}

      <details className="bg-surface-container-lowest rounded-3xl border border-outline-variant/30 px-4 py-1">
        <summary className="cursor-pointer min-h-12 flex items-center font-medium text-on-surface">
          Más indicadores
        </summary>
        <div className="grid grid-cols-2 gap-3 pb-4">
          <KpiCard
            label="Clientas que vuelven"
            value={`${snapshot.returningRate ?? 0}%`}
            hint={`${snapshot.firstVisits ?? 0} primeras visitas`}
          />
          <KpiCard
            label="Altas"
            value={snapshot.newClients ?? 0}
            hint={`${overview.activeClients ?? 0} clientas activas`}
          />
          <KpiCard
            label="Cancelación"
            value={`${snapshot.cancelRate ?? 0}%`}
            hint={`${snapshot.cancelled ?? 0} citas en el periodo`}
          />
          <KpiCard
            label="Google Calendar"
            value={snapshot.imported ?? 0}
            hint="Citas importadas en el periodo"
          />
        </div>
      </details>
    </div>
  )
}
