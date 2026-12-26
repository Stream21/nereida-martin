import { useState, useRef, useCallback, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate, useSearchParams } from 'react-router-dom'
import useScrollReveal from '../../hooks/useScrollReveal'
import Icon from '../ui/Icon'

const API_URL = import.meta.env.VITE_API_URL || ''

const CATEGORY_META = [
  { id: 'cejas', label: 'Cejas', icon: 'visibility' },
  { id: 'pestanas', label: 'Pestañas', icon: 'remove_red_eye' },
  { id: 'rostro', label: 'Cuidado de la piel', icon: 'spa' },
  { id: 'depilacion', label: 'Depilación facial', icon: 'content_cut' },
  { id: 'smile', label: 'Tendencias', icon: 'diamond' },
  { id: 'general', label: 'Otros', icon: 'spa' },
]

const PERFILADO_IDS = new Set(['brow-design-primera', 'brow-design-seguimiento'])

const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
}

function buildShowcaseItems(treatments) {
  const items = []
  let perfiladoAdded = false

  for (const treatment of treatments) {
    if (PERFILADO_IDS.has(treatment.id)) {
      if (perfiladoAdded) continue
      const primera = treatments.find((item) => item.id === 'brow-design-primera')
      const seguimiento = treatments.find((item) => item.id === 'brow-design-seguimiento')
      const source = primera || seguimiento || treatment
      items.push({
        key: 'perfilado',
        category: 'cejas',
        name: 'Perfilado',
        tag: 'Primera vez o mantenimiento',
        duration: source.duration,
        description:
          primera?.description
          || source.description
          || 'El punto de partida para transformar tu mirada. Si es tu primera visita, reservamos Perfilado primera vez; si ya constas en el estudio, te asignamos mantenimiento automáticamente.',
        bookingIntent: 'perfilado',
      })
      perfiladoAdded = true
      continue
    }

    items.push({
      key: treatment.id,
      category: treatment.category,
      name: treatment.name,
      tag: treatment.tag,
      duration: treatment.duration,
      description: treatment.description,
      bookingId: treatment.id,
      requestOnly: Boolean(treatment.requestOnly),
      isMicro: treatment.id === 'micropigmentacion-soft-pixel',
    })
  }

  return items
}

