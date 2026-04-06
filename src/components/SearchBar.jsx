import { useEffect, useRef } from 'react';
import Card from './Card';

function SearchBar({ isMapsReady, loading, onLocationSelect, value }) {
  const inputRef = useRef(null);
  const autocompleteRef = useRef(null);
  const listenerRef = useRef(null);
  const locationSelectRef = useRef(onLocationSelect);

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

  return (
    <Card interactive={false} className="p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex flex-1 flex-col gap-2">
          <div className="input-shell input-shell-focus flex items-center gap-3 px-4 py-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-blue-100 bg-blue-50 text-blue-700" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35m1.35-5.15a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />
              </svg>
            </span>
            <input
              ref={inputRef}
              type="text"
              autoComplete="off"
              placeholder="Search any property, area, school, hospital..."
              disabled={!isMapsReady}
              className="w-full bg-transparent text-sm font-medium text-gray-900 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:text-gray-400"
            />
          </div>

          <p className="px-1 text-sm text-gray-500">
            Search anywhere and choose a suggestion, or drop a pin directly on the map.
          </p>
        </div>

        <div className="rounded-full bg-gray-100 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">
          {loading ? 'Loading data...' : isMapsReady ? 'Google Places ready' : 'Loading Maps...'}
        </div>
      </div>
    </Card>
  );
}

export default SearchBar;
