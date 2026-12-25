import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Icon from '../ui/Icon'
import {
  fetchGoals,
  fetchOwnerSettings,
  saveGoal,
  updateOwnerSettings,
} from '../../utils/ownerApi'

const GOAL_FIELDS = [
  { key: 'monthly_revenue', label: 'Ingresos del mes', suffix: '€', monthly: true },
  { key: 'monthly_bookings', label: 'Citas del mes', suffix: '', monthly: true },
  { key: 'new_clients', label: 'Altas del mes', suffix: '', monthly: true },
  { key: 'yearly_revenue', label: 'Ingresos del año', suffix: '€', monthly: false },
]

export default function StudioSettingsPanel() {
  const [bookingStartDate, setBookingStartDate] = useState('')
  const [bookingEndDate, setBookingEndDate] = useState('')
  const [goalYear, setGoalYear] = useState(new Date().getFullYear())
  const [goalMonth, setGoalMonth] = useState(new Date().getMonth() + 1)
  const [goalValues, setGoalValues] = useState({
    monthly_revenue: '',
    monthly_bookings: '',
    new_clients: '',
    yearly_revenue: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savingGoals, setSavingGoals] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [goalError, setGoalError] = useState('')
  const [goalSuccess, setGoalSuccess] = useState('')

  useEffect(() => {
    let cancelled = false
    Promise.all([fetchOwnerSettings(), fetchGoals()])
      .then(([settings, goalsRes]) => {
        if (cancelled) return
        setBookingStartDate(settings.bookingStartDate || '')
        setBookingEndDate(settings.bookingEndDate || '')
        setGoalYear(goalsRes.year)
        setGoalMonth(goalsRes.month)
        const next = {
          monthly_revenue: '',
          monthly_bookings: '',
          new_clients: '',
          yearly_revenue: '',
        }
        for (const goal of goalsRes.goals || []) {
          next[goal.metricKey] = String(goal.targetValue ?? '')
        }
        setGoalValues(next)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      const data = await updateOwnerSettings({ bookingStartDate, bookingEndDate })
      setBookingStartDate(data.bookingStartDate)
      setBookingEndDate(data.bookingEndDate)
      setSuccess('Configuración guardada')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleGoalsSubmit = async (e) => {
    e.preventDefault()
    setGoalError('')
    setGoalSuccess('')
    setSavingGoals(true)
    try {
      for (const field of GOAL_FIELDS) {
        const raw = goalValues[field.key]
        if (raw === '' || raw == null) continue
        const targetValue = Number(raw)
        if (Number.isNaN(targetValue) || targetValue < 0) {
          throw new Error(`Revisa el objetivo de ${field.label.toLowerCase()}`)
        }
        await saveGoal({
          metricKey: field.key,
          periodYear: goalYear,
          periodMonth: field.monthly ? goalMonth : null,
          targetValue,
        })
      }
      setGoalSuccess('Objetivos guardados')
    } catch (err) {
      setGoalError(err.message)
    } finally {
      setSavingGoals(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-lg mx-auto space-y-5"
    >
      <div>
        <h2 className="font-headline text-xl text-on-surface">Configuración</h2>
        <p className="text-sm text-on-surface-variant mt-1">
          Controla el calendario de reservas online y los objetivos del estudio.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest rounded-3xl border border-outline-variant/30 p-5 sm:p-6 space-y-5 shadow-[0_4px_24px_rgba(67,61,60,0.06)]"
      >
        <label className="block">
          <span className="text-sm text-on-surface-variant mb-1.5 flex items-center gap-1.5">
            <Icon name="event_available" className="text-base" />
            Reservas desde
          </span>
          <input
            type="date"
            value={bookingStartDate}
            onChange={(e) => setBookingStartDate(e.target.value)}
            required
            className="w-full rounded-2xl border border-outline-variant bg-surface-container-low px-4 py-3 text-on-surface outline-none focus:border-primary min-h-12"
          />
        </label>

        <label className="block">
          <span className="text-sm text-on-surface-variant mb-1.5 flex items-center gap-1.5">
            <Icon name="event_busy" className="text-base" />
            Reservas hasta
          </span>
          <input
            type="date"
            value={bookingEndDate}
            onChange={(e) => setBookingEndDate(e.target.value)}
            required
            className="w-full rounded-2xl border border-outline-variant bg-surface-container-low px-4 py-3 text-on-surface outline-none focus:border-primary min-h-12"
          />
          <p className="text-xs text-on-surface-variant mt-2">
            Las clientas no podrán reservar después de esta fecha.
          </p>
        </label>

        {error && (
          <p className="text-sm text-error bg-error-container rounded-xl px-3 py-2">{error}</p>
        )}
        {success && (
          <p className="text-sm text-primary bg-primary-container/40 rounded-xl px-3 py-2">{success}</p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full cursor-pointer rounded-2xl bg-primary text-on-primary py-3 font-medium min-h-12 disabled:opacity-60"
        >
          {saving ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </form>

      <form
        onSubmit={handleGoalsSubmit}
        className="bg-surface-container-lowest rounded-3xl border border-outline-variant/30 p-5 sm:p-6 space-y-5 shadow-[0_4px_24px_rgba(67,61,60,0.06)]"
      >
        <div>
          <h3 className="font-headline text-xl text-on-surface">Objetivos</h3>
          <p className="text-sm text-on-surface-variant mt-1">
            Se muestran en Resumen para seguir el mes y el año.
          </p>
        </div>

        {GOAL_FIELDS.map((field) => (
          <label key={field.key} className="block">
            <span className="text-sm text-on-surface-variant mb-1.5 block">{field.label}</span>
            <div className="relative">
              <input
                type="number"
                min="0"
                step={field.suffix === '€' ? '1' : '1'}
                value={goalValues[field.key]}
                onChange={(e) =>
                  setGoalValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                }
                className="w-full rounded-2xl border border-outline-variant bg-surface-container-low px-4 py-3 text-on-surface outline-none focus:border-primary min-h-12"
              />
              {field.suffix && (
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-on-surface-variant">
                  {field.suffix}
                </span>
              )}
            </div>
          </label>
        ))}

        {goalError && (
          <p className="text-sm text-error bg-error-container rounded-xl px-3 py-2">{goalError}</p>
        )}
        {goalSuccess && (
          <p className="text-sm text-primary bg-primary-container/40 rounded-xl px-3 py-2">{goalSuccess}</p>
        )}

        <button
          type="submit"
          disabled={savingGoals}
          className="w-full cursor-pointer rounded-2xl bg-primary text-on-primary py-3 font-medium min-h-12 disabled:opacity-60"
        >
          {savingGoals ? 'Guardando…' : 'Guardar objetivos'}
        </button>
      </form>
    </motion.div>
  )
}
