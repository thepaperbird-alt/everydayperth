import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  Map as GoogleMap,
  Pin,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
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
import {
  notifyIfGmpQuotaError,
  useAutocompleteSuggestions,
} from '../hooks/useAutocompleteSuggestions';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as
  | string
  | undefined;

const PERTH_DEFAULT_CENTER = { lat: -31.985, lng: 115.83 };

const PERTH_AUTOCOMPLETE_OPTIONS: Partial<google.maps.places.AutocompleteRequest> = {
  includedRegionCodes: ['au'],
  locationBias: {
    center: { lat: -31.9523, lng: 115.8613 },
    radius: 50000,
  },
  language: 'en',
  region: 'AU',
};

const QUICK_ROUTES: Array<{ label: string; from: string; to: string }> = [
  { label: 'Fremantle → Perth CBD', from: 'Fremantle WA', to: 'Perth CBD WA' },
  {
    label: 'Fremantle → Perth Airport',
    from: 'Fremantle WA',
    to: 'Perth Airport WA',
  },
  {
    label: 'Fremantle → Booragoon',
    from: 'Fremantle WA',
    to: 'Westfield Booragoon WA',
  },
  {
    label: 'Perth CBD → Cottesloe',
    from: 'Perth CBD WA',
    to: 'Cottesloe Beach WA',
  },
];

type ModeId = 'car' | 'bus' | 'train';

interface SelectedEndpoint {
  label: string;
  location?: google.maps.LatLngLiteral;
}

interface TransitSegmentInfo {
  kind: 'bus' | 'train' | 'ferry' | 'other';
  lineName: string;
  stopCount: number;
}

interface ParsedTransitRoute {
  route: google.maps.routes.Route;
  distanceMeters: number;
  durationMillis: number;
  hasBus: boolean;
  hasTrain: boolean;
  segments: TransitSegmentInfo[];
  startLocation?: google.maps.LatLngLiteral;
  endLocation?: google.maps.LatLngLiteral;
}

interface ParsedDrivingRoute {
  route: google.maps.routes.Route;
  distanceMeters: number;
  durationMillis: number;
  startLocation?: google.maps.LatLngLiteral;
  endLocation?: google.maps.LatLngLiteral;
}

interface FareCalculationResult {
  originLabel: string;
  destinationLabel: string;
  driving: ParsedDrivingRoute | null;
  busRoute: ParsedTransitRoute | null;
  trainRoute: ParsedTransitRoute | null;
  originPin: google.maps.LatLngLiteral | null;
  destinationPin: google.maps.LatLngLiteral | null;
}

function toLatLngLiteral(
  pt: google.maps.LatLng | google.maps.LatLngLiteral | google.maps.LatLngAltitude | null | undefined
): google.maps.LatLngLiteral | undefined {
  if (!pt) return undefined;
  const lat = typeof pt.lat === 'function' ? pt.lat() : pt.lat;
  const lng = typeof pt.lng === 'function' ? pt.lng() : pt.lng;
  if (typeof lat !== 'number' || typeof lng !== 'number' || Number.isNaN(lat) || Number.isNaN(lng)) {
    return undefined;
  }
  return { lat, lng };
}

function classifyVehicleType(vehicleType: string | null | undefined): TransitSegmentInfo['kind'] {
  const upper = (vehicleType ?? '').toUpperCase();
  if (upper.includes('BUS') || upper === 'SHARE_TAXI') return 'bus';
  if (
    upper.includes('RAIL') ||
    upper.includes('TRAIN') ||
    upper === 'SUBWAY' ||
    upper === 'TRAM'
  ) {
    return 'train';
  }
  if (upper.includes('FERRY')) return 'ferry';
  return 'other';
}

