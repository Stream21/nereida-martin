import { AnimatePresence, motion } from 'framer-motion'
import Icon from '../ui/Icon'
import { bookingStatusLabel, formatStudioDateTime } from '../../utils/studioFormat'

export default function PendingReviewsSheet({ open, bookings, loading, error, onClose, onOpenBooking }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-on-surface/35 backdrop-blur-[2px] p-0 sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pending-reviews-title"
            className="relative w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-surface-container-lowest shadow-[0_20px_50px_rgba(67,61,60,0.14)]"
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 sm:px-6 border-b border-outline-variant/20 bg-surface-container-lowest/95 backdrop-blur-sm">
              <div className="min-w-0">
                <h2 id="pending-reviews-title" className="font-headline text-xl text-on-surface">
                  Pendientes de aceptar
                </h2>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Revisa fotos y cuestionario, luego confirma o marca no apta.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer p-2.5 min-h-11 min-w-11 rounded-full hover:bg-surface-container shrink-0"
                aria-label="Cerrar"
              >
                <Icon name="close" />
              </button>
            </div>

            <div className="px-5 py-4 sm:px-6 sm:pb-6 space-y-3">
              {loading && (
                <p className="text-sm text-on-surface-variant">Cargando pendientes…</p>
              )}
              {error && <p className="text-sm text-error">{error}</p>}
              {!loading && !error && bookings.length === 0 && (
                <div className="rounded-2xl bg-surface-container-low px-4 py-5 text-center">
                  <Icon name="notifications" className="text-3xl text-primary" />
                  <p className="text-sm font-medium text-on-surface mt-2">Nada pendiente</p>
                  <p className="text-xs text-on-surface-variant mt-1">
                    Cuando una clienta envíe fotos para valorar, aparecerá aquí.
                  </p>
                </div>
              )}
              {!loading &&
                bookings.map((booking) => (
                  <motion.button
                    key={booking.id}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    onClick={() => onOpenBooking(booking)}
                    className="cursor-pointer w-full text-left rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 min-h-14"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-on-surface truncate">
                          {booking.clientName}
                        </p>
                        <p className="text-xs text-on-surface-variant mt-0.5 truncate">
                          {booking.treatmentName}
                          {booking.treatmentTag ? ` · ${booking.treatmentTag}` : ''}
                        </p>
                        <p className="text-xs text-on-surface-variant mt-1">
                          {formatStudioDateTime(booking.startTime)}
                        </p>
                      </div>
                      <Icon name="chevron_right" className="text-lg text-primary shrink-0 mt-1" />
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium bg-tertiary-container/60 text-on-surface">
                        {booking.status === 'google_overlap'
                          ? 'En revisión · solape'
                          : bookingStatusLabel(booking.status) === 'En revisión'
                            ? 'En revisión'
                            : 'Pendiente de aceptar'}
                      </span>
                      {booking.hasPhoto && (
                        <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium bg-primary/15 text-primary">
                          <Icon name="photo_camera" className="text-sm" />
                          Fotos
                        </span>
                      )}
                      {booking.hasIntake && (
                        <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium bg-primary/15 text-primary">
                          <Icon name={booking.intakeFlagged ? 'warning' : 'assignment'} className="text-sm" />
                          Cuestionario
                        </span>
                      )}
                    </div>
                  </motion.button>
                ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
