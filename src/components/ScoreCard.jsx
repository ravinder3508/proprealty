import Card from './Card';
import Skeleton from './Skeleton';

const colorMap = {
  Low: {
    badge: 'bg-emerald-50 text-emerald-700',
    glow: 'from-emerald-500/12 via-blue-500/8 to-transparent',
  },
  Moderate: {
    badge: 'bg-amber-50 text-amber-700',
    glow: 'from-amber-500/12 via-blue-500/8 to-transparent',
  },
  High: {
    badge: 'bg-rose-50 text-rose-700',
    glow: 'from-rose-500/12 via-blue-500/8 to-transparent',
  },
};

function ScoreCard({ scoreData, loading }) {
  const palette = colorMap[scoreData?.label] || colorMap.Moderate;

  return (
    <Card tone="dark" className="relative overflow-hidden p-5">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(17,24,39,0.98),rgba(3,7,18,0.98))]" />
      <div
        className={`absolute inset-0 bg-gradient-to-br ${palette.glow}`}
        style={{ opacity: 0.95 }}
      />

      <div className="relative">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-200">Property Score</p>
            {loading ? (
              <>
                <Skeleton className="mt-4 h-12 w-24 bg-white/15" />
                <Skeleton className="mt-3 h-5 w-40 bg-white/10" />
              </>
            ) : (
              <div className="mt-4 flex items-end gap-3">
                <span className="text-5xl font-semibold leading-none tracking-tight text-white">
                  {scoreData?.score ?? '--'}
                </span>
                <span className={`rounded-full px-3 py-1 text-sm font-semibold ${palette.badge} ring-1 ring-white/10`}>
                  {`${scoreData?.label || 'Moderate'} traffic`}
                </span>
              </div>
            )}
          </div>

          <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-gray-300 backdrop-blur">
            {loading ? 'Calculating live score...' : 'Live property index'}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-400">
              Traffic Multiplier
            </p>
            {loading ? (
              <Skeleton className="mt-3 h-5 w-28 bg-white/10" />
            ) : (
              <p className="mt-3 text-sm font-semibold text-white">
                x{scoreData?.trafficMultiplier?.toFixed(2) ?? '1.00'}
              </p>
            )}
          </div>

          <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-400">
              Impact
            </p>
            {loading ? (
              <Skeleton className="mt-3 h-5 w-36 bg-white/10" />
            ) : (
              <p className="mt-3 text-sm font-semibold text-white">
                {scoreData?.label || 'Moderate'} traffic impact
              </p>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

export default ScoreCard;