function TreatmentCard({ treatment, onBook, onRequest }) {
  const [open, setOpen] = useState(false)
  const isRequestOnly = treatment.requestOnly
  const ctaLabel = isRequestOnly ? 'Solicitar' : 'Reservar'
  const ctaFullLabel = isRequestOnly ? 'Solicitar cita' : 'Reservar cita'
  const handleCta = () => {
    if (isRequestOnly) onRequest?.()
    else onBook(treatment)
  }

  return (
    <motion.div
      layout
      variants={itemVariants}
      className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 overflow-hidden hover:border-primary/20 transition-colors"
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-6 py-5 flex items-center justify-between text-left"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h4 className="font-headline text-base font-bold text-on-surface">{treatment.name}</h4>
            {treatment.tag && (
              <span className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full font-label whitespace-nowrap">
                {treatment.tag}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            {treatment.duration && (
              <div className="flex items-center gap-2">
                <Icon name="schedule" className="text-sm text-on-surface-variant" />
                <span className="text-sm text-on-surface-variant">{treatment.duration}</span>
              </div>
            )}
            {(treatment.bookingId || treatment.bookingIntent) && (
              <motion.span
                whileTap={{ scale: 0.97 }}
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation()
                  handleCta()
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    e.stopPropagation()
                    handleCta()
                  }
                }}
                className="inline-flex items-center gap-1 text-xs font-label font-bold tracking-wide uppercase text-primary hover:text-primary/80 transition-colors"
              >
                {ctaLabel}
                <Icon name="arrow_forward" className="text-sm" />
              </motion.span>
            )}
          </div>
        </div>
        <Icon
          name={open ? 'expand_less' : 'expand_more'}
          className="text-primary shrink-0 ml-4"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-6 space-y-4 border-t border-outline-variant/10 pt-4">
              <p className="text-sm text-on-surface-variant leading-relaxed">
                {treatment.description || 'Te asesoraré para confirmar si este tratamiento encaja contigo.'}
              </p>

              {(treatment.bookingId || treatment.bookingIntent) && (
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={handleCta}
                  className="w-full flex items-center justify-center gap-2 coral-gradient text-white rounded-2xl py-3.5 font-label text-xs tracking-widest uppercase font-bold editorial-shadow"
                >
                  <span>{ctaFullLabel}</span>
                  <Icon name={isRequestOnly ? 'mail' : 'calendar_month'} className="text-base" />
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function TreatmentsGrid() {
  const [searchParams] = useSearchParams()
  const initialCat = searchParams.get('cat')
  const [activeTab, setActiveTab] = useState(initialCat || 'cejas')
  const { ref, isInView } = useScrollReveal()
  const navigate = useNavigate()
  const tabsRef = useRef(null)
  const microNoticeRef = useRef(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)
  const [catalog, setCatalog] = useState([])
  const [popular, setPopular] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const showcaseItems = useMemo(() => buildShowcaseItems(catalog), [catalog])
  const categories = useMemo(
    () => CATEGORY_META.filter((cat) => showcaseItems.some((item) => item.category === cat.id)),
    [showcaseItems]
  )
  const resolvedTab = categories.some((cat) => cat.id === activeTab)
    ? activeTab
    : (categories[0]?.id || activeTab)
  const activeData = showcaseItems.filter((item) => item.category === resolvedTab)
  const hasMicro = activeData.some((item) => item.isMicro)

  useEffect(() => {
    let cancelled = false

    Promise.all([
      fetch(`${API_URL}/api/treatments/showcase`).then(async (res) => {
        if (!res.ok) throw new Error('showcase')
        const data = await res.json()
        if (!Array.isArray(data)) throw new Error('showcase')
        return data
      }),
      fetch(`${API_URL}/api/treatments/popular?limit=3`)
        .then(async (res) => {
          if (!res.ok) return []
          const data = await res.json()
          return Array.isArray(data.treatments) ? data.treatments : []
        })
        .catch(() => []),
    ])
      .then(([treatments, popularTreatments]) => {
        if (cancelled) return
        setCatalog(treatments)
        setPopular(popularTreatments)
      })
      .catch(() => {
        if (cancelled) return
        setCatalog([])
        setPopular([])
        setError('No se pudieron cargar los tratamientos. Inténtalo de nuevo en unos minutos.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const checkScroll = useCallback(() => {
    const el = tabsRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 4)
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4)
  }, [])

  useEffect(() => {
    const el = tabsRef.current
    if (!el) return
    checkScroll()
    el.addEventListener('scroll', checkScroll, { passive: true })
    window.addEventListener('resize', checkScroll)
    return () => {
      el.removeEventListener('scroll', checkScroll)
      window.removeEventListener('resize', checkScroll)
    }
  }, [checkScroll, categories.length])

  const scrollToTab = useCallback((catId) => {
    setActiveTab(catId)
    const container = tabsRef.current
    const activeBtn = container?.querySelector(`[data-cat="${catId}"]`)
    if (activeBtn && container) {
      const offset = activeBtn.offsetLeft - container.offsetWidth / 2 + activeBtn.offsetWidth / 2
      container.scrollTo({ left: offset, behavior: 'smooth' })
    }
  }, [])

  useEffect(() => {
    const cat = searchParams.get('cat')
    const focus = searchParams.get('focus')
    if (cat && categories.some((item) => item.id === cat)) {
      scrollToTab(cat)
    }
    if (focus === 'micro') {
      const t = window.setTimeout(() => {
        microNoticeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 350)
      return () => window.clearTimeout(t)
    }
    return undefined
  }, [searchParams, scrollToTab, categories])

  const handleBookTreatment = useCallback((treatment) => {
    if (treatment.bookingIntent) {
      navigate(`/reservar?intent=${encodeURIComponent(treatment.bookingIntent)}`)
      return
    }
    navigate(`/reservar?treatment=${treatment.bookingId}`)
  }, [navigate])

  const handleRequestMicro = useCallback(() => {
    navigate('/solicitar-micro')
  }, [navigate])

  const handlePopularClick = useCallback((item) => {
    if (item.category) scrollToTab(item.category)
  }, [scrollToTab])

  return (
    <section id="treatments" className="py-24 px-6 scroll-mt-24">
      <div className="max-w-5xl mx-auto">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-6"
        >
          <span className="font-label text-xs tracking-[0.3em] uppercase text-primary font-bold mb-4 block">
            Servicios
          </span>
          <h2 className="font-headline text-4xl md:text-5xl text-on-surface mb-4">
            Tratamientos
          </h2>
          <p className="font-body text-on-surface-variant max-w-xl mx-auto text-base">
            Cada tratamiento está pensado para adaptarse a ti, a tu piel y a tus necesidades.
            Si es tu primera vez, no te preocupes, te asesoraré para elegir lo que mejor encaje contigo.
          </p>
        </motion.div>

        {popular.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 rounded-3xl bg-surface-container-low px-4 py-4 sm:px-5"
          >
            <p className="text-center text-[10px] font-label font-bold tracking-[0.25em] uppercase text-primary mb-3">
              Los más reservados
            </p>
            <motion.div
              className="flex flex-wrap justify-center gap-2"
              variants={listVariants}
              initial="hidden"
              animate="visible"
            >
              {popular.map((item, index) => (
                <motion.button
                  key={item.id}
                  type="button"
                  variants={itemVariants}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handlePopularClick(item)}
                  className="inline-flex items-center gap-2 rounded-full bg-surface-container-lowest px-3.5 py-2 text-sm text-on-surface border border-outline-variant/20"
                >
                  <span className="text-xs font-bold text-primary">{index + 1}</span>
                  {item.name}
                </motion.button>
              ))}
            </motion.div>
          </motion.div>
        )}

        {loading ? (
          <p className="text-center text-sm text-on-surface-variant py-10">Cargando tratamientos…</p>
        ) : error ? (
          <p className="text-center text-sm text-error py-10">{error}</p>
        ) : (
          <>
            <div className="relative mb-10">
              {canScrollLeft && (
                <div className="absolute left-0 top-0 bottom-0 w-8 bg-linear-to-r from-background to-transparent z-10 pointer-events-none md:hidden" />
              )}
              {canScrollRight && (
                <div className="absolute right-0 top-0 bottom-0 w-8 bg-linear-to-l from-background to-transparent z-10 pointer-events-none md:hidden" />
              )}
              <div
                ref={tabsRef}
                className="flex gap-2 overflow-x-auto no-scrollbar pb-2 snap-x snap-mandatory scroll-px-1 justify-start md:justify-center"
              >
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    data-cat={cat.id}
                    onClick={() => scrollToTab(cat.id)}
                    className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-label font-bold whitespace-nowrap transition-all shrink-0 snap-start ${
                      resolvedTab === cat.id
                        ? 'bg-primary text-white editorial-shadow'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    <Icon name={cat.icon} className="text-sm" />
                    {cat.label}
                  </button>
                ))}
                <div className="shrink-0 w-4 md:hidden" aria-hidden="true" />
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={resolvedTab}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <motion.div
                  className="space-y-3"
                  variants={listVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {activeData.map((treatment) => (
                    <TreatmentCard
                      key={treatment.key}
                      treatment={treatment}
                      onBook={handleBookTreatment}
                      onRequest={handleRequestMicro}
                    />
                  ))}
                </motion.div>

                {hasMicro && (
                  <div
                    ref={microNoticeRef}
                    className="mt-6 bg-primary/5 rounded-2xl p-6 border border-primary/10"
                  >
                    <div className="flex items-start gap-3">
                      <Icon name="info" className="text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-bold text-on-surface mb-1">Información importante</p>
                        <p className="text-sm text-on-surface-variant">
                          La micropigmentación no se reserva online: solicítala y Nereida te agendará
                          cuando más os convenga. El resultado final se perfecciona en una sesión de
                          retoque.
                        </p>
                        <button
                          onClick={handleRequestMicro}
                          className="mt-3 text-sm font-bold text-primary hover:underline"
                        >
                          Solicitar micropigmentación
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </>
        )}
      </div>
    </section>
  )
}
