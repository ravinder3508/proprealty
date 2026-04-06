import { calculateDistance } from '../utils/distance';

const SEARCH_FIELDS = [
  'id',
  'displayName',
  'location',
  'formattedAddress',
  'primaryType',
  'rating',
  'userRatingCount',
];

const TOP_PLACE_LIMIT = 3;
const MAX_TOTAL_AMENITIES = 15;
const MAX_TEXT_SEARCH_RADIUS_METERS = 50000;

const TRAFFIC_PROFILE_HOURS = {
  best: 6,
  avg: 11,
  peak: 18,
};

const PLACE_CATEGORY_CONFIG = [
  {
    id: 'transport',
    category: 'Transport',
    markerColor: '#0f766e',
    pinLabel: 'T',
    queries: [
      {
        includedType: 'train_station',
        textQuery: 'major railway stations',
        biasRadius: 30000,
        maxResultCount: 12,
        resultLimit: 2,
        distanceLimitKm: 30,
        filter: (place) => {
          const name = place.name.toLowerCase();

          return (
            name.includes('junction') ||
            name.includes('terminal') ||
            name.includes('central') ||
            place.reviews > 500
          );
        },
      },
    ],
  },
  {
    id: 'mall',
    category: 'Mall',
    markerColor: '#f59e0b',
    pinLabel: 'M',
    queries: [
      {
        includedType: 'shopping_mall',
        textQuery: 'shopping malls',
        biasRadius: 20000,
        maxResultCount: 15,
        resultLimit: TOP_PLACE_LIMIT,
        distanceLimitKm: 15,
        minRating: 4,
        filter: (place) => place.rating >= 4 && place.reviews > 1000,
      },
    ],
  },
  {
    id: 'restaurant',
    category: 'Restaurant',
    markerColor: '#dc2626',
    pinLabel: 'R',
    queries: [
      {
        includedType: 'restaurant',
        textQuery: 'premium restaurants',
        biasRadius: 20000,
        maxResultCount: 15,
        resultLimit: TOP_PLACE_LIMIT,
        distanceLimitKm: 15,
        minRating: 4,
        filter: (place) => place.rating >= 4.2 && place.reviews > 2000,
      },
    ],
  },
  {
    id: 'school',
    category: 'School',
    markerColor: '#7c3aed',
    pinLabel: 'S',
    queries: [
      {
        includedType: 'school',
        textQuery: 'top schools',
        biasRadius: 20000,
        maxResultCount: 15,
        resultLimit: TOP_PLACE_LIMIT,
        distanceLimitKm: 15,
        minRating: 4,
        filter: (place) => {
          const name = place.name.toLowerCase();

          return (
            place.rating >= 4 &&
            place.reviews > 500 &&
            !name.includes('coaching') &&
            !name.includes('academy')
          );
        },
      },
    ],
  },
  {
    id: 'hospital',
    category: 'Hospital',
    markerColor: '#e11d48',
    pinLabel: 'H',
    queries: [
      {
        includedType: 'hospital',
        textQuery: 'hospitals',
        biasRadius: 20000,
        maxResultCount: 15,
        resultLimit: TOP_PLACE_LIMIT,
        distanceLimitKm: 15,
        filter: (place) => place.rating >= 3.8 && place.reviews > 200,
      },
    ],
  },
];

