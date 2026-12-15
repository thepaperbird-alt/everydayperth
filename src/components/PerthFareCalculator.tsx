import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpDown,
  Bus,
  Calculator,
  Car,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  Route as RouteIcon,
  TrainFront,
  X,
} from 'lucide-react';

interface LatLng {
  lat: number;
  lng: number;
}

interface PlaceOption {
  id: string;
  label: string;
  secondary?: string;
  location: LatLng;
}

interface SelectedEndpoint {
  label: string;
  location?: LatLng;
}

type ModeId = 'car' | 'bus' | 'train';

interface RailStation {
  name: string;
  lat: number;
  lng: number;
  lines: string[];
}

const PERTH_DEFAULT_CENTER: LatLng = { lat: -31.985, lng: 115.83 };

// Perth Metro bounding box for Photon & Nominatim geocoding bias
const PERTH_BBOX = {
  west: 115.45,
  south: -32.65,
  east: 116.35,
  north: -31.4,
};

// Major Transperth metropolitan train stations for realistic Perth rail availability detection
const PERTH_RAIL_STATIONS: RailStation[] = [
  // Fremantle Line
  { name: 'Fremantle Stn', lat: -32.0518, lng: 115.7448, lines: ['Fremantle Line'] },
  { name: 'North Fremantle Stn', lat: -32.0322, lng: 115.7524, lines: ['Fremantle Line'] },
  { name: 'Mosman Park Stn', lat: -32.0085, lng: 115.7609, lines: ['Fremantle Line'] },
  { name: 'Cottesloe Stn', lat: -31.9959, lng: 115.7618, lines: ['Fremantle Line'] },
  { name: 'Claremont Stn', lat: -31.9806, lng: 115.7815, lines: ['Fremantle Line', 'Airport Line'] },
  { name: 'Shenton Park Stn', lat: -31.9614, lng: 115.8041, lines: ['Fremantle Line', 'Airport Line'] },
  { name: 'Subiaco Stn', lat: -31.9447, lng: 115.8244, lines: ['Fremantle Line', 'Airport Line'] },
  { name: 'City West Stn', lat: -31.9445, lng: 115.8443, lines: ['Fremantle Line', 'Airport Line'] },
  // Central Hub
  {
    name: 'Perth Stn',
    lat: -31.9514,
    lng: 115.8602,
    lines: ['Fremantle Line', 'Airport Line', 'Midland Line', 'Armadale Line', 'Mandurah Line', 'Yanchep Line'],
  },
  {
    name: 'Elizabeth Quay Stn',
    lat: -31.9557,
    lng: 115.8557,
    lines: ['Mandurah Line', 'Yanchep Line'],
  },
  // Airport & Midland & Ellenbrook Lines
  { name: 'Bayswater Stn', lat: -31.9189, lng: 115.9154, lines: ['Airport Line', 'Midland Line', 'Ellenbrook Line'] },
  { name: 'Redcliffe Stn', lat: -31.9383, lng: 115.9488, lines: ['Airport Line'] },
  { name: 'Airport Central Stn', lat: -31.9428, lng: 115.9669, lines: ['Airport Line'] },
  { name: 'High Wycombe Stn', lat: -31.9467, lng: 116.0029, lines: ['Airport Line'] },
  { name: 'Guildford Stn', lat: -31.8998, lng: 115.9718, lines: ['Midland Line'] },
  { name: 'Midland Stn', lat: -31.8904, lng: 116.0014, lines: ['Midland Line'] },
  { name: 'Morley Stn', lat: -31.8842, lng: 115.9082, lines: ['Ellenbrook Line'] },
  { name: 'Ellenbrook Stn', lat: -31.7805, lng: 115.9714, lines: ['Ellenbrook Line'] },
  // Mandurah Line
  { name: 'Canning Bridge Stn', lat: -32.0124, lng: 115.8565, lines: ['Mandurah Line'] },
  { name: 'Bull Creek Stn', lat: -32.0468, lng: 115.8548, lines: ['Mandurah Line'] },
  { name: 'Murdoch Stn', lat: -32.0672, lng: 115.8492, lines: ['Mandurah Line'] },
  { name: 'Cockburn Central Stn', lat: -32.1235, lng: 115.8576, lines: ['Mandurah Line', 'Thornlie-Cockburn Line'] },
  { name: 'Aubin Grove Stn', lat: -32.1642, lng: 115.8569, lines: ['Mandurah Line'] },
  { name: 'Kwinana Stn', lat: -32.2385, lng: 115.8427, lines: ['Mandurah Line'] },
  { name: 'Rockingham Stn', lat: -32.2874, lng: 115.7582, lines: ['Mandurah Line'] },
  { name: 'Mandurah Stn', lat: -32.5262, lng: 115.7445, lines: ['Mandurah Line'] },
  // Yanchep (Joondalup) Line
  { name: 'Leederville Stn', lat: -31.9395, lng: 115.8414, lines: ['Yanchep Line'] },
  { name: 'Glendalough Stn', lat: -31.9167, lng: 115.8184, lines: ['Yanchep Line'] },
  { name: 'Stirling Stn', lat: -31.8957, lng: 115.8047, lines: ['Yanchep Line'] },
  { name: 'Warwick Stn', lat: -31.8453, lng: 115.7959, lines: ['Yanchep Line'] },
  { name: 'Whitfords Stn', lat: -31.7977, lng: 115.7815, lines: ['Yanchep Line'] },
  { name: 'Joondalup Stn', lat: -31.7453, lng: 115.7669, lines: ['Yanchep Line'] },
  { name: 'Clarkson Stn', lat: -31.6889, lng: 115.7336, lines: ['Yanchep Line'] },
  { name: 'Butler Stn', lat: -31.6345, lng: 115.7013, lines: ['Yanchep Line'] },
  { name: 'Yanchep Stn', lat: -31.5471, lng: 115.6352, lines: ['Yanchep Line'] },
  // Armadale / Thornlie-Cockburn Line
  { name: 'Victoria Park Stn', lat: -31.9765, lng: 115.9012, lines: ['Armadale Line'] },
  { name: 'Cannington Stn', lat: -32.0156, lng: 115.9369, lines: ['Armadale Line', 'Thornlie-Cockburn Line'] },
  { name: 'Thornlie Stn', lat: -32.0628, lng: 115.9554, lines: ['Thornlie-Cockburn Line'] },
  { name: 'Gosnells Stn', lat: -32.0811, lng: 116.0005, lines: ['Armadale Line'] },
  { name: 'Armadale Stn', lat: -32.1526, lng: 116.0151, lines: ['Armadale Line'] },
];

