import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Icon from '../ui/Icon'
import IntakeAnswers from './IntakeAnswers'
import AssessmentPhotos from './AssessmentPhotos'
import BookingNotesSection from './BookingNotesSection'
import {
  fetchOwnerBooking,
  confirmOwnerBookingReview,
  rejectOwnerBookingReview,
  cancelOwnerBooking,
  updateOwnerBooking,
  fetchOwnerTreatments,
  fetchOwnerAvailability,
} from '../../utils/ownerApi'
import {
  bookingNeedsReview,
  bookingSourceLabel,
  bookingStatusLabel,
  formatEuro,
  formatStudioTime,
  formatStudioWeekday,
  isGoogleBookingSource,
} from '../../utils/studioFormat'

const slideVariants = {
  summary: {
    initial: { opacity: 0, x: -24 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -16 },
  },
  intake: {
    initial: { opacity: 0, x: 24 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 16 },
  },
  photos: {
    initial: { opacity: 0, x: 24 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 16 },
  },
}

function mergeBooking(preview, fetched) {
  if (!preview) return fetched
  if (!fetched) return preview
  return { ...preview, ...fetched }
}

function statusClass(status) {
  if (status === 'cancelled') return 'bg-error-container text-error'
  if (status === 'pending_review') return 'bg-tertiary-container/50 text-on-surface'
  if (status === 'pending_companion') return 'bg-amber-100 text-amber-900'
  if (status === 'google_overlap') return 'bg-amber-100 text-amber-900'
  return 'bg-primary/15 text-primary'
}

function InfoRow({ icon, label, children }) {
  return (
    <div className="grid grid-cols-[1.25rem_1fr] gap-x-3 items-start">
      <Icon
        name={icon}
        className="text-primary text-xl leading-none w-5 h-5 flex items-center justify-center mt-0.5"
      />
      <div className="min-w-0">
        {label && (
          <p className="text-[10px] font-label font-bold tracking-widest uppercase text-primary leading-none">
            {label}
          </p>
        )}
        <div className={label ? 'mt-1' : ''}>{children}</div>
      </div>
    </div>
  )
}

