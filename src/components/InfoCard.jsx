import Card from './Card';
import Skeleton from './Skeleton';

function formatReviewCount(count) {
  return new Intl.NumberFormat('en-IN').format(count || 0);
}

function InfoCard({
  title,
  titleIcon,
  name,
  subtitle,
  best,
  avg,
  peak,
  rating,
  reviews,
  loading,
  count,
  markerColor,
  items,
  emptyState,
}) {
  const metrics = [
    { label: 'Best', value: best, color: 'bg-emerald-50 text-emerald-700' },
    { label: 'Avg', value: avg, color: 'bg-amber-50 text-amber-700' },
    { label: 'Peak', value: peak, color: 'bg-rose-50 text-rose-700' },
  ];
  const hasItems = Array.isArray(items) && items.length > 0;

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            {titleIcon ? (
              <span
                className="flex h-10 w-10 items-center justify-center rounded-lg border text-lg"
                style={{
                  backgroundColor: `${markerColor || '#94a3b8'}18`,
                  color: markerColor || '#475569',
                }}
                aria-hidden="true"
              >
                {titleIcon}
              </span>
            ) : (
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: markerColor || '#94a3b8' }}
                aria-hidden="true"
              />
            )}

            <div>
              <p className="section-label">Insight Card</p>
              <h3 className="text-lg font-semibold tracking-tight text-gray-900">{title}</h3>
            </div>
          </div>

          {loading ? (
            <>
              <Skeleton className="mt-4 h-4 w-40" />
              <Skeleton className="mt-2 h-5 w-3/4" />
              <Skeleton className="mt-2 h-4 w-1/2" />
            </>
          ) : !hasItems ? (
            <>
              <p className="mt-4 text-sm font-semibold text-gray-900">
                {name || emptyState || `No nearby ${title.toLowerCase()} found`}
              </p>
              <p className="mt-1 text-sm text-gray-500">{subtitle || 'Top result'}</p>
              {typeof rating === 'number' && reviews ? (
                <p className="mt-2 text-sm text-gray-600">
                  {rating.toFixed(1)} rating | {formatReviewCount(reviews)} reviews
                </p>
              ) : null}
            </>
          ) : (
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.22em] text-gray-500">
              {subtitle || 'Curated list'}
            </p>
          )}
        </div>

        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
          {count ? `${count} places` : 'Nearby'}
        </span>
      </div>

      {hasItems ? (
        <div className="mt-4 space-y-2">
          {items.map((item) => (
            <div
              key={item.id || item.title}
              className="rounded-lg border border-gray-200/80 bg-gray-50 px-3 py-3 transition-all duration-200 ease-in-out hover:-translate-y-px hover:bg-white"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900">{item.title}</p>
                  {item.meta ? (
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">
                      {item.meta}
                    </p>
                  ) : null}
                </div>
                {item.badge ? (
                  <span className="rounded-full bg-gray-900 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                    {item.badge}
                  </span>
                ) : null}
              </div>
              {item.detail ? <p className="mt-2 text-sm text-gray-600">{item.detail}</p> : null}
            </div>
          ))}
        </div>
      ) : null}

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {metrics.map((metric) => (
          <div key={metric.label} className="rounded-lg border border-gray-200/80 bg-gray-50 px-3 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
              {metric.label}
            </p>
            <span className={`mt-3 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${metric.color}`}>
              {loading ? 'Loading' : metric.value || 'N/A'}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default InfoCard;
