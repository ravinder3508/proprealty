import { useEffect, useRef } from 'react';

const themeMap = {
  blue: {
    badge: 'bg-sky-100 text-sky-700',
    border: 'border-sky-200',
    focus: 'focus-within:border-sky-500 focus-within:ring-sky-100',
    label: 'text-sky-700',
  },
  rose: {
    badge: 'bg-rose-100 text-rose-700',
    border: 'border-rose-200',
    focus: 'focus-within:border-rose-500 focus-within:ring-rose-100',
    label: 'text-rose-700',
  },
};

function LocationInput({
  label,
  helperText,
  placeholder,
  value,
  isMapsReady,
  theme = 'blue',
  onLocationSelect,
  onClear,
}) {
  const inputRef = useRef(null);
  const autocompleteRef = useRef(null);
  const listenerRef = useRef(null);
  const locationSelectRef = useRef(onLocationSelect);
  const palette = themeMap[theme] || themeMap.blue;

  useEffect(() => {
    locationSelectRef.current = onLocationSelect;
  }, [onLocationSelect]);

  useEffect(() => {
    if (!inputRef.current) {
      return;
    }

    if (document.activeElement !== inputRef.current) {
      inputRef.current.value = value ?? '';
    }
  }, [value]);

  useEffect(() => {
    let isActive = true;

    async function setupAutocomplete() {
      if (!isMapsReady || !inputRef.current || autocompleteRef.current || !window.google?.maps) {
        return;
      }

      const { Autocomplete } = await window.google.maps.importLibrary('places');

      if (!isActive || !inputRef.current) {
        return;
      }

      const autocomplete = new Autocomplete(inputRef.current, {
        fields: ['formatted_address', 'geometry', 'name'],
        componentRestrictions: { country: 'in' },
        strictBounds: false,
      });

      autocompleteRef.current = autocomplete;
      listenerRef.current = autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        const lat = place.geometry?.location?.lat?.();
        const lng = place.geometry?.location?.lng?.();

        if (typeof lat !== 'number' || typeof lng !== 'number') {
          return;
        }

        if (inputRef.current) {
          inputRef.current.value = place.formatted_address || place.name || '';
        }

        locationSelectRef.current?.({
          lat,
          lng,
          name: place.formatted_address || place.name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        });
      });
    }

    setupAutocomplete().catch(() => {
      autocompleteRef.current = null;
    });

    return () => {
      isActive = false;
      listenerRef.current?.remove?.();
      listenerRef.current = null;
      autocompleteRef.current = null;
    };
  }, [isMapsReady]);

  function handleClear() {
    if (inputRef.current) {
      inputRef.current.value = '';
    }

    onClear?.();
  }

  return (
    <section className={`rounded-3xl border bg-white/95 p-4 shadow-lg backdrop-blur ${palette.border}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">{label}</p>
          <p className="mt-1 text-sm text-slate-500">{helperText}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${palette.badge}`}>
            India only
          </span>
          {value && onClear ? (
            <button
              type="button"
              onClick={handleClear}
              className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-500 transition hover:border-slate-300 hover:text-slate-700"
            >
              Clear
            </button>
          ) : null}
        </div>
      </div>

      <div
        className={`mt-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 ring-2 ring-transparent transition ${palette.focus}`}
      >
        <span className={`rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] shadow-sm ${palette.label}`}>
          {label}
        </span>
        <input
          ref={inputRef}
          type="text"
          autoComplete="off"
          placeholder={placeholder}
          disabled={!isMapsReady}
          className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:text-slate-400"
        />
      </div>
    </section>
  );
}

export default LocationInput;
