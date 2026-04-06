import { GoogleMap, InfoWindowF, MarkerF, PolylineF } from '@react-google-maps/api';
import { useEffect, useRef, useState } from 'react';
import Card from './Card';
import Skeleton from './Skeleton';

const DEFAULT_CENTER = { lat: 19.076, lng: 72.8777 };
const LOCAL_AIRPORT_DISTANCE_LIMIT_KM = 150;
const mapContainerStyle = { width: '100%', height: '100%' };
const mapOptions = {
  clickableIcons: false,
  draggableCursor: 'crosshair',
  fullscreenControl: false,
  mapTypeControl: false,
  streetViewControl: false,
};

function MapPinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s6-5.25 6-11.25A6 6 0 1 0 6 9.75C6 15.75 12 21 12 21Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 12.75a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
    </svg>
  );
}

function getCategoryMarker(color) {
  if (!window.google?.maps?.SymbolPath) {
    return undefined;
  }

  return {
    path: window.google.maps.SymbolPath.CIRCLE,
    fillColor: color,
    fillOpacity: 1,
    scale: 7,
    strokeColor: '#ffffff',
    strokeWeight: 2,
  };
}

function getPrimaryMarker(color) {
  if (!window.google?.maps?.SymbolPath) {
    return undefined;
  }

  return {
    path: window.google.maps.SymbolPath.CIRCLE,
    fillColor: color,
    fillOpacity: 1,
    scale: 10,
    strokeColor: '#ffffff',
    strokeWeight: 3,
  };
}

function getAirportMarker(color) {
  if (!window.google?.maps?.Point) {
    return undefined;
  }

  return {
    path: 'M21 16.5l-6-4.5V5c0-.83-.67-1.5-1.5-1.5S12 4.17 12 5v7L6 16.5V18l6-1.5V22l-1.5 1V24l3-1 3 1v-1l-1.5-1v-5.5L21 18z',
    fillColor: color,
    fillOpacity: 1,
    scale: 1.1,
    strokeColor: '#ffffff',
    strokeWeight: 0.75,
    anchor: new window.google.maps.Point(12, 12),
  };
}

function formatReviewCount(count) {
  return new Intl.NumberFormat('en-IN').format(count || 0);
}

function formatDistanceKm(distanceKm) {
  return typeof distanceKm === 'number' ? `${distanceKm.toFixed(1)} km away` : 'Distance unavailable';
}

function getRouteCacheKey(fromLocation, toLocation) {
  return [
    fromLocation.lat.toFixed(5),
    fromLocation.lng.toFixed(5),
    toLocation.lat.toFixed(5),
    toLocation.lng.toFixed(5),
  ].join('::');
}

function getPlacesDependencyKey(places) {
  return places
    .map((place) => `${place.id}:${place.lat.toFixed(4)}:${place.lng.toFixed(4)}`)
    .join('|');
}

