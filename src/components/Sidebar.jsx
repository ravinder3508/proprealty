import { cn } from '../utils/classes';

const NAV_ICONS = {
  Dashboard: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3.75 4.5h6.75v6.75H3.75V4.5Zm9.75 0h6.75v9.75H13.5V4.5Zm-9.75 9.75h6.75v5.25H3.75v-5.25Zm9.75 3h6.75v2.25H13.5v-2.25Z"
    />
  ),
  'Analyze Property': (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3.75 17.25 9 12l3 3 6.75-8.25M3.75 6.75h4.5M3.75 10.5h3"
    />
  ),
  'Saved Properties': (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="m8.25 7.5 3.75-3.75 3.75 3.75M12 3.75v9.75m-6 1.5h12a1.5 1.5 0 0 1 1.5 1.5v2.25H4.5V16.5A1.5 1.5 0 0 1 6 15Z"
    />
  ),
  Reports: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M6.75 3.75h10.5A1.5 1.5 0 0 1 18.75 5.25v13.5l-3-2.25-3 2.25-3-2.25-3 2.25V5.25a1.5 1.5 0 0 1 1.5-1.5Z"
    />
  ),
  Settings: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M10.5 6h3m-7.5 6h9m-6 6h3m-6.75-9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm12 6a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm-6.75 6a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"
    />
  ),
};

function SidebarIcon({ label }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-5 w-5">
      {NAV_ICONS[label]}
    </svg>
  );
}

function Sidebar({ items, activeItem, onItemSelect, user }) {
  return (
    <aside className="w-full lg:w-72 lg:flex-shrink-0">
      <div className="overflow-hidden rounded-[20px] bg-gray-950 p-5 text-gray-400 shadow-sm lg:sticky lg:top-6 lg:min-h-[calc(100vh-3rem)] lg:p-6">
        <div>
          <div className="inline-flex rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-blue-200">
            PropReality
          </div>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-white">Operations</h2>
          <p className="mt-2 text-sm text-gray-400">
            Mock navigation for your property intelligence workspace.
          </p>
        </div>

        <nav className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {items.map((item) => {
            const isActive = item.label === activeItem;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onItemSelect?.(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'group flex items-center gap-3 rounded-xl border border-transparent px-4 py-3 text-left transition-all duration-200 ease-in-out',
                  isActive
                    ? 'bg-gray-800 text-white shadow-[0_0_0_1px_rgba(37,99,235,0.22)]'
                    : 'bg-white/[0.03] text-gray-400 hover:bg-white/[0.06] hover:text-white',
                )}
              >
                <span
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-lg border transition-all duration-200',
                    isActive
                      ? 'border-blue-500/20 bg-blue-500/10 text-blue-100'
                      : 'border-white/10 bg-white/[0.04] text-gray-400 group-hover:text-white',
                  )}
                >
                  <SidebarIcon label={item.label} />
                </span>

                <div>
                  <p className="text-sm font-semibold">{item.label}</p>
                  <p className={cn('mt-1 text-xs', isActive ? 'text-gray-300' : 'text-gray-500')}>
                    {item.description}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="mt-8 rounded-xl border border-white/10 bg-white/[0.04] p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-200">Mock User</p>
          <p className="mt-3 text-lg font-semibold text-white">{user.name}</p>
          <p className="mt-1 text-sm text-gray-400">{user.role}</p>
          <p className="mt-3 text-xs leading-5 text-gray-500">
            Navigation is UI-only for now, so the layout feels production-ready before auth is added.
          </p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