const QUICK_ROUTES: Array<{
  label: string;
  from: SelectedEndpoint;
  to: SelectedEndpoint;
}> = [
  {
    label: 'Fremantle → Perth CBD',
    from: { label: 'Fremantle, WA', location: { lat: -32.0569, lng: 115.7439 } },
    to: { label: 'Perth CBD, WA', location: { lat: -31.9523, lng: 115.8613 } },
  },
  {
    label: 'Fremantle → Perth Airport',
    from: { label: 'Fremantle, WA', location: { lat: -32.0569, lng: 115.7439 } },
    to: { label: 'Perth Airport, WA', location: { lat: -31.9403, lng: 115.9672 } },
  },
  {
    label: 'Fremantle → Subiaco',
    from: { label: 'Fremantle, WA', location: { lat: -32.0569, lng: 115.7439 } },
    to: { label: 'Subiaco, WA', location: { lat: -31.9472, lng: 115.8236 } },
  },
  {
    label: 'Perth CBD → Cottesloe',
    from: { label: 'Perth CBD, WA', location: { lat: -31.9523, lng: 115.8613 } },
    to: { label: 'Cottesloe Beach, WA', location: { lat: -31.9942, lng: 115.7512 } },
  },
];

interface TrainEstimateInfo {
  available: boolean;
  modeBadge: string;
  lines: string[];
  durationMins: number;
  distanceMeters: number;
  summary: string;
  smartRider: string;
  cash: string;
  zoneLabel: string;
}

interface BusEstimateInfo {
  available: boolean;
  modeBadge: string;
  durationMins: number;
  distanceMeters: number;
  summary: string;
  smartRider: string;
  cash: string;
  zoneLabel: string;
}

interface FareResult {
  originLabel: string;
  destinationLabel: string;
  originPin: LatLng;
  destinationPin: LatLng;
  routeCoords: Array<[number, number]>; // [lat, lng] for Leaflet
  drivingDistanceMeters: number;
  drivingDurationMins: number;
  bus: BusEstimateInfo;
  train: TrainEstimateInfo;
}

