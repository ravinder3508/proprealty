import { useEffect, useMemo, useRef, useState } from 'react';
import UserDropdown from './UserDropdown';
import { cn } from '../utils/classes';

const DROPDOWN_ITEMS = [
  { id: 'profile', label: 'Profile' },
  { id: 'saved-properties', label: 'Saved Properties' },
  { id: 'settings', label: 'Settings' },
  { id: 'logout', label: 'Logout' },
];

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 1-5.714 0M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 17a3 3 0 0 0 6 0" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path strokeLinecap="round" strokeLinejoin="round" d="m12 3 1.9 4.85L19 9.75l-4.15 1.55L13 16.15l-1.85-4.85L7 9.75l5.1-1.9L12 3Z" />
    </svg>
  );
}

function ChevronDownIcon({ isOpen }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      className={cn('h-4 w-4 text-gray-400 transition-all duration-200', isOpen && 'rotate-180')}
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function Header({ user, activeItem, onMenuSelect }) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const initials = useMemo(
    () =>
      user.name
        .split(' ')
        .map((part) => part.charAt(0))
        .join('')
        .slice(0, 2)
        .toUpperCase(),
    [user.name],
  );

  useEffect(() => {
    function handleOutsideClick(event) {
      if (!dropdownRef.current?.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, []);

  function handleMenuClick(itemId) {
    onMenuSelect?.(itemId);
    setIsDropdownOpen(false);
  }

  return (
    <header className="sticky top-4 z-20 overflow-visible rounded-xl border border-gray-200/80 bg-white/85 backdrop-blur-xl">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="border-b border-gray-200/80 px-4 py-4 sm:px-5 lg:flex lg:flex-1 lg:items-center lg:justify-between lg:gap-5 lg:border-b-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-blue-700">
                Workspace
              </span>
              <span className="rounded-full bg-gray-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-gray-500">
                {activeItem}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
              Property Intelligence Suite
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Review commute risk, landmark access, and saved analysis views in a polished SaaS shell.
            </p>
          </div>

          <div className="mt-4 hidden min-w-[220px] rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 lg:block">
            <div className="flex items-center gap-2 text-blue-700">
              <SparkIcon />
              <span className="text-xs font-semibold uppercase tracking-[0.24em]">Live Insights</span>
            </div>
            <p className="mt-2 text-sm font-semibold text-gray-900">Maps, commute, and landmark data stay synced in one view.</p>
          </div>
        </div>

        <div className="flex items-center gap-3 px-4 pb-4 sm:px-5 sm:pb-5 lg:px-5 lg:pb-0">
          <button
            type="button"
            aria-label="Notifications"
            className="relative rounded-lg border border-gray-200 bg-white p-3 text-gray-500 transition-all duration-150 ease-in-out hover:scale-[1.01] hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900"
          >
            <BellIcon />
            <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-blue-600 ring-2 ring-white" />
          </button>

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownOpen((current) => !current)}
              className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2 transition-all duration-150 ease-in-out hover:scale-[1.01] hover:border-gray-300 hover:bg-gray-50"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[linear-gradient(135deg,#111827_0%,#2563eb_100%)] text-sm font-semibold text-white">
                {initials}
              </div>

              <div className="hidden text-left sm:block">
                <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                <p className="text-xs uppercase tracking-[0.18em] text-gray-500">{user.role}</p>
              </div>

              <ChevronDownIcon isOpen={isDropdownOpen} />
            </button>

            <UserDropdown
              isOpen={isDropdownOpen}
              items={DROPDOWN_ITEMS}
              user={user}
              onSelect={handleMenuClick}
            />
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