function MapView({
  isMapsReady,
  mapsError,
  fromLocation,
  toLocation,
  airports = [],
  nearbyPlaces = [],
  loading,
  onFromLocationSelect,
}) {
  const routeCacheRef = useRef(new Map());
  const [map, setMap] = useState(null);
  const [activeMarkerId, setActiveMarkerId] = useState(null);
  const [routePath, setRoutePath] = useState([]);
  const [routeBounds, setRouteBounds] = useState(null);
  const center = fromLocation
    ? { lat: fromLocation.lat, lng: fromLocation.lng }
    : DEFAULT_CENTER;
  const allPlaces = [...airports, ...nearbyPlaces];
  const localAirports = airports.filter(
    (airport) => typeof airport.distanceKm === 'number' && airport.distanceKm <= LOCAL_AIRPORT_DISTANCE_LIMIT_KM,
  );
  const localAirportsKey = getPlacesDependencyKey(localAirports);
  const nearbyPlacesKey = getPlacesDependencyKey(nearbyPlaces);

  useEffect(() => {
    if (!isMapsReady || !fromLocation || !toLocation || !window.google?.maps?.importLibrary) {
      setRoutePath([]);
      setRouteBounds(null);
      return;
    }

    const cacheKey = getRouteCacheKey(fromLocation, toLocation);
    const cached = routeCacheRef.current.get(cacheKey);

    if (cached) {
      setRoutePath(cached.path);
      setRouteBounds(cached.bounds);
      return;
    }

    let isActive = true;

    async function loadRoute() {
      try {
        const { DirectionsService } = await window.google.maps.importLibrary('routes');
        const service = new DirectionsService();
        const result = await service.route({
          origin: { lat: fromLocation.lat, lng: fromLocation.lng },
          destination: { lat: toLocation.lat, lng: toLocation.lng },
          travelMode: window.google.maps.TravelMode.DRIVING,
        });

        if (!isActive) {
          return;
        }

        const path = (result.routes?.[0]?.overview_path || []).map((point) => ({
          lat: point.lat(),
          lng: point.lng(),
        }));
        const bounds = result.routes?.[0]?.bounds || null;

        routeCacheRef.current.set(cacheKey, { path, bounds });
        setRoutePath(path);
        setRouteBounds(bounds);
      } catch {
        if (!isActive) {
          return;
        }

        setRoutePath([]);
        setRouteBounds(null);
      }
    }

    loadRoute();

    return () => {
      isActive = false;
    };
  }, [fromLocation?.lat, fromLocation?.lng, isMapsReady, toLocation?.lat, toLocation?.lng]);

  useEffect(() => {
    if (!map || !isMapsReady) {
      return;
    }

    if (fromLocation && toLocation) {
      if (routeBounds) {
        map.fitBounds(routeBounds, 80);
        return;
      }

      if (window.google?.maps?.LatLngBounds) {
        const bounds = new window.google.maps.LatLngBounds();

        bounds.extend({ lat: fromLocation.lat, lng: fromLocation.lng });
        bounds.extend({ lat: toLocation.lat, lng: toLocation.lng });
        map.fitBounds(bounds, 80);
      }

      return;
    }

    if (fromLocation && window.google?.maps?.LatLngBounds) {
      const bounds = new window.google.maps.LatLngBounds();
      const focusPlaces = [...localAirports, ...nearbyPlaces];

      bounds.extend({ lat: fromLocation.lat, lng: fromLocation.lng });
      focusPlaces.forEach((place) => {
        bounds.extend({ lat: place.lat, lng: place.lng });
      });

      if (focusPlaces.length) {
        map.fitBounds(bounds, 80);

        if (map.getZoom() > 12) {
          map.setZoom(12);
        }

        return;
      }

      map.panTo({ lat: fromLocation.lat, lng: fromLocation.lng });

      if (map.getZoom() < 13) {
        map.setZoom(13);
      }
    }
  }, [
    fromLocation?.lat,
    fromLocation?.lng,
    isMapsReady,
    map,
    localAirportsKey,
    nearbyPlacesKey,
    routeBounds,
    toLocation?.lat,
    toLocation?.lng,
  ]);

  useEffect(() => {
    if (fromLocation) {
      setActiveMarkerId('from');
    }
  }, [fromLocation?.lat, fromLocation?.lng]);

  const activePlace = allPlaces.find((place) => place.id === activeMarkerId);

  function handleMapClick(event) {
    const lat = event.latLng?.lat?.();
    const lng = event.latLng?.lng?.();

    if (typeof lat !== 'number' || typeof lng !== 'number') {
      return;
    }

    setActiveMarkerId('from');
    onFromLocationSelect?.({ lat, lng });
  }

  return (
    <Card interactive={false} className="relative h-[420px] overflow-hidden p-0 sm:h-[520px]">
      {!isMapsReady || mapsError ? (
        <div className="panel-grid flex h-full items-center justify-center bg-gray-50 p-6">
          <div className="w-full max-w-md rounded-xl border border-dashed border-gray-300 bg-white/90 px-6 py-8 text-center shadow-sm backdrop-blur">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
              <MapPinIcon />
            </div>
            <p className="mt-4 text-lg font-semibold tracking-tight text-gray-900">
              {mapsError || 'Loading Google Map...'}
            </p>
            <p className="mt-2 text-sm text-gray-500">
              {mapsError
                ? 'Check your Maps configuration to restore the interactive analysis view.'
                : 'Preparing the map canvas, route overlays, and landmark markers.'}
            </p>
            {!mapsError ? (
              <div className="mt-6 space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-32 w-full rounded-xl" />
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={center}
          zoom={fromLocation ? 13 : 12}
          options={mapOptions}
          onClick={handleMapClick}
          onLoad={setMap}
          onUnmount={() => setMap(null)}
        >
          {routePath.length ? (
            <PolylineF
              path={routePath}
              options={{
                strokeColor: '#2563eb',
                strokeOpacity: 0.9,
                strokeWeight: 5,
              }}
            />
          ) : null}

          {fromLocation ? (
            <MarkerF
              position={{ lat: fromLocation.lat, lng: fromLocation.lng }}
              label="F"
              icon={getPrimaryMarker('#2563eb')}
              onClick={() => setActiveMarkerId('from')}
            />
          ) : null}

          {toLocation ? (
            <MarkerF
              position={{ lat: toLocation.lat, lng: toLocation.lng }}
              label="T"
              icon={getPrimaryMarker('#111827')}
              onClick={() => setActiveMarkerId('to')}
            />
          ) : null}

          {airports.map((airport) => (
            <MarkerF
              key={airport.id}
              position={{ lat: airport.lat, lng: airport.lng }}
              icon={getAirportMarker(airport.markerColor || '#2563eb')}
              onClick={() => setActiveMarkerId(airport.id)}
            />
          ))}

          {nearbyPlaces.map((place) => (
            <MarkerF
              key={place.id}
              position={{ lat: place.lat, lng: place.lng }}
              icon={getCategoryMarker(place.markerColor)}
              onClick={() => setActiveMarkerId(place.id)}
            />
          ))}

          {fromLocation && activeMarkerId === 'from' ? (
            <InfoWindowF
              position={{ lat: fromLocation.lat, lng: fromLocation.lng }}
              onCloseClick={() => setActiveMarkerId(null)}
            >
              <div className="min-w-[210px]">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">
                  From
                </p>
                <p className="mt-2 text-sm font-semibold text-gray-900">{fromLocation.name}</p>
                <p className="mt-1 text-xs text-gray-500">Selected property location</p>
              </div>
            </InfoWindowF>
          ) : null}

          {toLocation && activeMarkerId === 'to' ? (
            <InfoWindowF
              position={{ lat: toLocation.lat, lng: toLocation.lng }}
              onCloseClick={() => setActiveMarkerId(null)}
            >
              <div className="min-w-[210px]">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gray-700">
                  To
                </p>
                <p className="mt-2 text-sm font-semibold text-gray-900">{toLocation.name}</p>
                <p className="mt-1 text-xs text-gray-500">Selected office location</p>
              </div>
            </InfoWindowF>
          ) : null}

          {activePlace ? (
            <InfoWindowF
              position={{ lat: activePlace.lat, lng: activePlace.lng }}
              onCloseClick={() => setActiveMarkerId(null)}
            >
              <div className="min-w-[220px]">
                <p className="text-sm font-semibold text-gray-900">{activePlace.name}</p>
                <p className="mt-1 text-xs uppercase tracking-wide text-gray-500">
                  {activePlace.category}
                </p>
                {activePlace.isAirport ? (
                  <>
                    <p className="mt-2 text-xs font-medium text-gray-600">
                      {activePlace.typeLabel}
                    </p>
                    <p className="mt-2 text-xs text-gray-500">
                      {formatDistanceKm(activePlace.distanceKm)}
                    </p>
                  </>
                ) : (
                  <>
                    {typeof activePlace.rating === 'number' && activePlace.rating ? (
                      <p className="mt-2 text-xs font-medium text-gray-600">
                        {activePlace.rating.toFixed(1)} rating | {formatReviewCount(activePlace.reviews)} reviews
                      </p>
                    ) : null}
                    <p className="mt-2 text-xs font-medium text-gray-500">
                      {activePlace.typeLabel}
                    </p>
                    <p className="mt-2 text-xs text-gray-500">
                      {activePlace.address || 'Nearby place'}
                    </p>
                  </>
                )}
              </div>
            </InfoWindowF>
          ) : null}
        </GoogleMap>
      )}

      {loading && isMapsReady && !mapsError ? (
        <div className="absolute left-4 top-4 rounded-lg border border-gray-200/80 bg-white/95 px-4 py-2 text-sm font-medium text-gray-600 shadow-sm backdrop-blur">
          Refreshing route and amenity overlays...
        </div>
      ) : null}

      {isMapsReady && !mapsError ? (
        <div className="absolute right-4 top-4 rounded-lg bg-gray-950/90 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-sm">
          {allPlaces.length} markers
        </div>
      ) : null}

      {isMapsReady && !mapsError ? (
        <div className="absolute bottom-4 left-4 rounded-lg border border-gray-200/80 bg-white/95 px-4 py-2 text-xs font-medium text-gray-600 shadow-sm backdrop-blur">
          Click the map to move the property pin
        </div>
      ) : null}
    </Card>
  );
}

export default MapView;