function haversineKm(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function findNearestStation(pt: LatLng): { station: RailStation; distanceKm: number } {
  let best = PERTH_RAIL_STATIONS[0];
  let bestDist = Infinity;
  for (const stn of PERTH_RAIL_STATIONS) {
    const d = haversineKm(pt, { lat: stn.lat, lng: stn.lng });
    if (d < bestDist) {
      bestDist = d;
      best = stn;
    }
  }
  return { station: best, distanceKm: bestDist };
}

function isInsidePerthCbdFtz(pt: LatLng): boolean {
  return pt.lat >= -31.964 && pt.lat <= -31.943 && pt.lng >= 115.838 && pt.lng <= 115.878;
}

function estimateTransperthFare(distanceMeters: number, isFreeCbd: boolean) {
  if (isFreeCbd) {
    return {
      zoneLabel: 'Free Transit Zone',
      smartRider: 'Free',
      cash: 'Free (CAT / FTZ)',
    };
  }
  const km = distanceMeters / 1000;
  if (km <= 8) {
    return {
      zoneLabel: '1-Zone est.',
      smartRider: '$3.10',
      cash: '$3.50',
    };
  }
  return {
    zoneLabel: '2-Zone Cap est.',
    smartRider: '$4.16 – $4.68',
    cash: '$5.20',
  };
}

function estimateCarCosts(distanceMeters: number, durationMins: number) {
  const km = distanceMeters / 1000;
  const rideshareMid = Math.max(10, 4.5 + km * 1.45 + durationMins * 0.4);
  const rideshareLow = Math.max(9, Math.round(rideshareMid * 0.88));
  const rideshareHigh = Math.round(rideshareMid * 1.18);
  const fuelEstimate = Math.max(1.5, km * 0.18);

  return {
    rideshareLow,
    rideshareHigh,
    fuelEstimate: fuelEstimate.toFixed(2),
    dailyHireRange: '$65 – $95/day',
  };
}

function buildTransitEstimates(
  origin: LatLng,
  dest: LatLng,
  drivingMeters: number,
  drivingMins: number
): { bus: BusEstimateInfo; train: TrainEstimateInfo } {
  const km = drivingMeters / 1000;
  const isFreeCbd = isInsidePerthCbdFtz(origin) && isInsidePerthCbdFtz(dest);
  const fare = estimateTransperthFare(drivingMeters, isFreeCbd);

  // Bus availability & realistic Perth metro bus travel time
  const busAvailable = km <= 75;
  const busMins = Math.max(
    6,
    Math.round(drivingMins * 1.45 + (km > 12 ? 8 : 5))
  );
  const bus: BusEstimateInfo = {
    available: busAvailable,
    modeBadge: isFreeCbd ? 'Free CAT Bus' : km > 20 ? 'Bus / Transfer' : 'Direct Bus',
    durationMins: busMins,
    distanceMeters: drivingMeters,
    summary: isFreeCbd
      ? 'Free Perth CAT & CBD Free Transit Zone bus service'
      : 'Transperth metro bus network estimate',
    ...fare,
  };

  // Train availability based on real Perth rail station proximity
  const nearOrigin = findNearestStation(origin);
  const nearDest = findNearestStation(dest);
  const differentStations = nearOrigin.station.name !== nearDest.station.name;
  const sharedLines = nearOrigin.station.lines.filter((line) =>
    nearDest.station.lines.includes(line)
  );

  const directRailWalkable =
    differentStations && nearOrigin.distanceKm <= 2.4 && nearDest.distanceKm <= 2.4;
  const railWithFeederBus =
    differentStations &&
    km >= 6 &&
    nearOrigin.distanceKm <= 6.5 &&
    nearDest.distanceKm <= 6.5;

  let train: TrainEstimateInfo;
  if (directRailWalkable) {
    const railKm = haversineKm(
      { lat: nearOrigin.station.lat, lng: nearOrigin.station.lng },
      { lat: nearDest.station.lat, lng: nearDest.station.lng }
    );
    const walkMins = Math.round((nearOrigin.distanceKm + nearDest.distanceKm) * 11);
    const rideMins = Math.max(5, Math.round((railKm / 46) * 60) + (sharedLines.length > 0 ? 3 : 10));
    const lines =
      sharedLines.length > 0
        ? [sharedLines[0]]
        : [nearOrigin.station.lines[0], nearDest.station.lines[0]];

    train = {
      available: true,
      modeBadge: sharedLines.length > 0 ? 'Direct Train' : 'Train Transfer',
      lines,
      durationMins: rideMins + Math.min(walkMins, 18),
      distanceMeters: drivingMeters,
      summary: `${nearOrigin.station.name} → ${nearDest.station.name}`,
      ...fare,
    };
  } else if (railWithFeederBus) {
    const railKm = haversineKm(
      { lat: nearOrigin.station.lat, lng: nearOrigin.station.lng },
      { lat: nearDest.station.lat, lng: nearDest.station.lng }
    );
    const feederKm = nearOrigin.distanceKm + nearDest.distanceKm;
    const totalMins = Math.max(
      14,
      Math.round((railKm / 46) * 60 + (feederKm / 20) * 60 + 10)
    );
    const lines =
      sharedLines.length > 0
        ? [sharedLines[0]]
        : [nearOrigin.station.lines[0], nearDest.station.lines[0]];

    train = {
      available: true,
      modeBadge: 'Train + Bus',
      lines,
      durationMins: totalMins,
      distanceMeters: drivingMeters,
      summary: `Via ${nearOrigin.station.name} & ${nearDest.station.name}`,
      ...fare,
    };
  } else {
    train = {
      available: false,
      modeBadge: 'No rail line',
      lines: [],
      durationMins: 0,
      distanceMeters: 0,
      summary: 'No direct train station corridor between these points. Try Bus or Car Hire.',
      ...fare,
    };
  }

  return { bus, train };
}

function formatDistance(meters: number): string {
  if (meters <= 0) return '—';
  const km = meters / 1000;
  return km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`;
}

function formatDuration(mins: number): string {
  if (mins <= 0) return '—';
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem === 0 ? `${hrs} hr` : `${hrs} hr ${rem} min`;
}

interface PhotonFeature {
  geometry?: { coordinates?: [number, number] };
  properties?: {
    osm_id?: number;
    name?: string;
    street?: string;
    housenumber?: string;
    suburb?: string;
    city?: string;
    district?: string;
    state?: string;
    postcode?: string;
  };
}

/** Free, zero-API-key Perth location search using Photon (OpenStreetMap) with Nominatim fallback. */
async function searchPerthPlaces(
  query: string,
  signal?: AbortSignal
): Promise<PlaceOption[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(
    trimmed
  )}&lat=-31.9523&lon=115.8613&bbox=${PERTH_BBOX.west},${PERTH_BBOX.south},${PERTH_BBOX.east},${PERTH_BBOX.north}&limit=6&lang=en`;

  try {
    const res = await fetch(photonUrl, { signal });
    if (res.ok) {
      const data = (await res.json()) as { features?: PhotonFeature[] };
      const features = data.features ?? [];
      if (features.length > 0) {
        const seen = new Set<string>();
        const mapped: PlaceOption[] = [];

        for (const f of features) {
          const coords = f.geometry?.coordinates;
          const p = f.properties;
          if (!coords || coords.length < 2 || !p) continue;
          const [lng, lat] = coords;
          const primary =
            p.name ||
            [p.housenumber, p.street].filter(Boolean).join(' ') ||
            p.suburb ||
            p.city ||
            trimmed;
          const secondaryParts = [
            p.street && p.street !== primary ? p.street : null,
            p.suburb && p.suburb !== primary ? p.suburb : null,
            p.city && p.city !== primary ? p.city : null,
            p.state || 'WA',
            p.postcode,
          ].filter(Boolean);
          const secondary = secondaryParts.join(', ');
          const dedupeKey = `${primary.toLowerCase()}|${secondary.toLowerCase()}`;
          if (seen.has(dedupeKey)) continue;
          seen.add(dedupeKey);

          mapped.push({
            id: `${p.osm_id ?? ''}-${lat.toFixed(4)}-${lng.toFixed(4)}`,
            label: primary,
            secondary,
            location: { lat, lng },
          });
        }
        if (mapped.length > 0) return mapped;
      }
    }
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err;
  }

  // Fallback to Nominatim if Photon returned empty
  const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
    `${trimmed}, Perth, Western Australia`
  )}&countrycodes=au&limit=5`;
  const nomRes = await fetch(nomUrl, { signal });
  if (!nomRes.ok) return [];
  const nomData = (await nomRes.json()) as Array<{
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
  }>;

  return nomData.map((item) => {
    const parts = item.display_name.split(',').map((s) => s.trim());
    return {
      id: `nom-${item.place_id}`,
      label: parts[0] || trimmed,
      secondary: parts.slice(1, 4).join(', '),
      location: { lat: Number(item.lat), lng: Number(item.lon) },
    };
  });
}

/** Free, zero-API-key real road routing via OSRM public router with Haversine fallback. */
async function fetchDrivingRoute(
  origin: LatLng,
  dest: LatLng
): Promise<{
  distanceMeters: number;
  durationMins: number;
  coords: Array<[number, number]>;
}> {
  const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${dest.lng},${dest.lat}?overview=full&geometries=geojson`;
  try {
    const res = await fetch(url);
    if (res.ok) {
      const data = (await res.json()) as {
        code?: string;
        routes?: Array<{
          distance: number;
          duration: number;
          geometry?: { coordinates?: Array<[number, number]> };
        }>;
      };
      const primary = data.routes?.[0];
      if (primary && primary.distance > 0) {
        const coords: Array<[number, number]> = (
          primary.geometry?.coordinates ?? []
        ).map(([lng, lat]) => [lat, lng]);
        return {
          distanceMeters: primary.distance,
          durationMins: Math.max(1, Math.round(primary.duration / 60)),
          coords:
            coords.length >= 2
              ? coords
              : [
                  [origin.lat, origin.lng],
                  [dest.lat, dest.lng],
                ],
        };
      }
    }
  } catch (err) {
    console.warn('OSRM route fallback used:', err);
  }

  // Graceful fallback if OSRM demo server is busy
  const straightKm = haversineKm(origin, dest);
  const estRoadMeters = Math.max(500, Math.round(straightKm * 1.28 * 1000));
  const estMins = Math.max(3, Math.round((estRoadMeters / 1000 / 42) * 60));
  return {
    distanceMeters: estRoadMeters,
    durationMins: estMins,
    coords: [
      [origin.lat, origin.lng],
      [dest.lat, dest.lng],
    ],
  };
}

