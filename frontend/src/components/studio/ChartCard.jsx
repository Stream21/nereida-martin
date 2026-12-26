const CHART_COLORS = ['#C45C4A', '#D4A017', '#2F7D6D', '#3F6F99', '#C47B3A', '#7A4E8A', '#5E8A32', '#8C4A3A']

export { CHART_COLORS }

export function ChartCard({ title, subtitle, children, className = '' }) {
  return (
    <div
      className={`bg-surface-container-lowest rounded-3xl p-4 sm:p-5 shadow-[0_4px_24px_rgba(28,25,23,0.06)] border border-outline-variant/30 ${className}`}
    >
      <div className="mb-4">
        <h3 className="font-headline text-lg sm:text-xl text-on-surface">{title}</h3>
        {subtitle && <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}