function parseTransitRoute(route: google.maps.routes.Route): ParsedTransitRoute {
  const legs = route.legs ?? [];
  const segments: TransitSegmentInfo[] = [];
  let hasBus = false;
  let hasTrain = false;

  for (const leg of legs) {
    const steps = leg.steps ?? [];
    for (const step of steps) {
      const td = step.transitDetails;
      if (!td) continue;
      const line = td.transitLine;
      const kind = classifyVehicleType(line?.vehicle?.vehicleType);
      if (kind === 'bus') hasBus = true;
      if (kind === 'train') hasTrain = true;
      const shortName = line?.shortName?.trim();
      const fullName = line?.name?.trim();
      const label =
        shortName && fullName && !fullName.toLowerCase().includes(shortName.toLowerCase())
          ? `${shortName} ${fullName}`
          : shortName || fullName || (kind === 'train' ? 'Transperth Train' : 'Transperth Bus');
      segments.push({
        kind,
        lineName: label,
        stopCount: td.stopCount ?? 0,
      });
    }
  }

  const firstLeg = legs[0];
  const lastLeg = legs[legs.length - 1];

  return {
    route,
    distanceMeters: route.distanceMeters ?? firstLeg?.distanceMeters ?? 0,
    durationMillis: route.durationMillis ?? firstLeg?.durationMillis ?? 0,
    hasBus,
    hasTrain,
    segments,
    startLocation: toLatLngLiteral(firstLeg?.startLocation),
    endLocation: toLatLngLiteral(lastLeg?.endLocation),
  };
}

