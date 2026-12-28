import Icon from '../ui/Icon'
import StudioLogo from './StudioLogo'

const TABS = [
  { id: 'overview', label: 'Resumen', icon: 'dashboard' },
  { id: 'agenda', label: 'Agenda', icon: 'calendar_month' },
  { id: 'clients', label: 'Clientes', icon: 'group' },
  { id: 'services', label: 'Servicios', icon: 'spa' },
  { id: 'settings', label: 'Ajustes', icon: 'settings' },
]

function PendingBell({ count, onClick }) {
  const pending = Number(count) || 0
  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer relative min-h-11 min-w-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low"
      aria-label={pending > 0 ? `${pending} citas pendientes de aceptar` : 'Citas pendientes de aceptar'}
    >
      <Icon name="notifications" className="text-xl" filled={pending > 0} />
      {pending > 0 && (
        <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-primary text-on-primary text-[10px] font-semibold grid place-items-center">
          {pending > 9 ? '9+' : pending}
        </span>
      )}
    </button>
  )
}

export default function StudioLayout({
  activeTab,
  onTabChange,
  onLogout,
  pendingCount = 0,
  onOpenPending,
  children,
}) {
  const agendaFlush = activeTab === 'agenda'

  return (
    <div className="min-h-svh flex flex-col bg-background">
      {/* ——— Desktop header ——— */}
      <header className="hidden md:block sticky top-0 z-30 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant/40 shrink-0">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-4">
          <StudioLogo variant="header" />

          <nav className="flex-1 flex justify-center gap-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`cursor-pointer rounded-2xl px-4 py-2 text-sm flex items-center gap-1.5 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <Icon name={tab.icon} className="text-base" filled={activeTab === tab.id} />
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-1 shrink-0">
            <PendingBell count={pendingCount} onClick={onOpenPending} />
            <button
              type="button"
              onClick={onLogout}
              className="cursor-pointer text-sm text-on-surface-variant hover:text-on-surface flex items-center gap-1 shrink-0 min-h-11"
            >
              <Icon name="logout" className="text-base" />
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* ——— Mobile: compact top bar (nav lives at bottom) ——— */}
      <header className="md:hidden sticky top-0 z-30 shrink-0 h-12 px-3 flex items-center justify-between bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant/30">
        <StudioLogo variant="header" />
        <div className="flex items-center">
          <PendingBell count={pendingCount} onClick={onOpenPending} />
          <button
            type="button"
            onClick={onLogout}
            className="cursor-pointer min-h-11 min-w-11 flex items-center justify-center text-on-surface-variant rounded-full active:bg-surface-container"
            aria-label="Salir"
          >
            <Icon name="logout" className="text-xl" />
          </button>
        </div>
      </header>

      <main
        className={
          agendaFlush
            ? 'flex-1 min-h-0 flex flex-col overflow-hidden max-w-7xl mx-auto w-full px-0 pt-0 pb-[calc(3.75rem+env(safe-area-inset-bottom,0px))] md:px-4 md:py-5 md:pb-5'
            : 'flex-1 min-h-0 overflow-y-auto max-w-7xl mx-auto w-full px-3 py-3 pb-[calc(4.25rem+env(safe-area-inset-bottom,0px))] md:px-4 md:py-5 md:pb-5'
        }
      >
        {children}
      </main>

      {/* ——— Mobile bottom tab bar ——— */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-container-lowest/95 backdrop-blur-md border-t border-outline-variant/40 pb-[env(safe-area-inset-bottom,0px)]"
        aria-label="Secciones del estudio"
      >
        <div className="grid grid-cols-5 h-[3.75rem]">
          {TABS.map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`cursor-pointer flex flex-col items-center justify-center gap-0.5 min-h-[3rem] touch-manipulation ${
                  active ? 'text-primary' : 'text-on-surface-variant'
                }`}
              >
                <Icon name={tab.icon} className="text-[1.35rem]" filled={active} />
                <span className={`text-[11px] leading-none ${active ? 'font-semibold' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