export default function BookingDetailContent({
  bookingId,
  preview,
  initialView = 'summary',
  onUpdated,
}) {
  const [fetched, setFetched] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [view, setView] = useState(initialView)
  const [actionError, setActionError] = useState('')
  const [reviewNotice, setReviewNotice] = useState('')
  const [actionLoading, setActionLoading] = useState('')
  const [confirmReject, setConfirmReject] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [editing, setEditing] = useState(false)
  const [treatments, setTreatments] = useState([])
  const [editDate, setEditDate] = useState('')
  const [editTime, setEditTime] = useState('')
  const [editTreatmentId, setEditTreatmentId] = useState('')
  const [editDuration, setEditDuration] = useState(45)
  const [editSlots, setEditSlots] = useState([])
  const [editLoading, setEditLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    const liveGoogle = preview?.liveGoogle || String(bookingId || '').startsWith('gcal:')
    if (liveGoogle) {
      setLoading(false)
      setError('')
      return undefined
    }
    setLoading(true)
    setError('')
    fetchOwnerBooking(bookingId)
      .then((res) => {
        if (!cancelled) setFetched(res.booking)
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
  }, [bookingId, preview?.liveGoogle])

  const booking = useMemo(() => mergeBooking(preview, fetched), [preview, fetched])
  const start = booking?.startTime ? new Date(booking.startTime) : null
  const end = booking?.endTime ? new Date(booking.endTime) : null
  const hasIntake = Boolean(booking?.hasIntake || booking?.intake)
  const hasPhoto = Boolean(booking?.hasPhoto || (booking?.photos && booking.photos.length > 0))
  const google = isGoogleBookingSource(booking?.source)
  const priceLabel = formatEuro(booking?.price)
  const pendingReview = bookingNeedsReview(booking)
  const overlapHold = booking?.status === 'google_overlap'
  const numericId = Number(booking?.id || bookingId)

  const handleConfirmReview = async () => {
    if (!Number.isFinite(numericId) || actionLoading) return
    setActionError('')
    setActionLoading('confirm')
    try {
      const res = await confirmOwnerBookingReview(numericId)
      if (res.booking) setFetched(res.booking)
      if (res.keptOverlap) {
        setReviewNotice('Tratamiento aceptado. El horario sigue solapado con Google Calendar.')
      } else {
        setReviewNotice('')
      }
      onUpdated?.(res.booking || { ...booking, status: res.keptOverlap ? 'google_overlap' : 'confirmed' })
    } catch (err) {
      setActionError(err.message || 'No se pudo confirmar la cita')
    } finally {
      setActionLoading('')
    }
  }

  const handleRejectReview = async () => {
    if (!Number.isFinite(numericId) || actionLoading) return
    setActionError('')
    setActionLoading('reject')
    try {
      await rejectOwnerBookingReview(numericId)
      onUpdated?.({ ...booking, status: 'cancelled' })
    } catch (err) {
      setActionError(err.message || 'No se pudo cancelar la cita')
      setActionLoading('')
    }
  }


  const handleComplimentaryToggle = async (nextValue) => {
    if (!Number.isFinite(numericId) || actionLoading || booking?.isJoint) return
    setActionError('')
    setActionLoading('complimentary')
    try {
      const res = await updateOwnerBooking(numericId, { complimentary: nextValue })
      if (res.booking) setFetched(res.booking)
      onUpdated?.(res.booking || { ...booking, complimentary: nextValue })
    } catch (err) {
      setActionError(err.message || 'No se pudo actualizar la cita')
    } finally {
      setActionLoading('')
    }
  }

  const canManage =
    !google &&
    booking?.status !== 'cancelled' &&
    (!booking?.source || booking.source === 'web' || booking.source === 'owner') &&
    Number.isFinite(numericId) &&
    !String(bookingId || '').startsWith('gcal:')

  const canMarkComplimentary = canManage && !booking?.isJoint && !booking?.isGroup

  const openEdit = () => {
    if (!booking?.startTime) return
    const startDt = new Date(booking.startTime)
    const endDt = booking.endTime ? new Date(booking.endTime) : null
    const dateStr = startDt.toLocaleDateString('en-CA', { timeZone: 'Atlantic/Canary' })
    const timeStr = startDt.toLocaleTimeString('en-GB', {
      timeZone: 'Atlantic/Canary',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    const mins =
      endDt && startDt ? Math.max(15, Math.round((endDt - startDt) / 60000)) : 45
    setEditDate(dateStr)
    setEditTime(timeStr)
    setEditTreatmentId(booking.treatmentId || '')
    setEditDuration(Math.max(15, Math.round(mins / 15) * 15))
    setEditing(true)
    setConfirmCancel(false)
    setActionError('')
    fetchOwnerTreatments()
      .then((res) => setTreatments(res.treatments || []))
      .catch(() => setTreatments([]))
  }

  useEffect(() => {
    if (!editing || !editDate || !editTreatmentId || booking?.isJoint || booking?.isGroup) {
      setEditSlots([])
      return undefined
    }
    let cancelled = false
    setEditLoading(true)
    fetchOwnerAvailability({
      date: editDate,
      treatmentId: editTreatmentId,
      durationMinutes: editDuration,
      allowOutsideHours: true,
      excludeBookingId: numericId,
    })
      .then((res) => {
        if (cancelled) return
        setEditSlots((res.slots || []).filter((slot) => slot.available))
      })
      .catch((err) => {
        if (!cancelled) setActionError(err.message)
      })
      .finally(() => {
        if (!cancelled) setEditLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [editing, editDate, editTreatmentId, editDuration, booking?.isJoint, booking?.isGroup, numericId])

  const handleOwnerCancel = async () => {
    if (!Number.isFinite(numericId) || actionLoading) return
    setActionError('')
    setActionLoading('cancel')
    try {
      await cancelOwnerBooking(numericId)
      onUpdated?.({ ...booking, status: 'cancelled' })
    } catch (err) {
      setActionError(err.message || 'No se pudo cancelar la cita')
      setActionLoading('')
    }
  }

  const handleOwnerSaveEdit = async () => {
    if (!Number.isFinite(numericId) || actionLoading) return
    if (!editDate || !editTime) {
      setActionError('Indica fecha y hora')
      return
    }
    setActionError('')
    setActionLoading('save')
    try {
      const payload = { date: editDate, time: editTime }
      if (!booking?.isJoint && !booking?.isGroup) {
        payload.treatmentId = editTreatmentId
        payload.durationMinutes = editDuration
      }
      const res = await updateOwnerBooking(numericId, payload)
      if (res.booking) setFetched(res.booking)
      onUpdated?.(res.booking || { ...booking })
      setEditing(false)
    } catch (err) {
      setActionError(err.message || 'No se pudo modificar la cita')
    } finally {
      setActionLoading('')
    }
  }

  const manageActions = canManage && !pendingReview && (
    <div className="space-y-3">
      {actionError && !pendingReview && <p className="text-sm text-error">{actionError}</p>}
      {editing ? (
        <div className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-4 space-y-3">
          <p className="text-sm font-medium text-on-surface">Modificar cita</p>
          {(booking?.isJoint || booking?.isGroup) && (
            <p className="text-xs text-on-surface-variant">
              {booking?.isGroup
                ? 'Cita en grupo: solo se puede cambiar la hora de inicio (se mueven todas las clientas).'
                : 'Cita conjunta: solo se puede cambiar fecha y hora (ambas clientas).'}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block min-w-0">
              <span className="text-[10px] font-label font-bold tracking-widest uppercase text-primary">
                Fecha
              </span>
              <input
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="mt-1 w-full max-w-full rounded-xl border border-outline-variant/40 bg-background px-3 py-2.5 text-sm min-h-11 box-border"
              />
            </label>
            <label className="block min-w-0">
              <span className="text-[10px] font-label font-bold tracking-widest uppercase text-primary">
                Hora
              </span>
              <input
                type="time"
                step={900}
                value={editTime}
                onChange={(e) => setEditTime(e.target.value)}
                className="mt-1 w-full max-w-full rounded-xl border border-outline-variant/40 bg-background px-3 py-2.5 text-sm min-h-11 box-border"
                list="owner-edit-slots"
              />
              <datalist id="owner-edit-slots">
                {editSlots.map((slot) => (
                  <option key={slot.time} value={slot.time} />
                ))}
              </datalist>
              {editLoading && (
                <p className="text-[11px] text-on-surface-variant mt-1">Actualizando huecos…</p>
              )}
            </label>
          </div>
          {!booking?.isJoint && !booking?.isGroup && (
            <>
              <label className="block">
                <span className="text-[10px] font-label font-bold tracking-widest uppercase text-primary">
                  Tratamiento
                </span>
                <select
                  value={editTreatmentId}
                  onChange={(e) => {
                    const id = e.target.value
                    setEditTreatmentId(id)
                    const t = treatments.find((x) => x.id === id)
                    if (t) {
                      const d = t.durationMax || t.durationMin || 45
                      setEditDuration(Math.max(15, Math.ceil(d / 15) * 15))
                    }
                  }}
                  className="mt-1 w-full rounded-xl border border-outline-variant/40 bg-background px-3 py-2.5 text-sm min-h-11"
                >
                  {treatments.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                      {t.tag ? ` · ${t.tag}` : ''}
                    </option>
                  ))}
                </select>
              </label>
              <div>
                <p className="text-[10px] font-label font-bold tracking-widest uppercase text-primary">
                  Duración
                </p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setEditDuration((d) => Math.max(15, d - 15))}
                    className="cursor-pointer min-h-11 min-w-11 rounded-xl border border-outline-variant/40 bg-surface-container-lowest"
                  >
                    −
                  </button>
                  <span className="text-sm font-medium tabular-nums">{editDuration} min</span>
                  <button
                    type="button"
                    onClick={() => setEditDuration((d) => d + 15)}
                    className="cursor-pointer min-h-11 min-w-11 rounded-xl border border-outline-variant/40 bg-surface-container-lowest"
                  >
                    +
                  </button>
                </div>
              </div>
            </>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="cursor-pointer min-h-12 rounded-2xl px-3 text-sm font-medium bg-surface-container-lowest border border-outline-variant/30"
            >
              Volver
            </button>
            <button
              type="button"
              disabled={Boolean(actionLoading)}
              onClick={handleOwnerSaveEdit}
              className="cursor-pointer min-h-12 rounded-2xl px-3 text-sm font-medium coral-gradient text-white disabled:opacity-60"
            >
              {actionLoading === 'save' ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </div>
      ) : confirmCancel ? (
        <div className="rounded-2xl border border-error/30 bg-error-container/30 px-4 py-4 space-y-3">
          <p className="text-sm text-on-surface">
            ¿Cancelar esta cita
            {booking?.isJoint ? ' conjunta (ambas clientas)' : ''}? Se avisará por email si hay correo.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setConfirmCancel(false)}
              className="cursor-pointer min-h-12 rounded-2xl px-3 text-sm font-medium bg-surface-container-lowest border border-outline-variant/30"
            >
              Volver
            </button>
            <button
              type="button"
              disabled={Boolean(actionLoading)}
              onClick={handleOwnerCancel}
              className="cursor-pointer min-h-12 rounded-2xl px-3 text-sm font-medium bg-error-container text-error disabled:opacity-60"
            >
              {actionLoading === 'cancel' ? 'Cancelando…' : 'Sí, cancelar'}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={openEdit}
            className="cursor-pointer w-full min-h-12 rounded-2xl px-4 text-sm font-medium bg-primary text-on-primary"
          >
            Modificar cita
          </motion.button>
          <button
            type="button"
            onClick={() => setConfirmCancel(true)}
            className="cursor-pointer w-full min-h-12 rounded-2xl px-4 text-sm font-medium bg-surface-container-lowest border border-outline-variant/30 text-on-surface-variant"
          >
            Cancelar cita
          </button>
        </div>
      )}
    </div>
  )

  const reviewActions = pendingReview && !google && (
    <div className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-4 space-y-3">
      <p className="text-sm text-on-surface leading-relaxed">
        Solicitud pendiente. Revisa el cuestionario y las fotos, y confirma o descarta la cita aquí.
        El correo solo avisa de que hay un caso que revisar.
      </p>
      {overlapHold && (
        <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
          Este horario choca con Google Calendar. Puedes aceptar el tratamiento igual; el aviso de
          solape se mantiene hasta que se resuelva en la agenda.
        </p>
      )}
      {actionError && <p className="text-sm text-error">{actionError}</p>}
      {confirmReject ? (
        <div className="space-y-3">
          <p className="text-sm text-on-surface-variant">
            Se cancelará la cita y avisaremos a la clienta de que no es apta.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setConfirmReject(false)}
              className="cursor-pointer min-h-12 rounded-2xl px-3 text-sm font-medium bg-surface-container-lowest border border-outline-variant/30 text-on-surface"
            >
              Volver
            </button>
            <button
              type="button"
              disabled={Boolean(actionLoading)}
              onClick={handleRejectReview}
              className="cursor-pointer min-h-12 rounded-2xl px-3 text-sm font-medium bg-error-container text-error disabled:opacity-60"
            >
              {actionLoading === 'reject' ? 'Cancelando…' : 'Sí, cancelar'}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            disabled={Boolean(actionLoading)}
            onClick={handleConfirmReview}
            className="cursor-pointer w-full min-h-12 rounded-2xl px-4 text-sm font-medium coral-gradient text-white disabled:opacity-60"
          >
            {actionLoading === 'confirm' ? 'Confirmando…' : 'Confirmar cita'}
          </motion.button>
          <button
            type="button"
            disabled={Boolean(actionLoading)}
            onClick={() => setConfirmReject(true)}
            className="cursor-pointer w-full min-h-12 rounded-2xl px-4 text-sm font-medium bg-surface-container-lowest border border-outline-variant/30 text-on-surface-variant disabled:opacity-60"
          >
            No apta · cancelar
          </button>
        </div>
      )}
    </div>
  )

  const backButton = (
    <button
      type="button"
      onClick={() => setView('summary')}
      className="cursor-pointer inline-flex items-center gap-1.5 text-sm text-primary min-h-11 -ml-1 px-1 rounded-xl hover:bg-primary/10"
    >
      <Icon name="arrow_back" className="text-lg" />
      Volver a la cita
    </button>
  )

  return (
    <div className="relative min-h-48">
      <AnimatePresence mode="wait">
        {view === 'intake' ? (
          <motion.div
            key="intake"
            variants={slideVariants.intake}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="space-y-4"
          >
            {backButton}
            <div>
              <h3 className="font-headline text-xl text-on-surface">Cuestionario de aptitud</h3>
              <p className="text-sm text-on-surface-variant mt-1">
                {booking?.treatmentName}
                {booking?.clientName ? ` · ${booking.clientName}` : ''}
              </p>
            </div>
            {loading && !booking?.intake ? (
              <p className="text-sm text-on-surface-variant">Cargando cuestionario…</p>
            ) : (
              <IntakeAnswers intake={booking?.intake} />
            )}
            {reviewActions}
          </motion.div>
        ) : view === 'photos' ? (
          <motion.div
            key="photos"
            variants={slideVariants.photos}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="space-y-4"
          >
            {backButton}
            <div>
              <h3 className="font-headline text-xl text-on-surface">Fotos de valoración</h3>
              <p className="text-sm text-on-surface-variant mt-1">
                {booking?.treatmentName}
                {booking?.clientName ? ` · ${booking.clientName}` : ''}
              </p>
            </div>
            {loading && !hasPhoto ? (
              <p className="text-sm text-on-surface-variant">Cargando fotos…</p>
            ) : (
              <AssessmentPhotos photos={booking?.photos} />
            )}
            {reviewActions}
          </motion.div>
        ) : (
          <motion.div
            key="summary"
            variants={slideVariants.summary}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="space-y-4"
          >
            <div>
              <h3 className="font-headline text-xl text-on-surface">
                {booking?.clientName || 'Cita'}
              </h3>
              <p className="text-sm text-on-surface-variant mt-1">
                {booking?.treatmentName || 'Tratamiento'}
                {booking?.treatmentTag ? ` · ${booking.treatmentTag}` : ''}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {pendingReview && (
                <span className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium bg-tertiary-container/50 text-on-surface">
                  En revisión
                </span>
              )}
              {booking?.status && booking.status !== 'pending_review' && (
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${statusClass(
                    booking.status
                  )}`}
                >
                  {bookingStatusLabel(booking.status)}
                </span>
              )}
            </div>

            {booking?.isGroup && booking?.groupMembers?.length > 0 && (
              <div className="rounded-2xl bg-primary/8 border border-primary/15 px-4 py-3 space-y-2">
                <p className="text-sm font-medium text-on-surface inline-flex items-center gap-1.5">
                  <Icon name="group" className="text-base" />
                  Grupo · {booking.groupParticipantCount || booking.groupMembers.length} clientas
                </p>
                {booking.groupMembers.map((member) => (
                  <div
                    key={member.bookingId}
                    className="flex items-start justify-between gap-2 text-sm border-t border-primary/10 first:border-t-0 first:pt-0 pt-2"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-on-surface">{member.clientName}</p>
                      <p className="text-xs text-on-surface-variant">
                        {member.treatmentName}
                        {member.treatmentTag ? ` · ${member.treatmentTag}` : ''}
                      </p>
                      {member.startTime && (
                        <p className="text-xs text-on-surface-variant tabular-nums mt-0.5">
                          {formatStudioTime(new Date(member.startTime))}
                          {member.endTime
                            ? ` – ${formatStudioTime(new Date(member.endTime))}`
                            : ''}
                        </p>
                      )}
                    </div>
                    {member.price != null && (
                      <p className="text-sm text-on-surface shrink-0">{formatEuro(member.price)}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {booking?.isJoint && (
              <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium bg-primary/10 text-primary ml-2">
                <Icon name="group" className="text-sm" />
                Conjunta
              </span>
            )}

            {booking?.jointPartner && (
              <div className="rounded-2xl bg-primary/8 border border-primary/15 px-4 py-3 text-sm text-on-surface">
                <p className="font-medium">
                  {booking.jointRole === 'primary' ? 'Acompañante' : 'Clienta principal'}:{' '}
                  {booking.jointPartner.name}
                </p>
                {booking.jointPartner.treatmentName && (
                  <p className="text-xs text-on-surface-variant mt-1">
                    {booking.jointPartner.treatmentName}
                  </p>
                )}
              </div>
            )}

            {booking?.complimentary && !canMarkComplimentary && (
              <div className="rounded-2xl border border-tertiary/25 bg-tertiary-container/40 px-4 py-3">
                <p className="text-sm font-medium text-on-surface">Cita de amiga (sin cobro)</p>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  No suma a tus ingresos ni a las estadísticas del estudio.
                </p>
              </div>
            )}

            {canMarkComplimentary && (
              <label className="flex items-start gap-3 cursor-pointer select-none rounded-2xl border border-outline-variant/30 bg-surface-container-low/60 px-4 py-3">
                <input
                  type="checkbox"
                  checked={Boolean(booking?.complimentary)}
                  disabled={actionLoading === 'complimentary'}
                  onChange={(e) => handleComplimentaryToggle(e.target.checked)}
                  className="mt-0.5 h-5 w-5 rounded border-outline-variant text-primary focus:ring-primary/30 disabled:opacity-40"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-on-surface">Cita de amiga (sin cobro)</span>
                  <span className="block text-xs text-on-surface-variant mt-0.5 leading-snug">
                    {booking?.source === 'web'
                      ? 'La clienta reservó online, pero puedes marcarla como cita de amiga. No contará en facturación.'
                      : 'Marca si es una amiga o un regalo. No sumará a tus ingresos.'}
                  </span>
                </span>
              </label>
            )}

            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 px-4 py-3.5 space-y-3">
              {start && (
                <InfoRow icon="schedule" label="Horario">
                  <p className="text-base font-medium text-on-surface tabular-nums">
                    {formatStudioTime(start)}
                    {end ? ` – ${formatStudioTime(end)}` : ''}
                  </p>
                  {end && (
                    <p className="text-xs text-on-surface-variant mt-1">
                      Duración · {Math.max(0, Math.round((end - start) / 60000))} min
                    </p>
                  )}
                </InfoRow>
              )}
              {start && (
                <InfoRow icon="calendar_today">
                  <p className="text-xs text-on-surface-variant capitalize">
                    {formatStudioWeekday(start)}
                  </p>
                </InfoRow>
              )}
              {booking?.clientPhone && (
                <InfoRow icon="call">
                  <p className="text-sm text-on-surface">{booking.clientPhone}</p>
                </InfoRow>
              )}
              {booking?.clientEmail && (
                <InfoRow icon="mail">
                  <p className="text-sm text-on-surface break-all">{booking.clientEmail}</p>
                </InfoRow>
              )}
              {priceLabel && (
                <InfoRow icon="payments">
                  <p className="text-sm text-on-surface">{priceLabel}</p>
                </InfoRow>
              )}
              {booking?.source && (
                <InfoRow icon="event">
                  <p className="text-xs text-on-surface-variant">
                    {bookingSourceLabel(booking.source)}
                  </p>
                </InfoRow>
              )}
            </div>

            {reviewNotice && (
              <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                {reviewNotice}
              </p>
            )}

            {google && (
              <div className="flex items-start gap-3 rounded-2xl bg-surface-container-low border border-outline-variant/30 px-4 py-3">
                <Icon name="lock" className="text-on-surface-variant text-lg shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-on-surface">Cita de Google Calendar</p>
                  <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                    Solo lectura aquí. Edítala en Google Calendar.
                  </p>
                </div>
              </div>
            )}

            {!loading &&
              booking?.clientId &&
              Number.isFinite(numericId) &&
              !String(bookingId || '').startsWith('gcal:') && (
                <BookingNotesSection
                  clientId={booking.clientId}
                  bookingId={numericId}
                  notes={booking.notes}
                />
              )}

            {hasIntake && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                onClick={() => setView('intake')}
                className={`cursor-pointer w-full rounded-2xl px-4 py-3.5 min-h-12 text-sm font-medium flex items-center justify-between gap-3 ${
                  booking?.intakeFlagged
                    ? 'bg-error-container text-error'
                    : 'bg-primary text-on-primary'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Icon name="assignment" className="text-lg" />
                  {booking?.intakeFlagged ? 'Revisar cuestionario' : 'Ver cuestionario'}
                </span>
                <Icon name="chevron_right" className="text-lg" />
              </motion.button>
            )}

            {hasPhoto && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                onClick={() => setView('photos')}
                className={`cursor-pointer w-full rounded-2xl px-4 py-3.5 min-h-12 text-sm font-medium flex items-center justify-between gap-3 ${
                  pendingReview
                    ? 'bg-primary text-on-primary'
                    : 'bg-primary/15 text-primary'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Icon name="photo_camera" className="text-lg" />
                  {pendingReview ? 'Revisar fotos' : 'Ver fotos'}
                </span>
                <Icon name="chevron_right" className="text-lg" />
              </motion.button>
            )}

            {manageActions}

            {reviewActions}

            {!loading && !hasIntake && !hasPhoto && !google && !pendingReview && (
              <p className="text-xs text-on-surface-variant">
                Esta cita no incluye cuestionario ni fotos de valoración.
              </p>
            )}

            {error && !fetched && (
              <p className="text-sm text-error">{error}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
