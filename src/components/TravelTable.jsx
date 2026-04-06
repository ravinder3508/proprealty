import Card from './Card';
import Skeleton from './Skeleton';

function formatReviewCount(count) {
  return new Intl.NumberFormat('en-IN').format(count || 0);
}

function TravelTable({ rows, loading, error }) {
  return (
    <Card interactive={false} className="p-4">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="section-label">Amenities Table</p>
          <h2 className="text-lg font-semibold tracking-tight text-gray-900">Top City Amenities</h2>
          <p className="text-sm text-gray-500">
            Filtered to landmark amenities developers actually mention, not small local businesses.
          </p>
        </div>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">
          {rows.length} rows
        </span>
      </div>

      {error ? (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-lg border border-gray-200/80">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left">
            <thead>
              <tr className="bg-gray-50 text-xs uppercase tracking-[0.18em] text-gray-500">
                <th className="px-3 py-3 font-semibold">Category</th>
                <th className="px-3 py-3 font-semibold">Place</th>
                <th className="px-3 py-3 font-semibold">Rating</th>
                <th className="px-3 py-3 font-semibold">Reviews</th>
                <th className="px-3 py-3 font-semibold">Distance</th>
                <th className="px-3 py-3 font-semibold">Best</th>
                <th className="px-3 py-3 font-semibold">Avg</th>
                <th className="px-3 py-3 font-semibold">Peak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {loading ? (
                Array.from({ length: 4 }).map((_, rowIndex) => (
                  <tr key={rowIndex}>
                    {Array.from({ length: 8 }).map((_, cellIndex) => (
                      <td key={`${rowIndex}-${cellIndex}`} className="px-3 py-4">
                        <Skeleton className="h-4 w-full max-w-[112px]" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : rows.length ? (
                rows.map((row) => (
                  <tr key={row.id} className="text-sm text-gray-700 transition-colors duration-150 hover:bg-gray-50">
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: row.markerColor || '#94a3b8' }}
                          aria-hidden="true"
                        />
                        <span className="font-medium text-gray-700">{row.category}</span>
                      </div>
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex flex-col gap-1">
                        <span className="font-medium text-gray-900">{row.name}</span>
                        <span className="text-xs uppercase tracking-[0.18em] text-gray-500">
                          {row.typeLabel}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-4 font-medium text-gray-700">
                      {typeof row.rating === 'number' && row.rating ? row.rating.toFixed(1) : 'N/A'}
                    </td>
                    <td className="px-3 py-4 text-gray-600">
                      {row.reviews ? formatReviewCount(row.reviews) : 'N/A'}
                    </td>
                    <td className="px-3 py-4">{row.distance || 'N/A'}</td>
                    <td className="px-3 py-4 text-emerald-600">{row.best || 'N/A'}</td>
                    <td className="px-3 py-4 text-amber-600">{row.avg || 'N/A'}</td>
                    <td className="px-3 py-4 text-rose-600">{row.peak || 'N/A'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="px-3 py-10 text-center">
                    <p className="text-sm font-semibold text-gray-900">Select a location to see insights.</p>
                    <p className="mt-1 text-sm text-gray-500">
                      Landmark amenities and travel windows will appear here once analysis is available.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
}

export default TravelTable;