function formatDistance(meters: number): string {
  if (meters <= 0) return '—';
  const km = meters / 1000;
  return km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`;
}

function formatDuration(millis: number): string {
  if (millis <= 0) return '—';
  const totalMins = Math.max(1, Math.round(millis / 60000));
  if (totalMins < 60) return `${totalMins} min`;
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return mins === 0 ? `${hrs} hr` : `${hrs} hr ${mins} min`;
}

/**
 * Estimates Perth/WA average car hire & rideshare costs from driving distance & duration.
 * - Rideshare/Taxi WA average: ~$4.50 base + ~$1.45/km + ~$0.40/min (min ~$10)
 * - Car Hire fuel average: ~$0.18/km (based on ~9L/100km at ~$1.95/L Perth unleaded)
 */
function estimateCarCosts(distanceMeters: number, durationMillis: number) {
  const km = distanceMeters / 1000;
  const mins = durationMillis / 60000;
  const rideshareMid = Math.max(10, 4.5 + km * 1.45 + mins * 0.4);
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

/**
 * Estimates WA Transperth adult fares (SmartRider vs Cash).
 * Perth operates a metro 2-zone fare cap across the Transperth network:
 * - Short trips (<= 8 km): 1-Zone (~$3.10 SmartRider / ~$3.50 Cash)
 * - Longer metro trips (> 8 km): 2-Zone Cap (~$4.16–$4.68 SmartRider / ~$5.20 Cash)
 */
function estimateTransperthFare(distanceMeters: number) {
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
  const placesLib = useMapsLibrary('places');
  const [isFocused, setIsFocused] = useState(false);
  const [suppressQuery, setSuppressQuery] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const { suggestions, isLoading, error, retry, resetSession } =
    useAutocompleteSuggestions(
      value,
      PERTH_AUTOCOMPLETE_OPTIONS,
      isFocused && !suppressQuery
    );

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

  const handleSelectSuggestion = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      const pred = suggestion.placePrediction;
      if (!placesLib || !pred) return;

      const fallbackText = pred.text?.text ?? value;
      setSuppressQuery(true);
      setIsFocused(false);

      const place = pred.toPlace();
      try {
        // Uses JS SDK camelCase field names (Places API New)
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location', 'viewport'],
        });
        const resolvedLabel =
          place.displayName || place.formattedAddress || fallbackText;
        const resolvedLoc = toLatLngLiteral(place.location);
        onSelectPlace({
          label: resolvedLabel,
          location: resolvedLoc,
        });
        resetSession();
      } catch (err: unknown) {
        notifyIfGmpQuotaError(err);
        console.error('Place detail fetch halted:', err);
        onSelectPlace({ label: fallbackText });
        resetSession();
      }
    },
    [placesLib, value, onSelectPlace, resetSession]
  );

  const showDropdown =
    isFocused && !suppressQuery && (suggestions.length > 0 || isLoading || Boolean(error));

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
              resetSession();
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
          className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-[#E3E6F3] bg-white shadow-[0_14px_34px_-12px_rgba(30,32,41,0.22)]"
        >
          {isLoading && suggestions.length === 0 && (
            <div className="flex items-center gap-2 px-3 py-2.5 text-[12px] text-[#7A7E94]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#5B5CE6]" />
              <span>Searching Perth locations...</span>
            </div>
          )}

          {error && (
            <div className="flex items-center justify-between gap-2 px-3 py-2.5 text-[12px] text-amber-800 bg-amber-50">
              <span>Suggestions unavailable right now.</span>
              <button
                type="button"
                onClick={retry}
                className="font-semibold text-[#5B5CE6] underline hover:text-[#4A4BD4]"
              >
                Retry
              </button>
            </div>
          )}

          {suggestions.length > 0 && (
            <ul className="max-h-56 divide-y divide-[#F3F4FA] overflow-y-auto">
              {suggestions.map((suggestion) => {
                const pred = suggestion.placePrediction;
                if (!pred) return null;
                const mainText = pred.mainText?.text ?? pred.text?.text ?? '';
                const secondaryText = pred.secondaryText?.text ?? '';
                return (
                  <li key={pred.placeId || pred.text?.text}>
                    <button
                      type="button"
                      onClick={() => void handleSelectSuggestion(suggestion)}
                      className="flex w-full items-start gap-2.5 px-3 py-2 text-left transition-colors hover:bg-[#F5F6FE]"
                    >
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B5CE6]" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[12.5px] font-semibold text-[#1E2029]">
                          {mainText}
                        </div>
                        {secondaryText && (
                          <div className="truncate text-[11px] text-[#84889E]">
                            {secondaryText}
                          </div>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

interface RoutePolylineLayerProps {
  activeRoute: google.maps.routes.Route | null;
  strokeColor: string;
}

/** Renders the active route's native polylines via useRef and fits viewport cleanly. */
const RoutePolylineLayer: React.FC<RoutePolylineLayerProps> = ({
  activeRoute,
  strokeColor,
}) => {
  const map = useMap();
  const polylinesRef = useRef<google.maps.Polyline[]>([]);

  useEffect(() => {
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    if (!map || !activeRoute) return;

    const newPolylines = activeRoute.createPolylines();
    newPolylines.forEach((polyline: google.maps.Polyline) => {
      polyline.setOptions({
        strokeColor,
        strokeWeight: 5,
        strokeOpacity: 0.92,
      });
      polyline.setMap(map);
    });
    polylinesRef.current = newPolylines;

    if (activeRoute.viewport) {
      map.fitBounds(activeRoute.viewport, 44);
    }

    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, [map, activeRoute, strokeColor]);

  return null;
};

const FareCalculatorInner: React.FC = () => {
  // Modern Routes library via @vis.gl/react-google-maps (replaces legacy DirectionsService)
  // Ref: https://developers.google.com/maps/documentation/javascript/routes?utm_campaign=gmp_mcp_codeassist_v1_aistudio
  const routesLib = useMapsLibrary('routes');

  const [origin, setOrigin] = useState<SelectedEndpoint>({ label: '' });
  const [destination, setDestination] = useState<SelectedEndpoint>({ label: '' });
  const [selectedMode, setSelectedMode] = useState<ModeId>('car');
  const [isCalculating, setIsCalculating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<FareCalculationResult | null>(null);

  const inFlightKeyRef = useRef<string | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);

  const computeTrip = useCallback(
    async (
      fromEndpoint: SelectedEndpoint,
      toEndpoint: SelectedEndpoint,
      force = false
    ) => {
      const fromText = fromEndpoint.label.trim();
      const toText = toEndpoint.label.trim();

      if (!fromText || !toText) {
        setErrorMessage('Please enter both a starting point and an ending point.');
        return;
      }

      if (!routesLib) {
        setErrorMessage('Google Maps routing library is still loading. Please try again in a moment.');
        return;
      }

      const originArg: string | google.maps.LatLngLiteral =
        fromEndpoint.location ?? fromText;
      const destArg: string | google.maps.LatLngLiteral =
        toEndpoint.location ?? toText;

      const reqKey = `${
        typeof originArg === 'string'
          ? originArg.toLowerCase()
          : `${originArg.lat},${originArg.lng}`
      }->${
        typeof destArg === 'string'
          ? destArg.toLowerCase()
          : `${destArg.lat},${destArg.lng}`
      }`;

      if (!force && (inFlightKeyRef.current === reqKey || lastFetchedKeyRef.current === reqKey)) {
        return;
      }

      inFlightKeyRef.current = reqKey;
      setIsCalculating(true);
      setErrorMessage(null);

      try {
        // Run DRIVING and TRANSIT (with alternatives) in parallel using modern Route.computeRoutes
        const drivingRequest: google.maps.routes.ComputeRoutesRequest = {
          origin: originArg,
          destination: destArg,
          travelMode: 'DRIVING',
          fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'legs'],
          internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
        };

        const transitRequest: google.maps.routes.ComputeRoutesRequest = {
          origin: originArg,
          destination: destArg,
          travelMode: 'TRANSIT',
          computeAlternativeRoutes: true,
          fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'legs'],
          internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
        };

        const [drivingOutcome, transitOutcome] = await Promise.allSettled([
          routesLib.Route.computeRoutes(drivingRequest),
          routesLib.Route.computeRoutes(transitRequest),
        ]);

        // Only apply if this is still the latest request
        if (inFlightKeyRef.current !== reqKey) return;
        inFlightKeyRef.current = null;
        lastFetchedKeyRef.current = reqKey;

        let quotaTriggered = false;
        let parsedDriving: ParsedDrivingRoute | null = null;
        let parsedTransitList: ParsedTransitRoute[] = [];

        if (drivingOutcome.status === 'fulfilled') {
          const primaryDrive = drivingOutcome.value.routes?.[0];
          if (primaryDrive) {
            const firstLeg = primaryDrive.legs?.[0];
            const lastLeg = primaryDrive.legs?.[primaryDrive.legs.length - 1];
            parsedDriving = {
              route: primaryDrive,
              distanceMeters: primaryDrive.distanceMeters ?? firstLeg?.distanceMeters ?? 0,
              durationMillis: primaryDrive.durationMillis ?? firstLeg?.durationMillis ?? 0,
              startLocation: toLatLngLiteral(firstLeg?.startLocation),
              endLocation: toLatLngLiteral(lastLeg?.endLocation),
            };
          }
        } else {
          if (notifyIfGmpQuotaError(drivingOutcome.reason)) {
            quotaTriggered = true;
          }
          console.error('Driving route computation failed:', drivingOutcome.reason);
        }

        if (transitOutcome.status === 'fulfilled') {
          const transitRoutes = transitOutcome.value.routes ?? [];
          parsedTransitList = transitRoutes.map(parseTransitRoute);
        } else {
          if (notifyIfGmpQuotaError(transitOutcome.reason)) {
            quotaTriggered = true;
          }
          console.error('Transit route computation failed:', transitOutcome.reason);
        }

        if (!parsedDriving && parsedTransitList.length === 0) {
          setResult(null);
          setErrorMessage(
            quotaTriggered
              ? 'Google Maps Platform daily quota reached. Unable to compute live routes right now.'
              : 'No drivable or public transport route found between those two points. Try adding "Perth WA" or selecting a suggestion from the dropdown.'
          );
          return;
        }

        // Pick best Bus option (prefer bus-only first, otherwise fastest route involving a bus)
        const busRoute =
          parsedTransitList.find((r) => r.hasBus && !r.hasTrain) ??
          parsedTransitList.find((r) => r.hasBus) ??
          null;

        // Pick best Train option (prefer train-only first, otherwise fastest route involving a train)
        const trainRoute =
          parsedTransitList.find((r) => r.hasTrain && !r.hasBus) ??
          parsedTransitList.find((r) => r.hasTrain) ??
          null;

        const originPin =
          fromEndpoint.location ??
          parsedDriving?.startLocation ??
          trainRoute?.startLocation ??
          busRoute?.startLocation ??
          null;
        const destinationPin =
          toEndpoint.location ??
          parsedDriving?.endLocation ??
          trainRoute?.endLocation ??
          busRoute?.endLocation ??
          null;

        setResult({
          originLabel: fromText,
          destinationLabel: toText,
          driving: parsedDriving,
          busRoute,
          trainRoute,
          originPin,
          destinationPin,
        });

        // Default to Car if driving exists, otherwise whichever transit mode is available
        if (parsedDriving) {
          setSelectedMode('car');
        } else if (trainRoute) {
          setSelectedMode('train');
        } else if (busRoute) {
          setSelectedMode('bus');
        }
      } finally {
        if (inFlightKeyRef.current === reqKey) {
          inFlightKeyRef.current = null;
        }
        setIsCalculating(false);
      }
    },
    [routesLib]
  );

  const handleSwap = () => {
    const nextOrigin = destination;
    const nextDest = origin;
    setOrigin(nextOrigin);
    setDestination(nextDest);
    lastFetchedKeyRef.current = null;
  };

  const handleQuickRoute = (preset: { from: string; to: string }) => {
    const fromEp: SelectedEndpoint = { label: preset.from };
    const toEp: SelectedEndpoint = { label: preset.to };
    setOrigin(fromEp);
    setDestination(toEp);
    lastFetchedKeyRef.current = null;
    void computeTrip(fromEp, toEp, true);
  };

  const activeRouteObj = useMemo(() => {
    if (!result) return null;
    if (selectedMode === 'car') return result.driving?.route ?? null;
    if (selectedMode === 'bus') return result.busRoute?.route ?? result.driving?.route ?? null;
    return result.trainRoute?.route ?? result.driving?.route ?? null;
  }, [result, selectedMode]);

  const activeStrokeColor =
    selectedMode === 'car'
      ? '#5B5CE6'
      : selectedMode === 'bus'
      ? '#0EA5E9'
      : '#16A34A';

  const carEstimate = result?.driving
    ? estimateCarCosts(result.driving.distanceMeters, result.driving.durationMillis)
    : null;
  const busEstimate = result?.busRoute
    ? estimateTransperthFare(result.busRoute.distanceMeters)
    : null;
  const trainEstimate = result?.trainRoute
    ? estimateTransperthFare(result.trainRoute.distanceMeters)
    : null;

  const googleMapsDirectionsUrl = useMemo(() => {
    if (!origin.label.trim() || !destination.label.trim()) return null;
    const travelmode = selectedMode === 'car' ? 'driving' : 'transit';
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
      origin.label.trim()
    )}&destination=${encodeURIComponent(destination.label.trim())}&travelmode=${travelmode}`;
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
          Google Maps Live Routes
        </span>
      </div>

      {/* Inputs + Quick Trips */}
      <div className="p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-end gap-2.5">
          <PlaceAutocompleteField
            id="fare-origin-input"
            label="Starting Point"
            placeholder="e.g. Fremantle Station, Cottesloe..."
            dotColor="#16A34A"
            value={origin.label}
            onChangeText={(text) => {
              setOrigin({ label: text });
              lastFetchedKeyRef.current = null;
            }}
            onSelectPlace={(ep) => {
              setOrigin(ep);
              lastFetchedKeyRef.current = null;
            }}
            onEnterSubmit={() => void computeTrip(origin, destination, true)}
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
            placeholder="e.g. Perth CBD, Perth Airport..."
            dotColor="#5B5CE6"
            value={destination.label}
            onChangeText={(text) => {
              setDestination({ label: text });
              lastFetchedKeyRef.current = null;
            }}
            onSelectPlace={(ep) => {
              setDestination(ep);
              lastFetchedKeyRef.current = null;
            }}
            onEnterSubmit={() => void computeTrip(origin, destination, true)}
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
            onClick={() => void computeTrip(origin, destination, true)}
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
                Click a mode to preview its route on the map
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
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                        result.driving
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {result.driving ? 'Available' : 'Unavailable'}
                    </span>
                  </div>

                  {result.driving && carEstimate ? (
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
                  ) : (
                    <p className="mt-2.5 text-[11.5px] text-[#8A8E9E]">
                      Driving route not available between these points.
                    </p>
                  )}
                </div>

                {result.driving && (
                  <div className="mt-3 flex items-center gap-3 border-t border-[#ECEEF6] pt-2 text-[11px] font-semibold text-[#5C6073]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[#5B5CE6]" />
                      {formatDuration(result.driving.durationMillis)}
                    </span>
                    <span>•</span>
                    <span>{formatDistance(result.driving.distanceMeters)}</span>
                  </div>
                )}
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
                        result.busRoute
                          ? 'bg-sky-50 text-sky-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {result.busRoute
                        ? result.busRoute.hasTrain
                          ? 'Bus + Train'
                          : 'Direct Bus'
                        : 'Not listed'}
                    </span>
                  </div>

                  {result.busRoute && busEstimate ? (
                    <div className="mt-2.5 space-y-1.5">
                      <div>
                        <div className="text-[18px] font-extrabold tracking-tight text-[#1E2029]">
                          {busEstimate.smartRider}
                        </div>
                        <div className="text-[10.5px] font-medium text-[#73778C]">
                          SmartRider ({busEstimate.zoneLabel}) • Cash {busEstimate.cash}
                        </div>
                      </div>
                      {result.busRoute.segments.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {result.busRoute.segments.slice(0, 3).map((seg, idx) => (
                            <span
                              key={`${seg.lineName}-${idx}`}
                              className="inline-flex items-center rounded-md bg-white border border-sky-200 px-1.5 py-0.5 text-[10px] font-semibold text-sky-800 truncate max-w-[140px]"
                            >
                              {seg.lineName}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="mt-2.5 text-[11.5px] text-[#8A8E9E]">
                      No bus route returned for this trip right now. Check Train or Car Hire.
                    </p>
                  )}
                </div>

                {result.busRoute && (
                  <div className="mt-3 flex items-center gap-3 border-t border-[#ECEEF6] pt-2 text-[11px] font-semibold text-[#5C6073]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-sky-600" />
                      {formatDuration(result.busRoute.durationMillis)}
                    </span>
                    <span>•</span>
                    <span>{formatDistance(result.busRoute.distanceMeters)}</span>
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
                        result.trainRoute
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {result.trainRoute
                        ? result.trainRoute.hasBus
                          ? 'Train + Bus'
                          : 'Direct Train'
                        : 'No rail line'}
                    </span>
                  </div>

                  {result.trainRoute && trainEstimate ? (
                    <div className="mt-2.5 space-y-1.5">
                      <div>
                        <div className="text-[18px] font-extrabold tracking-tight text-[#1E2029]">
                          {trainEstimate.smartRider}
                        </div>
                        <div className="text-[10.5px] font-medium text-[#73778C]">
                          SmartRider ({trainEstimate.zoneLabel}) • Cash {trainEstimate.cash}
                        </div>
                      </div>
                      {result.trainRoute.segments.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {result.trainRoute.segments.slice(0, 3).map((seg, idx) => (
                            <span
                              key={`${seg.lineName}-${idx}`}
                              className="inline-flex items-center rounded-md bg-white border border-emerald-200 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 truncate max-w-[140px]"
                            >
                              {seg.lineName}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="mt-2.5 text-[11.5px] text-[#8A8E9E]">
                      No direct train connection found between these stops. Try Bus or Car Hire.
                    </p>
                  )}
                </div>

                {result.trainRoute && (
                  <div className="mt-3 flex items-center gap-3 border-t border-[#ECEEF6] pt-2 text-[11px] font-semibold text-[#5C6073]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-emerald-600" />
                      {formatDuration(result.trainRoute.durationMillis)}
                    </span>
                    <span>•</span>
                    <span>{formatDistance(result.trainRoute.distanceMeters)}</span>
                  </div>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Interactive Google Map with explicit height (CF2) & DEMO_MAP_ID for AdvancedMarker (CF9) */}
        <div className="relative h-[250px] sm:h-[295px] w-full overflow-hidden rounded-xl border border-[#E7E9F4] bg-[#F4F6FC]">
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={PERTH_DEFAULT_CENTER}
            defaultZoom={11}
            gestureHandling="greedy"
            streetViewControl={false}
            mapTypeControl={false}
            fullscreenControl={true}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            className="h-full w-full"
          >
            <RoutePolylineLayer
              activeRoute={activeRouteObj}
              strokeColor={activeStrokeColor}
            />

            {result?.originPin && (
              <AdvancedMarker
                position={result.originPin}
                title={`Start: ${result.originLabel}`}
              >
                <Pin
                  background="#16A34A"
                  borderColor="#14532D"
                  glyphColor="#FFFFFF"
                  glyphText="A"
                />
              </AdvancedMarker>
            )}

            {result?.destinationPin && (
              <AdvancedMarker
                position={result.destinationPin}
                title={`End: ${result.destinationLabel}`}
              >
                <Pin
                  background="#5B5CE6"
                  borderColor="#3730A3"
                  glyphColor="#FFFFFF"
                  glyphText="B"
                />
              </AdvancedMarker>
            )}
          </GoogleMap>
        </div>

        {/* Bottom disclaimer + Google Maps Directions link */}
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
              <span>Open live directions</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export const PerthFareCalculator: React.FC = () => {
  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-[12.5px] text-amber-900">
        <p className="font-bold">Google Maps API key not configured</p>
        <p className="mt-1 text-[12px]">
          Add <code className="font-mono font-semibold">VITE_GOOGLE_MAPS_API_KEY</code> to enable live Perth route &amp; fare estimates.
        </p>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={GOOGLE_MAPS_API_KEY}
      language="en"
      region="AU"
    >
      <FareCalculatorInner />
    </APIProvider>
  );
};