function ensureGoogleMaps() {
  if (!window.google?.maps?.importLibrary) {
    throw new Error('Google Maps is not loaded yet.');
  }

  return window.google.maps;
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

function getPlaceName(place) {
  return place.displayName || 'Unknown place';
}

function getPlaceReviewCount(place) {
  return typeof place.userRatingCount === 'number' ? place.userRatingCount : 0;
}

function getPlaceRating(place) {
  return typeof place.rating === 'number' ? place.rating : 0;
}

function formatPlaceType(primaryType) {
  return (primaryType || 'point_of_interest')
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function buildEmptyTravelMetric() {
  return {
    distance: 'N/A',
    duration: 'N/A',
    durationInTraffic: 'N/A',
    distanceValue: null,
    durationValue: null,
    trafficValue: null,
  };
}

function getValidBiasRadius(radius) {
  return Math.min(Math.max(radius, 1), MAX_TEXT_SEARCH_RADIUS_METERS);
}

function sortByDistanceAndReviews(first, second) {
  if (first.distanceKm !== second.distanceKm) {
    return first.distanceKm - second.distanceKm;
  }

  if (second.reviews !== first.reviews) {
    return second.reviews - first.reviews;
  }

  return second.rating - first.rating;
}

function dedupePlaces(places) {
  const seenPlaceIds = new Set();
  const seenFallbackKeys = new Set();

  return places.filter((place) => {
    if (place.id) {
      if (seenPlaceIds.has(place.id)) {
        return false;
      }

      seenPlaceIds.add(place.id);
      return true;
    }

    const fallbackKey = `${place.name.toLowerCase()}-${place.lat.toFixed(4)}-${place.lng.toFixed(4)}`;

    if (seenFallbackKeys.has(fallbackKey)) {
      return false;
    }

    seenFallbackKeys.add(fallbackKey);
    return true;
  });
}

function mapPlaceResult(place, categoryConfig, queryConfig, index) {
  const lat = place.location?.lat?.();
  const lng = place.location?.lng?.();

  if (typeof lat !== 'number' || typeof lng !== 'number') {
    return null;
  }

  const distanceKmValue = calculateDistance(categoryConfig.userLat, categoryConfig.userLng, lat, lng);
  const distanceKm = Number(distanceKmValue.toFixed(1));

  return {
    id: place.id || `${categoryConfig.id}-${queryConfig.includedType}-${index}-${lat}-${lng}`,
    name: getPlaceName(place),
    address: place.formattedAddress || '',
    category: categoryConfig.category,
    categoryId: categoryConfig.id,
    markerColor: categoryConfig.markerColor,
    pinLabel: categoryConfig.pinLabel,
    primaryType: place.primaryType || queryConfig.includedType,
    typeLabel: formatPlaceType(place.primaryType || queryConfig.includedType),
    lat,
    lng,
    distance: distanceKm,
    distanceKm,
    rating: getPlaceRating(place),
    reviews: getPlaceReviewCount(place),
  };
}

async function searchPlacesByQuery(center, categoryConfig, queryConfig, placesLibrary) {
  const { Place, SearchByTextRankPreference } = placesLibrary;
  const request = {
    fields: SEARCH_FIELDS,
    textQuery: queryConfig.textQuery,
    includedType: queryConfig.includedType,
    useStrictTypeFiltering: true,
    locationBias: {
      center,
      radius: getValidBiasRadius(queryConfig.biasRadius ?? 20000),
    },
    maxResultCount: queryConfig.maxResultCount ?? 10,
    rankPreference: SearchByTextRankPreference.DISTANCE,
    region: 'in',
    language: 'en',
  };

  if (typeof queryConfig.minRating === 'number') {
    request.minRating = queryConfig.minRating;
  }

  const { places = [] } = await Place.searchByText(request);

  return places
    .map((place, index) => mapPlaceResult(place, categoryConfig, queryConfig, index))
    .filter(Boolean)
    .filter((place) => queryConfig.filter(place))
    .filter((place) => place.distanceKm <= (queryConfig.distanceLimitKm ?? Number.MAX_SAFE_INTEGER))
    .sort(sortByDistanceAndReviews)
    .slice(0, queryConfig.resultLimit ?? TOP_PLACE_LIMIT);
}

async function searchTopPlacesByCategory(categoryConfig, placesLibrary, center) {
  const queryResults = await Promise.all(
    categoryConfig.queries.map((queryConfig) =>
      searchPlacesByQuery(center, categoryConfig, queryConfig, placesLibrary),
    ),
  );

  const places = dedupePlaces(queryResults.flat())
    .sort(sortByDistanceAndReviews)
    .slice(0, TOP_PLACE_LIMIT);

  return {
    id: categoryConfig.id,
    category: categoryConfig.category,
    markerColor: categoryConfig.markerColor,
    pinLabel: categoryConfig.pinLabel,
    places,
  };
}

async function getTrafficProfiles(origin, destinations) {
  const [bestTimes, avgTimes, peakTimes] = await Promise.all([
    getTravelTimes(origin, destinations, getNextDeparture(TRAFFIC_PROFILE_HOURS.best)),
    getTravelTimes(origin, destinations, getNextDeparture(TRAFFIC_PROFILE_HOURS.avg)),
    getTravelTimes(origin, destinations, getNextDeparture(TRAFFIC_PROFILE_HOURS.peak)),
  ]);

  return { bestTimes, avgTimes, peakTimes };
}

export async function getNearbyPlaces(lat, lng) {
  const googleMaps = ensureGoogleMaps();
  const placesLibrary = await googleMaps.importLibrary('places');
  const center = { lat, lng };
  const categoryResults = await Promise.all(
    PLACE_CATEGORY_CONFIG.map((categoryConfig) =>
      searchTopPlacesByCategory(
        {
          ...categoryConfig,
          userLat: lat,
          userLng: lng,
        },
        placesLibrary,
        center,
      ),
    ),
  );

  let totalPlaces = 0;

  return categoryResults
    .map((categoryResult) => {
      const remainingCapacity = MAX_TOTAL_AMENITIES - totalPlaces;

      if (remainingCapacity <= 0) {
        return {
          ...categoryResult,
          places: [],
        };
      }

      const limitedPlaces = categoryResult.places.slice(0, remainingCapacity);
      totalPlaces += limitedPlaces.length;

      return {
        ...categoryResult,
        places: limitedPlaces,
      };
    })
    .filter((categoryResult) => categoryResult.places.length);
}

export async function getTravelTimes(origin, destinations, departureTime) {
  if (!destinations.length) {
    return [];
  }

  const googleMaps = ensureGoogleMaps();
  const { DistanceMatrixService } = await googleMaps.importLibrary('routes');
  const service = new DistanceMatrixService();
  const response = await service.getDistanceMatrix({
    origins: [origin],
    destinations: destinations.map((destination) => ({
      lat: destination.lat,
      lng: destination.lng,
    })),
    travelMode: googleMaps.TravelMode.DRIVING,
    unitSystem: googleMaps.UnitSystem.METRIC,
    drivingOptions: {
      departureTime,
      trafficModel: googleMaps.TrafficModel.BEST_GUESS,
    },
  });

  return (response.rows?.[0]?.elements || []).map((element) => {
    if (element.status !== 'OK') {
      return buildEmptyTravelMetric();
    }

    return {
      distance: element.distance?.text || 'N/A',
      duration: element.duration?.text || 'N/A',
      durationInTraffic: element.duration_in_traffic?.text || element.duration?.text || 'N/A',
      distanceValue: element.distance?.value ?? null,
      durationValue: element.duration?.value ?? null,
      trafficValue: element.duration_in_traffic?.value ?? element.duration?.value ?? null,
    };
  });
}

export async function getCommuteTime(from, to) {
  const { bestTimes, avgTimes, peakTimes } = await getTrafficProfiles(from, [to]);
  const bestMetric = bestTimes[0] || buildEmptyTravelMetric();
  const avgMetric = avgTimes[0] || buildEmptyTravelMetric();
  const peakMetric = peakTimes[0] || buildEmptyTravelMetric();
  const bestValue = bestMetric.trafficValue ?? bestMetric.durationValue ?? null;
  const avgValue = avgMetric.trafficValue ?? avgMetric.durationValue ?? null;
  const peakValue = peakMetric.trafficValue ?? peakMetric.durationValue ?? null;

  return {
    best: bestMetric.durationInTraffic || bestMetric.duration || 'N/A',
    avg: avgMetric.durationInTraffic || avgMetric.duration || 'N/A',
    peak: peakMetric.durationInTraffic || peakMetric.duration || 'N/A',
    distance: avgMetric.distance || bestMetric.distance || peakMetric.distance || 'N/A',
    bestValue,
    avgValue,
    peakValue,
    multiplier:
      typeof bestValue === 'number' && bestValue > 0 && typeof peakValue === 'number'
        ? Number((peakValue / bestValue).toFixed(1))
        : null,
  };
}
