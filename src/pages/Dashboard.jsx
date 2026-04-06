import { useEffect, useRef, useState } from 'react';
import { useJsApiLoader } from '@react-google-maps/api';
import CommuteCard from '../components/CommuteCard';
import InfoCard from '../components/InfoCard';
import LocationInput from '../components/LocationInput';
import MapView from '../components/MapView';
import ScoreCard from '../components/ScoreCard';
import TravelTable from '../components/TravelTable';
import { getNearestAirports } from '../data/airports';
import { getCommuteTime, getNearbyPlaces, getTravelTimes } from '../services/googleApi';
import { calculateScore } from '../utils/scoreCalculator';

const GOOGLE_LIBRARIES = ['places'];
const AIRPORT_CATEGORY = {
  id: 'airports',
  category: 'Airports',
  markerColor: '#2563eb',
  pinLabel: 'A',
};
const MUMBAI = {
  lat: 19.076,
  lng: 72.8777,
  name: 'Mumbai, Maharashtra, India',
  address: 'Mumbai, Maharashtra, India',
};

function getFallbackLocationLabel(lat, lng) {
  return `Dropped pin (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
}

function getNextDeparture(hour) {
  const now = new Date();
  const departure = new Date(now);

  departure.setHours(hour, 0, 0, 0);

  if (departure <= now) {
    departure.setDate(departure.getDate() + 1);
  }

  return departure;
}

function normalizeLocation(location) {
  const fallbackName = getFallbackLocationLabel(location.lat, location.lng);

  return {
    lat: location.lat,
    lng: location.lng,
    name: location.name || location.address || fallbackName,
    address: location.address || location.name || fallbackName,
  };
}

function getLocationCacheKey(location) {
  return `${location.lat.toFixed(5)},${location.lng.toFixed(5)}`;
}

function getCommuteCacheKey(from, to) {
  return `${getLocationCacheKey(from)}::${getLocationCacheKey(to)}`;
}

function formatDistanceKm(distanceKm) {
  return typeof distanceKm === 'number' ? `${distanceKm.toFixed(1)} km` : 'Distance unavailable';
}

function buildAirportPlaces(airports) {
  return airports.map((airport) => ({
    id: `airport-${airport.code}`,
    name: airport.name,
    code: airport.code,
    city: airport.city,
    address: airport.city,
    category: AIRPORT_CATEGORY.category,
    categoryId: AIRPORT_CATEGORY.id,
    markerColor: AIRPORT_CATEGORY.markerColor,
    pinLabel: AIRPORT_CATEGORY.pinLabel,
    primaryType: 'airport',
    typeLabel: `${airport.code} • ${airport.city}`,
    lat: airport.lat,
    lng: airport.lng,
    distanceKm: airport.distance,
    distanceLabel: formatDistanceKm(airport.distance),
    rating: null,
    reviews: null,
    isAirport: true,
  }));
}

function buildTravelRows(places, bestTimes, avgTimes, peakTimes) {
  return places.map((place, index) => {
    const best = bestTimes[index];
    const avg = avgTimes[index];
    const peak = peakTimes[index];

    return {
      ...place,
      distance: avg?.distance || best?.distance || peak?.distance || place.distanceLabel || 'N/A',
      best: best?.durationInTraffic || best?.duration || 'N/A',
      avg: avg?.durationInTraffic || avg?.duration || 'N/A',
      peak: peak?.durationInTraffic || peak?.duration || 'N/A',
      distanceValue: avg?.distanceValue ?? best?.distanceValue ?? peak?.distanceValue ?? null,
      bestValue: best?.trafficValue ?? best?.durationValue ?? null,
      avgValue: avg?.trafficValue ?? avg?.durationValue ?? null,
      peakValue: peak?.trafficValue ?? peak?.durationValue ?? null,
    };
  });
}

function getCategoryHighlights(nearbyCategories, rows) {
  const rowsById = new Map(rows.map((row) => [row.id, row]));

  return nearbyCategories.map((categoryGroup) => {
    const topPlace = categoryGroup.places[0];

    return {
      ...categoryGroup,
      highlight: topPlace ? { ...topPlace, ...(rowsById.get(topPlace.id) || {}) } : undefined,
    };
  });
}

function getAirportHighlight(rows) {
  return rows.find((row) => row.categoryId === AIRPORT_CATEGORY.id);
}

function Dashboard() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const hasApiKey = Boolean(apiKey && apiKey !== 'your_api_key_here');
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'propreality-google-maps',
    googleMapsApiKey: hasApiKey ? apiKey : 'missing-key',
    libraries: GOOGLE_LIBRARIES,
  });

  const airportCacheRef = useRef(new Map());
  const amenityCacheRef = useRef(new Map());
  const commuteCacheRef = useRef(new Map());
  const amenityRequestIdRef = useRef(0);
  const commuteRequestIdRef = useRef(0);
  const [fromLocation, setFromLocation] = useState(MUMBAI);
  const [toLocation, setToLocation] = useState(null);
  const [airports, setAirports] = useState(() => getNearestAirports(MUMBAI.lat, MUMBAI.lng));
  const [nearbyCategories, setNearbyCategories] = useState([]);
  const [travelData, setTravelData] = useState([]);
  const [commuteData, setCommuteData] = useState(null);
  const [amenityLoading, setAmenityLoading] = useState(false);
  const [commuteLoading, setCommuteLoading] = useState(false);
  const [amenityError, setAmenityError] = useState('');
  const [commuteError, setCommuteError] = useState('');

  async function reverseGeocodeLocation(lat, lng) {
    if (!window.google?.maps?.importLibrary) {
      return getFallbackLocationLabel(lat, lng);
    }

    const { Geocoder } = await window.google.maps.importLibrary('geocoding');
    const geocoder = new Geocoder();
    const response = await geocoder.geocode({
      location: { lat, lng },
    });

    return response.results?.[0]?.formatted_address || getFallbackLocationLabel(lat, lng);
  }

  async function applyLocationUpdate(location, setter) {
    const nextLocation = normalizeLocation(location);

    setter(nextLocation);

    if (location.name || location.address || !isLoaded) {
      return;
    }

    try {
      const resolvedName = await reverseGeocodeLocation(location.lat, location.lng);

      setter((currentLocation) => {
        if (
          !currentLocation ||
          currentLocation.lat !== location.lat ||
          currentLocation.lng !== location.lng
        ) {
          return currentLocation;
        }

        return {
          ...currentLocation,
          name: resolvedName,
          address: resolvedName,
        };
      });
    } catch {
      // Keep the dropped-pin fallback label if reverse geocoding fails.
    }
  }

  function handleFromLocationSelect(location) {
    applyLocationUpdate(location, setFromLocation);
  }

  function handleToLocationSelect(location) {
    applyLocationUpdate(location, setToLocation);
  }

  function handleToClear() {
    setToLocation(null);
    setCommuteData(null);
    setCommuteError('');
    setCommuteLoading(false);
  }

  function getAirportsForLocation(location) {
    if (!location) {
      return [];
    }

    const cacheKey = getLocationCacheKey(location);
    const cached = airportCacheRef.current.get(cacheKey);

    if (cached) {
      return cached;
    }

    const nextAirports = getNearestAirports(location.lat, location.lng);
    airportCacheRef.current.set(cacheKey, nextAirports);

    return nextAirports;
  }

  useEffect(() => {
    if (!fromLocation) {
      setAirports([]);
      return;
    }

    setAirports(getAirportsForLocation(fromLocation));
  }, [fromLocation?.lat, fromLocation?.lng]);

  useEffect(() => {
    const requestId = amenityRequestIdRef.current + 1;
    amenityRequestIdRef.current = requestId;

    if (!fromLocation) {
      setNearbyCategories([]);
      setTravelData([]);
      setAmenityError('');
      setAmenityLoading(false);
      return;
    }

    const airportResults = getAirportsForLocation(fromLocation);
    const airportPlaces = buildAirportPlaces(airportResults);

    if (!hasApiKey || !isLoaded) {
      setNearbyCategories([]);
      setTravelData([]);
      setAmenityError('');
      setAmenityLoading(false);
      return;
    }

    const cacheKey = getLocationCacheKey(fromLocation);
    const cached = amenityCacheRef.current.get(cacheKey);

    if (cached) {
      setNearbyCategories(cached.nearbyCategories);
      setTravelData(cached.travelData);
      setAmenityError('');
      setAmenityLoading(false);
      return;
    }

    async function loadAmenities() {
      setAmenityLoading(true);
      setAmenityError('');

      try {
        let categories = [];
        let placesError = '';

        try {
          categories = await getNearbyPlaces(fromLocation.lat, fromLocation.lng);
        } catch (caughtPlacesError) {
          placesError =
            caughtPlacesError?.message || 'Top city amenities could not be loaded right now.';
        }

        if (amenityRequestIdRef.current !== requestId) {
          return;
        }

        setNearbyCategories(categories);

        const amenityPlaces = categories.flatMap((categoryResult) => categoryResult.places);
        const places = [...airportPlaces, ...amenityPlaces];

        if (!places.length) {
          const emptyResult = {
            nearbyCategories: categories,
            travelData: [],
          };

          if (!placesError) {
            amenityCacheRef.current.set(cacheKey, emptyResult);
          }
          setTravelData([]);
          setAmenityError(placesError);
          return;
        }

        const origin = { lat: fromLocation.lat, lng: fromLocation.lng };
        const [bestTimes, avgTimes, peakTimes] = await Promise.all([
          getTravelTimes(origin, places, getNextDeparture(6)),
          getTravelTimes(origin, places, getNextDeparture(11)),
          getTravelTimes(origin, places, getNextDeparture(18)),
        ]);

        if (amenityRequestIdRef.current !== requestId) {
          return;
        }

        const rows = buildTravelRows(places, bestTimes, avgTimes, peakTimes);

        setTravelData(rows);
        if (!placesError) {
          amenityCacheRef.current.set(cacheKey, {
            nearbyCategories: categories,
            travelData: rows,
          });
        }
        setAmenityError(
          placesError ? `${placesError} Airports still come from the curated dataset.` : '',
        );
      } catch (caughtError) {
        if (amenityRequestIdRef.current !== requestId) {
          return;
        }

        setTravelData([]);
        setAmenityError(caughtError?.message || 'Travel times could not be loaded.');
      } finally {
        if (amenityRequestIdRef.current === requestId) {
          setAmenityLoading(false);
        }
      }
    }

    loadAmenities();
  }, [fromLocation?.lat, fromLocation?.lng, hasApiKey, isLoaded]);

  useEffect(() => {
    const requestId = commuteRequestIdRef.current + 1;
    commuteRequestIdRef.current = requestId;

    if (!hasApiKey || !isLoaded || !fromLocation || !toLocation) {
      setCommuteData(null);
      setCommuteError('');
      setCommuteLoading(false);
      return;
    }

    const cacheKey = getCommuteCacheKey(fromLocation, toLocation);
    const cached = commuteCacheRef.current.get(cacheKey);

    if (cached) {
      setCommuteData(cached);
      setCommuteError('');
      setCommuteLoading(false);
      return;
    }

    async function loadCommute() {
      setCommuteLoading(true);
      setCommuteError('');

      try {
        const nextCommuteData = await getCommuteTime(fromLocation, toLocation);

        if (commuteRequestIdRef.current !== requestId) {
          return;
        }

        commuteCacheRef.current.set(cacheKey, nextCommuteData);
        setCommuteData(nextCommuteData);
      } catch (caughtError) {
        if (commuteRequestIdRef.current !== requestId) {
          return;
        }

        setCommuteData(null);
        setCommuteError(caughtError?.message || 'Office commute could not be calculated.');
      } finally {
        if (commuteRequestIdRef.current === requestId) {
          setCommuteLoading(false);
        }
      }
    }

    loadCommute();
  }, [fromLocation?.lat, fromLocation?.lng, hasApiKey, isLoaded, toLocation?.lat, toLocation?.lng]);

  const mapsError =
    !hasApiKey
      ? 'Set a valid VITE_GOOGLE_MAPS_API_KEY in .env and restart the dev server.'
      : loadError
        ? 'Google Maps failed to load. Check that Maps JavaScript API, Places API, Directions API, and Distance Matrix API are enabled for this key.'
        : '';

  const airportPlaces = buildAirportPlaces(airports);
  const airportHighlight = getAirportHighlight(travelData);
  const airportCardItems = airports.map((airport) => ({
    id: airport.code,
    title: airport.name,
    meta: `${airport.code} • ${airport.city}`,
    detail: `${formatDistanceKm(airport.distance)} from the property`,
  }));
  const flatNearbyPlaces = nearbyCategories.flatMap((categoryGroup) => categoryGroup.places);
  const categoryHighlights = getCategoryHighlights(nearbyCategories, travelData);
  const scoreData = calculateScore(travelData);
  const totalTrackedPlaces = airportPlaces.length + flatNearbyPlaces.length;
  const totalPriorityCategories = categoryHighlights.length + (airportPlaces.length ? 1 : 0);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.14),_transparent_32%),linear-gradient(180deg,#f8fbff_0%,#eef4ff_100%)] text-slate-900">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 p-4 sm:p-6">
        <header className="overflow-hidden rounded-[30px] bg-slate-950 text-white shadow-2xl">
          <div className="grid gap-6 p-5 sm:p-6 xl:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-300">
                  PropReality
                </p>
                <h1 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight text-white sm:text-4xl">
                  Intelligent Property Commute Dashboard
                </h1>
                <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
                  Compare property-to-office commute and surface only landmark amenities real
                  estate teams actually mention.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-200">
                <span className="rounded-full bg-white/10 px-3 py-1">From: {fromLocation?.name}</span>
                <span className="rounded-full bg-white/10 px-3 py-1">
                  To: {toLocation?.name || 'Optional office'}
                </span>
                <span className="rounded-full bg-sky-500/20 px-3 py-1 text-sky-100">
                  {amenityLoading || commuteLoading
                    ? 'Refreshing live insights'
                    : isLoaded
                      ? 'Google Maps ready'
                      : 'Loading Maps'}
                </span>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <LocationInput
                label="From"
                helperText="Property location"
                placeholder="Search property, area or address"
                value={fromLocation?.name}
                selectedLocation={fromLocation}
                isMapsReady={isLoaded && !mapsError}
                theme="blue"
                onLocationSelect={handleFromLocationSelect}
              />

              <LocationInput
                label="To"
                helperText="Office location (optional)"
                placeholder="Search office, area or address"
                value={toLocation?.name}
                selectedLocation={toLocation}
                isMapsReady={isLoaded && !mapsError}
                theme="rose"
                onLocationSelect={handleToLocationSelect}
                onClear={handleToClear}
              />
            </div>
          </div>
        </header>

        {mapsError ? (
          <section className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 shadow-sm">
            {mapsError}
          </section>
        ) : null}

        {toLocation ? (
          <CommuteCard
            fromLocation={fromLocation}
            toLocation={toLocation}
            commuteData={commuteData}
            loading={commuteLoading}
            error={commuteError}
          />
        ) : null}

        <section className="grid gap-5 xl:grid-cols-[1.65fr_0.9fr]">
          <div className="min-h-[420px] xl:min-h-[520px]">
            <MapView
              isMapsReady={isLoaded && !mapsError}
              mapsError={mapsError}
              fromLocation={fromLocation}
              toLocation={toLocation}
              airports={airportPlaces}
              nearbyPlaces={flatNearbyPlaces}
              loading={amenityLoading || commuteLoading}
              onFromLocationSelect={handleFromLocationSelect}
            />
          </div>

          <aside className="flex flex-col gap-4 xl:max-h-[520px] xl:overflow-y-auto xl:pr-1">
            <section className="rounded-3xl bg-white/95 p-5 shadow-lg ring-1 ring-slate-200 backdrop-blur">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-700">
                Top City Amenities
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-900">
                Curated, high-signal landmarks only
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Curated passenger airports, major stations, premium malls, strong schools,
                hospitals, and destination dining.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                <span className="rounded-full bg-slate-100 px-3 py-1">
                  {totalTrackedPlaces} places tracked
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1">
                  {totalPriorityCategories} priority categories
                </span>
              </div>
            </section>

            <InfoCard
              title="Airports"
              titleIcon="✈"
              subtitle="Curated Indian passenger airports"
              best={airportHighlight?.best}
              avg={airportHighlight?.avg}
              peak={airportHighlight?.peak}
              loading={amenityLoading}
              count={airports.length}
              markerColor={AIRPORT_CATEGORY.markerColor}
              items={airportCardItems}
              emptyState="No passenger airport available in the curated dataset"
            />

            <ScoreCard scoreData={scoreData} loading={amenityLoading} />

            {categoryHighlights.map((categoryGroup) => (
              <InfoCard
                key={categoryGroup.id}
                title={categoryGroup.category}
                name={categoryGroup.highlight?.name || categoryGroup.places[0]?.name}
                subtitle={categoryGroup.highlight?.typeLabel}
                best={categoryGroup.highlight?.best}
                avg={categoryGroup.highlight?.avg}
                peak={categoryGroup.highlight?.peak}
                rating={categoryGroup.highlight?.rating}
                reviews={categoryGroup.highlight?.reviews}
                loading={amenityLoading}
                count={categoryGroup.places.length}
                markerColor={categoryGroup.markerColor}
              />
            ))}
          </aside>
        </section>

        <section>
          <TravelTable rows={travelData} loading={amenityLoading} error={amenityError} />
        </section>
      </div>
    </main>
  );
}

export default Dashboard;
