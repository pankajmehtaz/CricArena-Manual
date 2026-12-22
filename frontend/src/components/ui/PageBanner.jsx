/**
 * Reusable Stadium Night hero banner shared across top-level listing pages.
 */
export default function PageBanner({
  icon: Icon,
  title,
  subtitle,
  actions,
  children,
}) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-pitch via-brand to-stadium text-white px-6 py-8 shadow-lg">
      {/* Decorative vertical pitch markings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.5) 0 1px, transparent 1px 32px)',
        }}
      />

      {/* Soft amber floodlight glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-amber-400/20 blur-3xl"
      />

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          {Icon && (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur border border-white/15 text-white">
              <Icon className="h-6 w-6" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 text-sm text-emerald-100">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {actions}
          </div>
        )}
      </div>

      {children && (
        <div className="relative mt-6 border-t border-white/15 pt-5">
          {children}
        </div>
      )}
    </section>
  );
}
