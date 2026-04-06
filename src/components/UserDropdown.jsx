import { cn } from '../utils/classes';

function UserDropdown({ isOpen, items, user, onSelect }) {
  return (
    <div
      className={cn(
        'absolute right-0 top-[calc(100%+0.75rem)] z-30 w-56 origin-top-right rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-200 ease-in-out',
        isOpen
          ? 'translate-y-0 scale-100 opacity-100'
          : 'pointer-events-none -translate-y-2 scale-95 opacity-0',
      )}
    >
      <div className="border-b border-gray-100 px-4 py-3">
        <p className="text-sm font-semibold text-gray-900">{user.name}</p>
        <p className="mt-1 text-xs uppercase tracking-[0.2em] text-gray-500">{user.role}</p>
      </div>

      <div className="py-2">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect?.(item.id)}
            className="w-full px-4 py-2.5 text-left text-sm text-gray-600 transition-all duration-150 ease-in-out hover:bg-gray-50 hover:text-gray-900"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default UserDropdown;
