import Card from './Card';
import Skeleton from './Skeleton';

function CommuteCard({ fromLocation, toLocation, commuteData, loading, error }) {
  const multiplierLabel =
    commuteData?.multiplier && Number.isFinite(commuteData.multiplier)
      ? `${commuteData.multiplier}x slower during peak traffic`
      : 'Peak traffic multiplier unavailable';

  const metrics = [
    { label: 'Best', value: commuteData?.best || 'N/A' },
    { label: 'Average', value: commuteData?.avg || 'N/A' },
    { label: 'Peak', value: commuteData?.peak || 'N/A' },
  ];

  return (
    <Card tone="dark" className="relative overflow-hidden p-5 sm:p-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.34),transparent_32%),linear-gradient(135deg,rgba(17,24,39,0.94),rgba(3,7,18,0.98))]" />

      <div className="relative">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-200">Daily Commute</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">
              {fromLocation?.name || 'Property'} {'->'} {toLocation?.name || 'Office'}
            </h2>
            {loading ? (
              <div className="mt-3 space-y-2">
                <Skeleton className="h-4 w-3/4 bg-white/15" />
                <Skeleton className="h-4 w-1/2 bg-white/10" />
              </div>
            ) : (
              <p className={`mt-2 text-sm ${error ? 'text-rose-300' : 'text-gray-300'}`}>
                {error
                  ? error
                  : commuteData?.distance
                    ? `${commuteData.distance} drive between the selected property and office.`
                    : 'Drive-time summary from property to office.'}
              </p>
            )}
          </div>

          <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-blue-100 backdrop-blur">
            {loading ? 'Traffic multiplier loading...' : multiplierLabel}
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {metrics.map((metric, index) => (
            <div
              key={metric.label}
              className={`rounded-lg border px-4 py-4 ${
                index === 1
                  ? 'border-blue-500/20 bg-blue-500/10'
                  : 'border-white/10 bg-white/5'
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-400">
                {metric.label}
              </p>
              {loading ? (
                <Skeleton className="mt-3 h-8 w-24 bg-white/10" />
              ) : (
                <p className="mt-3 text-2xl font-semibold tracking-tight text-white">
                  {error ? 'N/A' : metric.value}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

export default CommuteCard;