interface PlaceAutocompleteFieldProps {
  id: string;
  label: string;
  placeholder: string;
  dotColor: string;
  value: string;
  onChangeText: (text: string) => void;
  onSelectPlace: (endpoint: SelectedEndpoint) => void;
  onEnterSubmit: () => void;
}

const PlaceAutocompleteField: React.FC<PlaceAutocompleteFieldProps> = ({
  id,
  label,
  placeholder,
  dotColor,
  value,
  onChangeText,
  onSelectPlace,
  onEnterSubmit,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [suppressQuery, setSuppressQuery] = useState(false);
  const [suggestions, setSuggestions] = useState<PlaceOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    const trimmed = value.trim();
    if (!isFocused || suppressQuery || trimmed.length < 2) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setIsLoading(true);
      searchPerthPlaces(trimmed, controller.signal)
        .then((opts) => {
          setSuggestions(opts);
          setIsLoading(false);
        })
        .catch((err) => {
          if ((err as Error)?.name !== 'AbortError') {
            setSuggestions([]);
            setIsLoading(false);
          }
        });
    }, 260);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [value, isFocused, suppressQuery]);

  const showDropdown =
    isFocused && !suppressQuery && (suggestions.length > 0 || isLoading);

  return (
    <div ref={containerRef} className="relative">
      <label
        htmlFor={id}
        className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#73778C]"
      >
        {label}
      </label>
      <div className="relative flex items-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3 h-2.5 w-2.5 rounded-full ring-4 ring-white"
          style={{ backgroundColor: dotColor }}
        />
        <input
          id={id}
          type="text"
          value={value}
          onFocus={() => setIsFocused(true)}
          onChange={(e) => {
            setSuppressQuery(false);
            onChangeText(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              setIsFocused(false);
              onEnterSubmit();
            }
          }}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full rounded-xl border border-[#E4E7F2] bg-[#F8F9FD] py-2.5 pl-8 pr-8 text-[13px] font-medium text-[#1E2029] placeholder:text-[#969AB0] transition-all focus:border-[#5B5CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B5CE6]/20"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              setSuppressQuery(false);
              onChangeText('');
              setSuggestions([]);
            }}
            aria-label={`Clear ${label}`}
            className="absolute right-2.5 flex h-5 w-5 items-center justify-center rounded-full text-[#8A8E9E] hover:bg-[#ECEEF6] hover:text-[#1E2029]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div
          role="listbox"
          aria-label={`${label} suggestions`}
          className="absolute left-0 right-0 top-full z-[500] mt-1.5 overflow-hidden rounded-xl border border-[#E3E6F3] bg-white shadow-[0_14px_34px_-12px_rgba(30,32,41,0.22)]"
        >
          {isLoading && suggestions.length === 0 && (
            <div className="flex items-center gap-2 px-3 py-2.5 text-[12px] text-[#7A7E94]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#5B5CE6]" />
              <span>Searching Perth locations...</span>
            </div>
          )}

          {suggestions.length > 0 && (
            <ul className="max-h-56 divide-y divide-[#F3F4FA] overflow-y-auto">
              {suggestions.map((opt) => (
                <li key={opt.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSuppressQuery(true);
                      setIsFocused(false);
                      onSelectPlace({
                        label: opt.secondary
                          ? `${opt.label}, ${opt.secondary.split(',')[0]}`
                          : opt.label,
                        location: opt.location,
                      });
                    }}
                    className="flex w-full items-start gap-2.5 px-3 py-2 text-left transition-colors hover:bg-[#F5F6FE]"
                  >
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B5CE6]" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] font-semibold text-[#1E2029]">
                        {opt.label}
                      </div>
                      {opt.secondary && (
                        <div className="truncate text-[11px] text-[#84889E]">
                          {opt.secondary}
                        </div>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

function createPinIcon(letter: 'A' | 'B', bg: string, border: string): L.DivIcon {
  return L.divIcon({
    className: '',
    iconSize: [28, 34],
    iconAnchor: [14, 34],
    html: `<div style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:9999px;background:${bg};border:2.5px solid ${border};color:#ffffff;font-weight:800;font-size:12px;box-shadow:0 6px 14px rgba(15,23,42,0.28);font-family:system-ui,sans-serif;">${letter}</div>`,
  });
}

export const PerthFareCalculator: React.FC = () => {
  const [origin, setOrigin] = useState<SelectedEndpoint>({ label: '' });
  const [destination, setDestination] = useState<SelectedEndpoint>({ label: '' });
  const [selectedMode, setSelectedMode] = useState<ModeId>('car');
  const [isCalculating, setIsCalculating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<FareResult | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);

  // Initialize free Leaflet map with crisp Carto Voyager tiles (OpenStreetMap)
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [PERTH_DEFAULT_CENTER.lat, PERTH_DEFAULT_CENTER.lng],
      zoom: 11,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> &copy; <a href="https://carto.com/" target="_blank" rel="noopener noreferrer">CARTO</a>',
        maxZoom: 19,
      }
    ).addTo(map);

    routeLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      routeLayerRef.current = null;
    };
  }, []);

  // Update route polyline and markers whenever result or selectedMode changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = routeLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    if (!result) return;

    const strokeColor =
      selectedMode === 'car'
        ? '#5B5CE6'
        : selectedMode === 'bus'
        ? '#0EA5E9'
        : '#16A34A';

    const polyline = L.polyline(result.routeCoords, {
      color: strokeColor,
      weight: 5,
      opacity: 0.9,
      dashArray: selectedMode === 'train' ? '8 6' : undefined,
    }).addTo(layer);

    L.marker([result.originPin.lat, result.originPin.lng], {
      icon: createPinIcon('A', '#16A34A', '#ffffff'),
      title: `Start: ${result.originLabel}`,
    })
      .bindTooltip(`Start: ${result.originLabel}`, { direction: 'top', offset: [0, -28] })
      .addTo(layer);

    L.marker([result.destinationPin.lat, result.destinationPin.lng], {
      icon: createPinIcon('B', '#5B5CE6', '#ffffff'),
      title: `End: ${result.destinationLabel}`,
    })
      .bindTooltip(`End: ${result.destinationLabel}`, { direction: 'top', offset: [0, -28] })
      .addTo(layer);

    const bounds = polyline.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
    }
  }, [result, selectedMode]);

  const computeTrip = useCallback(
    async (fromEndpoint: SelectedEndpoint, toEndpoint: SelectedEndpoint) => {
      const fromText = fromEndpoint.label.trim();
      const toText = toEndpoint.label.trim();

      if (!fromText || !toText) {
        setErrorMessage('Please enter both a starting point and an ending point.');
        return;
      }

      setIsCalculating(true);
      setErrorMessage(null);

      try {
        let originLoc = fromEndpoint.location;
        let destLoc = toEndpoint.location;
        let resolvedFromLabel = fromText;
        let resolvedToLabel = toText;

        if (!originLoc) {
          const matches = await searchPerthPlaces(fromText);
          if (matches.length === 0) {
            setErrorMessage(
              `Could not find "${fromText}" in Perth. Try selecting a suburb or landmark from the suggestions.`
            );
            setIsCalculating(false);
            return;
          }
          originLoc = matches[0].location;
          resolvedFromLabel = matches[0].label;
        }

        if (!destLoc) {
          const matches = await searchPerthPlaces(toText);
          if (matches.length === 0) {
            setErrorMessage(
              `Could not find "${toText}" in Perth. Try selecting a suburb or landmark from the suggestions.`
            );
            setIsCalculating(false);
            return;
          }
          destLoc = matches[0].location;
          resolvedToLabel = matches[0].label;
        }

        const driving = await fetchDrivingRoute(originLoc, destLoc);
        const { bus, train } = buildTransitEstimates(
          originLoc,
          destLoc,
          driving.distanceMeters,
          driving.durationMins
        );

        setResult({
          originLabel: resolvedFromLabel,
          destinationLabel: resolvedToLabel,
          originPin: originLoc,
          destinationPin: destLoc,
          routeCoords: driving.coords,
          drivingDistanceMeters: driving.distanceMeters,
          drivingDurationMins: driving.durationMins,
          bus,
          train,
        });
        setSelectedMode('car');
      } catch (err) {
        console.error('Fare calculation error:', err);
        setErrorMessage(
          'Unable to calculate route right now. Please check your connection and try again.'
        );
      } finally {
        setIsCalculating(false);
      }
    },
    []
  );

  const handleSwap = () => {
    const nextOrigin = destination;
    const nextDest = origin;
    setOrigin(nextOrigin);
    setDestination(nextDest);
  };

  const handleQuickRoute = (preset: { from: SelectedEndpoint; to: SelectedEndpoint }) => {
    setOrigin(preset.from);
    setDestination(preset.to);
    void computeTrip(preset.from, preset.to);
  };

  const carEstimate = result
    ? estimateCarCosts(result.drivingDistanceMeters, result.drivingDurationMins)
    : null;

  const googleMapsDirectionsUrl = useMemo(() => {
    if (!origin.label.trim() || !destination.label.trim()) return null;
    const travelmode = selectedMode === 'car' ? 'driving' : 'transit';
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
      origin.label.trim()
    )}&destination=${encodeURIComponent(
      destination.label.trim()
    )}&travelmode=${travelmode}`;
  }, [origin.label, destination.label, selectedMode]);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E4E7F5] bg-white shadow-[0_12px_30px_-18px_rgba(91,92,230,0.28)]">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0F2FA] bg-gradient-to-r from-[#F6F7FF] via-white to-[#F4F7FF] px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#5B5CE6] text-white shadow-xs">
            <Calculator className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h4 className="text-[13.5px] font-bold text-[#1E2029] leading-tight">
              Perth Trip Fare Estimator
            </h4>
            <p className="text-[11px] text-[#7A7E94] leading-snug">
              Compare average Car Hire / Rideshare, Bus &amp; Train estimates between any two Perth points
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-lg bg-[#EEF0FF] px-2.5 py-1 text-[10.5px] font-semibold text-[#5B5CE6] whitespace-nowrap">
          <Navigation className="h-3 w-3" />
          Interactive Perth Routing
        </span>
      </div>

      {/* Inputs + Quick Trips */}
      <div className="p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-end gap-2.5">
          <PlaceAutocompleteField
            id="fare-origin-input"
            label="Starting Point"
            placeholder="e.g. Fremantle, Cottesloe, Murdoch..."
            dotColor="#16A34A"
            value={origin.label}
            onChangeText={(text) => setOrigin({ label: text })}
            onSelectPlace={(ep) => setOrigin(ep)}
            onEnterSubmit={() => void computeTrip(origin, destination)}
          />

          <div className="flex justify-center md:pb-1">
            <button
              type="button"
              onClick={handleSwap}
              title="Swap starting point and destination"
              aria-label="Swap starting point and destination"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E4E7F2] bg-[#F8F9FD] text-[#5B5CE6] transition-colors hover:bg-[#EEF0FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6]"
            >
              <ArrowUpDown className="h-4 w-4" />
            </button>
          </div>

          <PlaceAutocompleteField
            id="fare-destination-input"
            label="Ending Point"
            placeholder="e.g. Perth CBD, Subiaco, Perth Airport..."
            dotColor="#5B5CE6"
            value={destination.label}
            onChangeText={(text) => setDestination({ label: text })}
            onSelectPlace={(ep) => setDestination(ep)}
            onEnterSubmit={() => void computeTrip(origin, destination)}
          />
        </div>

        {/* Action bar + popular Perth routes */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-[#8A8E9E] mr-0.5">
              Quick routes:
            </span>
            {QUICK_ROUTES.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleQuickRoute(preset)}
                className="rounded-lg border border-[#E6E8F4] bg-[#F9FAFD] px-2.5 py-1 text-[11px] font-semibold text-[#4B4F65] transition-colors hover:border-[#C9CDF2] hover:bg-[#EEF0FF] hover:text-[#5B5CE6]"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={isCalculating || !origin.label.trim() || !destination.label.trim()}
            onClick={() => void computeTrip(origin, destination)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#5B5CE6] px-4 py-2 text-[12.5px] font-bold text-white shadow-xs transition-all hover:bg-[#4A4BD4] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCalculating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Calculating...</span>
              </>
            ) : (
              <>
                <RouteIcon className="h-3.5 w-3.5" />
                <span>Calculate Fare</span>
              </>
            )}
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[12px] text-amber-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Fare Comparison Cards */}
        {result && (
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#5C6073]">
              <div className="flex items-center gap-1.5 font-semibold text-[#1E2029] min-w-0">
                <span className="truncate max-w-[160px] sm:max-w-[240px]">
                  {result.originLabel}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#5B5CE6]" />
                <span className="truncate max-w-[160px] sm:max-w-[240px]">
                  {result.destinationLabel}
                </span>
              </div>
              <span className="text-[11px] text-[#8A8E9E]">
                Click a mode to highlight it on the map
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* 1. CAR HIRE / RIDESHARE CARD */}
              <button
                type="button"
                onClick={() => setSelectedMode('car')}
                className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all ${
                  selectedMode === 'car'
                    ? 'border-[#5B5CE6] bg-[#F6F7FF] ring-2 ring-[#5B5CE6]/15'
                    : 'border-[#ECEEF6] bg-[#FAFBFD] hover:border-[#D3D7F2] hover:bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#1E2029]">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#5B5CE6]/12 text-[#5B5CE6]">
                        <Car className="h-3.5 w-3.5" />
                      </span>
                      Car Hire / Rideshare
                    </span>
                    <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      Available
                    </span>
                  </div>

                  {carEstimate && (
                    <div className="mt-2.5 space-y-1.5">
                      <div>
                        <div className="text-[18px] font-extrabold tracking-tight text-[#1E2029]">
                          ${carEstimate.rideshareLow} – ${carEstimate.rideshareHigh}
                        </div>
                        <div className="text-[10.5px] font-medium text-[#73778C]">
                          Est. Uber / DiDi / Taxi trip (AUD)
                        </div>
                      </div>
                      <div className="rounded-lg bg-white/80 border border-[#EAEBF5] px-2.5 py-1.5 text-[11px] text-[#4C5066]">
                        <span className="font-semibold text-[#1E2029]">Self-drive car hire:</span>{' '}
                        ~${carEstimate.fuelEstimate} fuel + {carEstimate.dailyHireRange}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex items-center gap-3 border-t border-[#ECEEF6] pt-2 text-[11px] font-semibold text-[#5C6073]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-[#5B5CE6]" />
                    {formatDuration(result.drivingDurationMins)}
                  </span>
                  <span>•</span>
                  <span>{formatDistance(result.drivingDistanceMeters)}</span>
                </div>
              </button>

              {/* 2. BUS CARD */}
              <button
                type="button"
                onClick={() => setSelectedMode('bus')}
                className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all ${
                  selectedMode === 'bus'
                    ? 'border-[#0EA5E9] bg-[#F2FAFF] ring-2 ring-[#0EA5E9]/15'
                    : 'border-[#ECEEF6] bg-[#FAFBFD] hover:border-[#CBE8FA] hover:bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#1E2029]">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-sky-100 text-sky-600">
                        <Bus className="h-3.5 w-3.5" />
                      </span>
                      Transperth Bus
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                        result.bus.available
                          ? 'bg-sky-50 text-sky-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {result.bus.available ? result.bus.modeBadge : 'Outside metro'}
                    </span>
                  </div>

                  {result.bus.available ? (
                    <div className="mt-2.5 space-y-1.5">
                      <div>
                        <div className="text-[18px] font-extrabold tracking-tight text-[#1E2029]">
                          {result.bus.smartRider}
                        </div>
                        <div className="text-[10.5px] font-medium text-[#73778C]">
                          SmartRider ({result.bus.zoneLabel}) • Cash {result.bus.cash}
                        </div>
                      </div>
                      <p className="text-[11px] leading-snug text-[#5C6073]">
                        {result.bus.summary}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-2.5 text-[11.5px] text-[#8A8E9E]">
                      Outside standard Transperth metro bus range. Consider Car Hire.
                    </p>
                  )}
                </div>

                {result.bus.available && (
                  <div className="mt-3 flex items-center gap-3 border-t border-[#ECEEF6] pt-2 text-[11px] font-semibold text-[#5C6073]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-sky-600" />
                      ~{formatDuration(result.bus.durationMins)}
                    </span>
                    <span>•</span>
                    <span>{formatDistance(result.bus.distanceMeters)}</span>
                  </div>
                )}
              </button>

              {/* 3. TRAIN CARD */}
              <button
                type="button"
                onClick={() => setSelectedMode('train')}
                className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all ${
                  selectedMode === 'train'
                    ? 'border-[#16A34A] bg-[#F3FCF6] ring-2 ring-[#16A34A]/15'
                    : 'border-[#ECEEF6] bg-[#FAFBFD] hover:border-[#C5EED3] hover:bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#1E2029]">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                        <TrainFront className="h-3.5 w-3.5" />
                      </span>
                      Transperth Train
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                        result.train.available
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {result.train.modeBadge}
                    </span>
                  </div>

                  {result.train.available ? (
                    <div className="mt-2.5 space-y-1.5">
                      <div>
                        <div className="text-[18px] font-extrabold tracking-tight text-[#1E2029]">
                          {result.train.smartRider}
                        </div>
                        <div className="text-[10.5px] font-medium text-[#73778C]">
                          SmartRider ({result.train.zoneLabel}) • Cash {result.train.cash}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {result.train.lines.map((line) => (
                          <span
                            key={line}
                            className="inline-flex items-center rounded-md bg-white border border-emerald-200 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800"
                          >
                            {line}
                          </span>
                        ))}
                      </div>
                      <p className="text-[11px] leading-snug text-[#5C6073]">
                        {result.train.summary}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-2.5 text-[11.5px] text-[#8A8E9E]">
                      {result.train.summary}
                    </p>
                  )}
                </div>

                {result.train.available && (
                  <div className="mt-3 flex items-center gap-3 border-t border-[#ECEEF6] pt-2 text-[11px] font-semibold text-[#5C6073]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-emerald-600" />
                      ~{formatDuration(result.train.durationMins)}
                    </span>
                    <span>•</span>
                    <span>{formatDistance(result.train.distanceMeters)}</span>
                  </div>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Free OpenStreetMap / Leaflet Map (Zero API Key, Zero Billing) */}
        <div
          ref={mapContainerRef}
          className="relative z-0 h-[250px] sm:h-[295px] w-full overflow-hidden rounded-xl border border-[#E7E9F4] bg-[#F4F6FC]"
        />

        {/* Bottom disclaimer + Free Google Maps external link */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] text-[#84889E]">
          <span>
            Average Perth/WA estimates in AUD (Transperth 2-zone cap applies across metro bus &amp; train; rideshare/hire rates vary with demand).
          </span>
          {googleMapsDirectionsUrl && (
            <a
              href={googleMapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#5B5CE6] hover:text-[#4A4BD4]"
            >
              <span>Open live timetable in Google Maps</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
