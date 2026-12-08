import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Compass,
  Crosshair,
  Eye,
  Info,
  Layers,
  Loader2,
  LocateFixed,
  MapPin,
  Menu,
  Minus,
  Navigation,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Route,
  Scan,
  Search,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Video,
  X,
  Zap
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

// ============================================================================
// 1. HYDERABAD HUBS, BUILT-IN VIDEO PATHS & CORE UTILITY HELPERS
// ============================================================================

// Built-in Panjagutta MP4 video paths (place both files in: public/videos/)
const PANJAGUTTA_VIDEO_SOURCES = {
  raw: '/videos/panjagutta_raw.mp4',
  yolo: '/videos/panjagutta_yolo.mp4'
};

const HYDERABAD_CENTER = [78.4867, 17.385]; // [longitude, latitude] for MapLibre

const OPENFREEMAP_STYLES = {
  dark: {
    id: 'dark',
    label: 'OpenFreeMap Dark',
    url: 'https://tiles.openfreemap.org/styles/dark'
  },
  fiord: {
    id: 'fiord',
    label: 'OpenFreeMap Fiord',
    url: 'https://tiles.openfreemap.org/styles/fiord'
  },
  liberty: {
    id: 'liberty',
    label: 'OpenFreeMap Liberty',
    url: 'https://tiles.openfreemap.org/styles/liberty'
  },
  positron: {
    id: 'positron',
    label: 'OpenFreeMap Positron',
    url: 'https://tiles.openfreemap.org/styles/positron'
  }
};

const ALT_ROUTE_COLORS = ['#22d3ee', '#818cf8', '#f59e0b'];

const HYDERABAD_HUBS = [
  {
    id: 'hitec',
    name: 'HITEC City',
    nodeName: 'Cyber Towers – IKEA Rotary',
    zone: 'it_corridor',
    zoneLabel: 'IT Corridor',
    lat: 17.4483,
    lng: 78.3915,
    baseCongestion: 1.08
  },
  {
    id: 'gachibowli',
    name: 'Gachibowli',
    nodeName: 'Biodiversity – Financial Dist.',
    zone: 'it_corridor',
    zoneLabel: 'IT Corridor',
    lat: 17.4401,
    lng: 78.3489,
    baseCongestion: 1.05
  },
  {
    id: 'madhapur',
    name: 'Madhapur',
    nodeName: 'Ayyappa Society – Inorbit Rd',
    zone: 'it_corridor',
    zoneLabel: 'IT Corridor',
    lat: 17.4486,
    lng: 78.3908,
    baseCongestion: 1.06
  },
  {
    id: 'kondapur',
    name: 'Kondapur',
    nodeName: 'Kothaguda – Botanical Garden',
    zone: 'it_corridor',
    zoneLabel: 'IT Corridor',
    lat: 17.4622,
    lng: 78.3568,
    baseCongestion: 1.04
  },
  {
    id: 'jubilee',
    name: 'Jubilee Hills',
    nodeName: 'Checkpost – Cable Bridge Approach',
    zone: 'commercial',
    zoneLabel: 'Commercial',
    lat: 17.4319,
    lng: 78.4071,
    baseCongestion: 1.0
  },
  {
    id: 'banjara',
    name: 'Banjara Hills',
    nodeName: 'Road No. 12 – KBR Park',
    zone: 'commercial',
    zoneLabel: 'Commercial',
    lat: 17.4156,
    lng: 78.4347,
    baseCongestion: 0.99
  },
  {
    id: 'panjagutta',
    name: 'Panjagutta',
    nodeName: 'Panjagutta – Begumpet Flyover',
    zone: 'arterial',
    zoneLabel: 'Arterial Ring',
    lat: 17.4259,
    lng: 78.4512,
    baseCongestion: 1.06
  },
  {
    id: 'kukatpally',
    name: 'Kukatpally',
    nodeName: 'JNTU – KPHB NH-65 Corridor',
    zone: 'arterial',
    zoneLabel: 'Arterial Ring',
    lat: 17.4948,
    lng: 78.3996,
    baseCongestion: 1.05
  },
  {
    id: 'secunderabad',
    name: 'Secunderabad',
    nodeName: 'Paradise – Clock Tower',
    zone: 'arterial',
    zoneLabel: 'Arterial Ring',
    lat: 17.4399,
    lng: 78.4983,
    baseCongestion: 1.02
  },
  {
    id: 'charminar',
    name: 'Charminar',
    nodeName: 'Madina – Nayapul Old City',
    zone: 'commercial',
    zoneLabel: 'Heritage Core',
    lat: 17.3616,
    lng: 78.4747,
    baseCongestion: 1.03
  },
  {
    id: 'airport',
    name: 'RGI Airport',
    nodeName: 'Shamshabad ORR Exit 16',
    zone: 'airport_orr',
    zoneLabel: 'ORR / Airport',
    lat: 17.2403,
    lng: 78.4294,
    baseCongestion: 0.88
  }
];

const EXAMPLE_SEARCH_PROMPTS = [
  {
    originHubId: 'charminar',
    destinationHubId: 'gachibowli',
    label: 'Charminar → Gachibowli',
    tag: 'Old City to IT Hub'
  },
  {
    originHubId: 'hitec',
    destinationHubId: 'airport',
    label: 'HITEC City → RGI Airport',
    tag: 'IT Corridor to ORR'
  },
  {
    originHubId: 'hitec',
    destinationHubId: 'secunderabad',
    label: 'HITEC City → Secunderabad',
    tag: 'IT Corridor to North'
  },
  {
    originHubId: 'madhapur',
    destinationHubId: 'kukatpally',
    label: 'Madhapur → Kukatpally',
    tag: 'West Arterial'
  }
];

function createPlaceFromHub(hub) {
  if (!hub) return null;
  return {
    id: `hub-${hub.id}`,
    hubId: hub.id,
    name: hub.name,
    subtitle: `${hub.nodeName} · ${hub.zoneLabel}`,
    lat: hub.lat,
    lng: hub.lng
  };
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function stableHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
}

function formatMinutes(totalMins) {
  const wrapped = ((Math.round(totalMins) % 1440) + 1440) % 1440;
  const hh = String(Math.floor(wrapped / 60)).padStart(2, '0');
  const mm = String(wrapped % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

function formatDuration(mins) {
  const rounded = Math.max(1, Math.round(mins));
  if (rounded < 60) return `${rounded} min`;
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  return m === 0 ? `${h} hr` : `${h} hr ${m}m`;
}

// Always keeps "Moderately High" fully spelled out and styled in #ef4444 red
function getSeverityInfo(density) {
  if (density < 38) {
    return { label: 'Low', color: '#22c55e', bg: 'rgba(34,197,94,0.14)' };
  }
  if (density < 58) {
    return { label: 'Moderate', color: '#facc15', bg: 'rgba(250,204,21,0.14)' };
  }
  if (density < 78) {
    return { label: 'Moderately High', color: '#ef4444', bg: 'rgba(239,68,68,0.14)' };
  }
  return { label: 'High', color: '#dc2626', bg: 'rgba(220,38,38,0.18)' };
}

// ============================================================================
// 2. SMOOTH MULTI-STOP SEVERITY GRADIENT (GREEN -> YELLOW -> ORANGE-YELLOW -> RED)
// ============================================================================

const SEVERITY_COLOR_ANCHORS = [
  { v: 0, hex: '#22c55e' },
  { v: 26, hex: '#22c55e' },
  { v: 44, hex: '#facc15' },
  { v: 60, hex: '#f59e0b' },
  { v: 74, hex: '#f97316' },
  { v: 86, hex: '#ef4444' },
  { v: 100, hex: '#dc2626' }
];

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16)
  };
}

function lerpHex(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const r = Math.round(a.r + (b.r - a.r) * t);
  const g = Math.round(a.g + (b.g - a.g) * t);
  const bl = Math.round(a.b + (b.b - a.b) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function getGraphGradientColorAt(densityVal) {
  const v = clamp(densityVal, 0, 100);
  for (let i = 0; i < SEVERITY_COLOR_ANCHORS.length - 1; i += 1) {
    const a = SEVERITY_COLOR_ANCHORS[i];
    const b = SEVERITY_COLOR_ANCHORS[i + 1];
    if (v >= a.v && v <= b.v) {
      const t = b.v === a.v ? 0 : (v - a.v) / (b.v - a.v);
      return lerpHex(a.hex, b.hex, t);
    }
  }
  return '#dc2626';
}

function buildDynamicGradientStops(values, { isFill = false } = {}) {
  const safeVals = values.length ? values : [20, 80];
  const maxVal = Math.max(...safeVals);
  const minVal = isFill ? 0 : Math.min(...safeVals);
  const span = Math.max(1, maxVal - minVal);

  const steps = 18;
  const stops = [];
  for (let i = 0; i <= steps; i += 1) {
    const fracFromTop = i / steps;
    const densityAtOffset = maxVal - fracFromTop * span;
    const color = getGraphGradientColorAt(densityAtOffset);
    const opacity = isFill ? Number((0.46 * (1 - fracFromTop * 0.84)).toFixed(3)) : 1;
    stops.push({
      offset: `${(fracFromTop * 100).toFixed(1)}%`,
      color,
      opacity
    });
  }
  return stops;
}

// ============================================================================
// 3. REALISTIC HYDERABAD TRAFFIC MODEL, PHOTON SEARCH & OSRM ROUTING
// ============================================================================

function classifyZoneByLatLng(lat, lng, roadName = '') {
  const lower = (roadName || '').toLowerCase();
  if (
    lower.includes('outer ring') ||
    lower.includes('orr') ||
    lower.includes('pvnr') ||
    lower.includes('expressway') ||
    lower.includes('airport') ||
    lat < 17.31
  ) {
    return 'airport_orr';
  }
  if (lng < 78.405 && lat > 17.41 && lat < 17.48) {
    return 'it_corridor';
  }
  if (lat > 17.465 || lng > 78.485 || lower.includes('nh65') || lower.includes('nh 65')) {
    return 'arterial';
  }
  return 'commercial';
}

// Realistic Hyderabad 24-hour diurnal curves (00:00 -> 23:00) per traffic zone (Weekday)
const HYDERABAD_ZONE_CURVES = {
  it_corridor: [
    16, 13, 11, 10, 12, 18, 28, 46, 72, 86, 84, 70,
    60, 56, 58, 63, 72, 84, 92, 90, 78, 58, 38, 24
  ],
  commercial: [
    14, 11, 10, 9, 11, 16, 24, 38, 56, 68, 72, 74,
    70, 66, 64, 66, 72, 78, 84, 82, 74, 56, 36, 22
  ],
  arterial: [
    18, 14, 12, 11, 14, 22, 34, 52, 74, 82, 76, 68,
    64, 62, 63, 68, 74, 82, 86, 80, 68, 50, 34, 23
  ],
  airport_orr: [
    18, 16, 15, 17, 22, 26, 30, 36, 44, 48, 44, 38,
    36, 35, 37, 40, 44, 50, 54, 52, 46, 36, 28, 22
  ]
};

// Realistic Hyderabad 24-hour weekend diurnal curves
const HYDERABAD_WEEKEND_CURVES = {
  it_corridor: [
    15, 12, 10, 9, 10, 13, 18, 24, 30, 36, 44, 54,
    60, 62, 58, 60, 66, 74, 78, 76, 68, 54, 38, 24
  ],
  commercial: [
    16, 13, 11, 10, 11, 14, 20, 28, 36, 46, 58, 70,
    76, 78, 74, 76, 82, 86, 88, 86, 78, 64, 46, 28
  ],
  arterial: [
    16, 13, 11, 10, 12, 16, 22, 30, 38, 46, 54, 62,
    66, 68, 64, 66, 72, 78, 80, 76, 66, 52, 38, 24
  ],
  airport_orr: [
    20, 18, 17, 19, 24, 28, 32, 36, 42, 46, 48, 44,
    40, 38, 40, 44, 48, 54, 56, 54, 48, 40, 32, 25
  ]
};

function getZoneDensityAtMinute(zone, totalMinutes, dayType = 'weekday') {
  const table = dayType === 'weekend' ? HYDERABAD_WEEKEND_CURVES : HYDERABAD_ZONE_CURVES;
  const curve = table[zone] || table.it_corridor;
  const wrapped = ((totalMinutes % 1440) + 1440) % 1440;
  const hourFloat = wrapped / 60;
  const h0 = Math.floor(hourFloat) % 24;
  const h1 = (h0 + 1) % 24;
  const t = hourFloat - Math.floor(hourFloat);
  const smoothT = t * t * (3 - 2 * t);
  return curve[h0] * (1 - smoothT) + curve[h1] * smoothT;
}

// Photon Geocoding Cache & Search (Hyderabad-biased)
const photonCache = new Map();

async function searchPhotonLocations(query, signal) {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  const cacheKey = trimmed.toLowerCase();
  if (photonCache.has(cacheKey)) {
    return photonCache.get(cacheKey);
  }

  const params = new URLSearchParams({
    q: `${trimmed}, Hyderabad`,
    lat: '17.3850',
    lon: '78.4867',
    limit: '6',
    lang: 'en'
  });

  const response = await fetch(`https://photon.komoot.io/api/?${params.toString()}`, {
    signal,
    headers: { Accept: 'application/json' }
  });

  if (!response.ok) {
    throw new Error(`Photon geocoding returned HTTP ${response.status}`);
  }

  const data = await response.json();
  const features = Array.isArray(data?.features) ? data.features : [];

  const results = features
    .filter((f) => Array.isArray(f?.geometry?.coordinates) && f.geometry.coordinates.length >= 2)
    .map((f, idx) => {
      const [lng, lat] = f.geometry.coordinates;
      const p = f.properties || {};
      const name = p.name || p.street || p.district || p.city || trimmed;
      const parts = [p.street, p.district, p.locality, p.city, p.state]
        .filter((val) => val && val !== name)
        .filter((val, i, arr) => arr.indexOf(val) === i);
      return {
        id: `photon-${p.osm_id || idx}-${lat.toFixed(4)}-${lng.toFixed(4)}`,
        name,
        subtitle: parts.join(', ') || 'Hyderabad, Telangana',
        lat,
        lng
      };
    });

  photonCache.set(cacheKey, results);
  return results;
}

// Parses a single raw OSRM route into GeoJSON [lng, lat] coordinates with road steps
function parseOsrmRoute(route, idx, originPlace) {
  const coordinates = Array.isArray(route.geometry?.coordinates)
    ? route.geometry.coordinates
    : [];
  const distanceKm = Number((route.distance / 1000).toFixed(1));
  const baselineDurationMinutes = Math.max(1, Math.round(route.duration / 60));

  const rawSteps = route.legs?.flatMap((leg) => leg.steps || []) || [];
  const mergedSteps = [];

  rawSteps.forEach((step) => {
    const roadName = (step.name || step.ref || '').trim();
    const stepCoords = Array.isArray(step.geometry?.coordinates)
      ? step.geometry.coordinates
      : [];
    if (!stepCoords.length || step.distance < 35) return;

    const label = roadName || 'Unnamed Connecting Road';
    const prev = mergedSteps[mergedSteps.length - 1];
    if (prev && prev.road === label) {
      prev.distanceMeters += step.distance;
      prev.durationSeconds += step.duration;
      prev.coordinates.push(...stepCoords.slice(1));
    } else {
      mergedSteps.push({
        road: label,
        distanceMeters: step.distance,
        durationSeconds: step.duration,
        coordinates: [...stepCoords]
      });
    }
  });

  const steps = mergedSteps.map((s, sIdx) => {
    const mid = s.coordinates[Math.floor(s.coordinates.length / 2)] || [
      originPlace.lng,
      originPlace.lat
    ];
    const zone = classifyZoneByLatLng(mid[1], mid[0], s.road);
    return {
      id: `osrm-${idx}-step-${sIdx}`,
      road: s.road,
      distanceKm: Number(Math.max(0.1, s.distanceMeters / 1000).toFixed(1)),
      baseMin: Math.max(1, Math.round(s.durationSeconds / 60)),
      zone,
      coordinates: s.coordinates
    };
  });

  const legSummary = (route.legs || [])
    .map((leg) => (leg.summary || '').trim())
    .filter(Boolean)
    .join(', ');
  const topNamed = [...steps]
    .filter((s) => s.road !== 'Unnamed Connecting Road')
    .sort((a, b) => b.distanceKm - a.distanceKm)
    .slice(0, 2)
    .map((s) => s.road);

  const routeLabel =
    topNamed.length > 0
      ? `via ${topNamed.join(' & ')}`
      : legSummary
      ? `via ${legSummary}`
      : `Driving Route ${idx + 1}`;

  const hasExpressway = steps.some((s) => s.zone === 'airport_orr');

  return {
    id: `osrm-route-${idx}`,
    index: idx,
    name: routeLabel,
    distanceKm,
    baselineDurationMinutes,
    coordinates,
    steps,
    altColor: ALT_ROUTE_COLORS[idx % ALT_ROUTE_COLORS.length],
    hasExpressway
  };
}

// Calculates real road-following driving routes (up to 3 distinct alternatives) from OSRM
async function computeOsrmRoutes(originPlace, destinationPlace, signal) {
  if (!originPlace || !destinationPlace) {
    throw new Error('Origin and Destination coordinates are required.');
  }

  const coordsPath = `${originPlace.lng},${originPlace.lat};${destinationPlace.lng},${destinationPlace.lat}`;
  const url = `https://router.project-osrm.org/route/v1/driving/${coordsPath}?overview=full&geometries=geojson&alternatives=3&steps=true`;

  const response = await fetch(url, {
    signal,
    headers: { Accept: 'application/json' }
  });

  if (!response.ok) {
    throw new Error(`OSRM routing server returned HTTP ${response.status}.`);
  }

  const data = await response.json();
  if (data?.code !== 'Ok' || !Array.isArray(data?.routes) || data.routes.length === 0) {
    throw new Error(data?.message || 'OSRM could not find a drivable route between these points.');
  }

  const rawCandidates = [...data.routes];

  // Query up to 2 real road-following via-corridor routes if primary OSRM returned < 3 routes
  const dLat = destinationPlace.lat - originPlace.lat;
  const dLng = destinationPlace.lng - originPlace.lng;
  const span = Math.hypot(dLat, dLng);

  if (rawCandidates.length < 3 && span > 0.012) {
    const midLat = (originPlace.lat + destinationPlace.lat) / 2;
    const midLng = (originPlace.lng + destinationPlace.lng) / 2;
    const pLat = -dLng / span;
    const pLng = dLat / span;
    const offset = clamp(span * 0.22, 0.009, 0.042);

    const viaPoints = [
      { lat: midLat + pLat * offset, lng: midLng + pLng * offset },
      { lat: midLat - pLat * offset, lng: midLng - pLng * offset }
    ];

    const viaResponses = await Promise.allSettled(
      viaPoints.map(async (via) => {
        const viaPath = `${originPlace.lng},${originPlace.lat};${via.lng.toFixed(
          5
        )},${via.lat.toFixed(5)};${destinationPlace.lng},${destinationPlace.lat}`;
        const viaUrl = `https://router.project-osrm.org/route/v1/driving/${viaPath}?overview=full&geometries=geojson&steps=true`;
        const res = await fetch(viaUrl, { signal, headers: { Accept: 'application/json' } });
        if (!res.ok) return null;
        const json = await res.json();
        return json?.code === 'Ok' && Array.isArray(json.routes) && json.routes[0]
          ? json.routes[0]
          : null;
      })
    );

    viaResponses.forEach((settled) => {
      if (settled.status === 'fulfilled' && settled.value) {
        rawCandidates.push(settled.value);
      }
    });
  }

  const parsedAll = rawCandidates.map((r, i) => parseOsrmRoute(r, i, originPlace));
  const minDist = Math.min(...parsedAll.map((r) => r.distanceKm));

  const distinct = [];
  for (const candidate of parsedAll) {
    if (distinct.length > 0 && candidate.distanceKm > Math.max(minDist * 1.8, minDist + 14)) {
      continue;
    }
    const isDuplicate = distinct.some((existing) => {
      const distClose = Math.abs(existing.distanceKm - candidate.distanceKm) < 0.6;
      const sameName = existing.name.toLowerCase() === candidate.name.toLowerCase();
      return sameName && distClose;
    });
    if (!isDuplicate) {
      distinct.push(candidate);
    }
  }

  return distinct
    .sort((a, b) => a.baselineDurationMinutes - b.baselineDurationMinutes)
    .slice(0, 3)
    .map((route, idx, arr) => {
      let displayName = route.name;
      const duplicateNameCount = arr.slice(0, idx).filter((r) => r.name === route.name).length;
      if (duplicateNameCount > 0) {
        const extraRoad = [...route.steps]
          .filter(
            (s) =>
              s.road !== 'Unnamed Connecting Road' &&
              !route.name.toLowerCase().includes(s.road.toLowerCase())
          )
          .sort((a, b) => b.distanceKm - a.distanceKm)[0];
        displayName = extraRoad
          ? `${route.name} · ${extraRoad.road}`
          : `${route.name} (Alt ${idx + 1})`;
      }

      return {
        ...route,
        id: `osrm-route-${idx}`,
        index: idx,
        name: displayName,
        altColor: ALT_ROUTE_COLORS[idx % ALT_ROUTE_COLORS.length],
        steps: route.steps.map((s, sIdx) => ({
          ...s,
          id: `osrm-${idx}-step-${sIdx}`
        }))
      };
    });
}

// Realistic Hyderabad moving speeds & signalized junction dwell per road zone
const HYDERABAD_ZONE_SPEEDS = {
  it_corridor: { freeFlowKmh: 36, peakKmh: 12.0, signalMinPerKm: 0.35 },
  commercial: { freeFlowKmh: 33, peakKmh: 11.2, signalMinPerKm: 0.42 },
  arterial: { freeFlowKmh: 40, peakKmh: 14.0, signalMinPerKm: 0.28 },
  airport_orr: { freeFlowKmh: 78, peakKmh: 34.0, signalMinPerKm: 0.05 }
};

function computeHyderabadSegmentMinutes(distanceKm, zone, density) {
  const profile = HYDERABAD_ZONE_SPEEDS[zone] || HYDERABAD_ZONE_SPEEDS.it_corridor;
  const u = clamp((density - 10) / 84, 0, 1);
  const movingKmh =
    profile.peakKmh + (profile.freeFlowKmh - profile.peakKmh) * Math.pow(1 - u, 1.45);
  const travelMin = (distanceKm / movingKmh) * 60;
  const signalMin = distanceKm * profile.signalMinPerKm * (0.45 + 1.35 * u);
  return travelMin + signalMin;
}

// Evaluates FlowSense Recorded Data congestion & realistic Hyderabad ETA for an OSRM route
function evaluateOsrmRouteAtMinute(osrmRoute, minutesOfDay, dayType = 'weekday') {
  let totalWeightedDensity = 0;
  let totalDist = 0;
  let totalPredictedMin = 0;
  let totalFreeFlowMin = 0;
  let congestedSegmentCount = 0;

  const segments = (osrmRoute.steps || []).map((step) => {
    const baseZoneD = getZoneDensityAtMinute(step.zone, minutesOfDay, dayType);
    const micro = (stableHash(`${step.road}-${step.id}`) - 0.5) * 8;
    const density = Math.round(clamp(baseZoneD + micro, 10, 96));
    const severity = getSeverityInfo(density);
    if (density >= 58) congestedSegmentCount += 1;

    totalWeightedDensity += density * step.distanceKm;
    totalDist += step.distanceKm;
    totalPredictedMin += computeHyderabadSegmentMinutes(step.distanceKm, step.zone, density);
    totalFreeFlowMin += computeHyderabadSegmentMinutes(step.distanceKm, step.zone, 15);

    return {
      id: step.id,
      name: step.road,
      distanceKm: step.distanceKm,
      baseMin: step.baseMin,
      density,
      severity,
      coordinates: step.coordinates
    };
  });

  const avgDensity =
    totalDist > 0
      ? Math.round(totalWeightedDensity / totalDist)
      : Math.round(getZoneDensityAtMinute('it_corridor', minutesOfDay, dayType));
  const severity = getSeverityInfo(avgDensity);

  const distanceScale =
    totalDist > 0 && osrmRoute.distanceKm > 0 ? osrmRoute.distanceKm / totalDist : 1;
  const junctionStartupBuffer = 1.2 + (avgDensity / 100) * 1.1;

  const baselineDurationMinutes = Math.max(
    osrmRoute.baselineDurationMinutes,
    Math.round(
      (totalDist > 0
        ? totalFreeFlowMin * distanceScale
        : computeHyderabadSegmentMinutes(osrmRoute.distanceKm, 'it_corridor', 15)) + 1.0
    )
  );

  const predictedDurationMinutes = Math.max(
    baselineDurationMinutes,
    Math.round(
      (totalDist > 0
        ? totalPredictedMin * distanceScale
        : computeHyderabadSegmentMinutes(osrmRoute.distanceKm, 'it_corridor', avgDensity)) +
        junctionStartupBuffer
    )
  );

  const avgSpeedKmh = Math.max(
    8,
    Math.round((osrmRoute.distanceKm / Math.max(1, predictedDurationMinutes)) * 60)
  );

  return {
    density: avgDensity,
    severity,
    predictedDurationMinutes,
    baselineDurationMinutes,
    avgSpeedKmh,
    congestedSegmentCount,
    segments
  };
}

// Builds the 24-hour (00:00 – 23:59) series strictly tied to the selected OSRM route
function buildSelectedRoute24hSeries(selectedRoute, dayType = 'weekday') {
  const points = [];
  for (let h = 0; h < 24; h += 1) {
    const mins = h * 60;
    if (selectedRoute) {
      const ev = evaluateOsrmRouteAtMinute(selectedRoute, mins, dayType);
      points.push({
        hour: h,
        minutes: mins,
        time: `${String(h).padStart(2, '0')}:00`,
        density: ev.density,
        durationMinutes: ev.predictedDurationMinutes,
        baselineDurationMinutes: ev.baselineDurationMinutes,
        severity: ev.severity.label,
        sourceLabel: `FlowSense Forecast (${dayType === 'weekend' ? 'Weekend' : 'Weekday'}) · Recorded Data`
      });
    } else {
      const d = Math.round(getZoneDensityAtMinute('it_corridor', mins, dayType));
      points.push({
        hour: h,
        minutes: mins,
        time: `${String(h).padStart(2, '0')}:00`,
        density: d,
        durationMinutes: Math.round(computeHyderabadSegmentMinutes(8, 'it_corridor', d) + 1.5),
        baselineDurationMinutes: Math.round(computeHyderabadSegmentMinutes(8, 'it_corridor', 15) + 1),
        severity: getSeverityInfo(d).label,
        sourceLabel: `Hyderabad Avg (${dayType === 'weekend' ? 'Weekend' : 'Weekday'}) · Recorded Data`
      });
    }
  }

  const endMins = 1439;
  if (selectedRoute) {
    const endEv = evaluateOsrmRouteAtMinute(selectedRoute, endMins, dayType);
    points.push({
      hour: 24,
      minutes: endMins,
      time: '23:59',
      density: endEv.density,
      durationMinutes: endEv.predictedDurationMinutes,
      baselineDurationMinutes: endEv.baselineDurationMinutes,
      severity: endEv.severity.label,
      sourceLabel: `FlowSense Forecast (${dayType === 'weekend' ? 'Weekend' : 'Weekday'}) · Recorded Data`
    });
  } else {
    const d = Math.round(getZoneDensityAtMinute('it_corridor', endMins, dayType));
    points.push({
      hour: 24,
      minutes: endMins,
      time: '23:59',
      density: d,
      durationMinutes: Math.round(computeHyderabadSegmentMinutes(8, 'it_corridor', d) + 1.5),
      baselineDurationMinutes: Math.round(computeHyderabadSegmentMinutes(8, 'it_corridor', 15) + 1),
      severity: getSeverityInfo(d).label,
      sourceLabel: `Hyderabad Avg (${dayType === 'weekend' ? 'Weekend' : 'Weekday'}) · Recorded Data`
    });
  }

  return points;
}

// Near-term 15-minute Smart Departure Engine anchored to the selected OSRM route
function computeSmartDepartureForRoute(selectedRoute, baseMinutes, mode = 'balanced', dayType = 'weekday') {
  if (!selectedRoute) return null;

  const offsets = [0, 15, 30, 45, 60, 75, 90];
  const candidates = offsets.map((offset) => {
    const mins = (baseMinutes + offset) % 1440;
    const ev = evaluateOsrmRouteAtMinute(selectedRoute, mins, dayType);
    return {
      offset,
      minutes: mins,
      timeLabel: formatMinutes(mins),
      durationMinutes: ev.predictedDurationMinutes,
      density: ev.density,
      severity: ev.severity
    };
  });

  const now = candidates[0];
  let best = now;

  if (mode === 'fastest') {
    best = candidates.reduce((acc, c) => {
      if (c.durationMinutes < acc.durationMinutes) return c;
      if (c.durationMinutes === acc.durationMinutes && c.density < acc.density) return c;
      return acc;
    }, now);
  } else if (mode === 'least_congested') {
    best = candidates.reduce((acc, c) => {
      if (c.density < acc.density) return c;
      if (c.density === acc.density && c.durationMinutes < acc.durationMinutes) return c;
      return acc;
    }, now);
  } else {
    const score = (c) => c.durationMinutes * 0.65 + c.density * 0.35 + c.offset * 0.04;
    best = candidates.reduce((acc, c) => (score(c) < score(acc) ? c : acc), now);
  }

  const timeSaved = Math.max(0, now.durationMinutes - best.durationMinutes);
  const densityDelta = best.density - now.density;
  const future60 = candidates[4] || candidates[candidates.length - 1];
  const trendDelta = future60.density - now.density;

  let trendLabel = 'Stable next 60m';
  let trendDirection = 'flat';
  if (trendDelta >= 6) {
    trendLabel = `Rising +${trendDelta}% in 60m`;
    trendDirection = 'up';
  } else if (trendDelta <= -6) {
    trendLabel = `Easing ${trendDelta}% in 60m`;
    trendDirection = 'down';
  }

  const shouldLeaveNow = best.offset === 0 || (timeSaved <= 1 && densityDelta >= -3);

  const headline = shouldLeaveNow
    ? `Leave at ${now.timeLabel} — optimal near-term window`
    : `Wait ${best.offset}m · Depart at ${best.timeLabel}`;

  const summary = shouldLeaveNow
    ? `Conditions stay near their best right now (${now.density}% ${now.severity.label}). Waiting offers minimal reduction.`
    : `Departing at ${best.timeLabel} trims journey time to ${formatDuration(
        best.durationMinutes
      )} with ${Math.abs(densityDelta)}% lower corridor density.`;

  return {
    now,
    best,
    shouldLeaveNow,
    timeSaved,
    densityDelta,
    trendLabel,
    trendDirection,
    headline,
    summary,
    candidates
  };
}

// ============================================================================
// 4. ANALYTICS DATASET, PEAK TRAFFIC PERIODS & CAMERA FEEDS (RECORDED DATA)
// ============================================================================

const PEAK_PERIOD_CARDS_WEEKDAY = [
  {
    title: 'Morning IT Rush',
    window: '08:45 – 11:00',
    peakDensity: 86,
    corridor: 'HITEC City · Madhapur · Kondapur',
    note: 'Heavy inbound tech-park flow across Cyber Towers, IKEA Rotary & Kothaguda.'
  },
  {
    title: 'Midday Commercial Flow',
    window: '12:30 – 15:00',
    peakDensity: 66,
    corridor: 'Banjara Hills · Jubilee Hills · Panjagutta',
    note: 'Steady retail and central arterial demand with moderate signalized queues.'
  },
  {
    title: 'Evening IT Exodus',
    window: '17:45 – 20:45',
    peakDensity: 92,
    corridor: 'Mindspace · Biodiversity · Gachibowli',
    note: 'Peak outbound surge toward Jubilee Hills, Kukatpally & Nehru ORR feeder ramps.'
  },
  {
    title: 'Late-Night ORR Window',
    window: '22:30 – 05:30',
    peakDensity: 24,
    corridor: 'Nehru ORR · Shamshabad Airport Corridor',
    note: 'Free-flowing expressway throughput with minimal intersection delay citywide.'
  }
];

const PEAK_PERIOD_CARDS_WEEKEND = [
  {
    title: 'Relaxed Morning Flow',
    window: '07:00 – 11:00',
    peakDensity: 38,
    corridor: 'HITEC City · Gachibowli · Kondapur',
    note: 'Significantly lighter IT corridor traffic with smooth signal clearance.'
  },
  {
    title: 'Afternoon Mall & Retail Peak',
    window: '12:30 – 16:00',
    peakDensity: 76,
    corridor: 'Inorbit · IKEA · Banjara & Jubilee Hills',
    note: 'Family shopping and dining buildup around major malls and Old City bazaars.'
  },
  {
    title: 'Weekend Evening Leisure Surge',
    window: '17:30 – 21:30',
    peakDensity: 86,
    corridor: 'Cable Bridge · Tank Bund · Charminar',
    note: 'Heavy leisure, dining, and sightseeing congestion across commercial & lake corridors.'
  },
  {
    title: 'Late-Night City & ORR',
    window: '22:30 – 05:30',
    peakDensity: 28,
    corridor: 'Nehru ORR · Shamshabad Airport Corridor',
    note: 'Mildly elevated weekend airport departures with mostly free-flowing corridors.'
  }
];

const CAMERA_FEEDS = [
  {
    id: 'cam-panjagutta',
    code: 'HYD-AR-05',
    name: 'Panjagutta – Begumpet Flyover',
    corridor: 'NH-65 Central Arterial',
    zone: 'arterial',
    allowTwoWheelers: true,
    lanes: 6,
    fps: 30,
    hasDualVideo: true,
    rawVideoSrc: PANJAGUTTA_VIDEO_SOURCES.raw,
    yoloVideoSrc: PANJAGUTTA_VIDEO_SOURCES.yolo
  },
  {
    id: 'cam-cyber',
    code: 'HYD-IT-01',
    name: 'Cyber Towers – IKEA Rotary',
    corridor: 'HITEC City Main Arterial',
    zone: 'it_corridor',
    allowTwoWheelers: true,
    lanes: 6,
    fps: 30
  },
  {
    id: 'cam-mindspace',
    code: 'HYD-IT-04',
    name: 'Mindspace – Biodiversity Flyover',
    corridor: 'Gachibowli Outer Ring Feeder',
    zone: 'it_corridor',
    allowTwoWheelers: true,
    lanes: 6,
    fps: 30
  },
  {
    id: 'cam-kothaguda',
    code: 'HYD-IT-07',
    name: 'Kothaguda – Botanical Garden',
    corridor: 'Kondapur Tech Corridor',
    zone: 'it_corridor',
    allowTwoWheelers: true,
    lanes: 4,
    fps: 29
  },
  {
    id: 'cam-cable',
    code: 'HYD-CM-02',
    name: 'Durgam Cheruvu Cable Bridge',
    corridor: 'Jubilee Hills – Madhapur Link',
    zone: 'commercial',
    allowTwoWheelers: true,
    lanes: 4,
    fps: 30
  },
  {
    id: 'cam-orr',
    code: 'HYD-ORR-16',
    name: 'Shamshabad ORR Exit 16',
    corridor: 'Nehru Outer Ring Expressway (No 2W/3W)',
    zone: 'airport_orr',
    allowTwoWheelers: false,
    lanes: 8,
    fps: 30
  }
];

function buildAnalyticsDataset(areaFilter = 'all', dayType = 'weekday') {
  const matchedHub = HYDERABAD_HUBS.find((h) => h.id === areaFilter) || null;
  const zoneLabels = {
    all: 'All Hyderabad Metropolitan Corridors',
    it_corridor: 'IT Corridor (HITEC City · Gachibowli · Madhapur · Kondapur)',
    commercial: 'Commercial & Heritage Core (Jubilee · Banjara · Charminar)',
    arterial: 'Arterial Ring & NH-65 (Kukatpally · Panjagutta · Secunderabad)',
    airport_orr: 'Nehru ORR & Shamshabad Airport Corridor'
  };

  const zones = matchedHub
    ? [matchedHub.zone]
    : areaFilter === 'all'
    ? ['it_corridor', 'commercial', 'arterial', 'airport_orr']
    : [areaFilter];

  const hubFactor = matchedHub ? matchedHub.baseCongestion : 1;

  const getCompositeDensity = (mins) => {
    const sum = zones.reduce((acc, z) => acc + getZoneDensityAtMinute(z, mins, dayType), 0);
    return (sum / zones.length) * hubFactor;
  };

  const hourlyComparison = [];
  const hourlyVolume = [];

  for (let h = 0; h < 24; h += 1) {
    const mins = h * 60;
    const predicted = Math.round(clamp(getCompositeDensity(mins), 8, 96));
    const histOffset = (stableHash(`hist-${areaFilter}-${dayType}-${h}`) - 0.5) * 9;
    const historical = Math.round(clamp(predicted + histOffset, 8, 94));
    const time = `${String(h).padStart(2, '0')}:00`;

    hourlyComparison.push({
      hour: h,
      minutes: mins,
      time,
      predicted,
      historical
    });

    const isOrr = matchedHub ? matchedHub.zone === 'airport_orr' : areaFilter === 'airport_orr';
    const baseCapacity = isOrr
      ? 3100
      : areaFilter === 'all'
      ? 5400
      : matchedHub
      ? 2800
      : 3900;
    const dayScale = dayType === 'weekend' ? 0.88 : 1;
    const vehicles = Math.round((580 + (predicted / 100) * baseCapacity) * dayScale);
    hourlyVolume.push({
      hour: h,
      time,
      vehicles,
      density: predicted
    });
  }

  const endPredicted = Math.round(clamp(getCompositeDensity(1439), 8, 96));
  const endHistorical = Math.round(clamp(endPredicted - 2, 8, 94));
  hourlyComparison.push({
    hour: 24,
    minutes: 1439,
    time: '23:59',
    predicted: endPredicted,
    historical: endHistorical
  });

  const dayPoints = hourlyComparison.slice(0, 24);
  const peakPoint = dayPoints.reduce((a, b) => (b.predicted > a.predicted ? b : a), dayPoints[0]);
  const daytimePoints = dayPoints.filter((p) => p.hour >= 6 && p.hour <= 22);
  const bestPoint = daytimePoints.reduce(
    (a, b) => (b.predicted < a.predicted ? b : a),
    daytimePoints[0]
  );
  const avgDensity = Math.round(
    dayPoints.reduce((acc, p) => acc + p.predicted, 0) / dayPoints.length
  );
  const avgSpeed = Math.max(14, Math.round(54 * (1 - (avgDensity / 100) * 0.65)));

  const effectiveZone = matchedHub ? matchedHub.zone : areaFilter;
  let vehicleMix =
    dayType === 'weekend'
      ? [
          { name: 'Two-Wheelers', value: 40, color: '#38bdf8' },
          { name: 'Cars & Cabs', value: 41, color: '#818cf8' },
          { name: 'Autos / 3W', value: 12, color: '#f59e0b' },
          { name: 'Buses & Heavy', value: 7, color: '#34d399' }
        ]
      : [
          { name: 'Two-Wheelers', value: 46, color: '#38bdf8' },
          { name: 'Cars & Cabs', value: 33, color: '#818cf8' },
          { name: 'Autos / 3W', value: 12, color: '#f59e0b' },
          { name: 'Buses & Heavy', value: 9, color: '#34d399' }
        ];

  if (effectiveZone === 'it_corridor') {
    vehicleMix =
      dayType === 'weekend'
        ? [
            { name: 'Two-Wheelers', value: 36, color: '#38bdf8' },
            { name: 'Cars & Cabs', value: 49, color: '#818cf8' },
            { name: 'Autos / 3W', value: 9, color: '#f59e0b' },
            { name: 'Buses & Heavy', value: 6, color: '#34d399' }
          ]
        : [
            { name: 'Two-Wheelers', value: 42, color: '#38bdf8' },
            { name: 'Cars & Cabs', value: 41, color: '#818cf8' },
            { name: 'Autos / 3W', value: 9, color: '#f59e0b' },
            { name: 'Buses & Heavy', value: 8, color: '#34d399' }
          ];
  } else if (effectiveZone === 'airport_orr') {
    vehicleMix = [
      { name: 'Cars & Cabs', value: dayType === 'weekend' ? 81 : 76, color: '#818cf8' },
      { name: 'Buses & Heavy', value: dayType === 'weekend' ? 19 : 24, color: '#34d399' },
      { name: 'Two-Wheelers', value: 0, color: '#38bdf8' },
      { name: 'Autos / 3W', value: 0, color: '#f59e0b' }
    ];
  }

  return {
    hourlyComparison,
    hourlyVolume,
    vehicleMix,
    peakCards: dayType === 'weekend' ? PEAK_PERIOD_CARDS_WEEKEND : PEAK_PERIOD_CARDS_WEEKDAY,
    areaMeta: {
      id: areaFilter,
      title: matchedHub
        ? `${matchedHub.name} (${matchedHub.nodeName})`
        : zoneLabels[areaFilter] || 'All Hyderabad',
      shortName: matchedHub
        ? matchedHub.name
        : areaFilter === 'all'
        ? 'All Hyderabad'
        : areaFilter.replace('_', ' '),
      hub: matchedHub
    },
    summary: {
      peakHour: peakPoint.time,
      peakDensity: peakPoint.predicted,
      bestHour: bestPoint.time,
      bestDensity: bestPoint.predicted,
      avgDensity,
      avgSpeed
    }
  };
}

// ============================================================================
// 5. MAPLIBRE GL JS LOADER (SAFE FOR SANDBOXED BLOB PREVIEW IFRAMES)
// ============================================================================

let mapLibreLoadPromise = null;

function ensureMapLibreCss(url) {
  return new Promise((resolve) => {
    const existing = document.querySelector('link[data-maplibre-css="true"]');
    if (existing) {
      resolve();
      return;
    }
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = url;
    link.setAttribute('data-maplibre-css', 'true');
    link.onload = () => resolve();
    link.onerror = () => resolve();
    document.head.appendChild(link);
  });
}

async function loadScriptSanitized(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`MapLibre CDN HTTP ${res.status}`);
  let code = await res.text();

  // Patch MapLibre's getReferrer() cross-origin window.parent / window.top probes inside blob: iframes
  code = code
    .replace(
      /\(["']blob:["']\s*===?\s*(?:window|self)\.location\.protocol\s*\?\s*(?:window|self)\.parent\s*:\s*(?:window|self)\)\.location\.href/g,
      '(window.location.origin||"https://localhost")'
    )
    .replace(
      /(?:window|self)\.(?:top|parent)\.location\.href/g,
      '(window.location.origin||"https://localhost")'
    )
    .replace(/(?:window|self)\.(?:top|parent)\.location/g, 'window.location')
    .replace(/\bwindow\.parent\b/g, 'window')
    .replace(/\bwindow\.top\b/g, 'window');

  const blob = new Blob([code], { type: 'application/javascript' });
  const blobUrl = URL.createObjectURL(blob);

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = blobUrl;
    script.async = true;
    script.onload = () => {
      URL.revokeObjectURL(blobUrl);
      if (window.maplibregl) resolve(window.maplibregl);
      else reject(new Error('MapLibre script executed without exposing window.maplibregl'));
    };
    script.onerror = () => {
      URL.revokeObjectURL(blobUrl);
      reject(new Error('Failed to execute sanitized MapLibre GL JS bundle'));
    };
    document.head.appendChild(script);
  });
}

function loadScriptDirect(url) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = url;
    script.async = true;
    script.onload = () => {
      if (window.maplibregl) resolve(window.maplibregl);
      else reject(new Error('MapLibre global not found after script load'));
    };
    script.onerror = () => reject(new Error(`Failed to load MapLibre from ${url}`));
    document.head.appendChild(script);
  });
}

function ensureMapLibreLoaded() {
  if (typeof window !== 'undefined' && window.maplibregl) {
    return Promise.resolve(window.maplibregl);
  }
  if (mapLibreLoadPromise) return mapLibreLoadPromise;

  const sources = [
    {
      js: 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js',
      css: 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css'
    },
    {
      js: 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js',
      css: 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css'
    },
    {
      js: 'https://unpkg.com/maplibre-gl@5.3.0/dist/maplibre-gl.js',
      css: 'https://unpkg.com/maplibre-gl@5.3.0/dist/maplibre-gl.css'
    }
  ];

  mapLibreLoadPromise = (async () => {
    let lastErr = null;
    for (const src of sources) {
      await ensureMapLibreCss(src.css);
      try {
        return await loadScriptSanitized(src.js);
      } catch (err) {
        lastErr = err;
        try {
          return await loadScriptDirect(src.js);
        } catch (err2) {
          lastErr = err2;
        }
      }
    }
    mapLibreLoadPromise = null;
    throw lastErr || new Error('Unable to load MapLibre GL JS from CDN.');
  })();

  return mapLibreLoadPromise;
}

// ============================================================================
// 6. PHOTON LOCATION SEARCH & MAPLIBRE GL JS + OPENFREEMAP VIEW
// ============================================================================

function PhotonLocationSearch({
  label,
  value,
  excludeName,
  placeholder,
  dotColor,
  onSelectPlace,
  onClear,
  fullWidth = false
}) {
  const [inputText, setInputText] = useState(value?.name || '');
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const wrapperRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    setInputText(value?.name || '');
  }, [value]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const matchingHubs = useMemo(() => {
    const q = inputText.trim().toLowerCase();
    return HYDERABAD_HUBS.filter((hub) => {
      if (excludeName && hub.name.toLowerCase() === excludeName.toLowerCase()) return false;
      if (!q || (value && value.name.toLowerCase() === q)) return true;
      return (
        hub.name.toLowerCase().includes(q) ||
        hub.nodeName.toLowerCase().includes(q) ||
        hub.zoneLabel.toLowerCase().includes(q)
      );
    });
  }, [inputText, excludeName, value]);

  useEffect(() => {
    const q = inputText.trim();
    if (!isOpen || q.length < 2) {
      setSuggestions([]);
      setSearchError('');
      setIsLoading(false);
      return undefined;
    }

    if (value && value.name === q) {
      return undefined;
    }

    const timer = setTimeout(async () => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoading(true);
      setSearchError('');

      try {
        const res = await searchPhotonLocations(q, controller.signal);
        setSuggestions(res);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setSuggestions([]);
          setSearchError(err.message || 'Location search unavailable right now.');
        }
      } finally {
        setIsLoading(false);
      }
    }, 380);

    return () => clearTimeout(timer);
  }, [inputText, isOpen, value]);

  const handleSelect = (place) => {
    setInputText(place.name);
    setIsOpen(false);
    setSuggestions([]);
    setSearchError('');
    onSelectPlace(place);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (suggestions.length > 0) {
        handleSelect(suggestions[0]);
      } else if (matchingHubs.length > 0) {
        handleSelect(createPlaceFromHub(matchingHubs[0]));
      }
    }
  };

  return (
    <div ref={wrapperRef} className={fullWidth ? 'relative w-full' : 'relative'}>
      <div
        className={`flex items-center gap-2 px-2.5 py-2 sm:py-1.5 rounded-xl bg-slate-900 border border-slate-800 focus-within:border-cyan-400/60 transition-colors ${
          fullWidth ? 'w-full' : ''
        }`}
      >
        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: dotColor }} />
        {label && (
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
            {label}
          </span>
        )}
        <input
          type="text"
          value={inputText}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          onChange={(e) => {
            const next = e.target.value;
            setInputText(next);
            setIsOpen(true);
            if (!next.trim()) onClear();
          }}
          placeholder={placeholder}
          autoComplete="off"
          className={`bg-transparent text-xs font-medium text-slate-100 placeholder:text-slate-500 focus:outline-none ${
            fullWidth ? 'flex-1 min-w-0 w-full' : 'w-[125px] sm:w-[165px]'
          }`}
        />
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin shrink-0" />
        ) : inputText ? (
          <button
            type="button"
            onClick={() => {
              setInputText('');
              setSuggestions([]);
              setSearchError('');
              setIsOpen(false);
              onClear();
            }}
            className="text-slate-500 hover:text-slate-200 p-0.5"
            aria-label="Clear location"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0 pointer-events-none" />
        )}
      </div>

      {isOpen && (
        <div
          className={`absolute left-0 top-full mt-2 rounded-xl bg-[#091224] border border-slate-700 shadow-[0_22px_55px_rgba(0,0,0,0.92)] overflow-hidden z-[80] fs-pop-in ${
            fullWidth ? 'w-full' : 'w-80 max-w-[90vw]'
          }`}
          style={{ backgroundColor: '#091224' }}
        >
          <div className="max-h-60 sm:max-h-80 overflow-y-auto fs-dark-scroll">
            {matchingHubs.length > 0 && (
              <div>
                <div className="px-3 py-1.5 flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-cyan-400/90 border-b border-slate-800 bg-[#060c18]">
                  <span>Hyderabad Destinations</span>
                  <span className="text-slate-500 font-normal normal-case">Quick Pick</span>
                </div>
                <div className="py-1">
                  {matchingHubs.map((hub) => (
                    <button
                      key={hub.id}
                      type="button"
                      onClick={() => handleSelect(createPlaceFromHub(hub))}
                      className="w-full px-3 py-2 text-left hover:bg-cyan-500/20 transition-colors flex items-center justify-between gap-2 border-t border-slate-800/60 first:border-t-0"
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-100 truncate">
                            {hub.name}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">{hub.nodeName}</div>
                        </div>
                      </div>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400 shrink-0">
                        {hub.zoneLabel}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {(inputText.trim().length >= 2 || searchError) && (
              <div className="border-t border-slate-800">
                <div className="px-3 py-1.5 flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-blue-300/90 border-b border-slate-800 bg-[#060c18]">
                  <span>Live Address Search (Photon)</span>
                  <span className="text-slate-500 font-normal normal-case">Any Street / Area</span>
                </div>

                {searchError ? (
                  <div className="px-3 py-2.5 text-[11px] text-red-300 flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                    <span>{searchError}</span>
                  </div>
                ) : isLoading ? (
                  <div className="px-3 py-3 text-[11px] text-slate-400 flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                    <span>Searching Hyderabad streets &amp; landmarks...</span>
                  </div>
                ) : suggestions.length === 0 ? (
                  <div className="px-3 py-2.5 text-[11px] text-slate-400">
                    No extra street matches found. Pick a hub above or refine your query.
                  </div>
                ) : (
                  <div className="py-1">
                    {suggestions.map((place) => (
                      <button
                        key={place.id}
                        type="button"
                        onClick={() => handleSelect(place)}
                        className="w-full px-3 py-2 text-left hover:bg-cyan-500/15 transition-colors flex items-start gap-2 border-t border-slate-800/35 first:border-t-0"
                      >
                        <Search className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-slate-100 truncate">
                            {place.name}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {place.subtitle}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// MapLibre GL JS + OpenFreeMap Interactive Map Component (Zero API Keys)
function OpenFreeMapView({
  originPlace,
  destinationPlace,
  routes,
  selectedRouteId,
  hoveredSegmentCoords,
  focusTarget,
  isVisible,
  hideMobileControls = false,
  onSelectRoute
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef({ origin: null, destination: null });
  const lastFittedKeyRef = useRef('');
  const onSelectRouteRef = useRef(onSelectRoute);

  const [styleKey, setStyleKey] = useState('dark');
  const [layersOpen, setLayersOpen] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState('');
  const [zoomLevel, setZoomLevel] = useState(12);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    onSelectRouteRef.current = onSelectRoute;
  }, [onSelectRoute]);

  const syncRouteLayers = useCallback((map, currentRoutes, activeId, hoverCoords) => {
    if (!map || !map.isStyleLoaded()) return;

    const routeFeatures = (currentRoutes || [])
      .filter((r) => Array.isArray(r.coordinates) && r.coordinates.length > 1)
      .map((r) => ({
        type: 'Feature',
        properties: {
          id: r.id,
          isSelected: r.id === activeId ? 1 : 0,
          color: r.id === activeId ? '#22d3ee' : r.altColor || '#818cf8'
        },
        geometry: {
          type: 'LineString',
          coordinates: r.coordinates
        }
      }));

    const routeGeoJson = { type: 'FeatureCollection', features: routeFeatures };

    if (map.getSource('flowsense-routes')) {
      map.getSource('flowsense-routes').setData(routeGeoJson);
    } else {
      map.addSource('flowsense-routes', { type: 'geojson', data: routeGeoJson });

      map.addLayer({
        id: 'flowsense-alt-routes',
        type: 'line',
        source: 'flowsense-routes',
        filter: ['==', ['get', 'isSelected'], 0],
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 5,
          'line-opacity': 0.55
        }
      });

      map.addLayer({
        id: 'flowsense-selected-glow',
        type: 'line',
        source: 'flowsense-routes',
        filter: ['==', ['get', 'isSelected'], 1],
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': '#22d3ee',
          'line-width': 13,
          'line-opacity': 0.24,
          'line-blur': 4
        }
      });

      map.addLayer({
        id: 'flowsense-selected-route',
        type: 'line',
        source: 'flowsense-routes',
        filter: ['==', ['get', 'isSelected'], 1],
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': '#22d3ee',
          'line-width': 6,
          'line-opacity': 0.96
        }
      });

      map.on('click', 'flowsense-alt-routes', (e) => {
        const clickedId = e.features?.[0]?.properties?.id;
        if (clickedId && onSelectRouteRef.current) {
          onSelectRouteRef.current(clickedId);
        }
      });

      map.on('mouseenter', 'flowsense-alt-routes', () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', 'flowsense-alt-routes', () => {
        map.getCanvas().style.cursor = '';
      });
    }

    const hoverGeoJson = {
      type: 'FeatureCollection',
      features:
        Array.isArray(hoverCoords) && hoverCoords.length > 1
          ? [
              {
                type: 'Feature',
                properties: {},
                geometry: { type: 'LineString', coordinates: hoverCoords }
              }
            ]
          : []
    };

    if (map.getSource('flowsense-hover-segment')) {
      map.getSource('flowsense-hover-segment').setData(hoverGeoJson);
    } else {
      map.addSource('flowsense-hover-segment', { type: 'geojson', data: hoverGeoJson });
      map.addLayer({
        id: 'flowsense-hover-segment-layer',
        type: 'line',
        source: 'flowsense-hover-segment',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': '#facc15',
          'line-width': 8,
          'line-opacity': 0.95
        }
      });
    }
  }, []);

  // Initialize MapLibre GL JS with OpenFreeMap vector style
  useEffect(() => {
    let cancelled = false;
    let map = null;
    let resizeObserver = null;
    let safetyTimer = null;

    const init = async () => {
      setMapReady(false);
      setMapError('');

      try {
        const maplibregl = await ensureMapLibreLoaded();
        if (cancelled || !containerRef.current) return;

        if (typeof window !== 'undefined' && window.__MAPLIBRE_WORKER_URL__) {
          maplibregl.setWorkerUrl(window.__MAPLIBRE_WORKER_URL__);
        }

        const styleUrl = OPENFREEMAP_STYLES[styleKey]?.url || OPENFREEMAP_STYLES.dark.url;

        map = new maplibregl.Map({
          container: containerRef.current,
          style: styleUrl,
          center: HYDERABAD_CENTER,
          zoom: 12,
          attributionControl: false,
          hash: false,
          trackResize: false,
          collectResourceTiming: false,
          antialias: true,
          preserveDrawingBuffer: true,
          failIfMajorPerformanceCaveat: false,
          canvasContextAttributes: {
            antialias: true,
            preserveDrawingBuffer: true,
            failIfMajorPerformanceCaveat: false
          }
        });

        mapRef.current = map;

        const markReady = () => {
          if (cancelled) return;
          setMapReady(true);
          setMapError('');
          try {
            map.resize();
            map.triggerRepaint();
          } catch (_) {
            // ignore resize during teardown
          }
        };

        map.on('style.load', () => {
          if (cancelled) return;
          syncRouteLayers(map, routes, selectedRouteId, hoveredSegmentCoords);
          try {
            map.resize();
            map.triggerRepaint();
          } catch (_) {
            // ignore
          }
        });

        map.on('load', markReady);
        map.once('idle', markReady);

        map.on('zoom', () => {
          if (!cancelled) {
            setZoomLevel(Math.round(map.getZoom() * 10) / 10);
          }
        });

        map.on('error', (evt) => {
          if (cancelled) return;
          const msg = evt?.error?.message || '';
          if (
            msg.includes('Blocked a frame with origin') ||
            msg.includes('cross-origin frame')
          ) {
            return;
          }
          if (msg && !mapReady) {
            setMapError(msg);
          }
        });

        safetyTimer = setTimeout(() => {
          if (!cancelled && mapRef.current) {
            setMapReady(true);
            try {
              mapRef.current.resize();
              mapRef.current.triggerRepaint();
            } catch (_) {
              // ignore
            }
          }
        }, 4500);

        if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
          resizeObserver = new ResizeObserver(() => {
            if (mapRef.current) {
              try {
                mapRef.current.resize();
              } catch (_) {
                // ignore
              }
            }
          });
          resizeObserver.observe(containerRef.current);
        }
      } catch (err) {
        if (!cancelled) {
          setMapError(err?.message || 'Unable to initialize MapLibre OpenFreeMap renderer.');
        }
      }
    };

    init();

    return () => {
      cancelled = true;
      if (safetyTimer) clearTimeout(safetyTimer);
      if (resizeObserver) resizeObserver.disconnect();
      if (markersRef.current.origin) {
        markersRef.current.origin.remove();
        markersRef.current.origin = null;
      }
      if (markersRef.current.destination) {
        markersRef.current.destination.remove();
        markersRef.current.destination = null;
      }
      if (map) {
        try {
          map.remove();
        } catch (_) {
          // ignore cleanup error
        }
      }
      mapRef.current = null;
    };
  }, [styleKey, retryCount]);

  // Resize when tab returns to Route Predictor
  useEffect(() => {
    if (isVisible && mapRef.current) {
      const t = setTimeout(() => {
        try {
          mapRef.current?.resize();
          mapRef.current?.triggerRepaint();
        } catch (_) {
          // ignore
        }
      }, 120);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [isVisible]);

  // Update GeoJSON routes & hovered road-segment layers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (map.isStyleLoaded()) {
      syncRouteLayers(map, routes, selectedRouteId, hoveredSegmentCoords);
    }
  }, [routes, selectedRouteId, hoveredSegmentCoords, mapReady, syncRouteLayers]);

  // Sync Origin (A) & Destination (B) markers
  useEffect(() => {
    const map = mapRef.current;
    const maplibregl = typeof window !== 'undefined' ? window.maplibregl : null;
    if (!map || !maplibregl) return;

    const makePinEl = (letter, bgColor, labelText) => {
      const wrap = document.createElement('div');
      wrap.style.display = 'flex';
      wrap.style.flexDirection = 'column';
      wrap.style.alignItems = 'center';
      wrap.style.pointerEvents = 'none';

      const pill = document.createElement('div');
      pill.textContent = labelText;
      pill.style.background = 'rgba(7, 13, 25, 0.92)';
      pill.style.color = '#f8fafc';
      pill.style.border = `1px solid ${bgColor}`;
      pill.style.borderRadius = '8px';
      pill.style.padding = '2px 7px';
      pill.style.fontSize = '10px';
      pill.style.fontWeight = '700';
      pill.style.marginBottom = '4px';
      pill.style.whiteSpace = 'nowrap';
      pill.style.boxShadow = '0 6px 16px rgba(0,0,0,0.55)';

      const dot = document.createElement('div');
      dot.textContent = letter;
      dot.style.width = '24px';
      dot.style.height = '24px';
      dot.style.borderRadius = '9999px';
      dot.style.background = bgColor;
      dot.style.color = '#020617';
      dot.style.fontWeight = '800';
      dot.style.fontSize = '11px';
      dot.style.display = 'flex';
      dot.style.alignItems = 'center';
      dot.style.justifyContent = 'center';
      dot.style.border = '2px solid #f8fafc';
      dot.style.boxShadow = `0 0 18px ${bgColor}`;

      wrap.appendChild(pill);
      wrap.appendChild(dot);
      return wrap;
    };

    if (markersRef.current.origin) {
      markersRef.current.origin.remove();
      markersRef.current.origin = null;
    }
    if (originPlace) {
      markersRef.current.origin = new maplibregl.Marker({
        element: makePinEl('A', '#22c55e', originPlace.name),
        anchor: 'bottom'
      })
        .setLngLat([originPlace.lng, originPlace.lat])
        .addTo(map);
    }

    if (markersRef.current.destination) {
      markersRef.current.destination.remove();
      markersRef.current.destination = null;
    }
    if (destinationPlace) {
      markersRef.current.destination = new maplibregl.Marker({
        element: makePinEl('B', '#ef4444', destinationPlace.name),
        anchor: 'bottom'
      })
        .setLngLat([destinationPlace.lng, destinationPlace.lat])
        .addTo(map);
    }
  }, [originPlace, destinationPlace, mapReady]);

  // Fit map camera cleanly to selected route when route geometry changes
  const fitSelectedRoute = useCallback(() => {
    const map = mapRef.current;
    const maplibregl = typeof window !== 'undefined' ? window.maplibregl : null;
    if (!map || !maplibregl) return;

    const active = (routes || []).find((r) => r.id === selectedRouteId) || routes?.[0];
    if (!active?.coordinates?.length) return;

    const bounds = new maplibregl.LngLatBounds();
    active.coordinates.forEach((pt) => bounds.extend(pt));
    if (originPlace) bounds.extend([originPlace.lng, originPlace.lat]);
    if (destinationPlace) bounds.extend([destinationPlace.lng, destinationPlace.lat]);
    const isDesktop = window.innerWidth >= 1024;
    map.fitBounds(bounds, {
      padding: isDesktop
        ? { top: 95, right: 75, bottom: 95, left: 410 }
        : { top: 82, right: 24, bottom: 200, left: 24 },
      duration: 650,
      maxZoom: 15
    });
  }, [routes, selectedRouteId, originPlace, destinationPlace]);

  useEffect(() => {
    if (!routes?.length || !mapReady) return;
    const active = routes.find((r) => r.id === selectedRouteId) || routes[0];
    const key = `${originPlace?.id || ''}-${destinationPlace?.id || ''}-${active?.id || ''}-${
      active?.distanceKm || 0
    }`;
    if (lastFittedKeyRef.current !== key) {
      lastFittedKeyRef.current = key;
      fitSelectedRoute();
    }
  }, [routes, selectedRouteId, originPlace, destinationPlace, mapReady, fitSelectedRoute]);

  useEffect(() => {
    if (!focusTarget || !mapRef.current) return;
    mapRef.current.flyTo({
      center: [focusTarget.lng, focusTarget.lat],
      zoom: 14,
      duration: 850
    });
  }, [focusTarget]);

  const handleResetView = () => {
    mapRef.current?.flyTo({
      center: HYDERABAD_CENTER,
      zoom: 12,
      pitch: 0,
      bearing: 0,
      duration: 650
    });
  };

  return (
    <div className="relative w-full h-full bg-[#060c18] overflow-hidden">
      <div
        ref={containerRef}
        className="absolute inset-0 w-full h-full"
        style={{ minHeight: '100%', minWidth: '100%' }}
      />

      {!mapReady && !mapError && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 rounded-full bg-[#091224]/95 backdrop-blur-xl border border-slate-700/80 text-xs text-slate-200 flex items-center gap-2 shadow-xl pointer-events-none">
          <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
          <span>Loading Hyderabad street map...</span>
        </div>
      )}

      {mapError && (
        <div className="absolute top-20 right-4 z-30 max-w-sm rounded-2xl bg-[#0b1325]/95 backdrop-blur-2xl border border-amber-500/50 p-4 shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Map Loading Error</span>
            </div>
            <button
              type="button"
              onClick={() => setMapError('')}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[11px] text-slate-300 mt-2 font-mono break-words leading-relaxed">
            {mapError}
          </p>
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-xs font-semibold text-cyan-200 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry Map
          </button>
        </div>
      )}

      {/* Floating Right Map Controls */}
      <div
        className={`absolute right-3 sm:right-4 bottom-40 lg:bottom-24 z-20 flex flex-col gap-2 transition-all duration-300 ease-out ${
          hideMobileControls
            ? 'opacity-0 pointer-events-none translate-x-3 lg:opacity-100 lg:pointer-events-auto lg:translate-x-0'
            : 'opacity-100 translate-x-0'
        }`}
      >
        <div className="relative">
          <button
            type="button"
            onClick={() => setLayersOpen((v) => !v)}
            title="Switch OpenFreeMap Style"
            className="w-9 h-9 rounded-xl bg-[#091224]/95 backdrop-blur-xl border border-slate-700/80 hover:border-cyan-400/50 text-slate-200 hover:text-cyan-300 flex items-center justify-center shadow-lg transition-colors"
          >
            <Layers className="w-4 h-4" />
          </button>
          {layersOpen && (
            <div
              className="absolute right-11 bottom-0 w-48 rounded-xl border border-slate-700 p-1.5 shadow-2xl fs-pop-in"
              style={{ backgroundColor: '#091224' }}
            >
              <div className="px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                OpenFreeMap Style
              </div>
              {Object.values(OPENFREEMAP_STYLES).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setStyleKey(st.id);
                    setLayersOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between ${
                    styleKey === st.id
                      ? 'bg-cyan-500/20 text-cyan-200'
                      : 'text-slate-300 hover:bg-slate-800/80'
                  }`}
                >
                  <span>{st.label}</span>
                  {styleKey === st.id && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col rounded-xl bg-[#091224]/95 backdrop-blur-xl border border-slate-700/80 overflow-hidden shadow-lg">
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn({ duration: 260 })}
            title="Zoom In"
            className="w-9 h-9 text-slate-200 hover:text-cyan-300 hover:bg-slate-800/70 flex items-center justify-center transition-colors border-b border-slate-800/80"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut({ duration: 260 })}
            title="Zoom Out"
            className="w-9 h-9 text-slate-200 hover:text-cyan-300 hover:bg-slate-800/70 flex items-center justify-center transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>

        {routes?.length > 0 && (
          <button
            type="button"
            onClick={fitSelectedRoute}
            title="Fit Selected Route"
            className="w-9 h-9 rounded-xl bg-[#091224]/95 backdrop-blur-xl border border-slate-700/80 hover:border-cyan-400/50 text-cyan-300 hover:bg-cyan-500/15 flex items-center justify-center shadow-lg transition-colors"
          >
            <LocateFixed className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={handleResetView}
          title="Center on Hyderabad"
          className="w-9 h-9 rounded-xl bg-[#091224]/95 backdrop-blur-xl border border-slate-700/80 hover:border-cyan-400/50 text-slate-200 hover:text-cyan-300 flex items-center justify-center shadow-lg transition-colors"
        >
          <Compass className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom-Right Legend & Required Attribution */}
      <div
        className={`absolute right-3 bottom-28 lg:right-4 lg:bottom-4 z-10 flex flex-col items-end gap-1.5 pointer-events-none transition-opacity duration-200 ${
          hideMobileControls ? 'opacity-0 lg:opacity-100' : 'opacity-100'
        }`}
      >
        <div className="hidden lg:flex items-center gap-3 px-3 py-1 rounded-full bg-[#091224]/90 backdrop-blur-md border border-slate-800/80 text-[10px] text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#22c55e]" /> Origin
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#ef4444]" /> Destination
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-1 rounded-full bg-[#22d3ee]" /> Selected
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-1 rounded-full bg-[#818cf8]" /> Alternative
          </span>
        </div>
        <div className="hidden sm:block px-2.5 py-0.5 rounded-full bg-[#091224]/90 backdrop-blur-md border border-slate-800/80 text-[10px] text-slate-400 pointer-events-auto">
          Z{zoomLevel} · OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 7. CUSTOM HIGH-CONTRAST CHART TOOLTIPS
// ============================================================================

function Map24hTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const pt = payload[0]?.payload;
  if (!pt) return null;
  const sev = getSeverityInfo(pt.density);

  return (
    <div
      className="rounded-xl border border-slate-600 px-3 py-2 shadow-2xl text-xs"
      style={{ backgroundColor: '#071022', opacity: 1 }}
    >
      <div className="flex items-center justify-between gap-4 mb-1">
        <span className="font-mono font-bold text-white">{pt.time}</span>
        <span className="font-bold" style={{ color: sev.color }}>
          {pt.density}% {sev.label}
        </span>
      </div>
      <div className="text-[11px] text-cyan-300 font-semibold">
        Est. Journey: {formatDuration(pt.durationMinutes)}
      </div>
      <div className="text-[10px] text-slate-400 mt-0.5">{pt.sourceLabel}</div>
      <div className="text-[9.5px] text-cyan-400 mt-1 font-medium">
        Click anywhere on this hour to select
      </div>
    </div>
  );
}

function AnalyticsComparisonTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const pt = payload[0]?.payload;
  if (!pt) return null;
  const sev = getSeverityInfo(pt.predicted);

  return (
    <div
      className="rounded-xl border border-slate-600 px-3 py-2 shadow-2xl text-xs"
      style={{ backgroundColor: '#071022', opacity: 1 }}
    >
      <div className="font-mono font-bold text-white mb-1">{pt.time}</div>
      <div className="flex items-center justify-between gap-4 text-[11px]">
        <span className="text-slate-300">Predicted:</span>
        <span className="font-bold" style={{ color: sev.color }}>
          {pt.predicted}% {sev.label}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-[11px] mt-0.5">
        <span className="text-slate-400">Historical:</span>
        <span className="font-semibold text-slate-200">{pt.historical}%</span>
      </div>
      <div className="text-[9.5px] text-cyan-400 mt-1 font-medium">
        Click to pin time &amp; show on map
      </div>
    </div>
  );
}

function VolumeBarTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const pt = payload[0]?.payload;
  if (!pt) return null;
  const sev = getSeverityInfo(pt.density);

  return (
    <div
      className="rounded-xl border border-slate-600 px-3 py-2 shadow-2xl text-xs"
      style={{ backgroundColor: '#071022', opacity: 1 }}
    >
      <div className="font-mono font-bold text-white mb-1">{pt.time}</div>
      <div className="text-cyan-300 font-bold">{pt.vehicles.toLocaleString()} vehicles / hr</div>
      <div className="text-[11px] mt-0.5" style={{ color: sev.color }}>
        Density: {pt.density}% {sev.label}
      </div>
    </div>
  );
}

function VehicleMixTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div
      className="rounded-xl border border-slate-600 px-3 py-2 shadow-2xl text-xs text-slate-100"
      style={{ backgroundColor: '#071022', opacity: 1 }}
    >
      <div className="flex items-center gap-2 font-bold text-white">
        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
        <span>{item.name}</span>
      </div>
      <div className="text-cyan-300 font-semibold mt-0.5">Share: {item.value}%</div>
      <div className="text-[10px] text-slate-400 mt-0.5">(Overall average every day)</div>
    </div>
  );
}

// ============================================================================
// 7B. BUILT-IN SYNCHRONIZED DUAL-MP4 PLAYER (RAW DEFAULT <-> YOLOv8 + BYTETRACK)
// ============================================================================

function formatVideoClock(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00.0';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds % 1) * 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

function DualSyncVideoPlayer({ activeCamera, selectedTimeLabel, rawSrc, yoloSrc }) {
  const rawVideoRef = useRef(null);
  const yoloVideoRef = useRef(null);

  // Raw traffic footage is displayed by default
  const [feedMode, setFeedMode] = useState('raw'); // 'raw' | 'yolo'
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rawState, setRawState] = useState('loading'); // 'loading' | 'ready' | 'missing'
  const [yoloState, setYoloState] = useState('loading');

  // Check if either video is already buffered in browser cache on mount
  useEffect(() => {
    if (rawVideoRef.current && rawVideoRef.current.readyState >= 2) {
      setRawState('ready');
    }
    if (yoloVideoRef.current && yoloVideoRef.current.readyState >= 2) {
      setYoloState('ready');
    }
  }, []);

  const getActiveAndOther = useCallback(
    (mode = feedMode) => {
      const rawV = rawVideoRef.current;
      const yoloV = yoloVideoRef.current;
      return mode === 'yolo'
        ? {
            active: yoloV,
            other: rawV,
            activeReady: yoloState === 'ready',
            otherReady: rawState === 'ready'
          }
        : {
            active: rawV,
            other: yoloV,
            activeReady: rawState === 'ready',
            otherReady: yoloState === 'ready'
          };
    },
    [feedMode, rawState, yoloState]
  );

  // Start both MP4 streams in lockstep as soon as ready
  useEffect(() => {
    const rawV = rawVideoRef.current;
    const yoloV = yoloVideoRef.current;
    if (!isPlaying) return;

    if (rawState === 'ready' && yoloState === 'ready' && rawV && yoloV) {
      const targetTime = feedMode === 'yolo' ? yoloV.currentTime : rawV.currentTime;
      if (Math.abs(rawV.currentTime - targetTime) > 0.05) rawV.currentTime = targetTime;
      if (Math.abs(yoloV.currentTime - targetTime) > 0.05) yoloV.currentTime = targetTime;
      rawV.play().catch(() => {});
      yoloV.play().catch(() => {});
    } else if (rawState === 'ready' && rawV) {
      rawV.play().catch(() => {});
    } else if (yoloState === 'ready' && yoloV) {
      yoloV.play().catch(() => {});
    }
  }, [rawState, yoloState, isPlaying, feedMode]);

  // Continuous frame-lock drift correction & playback clock
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const { active, other, activeReady, otherReady } = getActiveAndOther();
      const primary = activeReady ? active : otherReady ? other : null;

      if (primary) {
        setCurrentTime(primary.currentTime || 0);
        if (Number.isFinite(primary.duration) && primary.duration > 0) {
          setDuration(primary.duration);
        }
      }

      if (activeReady && otherReady && active && other) {
        const drift = Math.abs(active.currentTime - other.currentTime);
        if (drift > 0.05) {
          other.currentTime = active.currentTime;
        }
        if (isPlaying) {
          if (active.paused) active.play().catch(() => {});
          if (other.paused) other.play().catch(() => {});
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [getActiveAndOther, isPlaying]);

  // Instant same-frame switch between Raw Traffic and YOLOv8 + ByteTrack
  const handleSwitchMode = (nextMode) => {
    if (nextMode === feedMode) return;
    const rawV = rawVideoRef.current;
    const yoloV = yoloVideoRef.current;
    const sourceV = feedMode === 'yolo' ? yoloV : rawV;
    const targetV = nextMode === 'yolo' ? yoloV : rawV;

    if (sourceV && targetV && Number.isFinite(sourceV.currentTime)) {
      const exactTime = sourceV.currentTime;
      try {
        targetV.currentTime = exactTime;
      } catch (_) {
        // ignore if target metadata is still buffering
      }
      if (isPlaying) {
        targetV.play().catch(() => {});
      } else {
        targetV.pause();
      }
    }

    setFeedMode(nextMode);
  };

  const handleTogglePlay = () => {
    const rawV = rawVideoRef.current;
    const yoloV = yoloVideoRef.current;
    const nextPlay = !isPlaying;

    if (rawV && yoloV && rawState === 'ready' && yoloState === 'ready') {
      const syncTime = feedMode === 'yolo' ? yoloV.currentTime : rawV.currentTime;
      rawV.currentTime = syncTime;
      yoloV.currentTime = syncTime;
    }

    if (nextPlay) {
      if (rawV && rawState === 'ready') rawV.play().catch(() => {});
      if (yoloV && yoloState === 'ready') yoloV.play().catch(() => {});
    } else {
      rawV?.pause();
      yoloV?.pause();
    }
    setIsPlaying(nextPlay);
  };

  const handleSeek = (e) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    if (rawVideoRef.current && rawState === 'ready') {
      rawVideoRef.current.currentTime = nextTime;
    }
    if (yoloVideoRef.current && yoloState === 'ready') {
      yoloVideoRef.current.currentTime = nextTime;
    }
  };

  const activeMissing =
    (feedMode === 'yolo' && yoloState === 'missing') ||
    (feedMode === 'raw' && rawState === 'missing');
  const activeLoading =
    (feedMode === 'yolo' && yoloState === 'loading') ||
    (feedMode === 'raw' && rawState === 'loading');

  return (
    <div className="flex flex-col bg-[#040914] select-none">
      <div className="relative aspect-video bg-[#040914] overflow-hidden">
        {/* Built-in Raw Traffic Footage Stream */}
        <video
          ref={rawVideoRef}
          src={rawSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadedData={() => setRawState('ready')}
          onCanPlay={() => setRawState('ready')}
          onError={() => setRawState('missing')}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-75 ${
            feedMode === 'raw' && rawState === 'ready'
              ? 'opacity-100 z-10'
              : 'opacity-0 z-0 pointer-events-none'
          }`}
        />

        {/* Built-in YOLOv8 + ByteTrack Overlay Stream */}
        <video
          ref={yoloVideoRef}
          src={yoloSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadedData={() => setYoloState('ready')}
          onCanPlay={() => setYoloState('ready')}
          onError={() => setYoloState('missing')}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-75 ${
            feedMode === 'yolo' && yoloState === 'ready'
              ? 'opacity-100 z-10'
              : 'opacity-0 z-0 pointer-events-none'
          }`}
        />

        {/* Subtle Loading Indicator while buffering MP4 */}
        {activeLoading && (
          <div className="absolute inset-0 z-[15] flex items-center justify-center bg-[#040914]">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#091224] border border-slate-700/80 text-xs text-slate-300">
              <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
              <span>Buffering Panjagutta feed...</span>
            </div>
          </div>
        )}

        {/* Clean Missing-Asset / Codec Notice */}
        {activeMissing && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#050b16] p-4 sm:p-6 text-center">
            <div className="max-w-sm space-y-2">
              <Video className="w-7 h-7 sm:w-8 sm:h-8 text-slate-600 mx-auto" />
              <div className="text-xs font-bold text-slate-200">
                Video Could Not Be Loaded or Decoded
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Expected an H.264 MP4 at{' '}
                <code className="px-1.5 py-0.5 rounded bg-slate-900 text-cyan-300 font-mono text-[10px]">
                  public{feedMode === 'yolo' ? yoloSrc : rawSrc}
                </code>
                . Make sure both files exist and are encoded in browser-compatible H.264 (`libx264`).
              </p>
            </div>
          </div>
        )}

        {/* TOP HUD: MINIMAL ON MOBILE, FULL ON DESKTOP */}
        <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-3 sm:left-3 sm:right-3 z-30 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl bg-slate-950/85 backdrop-blur-md border border-slate-700/80 text-[10.5px] sm:text-xs">
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono font-bold text-white">{activeCamera.code}</span>
            <span className="text-slate-500">·</span>
            <span className="text-cyan-300 font-semibold">Live</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSwitchMode(feedMode === 'yolo' ? 'raw' : 'yolo')}
              className={`hidden sm:flex px-3 py-1.5 rounded-xl border text-xs font-bold items-center gap-2 shadow-xl transition-all backdrop-blur-md active:scale-95 ${
                feedMode === 'yolo'
                  ? 'bg-cyan-500/25 hover:bg-cyan-500/35 border-cyan-400/70 text-cyan-100 shadow-[0_0_20px_rgba(34,211,238,0.28)]'
                  : 'bg-slate-950/90 hover:bg-slate-900 border-slate-600 text-slate-100'
              }`}
              title="Switch instantly between Raw footage and YOLOv8 + ByteTrack on the exact same frame"
            >
              {feedMode === 'yolo' ? (
                <>
                  <Scan className="w-3.5 h-3.5 text-cyan-300" />
                  <span>YOLOv8 + ByteTrack</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950/70 text-cyan-300 font-semibold">
                    Switch to Raw
                  </span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-slate-300" />
                  <span>Raw Footage</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/25 text-cyan-200 font-semibold">
                    Switch to YOLO
                  </span>
                </>
              )}
            </button>

            <div
              className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl bg-slate-950/85 backdrop-blur-md border border-slate-700/80 text-[10.5px] sm:text-xs font-bold"
              style={{ color: activeCamera.severity.color }}
            >
              {activeCamera.density}% {activeCamera.severity.label}
            </div>
          </div>
        </div>

        {/* DESKTOP FLOATING BOTTOM HUD (HIDDEN ON MOBILE SO VIDEO IS 100% UNOBSTRUCTED) */}
        <div className="hidden sm:flex absolute bottom-3 left-3 right-3 z-30 flex-col gap-2 px-3 py-2.5 rounded-xl bg-slate-950/90 backdrop-blur-md border border-slate-800/90">
          {duration > 0 && (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="w-7 h-7 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 flex items-center justify-center shrink-0 transition-colors"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <input
                type="range"
                min={0}
                max={duration}
                step={0.05}
                value={Math.min(currentTime, duration)}
                onChange={handleSeek}
                className="fs-range flex-1"
              />
              <span className="font-mono text-[10.5px] text-cyan-300 shrink-0">
                {formatVideoClock(currentTime)} / {formatVideoClock(duration)}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <div className="font-bold text-white flex items-center gap-2">
                <span>{activeCamera.name}</span>
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300">
                  {feedMode === 'yolo' ? 'YOLOv8 + ByteTrack' : 'Raw Camera'}
                </span>
              </div>
              <div className="text-[11px] text-slate-400">{activeCamera.corridor}</div>
            </div>

            <span className="font-mono text-[11px] text-slate-300">
              {activeCamera.lanes} Lanes · {activeCamera.fps} FPS · {selectedTimeLabel}
            </span>
          </div>
        </div>
      </div>

      {/* MOBILE DEDICATED CONTROL DOCK BELOW VIDEO (ZERO OVERLAP OVER FOOTAGE) */}
      <div className="sm:hidden bg-[#070f1f] border-t border-slate-800/90 p-3 space-y-3">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
          <button
            type="button"
            onClick={() => handleSwitchMode('raw')}
            className={`py-2 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
              feedMode === 'raw'
                ? 'bg-slate-800 text-white border border-slate-600 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Raw Footage</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('yolo')}
            className={`py-2 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
              feedMode === 'yolo'
                ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/60 shadow-[0_0_16px_rgba(34,211,238,0.2)]'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Scan className="w-3.5 h-3.5" />
            <span>YOLOv8 + ByteTrack</span>
          </button>
        </div>

        {duration > 0 && (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="w-8 h-8 rounded-lg bg-cyan-500/20 active:scale-95 border border-cyan-400/40 text-cyan-200 flex items-center justify-center shrink-0 transition-transform"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <input
              type="range"
              min={0}
              max={duration}
              step={0.05}
              value={Math.min(currentTime, duration)}
              onChange={handleSeek}
              className="fs-range flex-1"
            />
            <span className="font-mono text-[10px] text-cyan-300 shrink-0">
              {formatVideoClock(currentTime)} / {formatVideoClock(duration)}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 text-[11px] pt-1 border-t border-slate-800/75">
          <div className="min-w-0">
            <div className="font-bold text-white truncate">{activeCamera.name}</div>
            <div className="text-[10px] text-slate-400 truncate">{activeCamera.corridor}</div>
          </div>
          <span className="font-mono text-[10px] text-slate-400 shrink-0">
            {activeCamera.lanes}L · {activeCamera.fps} FPS
          </span>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 8. ERROR BOUNDARY
// ============================================================================

class FlowSenseErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#060c18] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#0b1325] border border-red-500/40 p-6 shadow-2xl">
            <div className="flex items-center gap-2 text-red-400 font-bold text-sm mb-2">
              <AlertTriangle className="w-5 h-5" />
              <span>FlowSense Recovery Mode</span>
            </div>
            <p className="text-xs text-slate-300 font-mono leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="mt-4 px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-xs font-semibold text-cyan-200"
            >
              Reload Dashboard
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// 9. MAIN FLOWSENSE DASHBOARD APPLICATION
// ============================================================================

const NAV_ITEMS = [
  { id: 'predictor', label: 'Route Predictor', icon: Navigation },
  { id: 'analytics', label: 'Traffic Analytics', icon: BarChart3 },
  { id: 'cameras', label: 'Camera Feeds', icon: Camera }
];

const QUICK_JUMP_TIMES = [
  { label: '08:30', minutes: 8 * 60 + 30 },
  { label: '10:00', minutes: 10 * 60 },
  { label: '14:00', minutes: 14 * 60 },
  { label: '18:30', minutes: 18 * 60 + 30 },
  { label: '21:30', minutes: 21 * 60 + 30 }
];

const SCHEDULE_HOURS = [8, 9, 10, 11, 12, 14, 18, 21];

function resolveRechartsPoint(state, series) {
  if (!state || !Array.isArray(series) || series.length === 0) return null;
  if (state.activePayload?.[0]?.payload) return state.activePayload[0].payload;
  if (
    state.activeTooltipIndex !== undefined &&
    state.activeTooltipIndex !== null &&
    series[Number(state.activeTooltipIndex)]
  ) {
    return series[Number(state.activeTooltipIndex)];
  }
  if (state.activeLabel !== undefined && state.activeLabel !== null) {
    return series.find((d) => d.time === String(state.activeLabel)) || null;
  }
  return null;
}

function FlowSenseApp() {
  const [activePage, setActivePage] = useState('predictor');
  const [isPageSliding, setIsPageSliding] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const [currentMinutes, setCurrentMinutes] = useState(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });

  useEffect(() => {
    const id = setInterval(() => {
      const now = new Date();
      setCurrentMinutes(now.getHours() * 60 + now.getMinutes());
    }, 60000);
    return () => clearInterval(id);
  }, []);

  // Route & Map State (starts cleanly on route-picker prompt)
  const [originPlace, setOriginPlace] = useState(null);
  const [destinationPlace, setDestinationPlace] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState('');
  const [isRouting, setIsRouting] = useState(false);
  const [routeError, setRouteError] = useState('');
  const [hoveredSegmentId, setHoveredSegmentId] = useState(null);
  const [focusTarget, setFocusTarget] = useState(null);
  const routeAbortRef = useRef(null);

  // Forecast controls (synced across Map, Smart Departure, 24h Drawer, Analytics & Cameras)
  const [selectedMinutes, setSelectedMinutes] = useState(currentMinutes);
  const [dayType, setDayType] = useState('weekday');
  const [recMode, setRecMode] = useState('balanced');

  // Floating Overlay & Drawer UI state
  const [leftOverlayOpen, setLeftOverlayOpen] = useState(true);
  const [graphDrawerOpen, setGraphDrawerOpen] = useState(false);
  const [segmentsOpen, setSegmentsOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [transparencyOpen, setTransparencyOpen] = useState(false);

  // Mobile-specific progressive disclosure (compact top bar, search sheet & swipeable bottom sheet)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileSheetMode, setMobileSheetMode] = useState('peek'); // 'peek' | 'expanded' | 'graph'
  const sheetTouchStartYRef = useRef(null);

  // Analytics & Cameras state
  const [analyticsZone, setAnalyticsZone] = useState('all');
  const [selectedCameraId, setSelectedCameraId] = useState('cam-panjagutta');

  // Interactive "Show on Map" graph click bubbles & hover trackers
  const [mapGraphBubble, setMapGraphBubble] = useState(null);
  const [analyticsBubble, setAnalyticsBubble] = useState(null);
  const mapChartBoxRef = useRef(null);
  const analyticsChartBoxRef = useRef(null);
  const mapHoverRef = useRef(null);
  const analyticsHoverRef = useRef(null);

  const handleSelectPage = useCallback(
    (nextPage) => {
      if (nextPage === activePage) {
        setMobileMenuOpen(false);
        return;
      }
      setIsPageSliding(true);
      setActivePage(nextPage);
      setMobileMenuOpen(false);
      setMobileSearchOpen(false);
      setMapGraphBubble(null);
      setAnalyticsBubble(null);
    },
    [activePage]
  );

  useEffect(() => {
    if (!isPageSliding) return undefined;
    const t = setTimeout(() => setIsPageSliding(false), 540);
    return () => clearTimeout(t);
  }, [isPageSliding, activePage]);

  const activeNavIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => item.id === activePage)
  );

  const isForecastTime = Math.abs(selectedMinutes - currentMinutes) > 1;
  const selectedTimeLabel = formatMinutes(selectedMinutes);
  const selectedHourTick =
    selectedMinutes >= 1435
      ? '23:59'
      : `${String(Math.floor(selectedMinutes / 60)).padStart(2, '0')}:00`;

  // Real OSRM Multi-Route Execution
  const runRouteAnalysis = useCallback(async (oPlace, dPlace) => {
    if (!oPlace || !dPlace) {
      setRouteError('Please select both From and To locations.');
      return;
    }
    const distDelta = Math.hypot(oPlace.lat - dPlace.lat, oPlace.lng - dPlace.lng);
    if (distDelta < 0.0008) {
      setRouteError('Origin and Destination cannot be the same location.');
      return;
    }

    if (routeAbortRef.current) routeAbortRef.current.abort();
    const controller = new AbortController();
    routeAbortRef.current = controller;

    setIsRouting(true);
    setRouteError('');
    setHoveredSegmentId(null);

    try {
      const calculated = await computeOsrmRoutes(oPlace, dPlace, controller.signal);
      setRoutes(calculated);
      setSelectedRouteId(calculated[0]?.id || '');
      setLeftOverlayOpen(true);
      setMobileSearchOpen(false);
      setMobileSheetMode('peek');
    } catch (err) {
      if (err.name !== 'AbortError') {
        setRoutes([]);
        setSelectedRouteId('');
        setRouteError(err.message || 'Unable to compute driving routes from OSRM.');
      }
    } finally {
      setIsRouting(false);
    }
  }, []);

  // Evaluate FlowSense density, road-segment colors, and ETAs for all real OSRM routes
  const routesEnriched = useMemo(() => {
    if (!routes.length) return [];
    const evaluated = routes.map((r) => ({
      ...r,
      flowSense: evaluateOsrmRouteAtMinute(r, selectedMinutes, dayType)
    }));

    const minDuration = Math.min(...evaluated.map((r) => r.flowSense.predictedDurationMinutes));
    const minDensity = Math.min(...evaluated.map((r) => r.flowSense.density));

    return evaluated.map((r) => {
      const isFastest = r.flowSense.predictedDurationMinutes === minDuration;
      const isLeastCongested = !isFastest && r.flowSense.density === minDensity;
      const badge = isFastest
        ? 'Fastest'
        : isLeastCongested
        ? 'Least Congested'
        : r.hasExpressway
        ? 'Expressway'
        : 'Balanced';

      const reason = isFastest
        ? `Lowest estimated journey time (${formatDuration(
            r.flowSense.predictedDurationMinutes
          )}) over ${r.distanceKm} km at ${r.flowSense.avgSpeedKmh} km/h.`
        : isLeastCongested
        ? `Lower corridor congestion (${r.flowSense.density}%) along alternative Hyderabad streets.`
        : r.hasExpressway
        ? `Uses expressway corridor segments to bypass dense inner-city junctions.`
        : `Balanced alternative driving corridor ${r.name}.`;

      return { ...r, isFastest, badge, reason };
    });
  }, [routes, selectedMinutes, dayType]);

  const selectedRouteEnriched = useMemo(() => {
    if (!routesEnriched.length) return null;
    return routesEnriched.find((r) => r.id === selectedRouteId) || routesEnriched[0];
  }, [routesEnriched, selectedRouteId]);

  const hoveredSegmentCoords = useMemo(() => {
    if (!hoveredSegmentId || !selectedRouteEnriched) return null;
    const seg = selectedRouteEnriched.flowSense.segments.find((s) => s.id === hoveredSegmentId);
    return seg?.coordinates || null;
  }, [hoveredSegmentId, selectedRouteEnriched]);

  const smartDeparture = useMemo(() => {
    if (!selectedRouteEnriched) return null;
    return computeSmartDepartureForRoute(selectedRouteEnriched, selectedMinutes, recMode, dayType);
  }, [selectedRouteEnriched, selectedMinutes, recMode, dayType]);

  const route24hData = useMemo(
    () => buildSelectedRoute24hSeries(selectedRouteEnriched, dayType),
    [selectedRouteEnriched, dayType]
  );

  const mapStrokeStops = useMemo(
    () => buildDynamicGradientStops(route24hData.map((d) => d.density), { isFill: false }),
    [route24hData]
  );
  const mapFillStops = useMemo(
    () => buildDynamicGradientStops(route24hData.map((d) => d.density), { isFill: true }),
    [route24hData]
  );

  const departureSchedule = useMemo(() => {
    if (!selectedRouteEnriched) return [];
    return SCHEDULE_HOURS.map((h) => {
      const mins = h * 60;
      const ev = evaluateOsrmRouteAtMinute(selectedRouteEnriched, mins, dayType);
      return {
        hour: h,
        minutes: mins,
        timeLabel: `${String(h).padStart(2, '0')}:00`,
        durationMinutes: ev.predictedDurationMinutes,
        density: ev.density,
        severity: ev.severity
      };
    });
  }, [selectedRouteEnriched, dayType]);

  const analyticsData = useMemo(
    () => buildAnalyticsDataset(analyticsZone, dayType),
    [analyticsZone, dayType]
  );

  const analyticsStrokeStops = useMemo(
    () =>
      buildDynamicGradientStops(
        analyticsData.hourlyComparison.map((d) => d.predicted),
        { isFill: false }
      ),
    [analyticsData]
  );
  const analyticsFillStops = useMemo(
    () =>
      buildDynamicGradientStops(
        analyticsData.hourlyComparison.map((d) => d.predicted),
        { isFill: true }
      ),
    [analyticsData]
  );

  const activeCamera = useMemo(() => {
    const cam = CAMERA_FEEDS.find((c) => c.id === selectedCameraId) || CAMERA_FEEDS[0];
    const density = Math.round(getZoneDensityAtMinute(cam.zone, selectedMinutes, dayType));
    const sev = getSeverityInfo(density);
    const totalDetected = Math.max(8, Math.round(density * 0.65));
    const twoWheelers = cam.allowTwoWheelers ? Math.round(totalDetected * 0.45) : 0;
    const cars = Math.round(totalDetected * (cam.allowTwoWheelers ? 0.34 : 0.72));
    const autos = cam.allowTwoWheelers ? Math.round(totalDetected * 0.13) : 0;
    const heavy = Math.max(1, totalDetected - twoWheelers - cars - autos);
    return {
      ...cam,
      density,
      severity: sev,
      counts: { total: totalDetected, twoWheelers, cars, autos, heavy }
    };
  }, [selectedCameraId, selectedMinutes, dayType]);

  // Smart bubble positioning (flips below the dot when near the top so it never clips)
  const computeBubbleAnchor = (boxEl, rawX, rawY, bubbleWidth = 240) => {
    const width = boxEl?.clientWidth || 640;
    const height = boxEl?.clientHeight || 220;
    const halfW = bubbleWidth / 2 + 8;
    const x = clamp(rawX ?? width / 2, halfW, Math.max(halfW, width - halfW));
    const safeY = clamp(rawY ?? height / 2, 16, Math.max(16, height - 16));
    const placeBelow = safeY < 118;
    return { x, y: safeY, placeBelow };
  };

  // Pin a specific time on the 24h Map Drawer graph (updates selectedMinutes & opens solid bubble)
  const selectMapGraphPoint = useCallback((pt, rawX, rawY) => {
    if (!pt) return;
    const anchor = computeBubbleAnchor(mapChartBoxRef.current, rawX, rawY, 232);
    setSelectedMinutes(pt.minutes);
    setMapGraphBubble({
      ...pt,
      x: anchor.x,
      y: anchor.y,
      placeBelow: anchor.placeBelow
    });
  }, []);

  const handleMapChartMouseMove = (state) => {
    const pt = resolveRechartsPoint(state, route24hData);
    if (pt) {
      mapHoverRef.current = {
        pt,
        x: state?.activeCoordinate?.x ?? state?.chartX,
        y: state?.activeCoordinate?.y ?? state?.chartY
      };
    }
  };

  const handleMapChartClick = (state) => {
    const pt = resolveRechartsPoint(state, route24hData) || mapHoverRef.current?.pt;
    if (!pt) return;
    const rawX = state?.activeCoordinate?.x ?? state?.chartX ?? mapHoverRef.current?.x;
    const rawY = state?.activeCoordinate?.y ?? state?.chartY ?? mapHoverRef.current?.y;
    selectMapGraphPoint(pt, rawX, rawY);
  };

  const handleMapBoxFallbackClick = (e) => {
    if (e.target.closest('[data-graph-bubble="true"]')) return;
    const rect = mapChartBoxRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    if (mapHoverRef.current?.pt) {
      selectMapGraphPoint(
        mapHoverRef.current.pt,
        mapHoverRef.current.x ?? relX,
        mapHoverRef.current.y ?? relY
      );
      return;
    }
    const ratio = clamp((relX - 24) / Math.max(1, rect.width - 36), 0, 1);
    const idx = Math.round(ratio * (route24hData.length - 1));
    selectMapGraphPoint(route24hData[idx], relX, relY);
  };

  // Pin a specific time on the Traffic Analytics graph (moves ReferenceLine & opens solid bubble)
  const selectAnalyticsGraphPoint = useCallback(
    (pt, rawX, rawY) => {
      if (!pt) return;
      const anchor = computeBubbleAnchor(analyticsChartBoxRef.current, rawX, rawY, 260);
      let estDuration = Math.round(28 * (1 + Math.max(0, (pt.predicted - 16) / 100) * 0.72));
      if (selectedRouteEnriched) {
        estDuration = evaluateOsrmRouteAtMinute(
          selectedRouteEnriched,
          pt.minutes,
          dayType
        ).predictedDurationMinutes;
      }

      setSelectedMinutes(pt.minutes);
      setAnalyticsBubble({
        ...pt,
        routeLabel:
          originPlace && destinationPlace
            ? `${originPlace.name} → ${destinationPlace.name}`
            : 'HITEC City → RGI Airport (Default Preview)',
        durationMinutes: estDuration,
        x: anchor.x,
        y: anchor.y,
        placeBelow: anchor.placeBelow
      });
    },
    [selectedRouteEnriched, dayType, originPlace, destinationPlace]
  );

  const handleAnalyticsChartMouseMove = (state) => {
    const pt = resolveRechartsPoint(state, analyticsData.hourlyComparison);
    if (pt) {
      analyticsHoverRef.current = {
        pt,
        x: state?.activeCoordinate?.x ?? state?.chartX,
        y: state?.activeCoordinate?.y ?? state?.chartY
      };
    }
  };

  const handleAnalyticsChartClick = (state) => {
    const pt =
      resolveRechartsPoint(state, analyticsData.hourlyComparison) || analyticsHoverRef.current?.pt;
    if (!pt) return;
    const rawX = state?.activeCoordinate?.x ?? state?.chartX ?? analyticsHoverRef.current?.x;
    const rawY = state?.activeCoordinate?.y ?? state?.chartY ?? analyticsHoverRef.current?.y;
    selectAnalyticsGraphPoint(pt, rawX, rawY);
  };

  const handleAnalyticsBoxFallbackClick = (e) => {
    if (e.target.closest('[data-graph-bubble="true"]')) return;
    const rect = analyticsChartBoxRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    if (analyticsHoverRef.current?.pt) {
      selectAnalyticsGraphPoint(
        analyticsHoverRef.current.pt,
        analyticsHoverRef.current.x ?? relX,
        analyticsHoverRef.current.y ?? relY
      );
      return;
    }
    const series = analyticsData.hourlyComparison;
    const ratio = clamp((relX - 28) / Math.max(1, rect.width - 44), 0, 1);
    const idx = Math.round(ratio * (series.length - 1));
    selectAnalyticsGraphPoint(series[idx], relX, relY);
  };

  const handleLoadPreset = useCallback(
    async (originHubId, destHubId) => {
      const oHub = HYDERABAD_HUBS.find((h) => h.id === originHubId);
      const dHub = HYDERABAD_HUBS.find((h) => h.id === destHubId);
      if (!oHub || !dHub) return;
      const oPlace = createPlaceFromHub(oHub);
      const dPlace = createPlaceFromHub(dHub);
      setOriginPlace(oPlace);
      setDestinationPlace(dPlace);
      setLeftOverlayOpen(true);
      await runRouteAnalysis(oPlace, dPlace);
    },
    [runRouteAnalysis]
  );

  const handleShowTimeOnMap = (minutesToShow) => {
    if (!routesEnriched.length) {
      handleLoadPreset('hitec', 'airport');
    }
    setSelectedMinutes(minutesToShow);
    handleSelectPage('predictor');
    setGraphDrawerOpen(false);
    setLeftOverlayOpen(true);
    setMobileSearchOpen(false);
    setMobileSheetMode('peek');
    setMapGraphBubble(null);
    setAnalyticsBubble(null);
  };

  const handleSwap = () => {
    if (!originPlace && !destinationPlace) return;
    const nextOrigin = destinationPlace;
    const nextDest = originPlace;
    setOriginPlace(nextOrigin);
    setDestinationPlace(nextDest);
    setRouteError('');
    if (nextOrigin && nextDest) {
      runRouteAnalysis(nextOrigin, nextDest);
    }
  };

  const handleClearRoute = () => {
    if (routeAbortRef.current) routeAbortRef.current.abort();
    setOriginPlace(null);
    setDestinationPlace(null);
    setRoutes([]);
    setSelectedRouteId('');
    setRouteError('');
    setHoveredSegmentId(null);
    setMapGraphBubble(null);
    setMobileSheetMode('peek');
  };

  const handleFocusNodeOnMap = (hub) => {
    handleSelectPage('predictor');
    setFocusTarget({ lat: hub.lat, lng: hub.lng, ts: Date.now() });
  };

  const handleSheetTouchStart = (e) => {
    sheetTouchStartYRef.current = e.touches?.[0]?.clientY ?? null;
  };

  const handleSheetTouchEnd = (e) => {
    if (sheetTouchStartYRef.current === null) return;
    const endY = e.changedTouches?.[0]?.clientY ?? sheetTouchStartYRef.current;
    const deltaY = endY - sheetTouchStartYRef.current;
    sheetTouchStartYRef.current = null;
    if (deltaY < -36) {
      if (mobileSheetMode === 'peek') setMobileSheetMode('expanded');
    } else if (deltaY > 36) {
      if (mobileSheetMode !== 'peek') {
        setMobileSheetMode('peek');
        setMapGraphBubble(null);
      }
    }
  };

  const hasRoutes = routesEnriched.length > 0 && Boolean(selectedRouteEnriched);

  // Shared Route Planner / Comparison Content (rendered in Desktop Left Overlay & Mobile Bottom Sheet)
  const routePanelBody = (
    <div className="space-y-3.5">
      {routeError && (
        <div className="rounded-xl bg-red-500/15 border border-red-500/40 px-3 py-2.5 text-xs text-red-200 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{routeError}</span>
        </div>
      )}

      {!hasRoutes ? (
        <div className="space-y-4">
          <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3.5">
            <div className="flex items-center gap-2 text-cyan-300 text-xs font-bold mb-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>Choose Your Route</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Select any <strong className="text-slate-200">From</strong> and{' '}
              <strong className="text-slate-200">To</strong> Hyderabad destination above—or search
              any real street—to compare multiple road-following OSRM routes with FlowSense
              departure predictions.
            </p>
          </div>

          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2 px-0.5">
              Quick Corridors (Multi-Route OSRM)
            </div>
            <div className="space-y-1.5">
              {EXAMPLE_SEARCH_PROMPTS.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  disabled={isRouting}
                  onClick={() => handleLoadPreset(c.originHubId, c.destinationHubId)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-900/70 hover:bg-cyan-500/15 border border-slate-800 hover:border-cyan-500/40 transition-all text-left group disabled:opacity-50 active:scale-[0.98]"
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-100 group-hover:text-cyan-200 transition-colors">
                      {c.label}
                    </div>
                    <div className="text-[10px] text-slate-400">{c.tag}</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-transform group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* MERGED SMART DEPARTURE RECOMMENDATION */}
          {smartDeparture && (
            <div className="rounded-xl bg-gradient-to-br from-cyan-950/60 via-slate-900/90 to-blue-950/50 border border-cyan-500/40 p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Smart Departure</span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-semibold border ${
                    smartDeparture.trendDirection === 'down'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : smartDeparture.trendDirection === 'up'
                      ? 'bg-red-500/15 text-red-300 border-red-500/30'
                      : 'bg-slate-800/80 text-slate-300 border-slate-700'
                  }`}
                >
                  {smartDeparture.trendDirection === 'down' ? (
                    <TrendingDown className="w-3 h-3" />
                  ) : smartDeparture.trendDirection === 'up' ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : null}
                  {smartDeparture.trendLabel}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-slate-950/80 border border-slate-800">
                {[
                  { id: 'fastest', label: 'Fastest' },
                  { id: 'least_congested', label: 'Low Traffic' },
                  { id: 'balanced', label: 'Balanced' }
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setRecMode(m.id)}
                    className={`py-1 rounded-md text-[10px] font-semibold transition-colors ${
                      recMode === m.id
                        ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                        : 'text-slate-400 hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div>
                <div className="text-xs font-bold text-white leading-snug">
                  {smartDeparture.headline}
                </div>
                <p className="text-[10.5px] text-slate-300/90 mt-1 leading-relaxed">
                  {smartDeparture.summary}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-[10.5px]">
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-slate-400">
                    Recommended ETA
                  </div>
                  <div className="font-bold text-white">
                    {formatDuration(smartDeparture.best.durationMinutes)} ·{' '}
                    <span style={{ color: smartDeparture.best.severity.color }}>
                      {smartDeparture.best.density}% {smartDeparture.best.severity.label}
                    </span>
                  </div>
                </div>
                {!smartDeparture.shouldLeaveNow && (
                  <button
                    type="button"
                    onClick={() => setSelectedMinutes(smartDeparture.best.minutes)}
                    className="px-2.5 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-[10px] font-bold text-cyan-200 shrink-0 transition-colors active:scale-95"
                  >
                    Preview {smartDeparture.best.timeLabel}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ENHANCED ROUTE COMPARISON CARDS */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Enhanced Route Comparison ({routesEnriched.length})
              </span>
              <span className="text-[10px] text-cyan-300 font-medium">
                {dayType === 'weekend' ? 'Weekend' : 'Weekday'} · {selectedTimeLabel}
              </span>
            </div>

            {routesEnriched.map((route) => {
              const isSelected = route.id === selectedRouteEnriched?.id;
              const fs = route.flowSense;

              return (
                <div
                  key={route.id}
                  onClick={() => setSelectedRouteId(route.id)}
                  className={`rounded-xl p-3 border cursor-pointer transition-all duration-200 active:scale-[0.99] ${
                    isSelected
                      ? 'bg-slate-900/95 border-cyan-400/60 shadow-[0_0_24px_rgba(6,182,212,0.16)]'
                      : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{
                            backgroundColor: isSelected ? '#22d3ee' : route.altColor
                          }}
                        />
                        <span className="text-xs font-bold text-slate-100 truncate">
                          {route.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[9px] font-semibold border ${
                            route.isFastest
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                              : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25'
                          }`}
                        >
                          {route.badge}
                        </span>
                        <span className="text-[9px] text-slate-400">
                          {fs.congestedSegmentCount} congested{' '}
                          {fs.congestedSegmentCount === 1 ? 'segment' : 'segments'}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[9px] uppercase tracking-wider text-cyan-400">
                        Est. Journey
                      </div>
                      <div className="text-base font-extrabold text-white leading-tight">
                        {formatDuration(fs.predictedDurationMinutes)}
                      </div>
                    </div>
                  </div>

                  <p className="text-[10.5px] text-slate-400 mt-1.5 leading-snug">{route.reason}</p>

                  <div className="grid grid-cols-4 gap-1.5 mt-2 pt-2 border-t border-slate-800/80 text-[10.5px]">
                    <div>
                      <div className="text-[9px] text-slate-400">Distance</div>
                      <div className="font-semibold text-slate-200">{route.distanceKm} km</div>
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-400">Avg Speed</div>
                      <div className="font-semibold text-slate-200">{fs.avgSpeedKmh} km/h</div>
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-400">Baseline</div>
                      <div className="font-semibold text-slate-300">
                        {formatDuration(fs.baselineDurationMinutes)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[9px] text-slate-400">Congestion</div>
                      <div
                        className="font-bold leading-tight"
                        style={{ color: fs.severity.color }}
                      >
                        {fs.density}% {fs.severity.label}
                      </div>
                    </div>
                  </div>

                  {isSelected && fs.segments.length > 0 && (
                    <div
                      className="mt-2.5 pt-2 border-t border-slate-800/70"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex h-1.5 w-full rounded-full overflow-hidden gap-0.5 mb-2">
                        {fs.segments.map((seg) => (
                          <div
                            key={seg.id}
                            style={{
                              flexGrow: Math.max(0.2, seg.distanceKm),
                              backgroundColor: seg.severity.color
                            }}
                            title={`${seg.name}: ${seg.density}% ${seg.severity.label}`}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => setSegmentsOpen((v) => !v)}
                        className="w-full flex items-center justify-between text-[10px] font-semibold text-slate-300 hover:text-cyan-300 transition-colors"
                      >
                        <span>Road Segments ({fs.segments.length}) · Details</span>
                        {segmentsOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {segmentsOpen && (
                        <div className="mt-2 space-y-1 max-h-44 overflow-y-auto fs-dark-scroll pr-1">
                          {fs.segments.map((seg) => (
                            <div
                              key={seg.id}
                              onMouseEnter={() => setHoveredSegmentId(seg.id)}
                              onMouseLeave={() => setHoveredSegmentId(null)}
                              onClick={() =>
                                setHoveredSegmentId((prev) => (prev === seg.id ? null : seg.id))
                              }
                              className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-[10.5px] transition-colors ${
                                hoveredSegmentId === seg.id
                                  ? 'bg-cyan-500/15 border border-cyan-400/40'
                                  : 'bg-slate-950/60 border border-transparent'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="text-slate-200 font-medium truncate">
                                  {seg.name}
                                </div>
                                <div className="text-[9.5px] text-slate-500">
                                  {seg.distanceKm} km
                                </div>
                              </div>
                              <span
                                className="font-bold shrink-0 text-[10px]"
                                style={{ color: seg.severity.color }}
                              >
                                {seg.density}% {seg.severity.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* EXPANDABLE DEPARTURE-TIME SCHEDULE */}
          <div className="rounded-xl bg-slate-900/55 border border-slate-800/75 p-3">
            <button
              type="button"
              onClick={() => setScheduleOpen((v) => !v)}
              className="w-full flex items-center justify-between text-[11px] font-semibold text-slate-200 hover:text-cyan-300 transition-colors"
            >
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                Departure-Time Schedule
              </span>
              {scheduleOpen ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {scheduleOpen && (
              <div className="grid grid-cols-2 gap-1.5 mt-2.5">
                {departureSchedule.map((slot) => {
                  const isActiveSlot = Math.abs(selectedMinutes - slot.minutes) < 15;
                  return (
                    <button
                      key={slot.hour}
                      type="button"
                      onClick={() => setSelectedMinutes(slot.minutes)}
                      className={`px-2.5 py-1.5 rounded-lg border text-left transition-colors active:scale-95 ${
                        isActiveSlot
                          ? 'bg-cyan-500/20 border-cyan-400/50'
                          : 'bg-slate-950/65 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10.5px]">
                        <span className="font-mono font-bold text-white">{slot.timeLabel}</span>
                        <span className="font-semibold text-cyan-300">
                          {formatDuration(slot.durationMinutes)}
                        </span>
                      </div>
                      <div
                        className="text-[9.5px] font-semibold mt-0.5"
                        style={{ color: slot.severity.color }}
                      >
                        {slot.density}% {slot.severity.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* PREDICTION TRANSPARENCY FOOTER */}
          <div className="rounded-xl bg-slate-950/55 border border-slate-800/70 px-3 py-2">
            <button
              type="button"
              onClick={() => setTransparencyOpen((v) => !v)}
              className="w-full flex items-center justify-between text-[10px] font-medium text-slate-400 hover:text-slate-200 transition-colors"
            >
              <span className="flex items-center gap-1.5">
                <Info className="w-3 h-3 text-cyan-400" />
                Data Layers &amp; Prediction Transparency
              </span>
              {transparencyOpen ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
            </button>
            {transparencyOpen && (
              <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
                Road geometry and baseline travel durations come directly from{' '}
                <strong className="text-slate-200">OSRM</strong> over OpenStreetMap streets.
                Congestion percentages, segment severity, and departure-time forecasts are computed
                independently by{' '}
                <strong className="text-cyan-300">FlowSense Recorded Data models</strong>.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );

  // Shared 24-Hour Congestion Forecast Graph Drawer Content
  const map24hGraphBody = (onCloseDrawer) => (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-xs font-bold text-white">24h Congestion Forecast</h3>
            <span className="px-2 py-0.5 rounded-full text-[9.5px] font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 truncate max-w-[180px] sm:max-w-none">
              {selectedRouteEnriched
                ? `${originPlace?.name} → ${destinationPlace?.name}`
                : 'Hyderabad Avg'}
            </span>
          </div>
          <p className="text-[10.5px] text-slate-400 mt-0.5">
            Tap any hour on the graph to jump to that forecast.
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="flex items-center p-0.5 rounded-lg bg-slate-950/85 border border-slate-800">
            {[
              { id: 'weekday', label: 'Weekday' },
              { id: 'weekend', label: 'Weekend' }
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setDayType(d.id);
                  setMapGraphBubble(null);
                }}
                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
                  dayType === d.id
                    ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                    : 'text-slate-400 hover:text-slate-100 border border-transparent'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onCloseDrawer}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Jump Time Chips (horizontal swipeable on mobile) */}
      <div className="flex items-center gap-1.5 overflow-x-auto fs-overlay-scroll pb-2">
        {QUICK_JUMP_TIMES.map((qt) => (
          <button
            key={qt.label}
            type="button"
            onClick={() => {
              setSelectedMinutes(qt.minutes);
              setMapGraphBubble(null);
            }}
            className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-semibold border shrink-0 transition-colors active:scale-95 ${
              Math.abs(selectedMinutes - qt.minutes) < 15
                ? 'bg-cyan-500/25 text-cyan-200 border-cyan-400/45'
                : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            {qt.label}
          </button>
        ))}
      </div>

      <div
        ref={mapChartBoxRef}
        onClick={handleMapBoxFallbackClick}
        className="relative h-44 sm:h-48 w-full cursor-pointer"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={route24hData}
            onMouseMove={handleMapChartMouseMove}
            onClick={handleMapChartClick}
            margin={{ top: 10, right: 12, left: -24, bottom: 0 }}
          >
            <defs>
              <linearGradient id="map24hStrokeGrad" x1="0" y1="0" x2="0" y2="1">
                {mapStrokeStops.map((st, idx) => (
                  <stop key={idx} offset={st.offset} stopColor={st.color} />
                ))}
              </linearGradient>
              <linearGradient id="map24hFillGrad" x1="0" y1="0" x2="0" y2="1">
                {mapFillStops.map((st, idx) => (
                  <stop
                    key={idx}
                    offset={st.offset}
                    stopColor={st.color}
                    stopOpacity={st.opacity}
                  />
                ))}
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey="time"
              stroke="#64748b"
              tick={{ fill: '#94a3b8', fontSize: 10 }}
              interval={isMobile ? 5 : 2}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              stroke="#64748b"
              tick={{ fill: '#94a3b8', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={mapGraphBubble ? () => null : <Map24hTooltip />}
              wrapperStyle={{ zIndex: 25, pointerEvents: 'none' }}
            />
            <ReferenceLine
              x={selectedHourTick}
              stroke="#22d3ee"
              strokeDasharray="3 3"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="density"
              stroke="url(#map24hStrokeGrad)"
              strokeWidth={3}
              fill="url(#map24hFillGrad)"
              activeDot={{
                r: 7,
                fill: '#22d3ee',
                stroke: '#060c18',
                strokeWidth: 2,
                cursor: 'pointer',
                onClick: (_, payload) => {
                  if (payload?.payload) {
                    selectMapGraphPoint(payload.payload, payload.cx, payload.cy);
                  }
                }
              }}
            />
          </AreaChart>
        </ResponsiveContainer>

        {mapGraphBubble && (
          <div
            data-graph-bubble="true"
            onClick={(e) => e.stopPropagation()}
            className="absolute w-56 sm:w-60 rounded-xl p-3"
            style={{
              left: mapGraphBubble.x,
              top: mapGraphBubble.placeBelow ? mapGraphBubble.y + 14 : mapGraphBubble.y - 14,
              transform: mapGraphBubble.placeBelow
                ? 'translate(-50%, 0)'
                : 'translate(-50%, -100%)',
              backgroundColor: '#0a162d',
              border: '1.5px solid #22d3ee',
              boxShadow: '0 18px 45px rgba(0, 0, 0, 0.96), 0 0 22px rgba(34, 211, 238, 0.28)',
              opacity: 1,
              zIndex: 70
            }}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono text-xs font-extrabold text-white flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                {mapGraphBubble.time} Selected
              </span>
              <button
                type="button"
                onClick={() => setMapGraphBubble(null)}
                className="p-0.5 rounded text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div
              className="text-xs font-bold"
              style={{ color: getSeverityInfo(mapGraphBubble.density).color }}
            >
              {mapGraphBubble.density}% {getSeverityInfo(mapGraphBubble.density).label}
            </div>
            <div className="text-[11px] text-slate-200 mt-0.5">
              Est. Journey:{' '}
              <strong className="text-cyan-300">
                {formatDuration(mapGraphBubble.durationMinutes)}
              </strong>
            </div>
            <button
              type="button"
              onClick={() => handleShowTimeOnMap(mapGraphBubble.minutes)}
              className="mt-2.5 w-full py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-[11px] flex items-center justify-center gap-1.5 shadow-[0_0_14px_rgba(6,182,212,0.45)] transition-all active:scale-95"
            >
              <MapPin className="w-3.5 h-3.5" />
              Show on Map
            </button>
          </div>
        )}
      </div>

      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center gap-3">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
          Time
        </span>
        <input
          type="range"
          min={0}
          max={1425}
          step={15}
          value={Math.floor(selectedMinutes / 15) * 15}
          onChange={(e) => {
            setSelectedMinutes(Number(e.target.value));
            setMapGraphBubble(null);
          }}
          className="fs-range flex-1"
        />
        <span className="font-mono text-xs font-bold text-cyan-300 w-12 text-right">
          {selectedTimeLabel}
        </span>
      </div>
    </div>
  );

  return (
    <div className="h-[100dvh] w-screen overflow-hidden bg-[#060c18] text-slate-100 flex select-none font-sans">
      <style>{`
        .fs-overlay-scroll {
          scrollbar-width: none;
          -ms-overflow-style: none;
          -webkit-overflow-scrolling: touch;
        }
        .fs-overlay-scroll::-webkit-scrollbar {
          display: none;
        }
        .fs-dark-scroll {
          scrollbar-width: thin;
          scrollbar-color: rgba(56, 189, 248, 0.25) transparent;
          -webkit-overflow-scrolling: touch;
        }
        .fs-dark-scroll::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .fs-dark-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .fs-dark-scroll::-webkit-scrollbar-thumb {
          background: rgba(51, 65, 85, 0.65);
          border-radius: 9999px;
        }
        .fs-dark-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(56, 189, 248, 0.45);
        }
        .fs-pop-in {
          animation: fsPopIn 0.24s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes fsPopIn {
          from { opacity: 0; transform: translateY(8px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .fs-slide-down {
          animation: fsSlideDown 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes fsSlideDown {
          from { opacity: 0; transform: translateY(-14px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .fs-sheet-spring {
          transition: max-height 0.38s cubic-bezier(0.22, 1, 0.36, 1),
                      transform 0.36s cubic-bezier(0.22, 1, 0.36, 1),
                      opacity 0.26s ease;
        }
        .fs-range {
          -webkit-appearance: none;
          appearance: none;
          height: 5px;
          border-radius: 9999px;
          background: linear-gradient(90deg, #22c55e, #facc15, #f97316, #ef4444);
          outline: none;
        }
        .fs-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 9999px;
          background: #22d3ee;
          border: 2px solid #060c18;
          box-shadow: 0 0 12px rgba(34, 211, 238, 0.85);
          cursor: pointer;
        }
        .maplibregl-map, .maplibregl-canvas-container, .maplibregl-canvas {
          width: 100% !important;
          height: 100% !important;
          display: block !important;
          outline: none !important;
        }
      `}</style>

      {/* SMOOTH MOBILE SIDEBAR BACKDROP */}
      <div
        className={`fixed inset-0 z-40 bg-black/65 backdrop-blur-sm lg:hidden transition-opacity duration-300 ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* LEFT SIDEBAR WITH SLIDING BLUE/CYAN ACTIVE HIGHLIGHTER */}
      <aside
        className={`fixed lg:relative inset-y-0 left-0 z-50 flex flex-col bg-[#080f1e]/95 backdrop-blur-2xl border-r border-slate-800/80 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0 ${
          sidebarExpanded ? 'w-64 lg:w-60' : 'w-[72px]'
        } ${mobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/75">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.35)] shrink-0">
              <Activity className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            </div>
            {sidebarExpanded && (
              <div className="min-w-0">
                <div className="text-sm font-extrabold tracking-tight text-white leading-none">
                  FlowSense
                </div>
                <div className="text-[10px] font-medium text-cyan-400/90 mt-1 truncate">
                  Hyderabad Traffic AI
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSidebarExpanded((v) => !v)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800/70 transition-colors"
            title={sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {sidebarExpanded ? (
              <ChevronLeft className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3 overflow-y-auto fs-overlay-scroll">
          <div className="relative flex flex-col gap-1.5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 right-0 h-11 rounded-xl bg-gradient-to-r from-cyan-500/20 via-blue-500/20 to-blue-600/10 border border-cyan-400/40 shadow-[0_0_22px_rgba(6,182,212,0.18)] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
              style={{
                transform: `translate3d(0, ${activeNavIndex * 50}px, 0)`
              }}
            >
              <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-cyan-400 shadow-[0_0_12px_#22d3ee]" />
            </div>

            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPage(item.id)}
                  className={`relative z-10 h-11 px-3 rounded-xl flex items-center gap-3 text-xs font-semibold transition-colors ${
                    isActive ? 'text-cyan-100' : 'text-slate-400 hover:text-slate-100'
                  } ${sidebarExpanded ? '' : 'justify-center px-0'}`}
                  title={!sidebarExpanded ? item.label : undefined}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-cyan-300' : 'text-slate-400'
                    }`}
                  />
                  {sidebarExpanded && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="p-3 border-t border-slate-800/75">
          {sidebarExpanded ? (
            <div className="rounded-xl bg-slate-900/75 border border-slate-800/80 px-3 py-2.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Recorded Data
                </span>
                <span className="font-mono text-slate-300">{selectedTimeLabel}</span>
              </div>
              <div className="text-[10px] text-slate-400 mt-1 truncate">
                OpenFreeMap · Photon · OSRM
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <span
                className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]"
                title="Recorded Data Active"
              />
            </div>
          )}
        </div>
      </aside>

      {/* MAIN VIEWPORT WITH MACOS-STYLE VERTICAL PAGE SLIDE */}
      <main className="relative flex-1 h-full overflow-hidden bg-[#060c18]">
        <div
          className="w-full h-full"
          style={{
            transform:
              isPageSliding || activeNavIndex !== 0
                ? `translate3d(0, -${activeNavIndex * 100}%, 0)`
                : 'none',
            transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
            willChange: isPageSliding ? 'transform' : 'auto'
          }}
        >
          {/* =================================================================
              PAGE 1: ROUTE PREDICTOR (FULLSCREEN INTERACTIVE MAP + OVERLAYS)
          ================================================================= */}
          <section className="relative w-full h-full overflow-hidden">
            <OpenFreeMapView
              originPlace={originPlace}
              destinationPlace={destinationPlace}
              routes={routesEnriched}
              selectedRouteId={selectedRouteEnriched?.id}
              hoveredSegmentCoords={hoveredSegmentCoords}
              focusTarget={focusTarget}
              isVisible={activePage === 'predictor'}
              hideMobileControls={mobileSearchOpen || mobileSheetMode !== 'peek'}
              onSelectRoute={(id) => setSelectedRouteId(id)}
            />

            {/* ===============================================================
                MOBILE-OPTIMIZED TOP COMPACT BAR & EXPANDABLE SEARCH SHEET
            =============================================================== */}
            {mobileSearchOpen && (
              <div
                className="lg:hidden fixed inset-0 z-30 bg-black/55 backdrop-blur-[2px] transition-opacity"
                onClick={() => setMobileSearchOpen(false)}
              />
            )}

            <div className="lg:hidden absolute top-3 left-3 right-3 z-40 flex flex-col gap-2 pointer-events-none">
              {/* Compact 1-row pill (never covers the map or overlaps cards) */}
              <div className="pointer-events-auto flex items-center gap-1.5 px-2 py-1.5 rounded-2xl bg-[#091224]/95 backdrop-blur-2xl border border-slate-700/85 shadow-[0_12px_32px_rgba(0,0,0,0.75)]">
                <button
                  type="button"
                  onClick={() => {
                    setMobileSearchOpen(false);
                    setMobileMenuOpen(true);
                  }}
                  className="p-2 rounded-xl text-slate-200 hover:bg-slate-800/80 active:scale-95 transition-transform shrink-0"
                  aria-label="Open navigation"
                >
                  <Menu className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileSearchOpen((v) => !v);
                    setMapGraphBubble(null);
                  }}
                  className="flex-1 min-w-0 flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-left active:scale-[0.99] transition-all"
                >
                  {originPlace || destinationPlace ? (
                    <div className="flex items-center gap-1.5 min-w-0 flex-1 text-xs">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                      <span className="font-semibold text-white truncate">
                        {originPlace?.name || 'Origin'}
                      </span>
                      <span className="text-slate-500 shrink-0">→</span>
                      <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
                      <span className="font-semibold text-white truncate">
                        {destinationPlace?.name || 'Destination'}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-slate-400 truncate">
                      <Search className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span className="truncate">Search From &amp; To in Hyderabad...</span>
                    </div>
                  )}
                </button>

                {hasRoutes && !mobileSearchOpen ? (
                  <button
                    type="button"
                    onClick={handleClearRoute}
                    title="Clear route"
                    className="p-2 rounded-xl text-slate-400 hover:text-red-300 active:scale-95 transition-all shrink-0"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setMobileSearchOpen((v) => !v)}
                    className={`p-2 rounded-xl transition-all active:scale-95 shrink-0 ${
                      mobileSearchOpen
                        ? 'bg-cyan-500/20 text-cyan-300'
                        : 'text-cyan-400 hover:bg-slate-800/80'
                    }`}
                    aria-label={mobileSearchOpen ? 'Close search' : 'Edit route'}
                  >
                    {mobileSearchOpen ? <X className="w-4 h-4" /> : <Route className="w-4 h-4" />}
                  </button>
                )}
              </div>

              {/* Compact Forecast Banner on Mobile (only when search sheet is closed) */}
              {isForecastTime && !mobileSearchOpen && (
                <div className="pointer-events-auto self-center flex items-center gap-2 px-3 py-1 rounded-full bg-[#091a2e]/95 border border-cyan-400/50 text-[11px] shadow-xl fs-pop-in">
                  <Clock className="w-3 h-3 text-cyan-300" />
                  <span className="font-semibold text-cyan-100">Forecast: {selectedTimeLabel}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedMinutes(currentMinutes)}
                    className="px-2 py-0.5 rounded-full bg-cyan-400/20 text-[10px] font-bold text-cyan-200 active:scale-95"
                  >
                    Live
                  </button>
                </div>
              )}

              {/* Smooth Slide-Down Mobile Search Sheet */}
              {mobileSearchOpen && (
                <div
                  className="pointer-events-auto rounded-2xl border border-slate-700/90 p-3.5 space-y-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.92)] fs-slide-down"
                  style={{ backgroundColor: '#091224' }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-cyan-300">
                      Plan Hyderabad Route
                    </span>
                    <button
                      type="button"
                      onClick={handleSwap}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[10.5px] text-slate-300 active:scale-95"
                    >
                      <ArrowLeftRight className="w-3 h-3 text-cyan-400" />
                      Swap
                    </button>
                  </div>

                  <PhotonLocationSearch
                    label="From"
                    fullWidth
                    value={originPlace}
                    excludeName={destinationPlace?.name}
                    placeholder="Select or search starting area..."
                    dotColor="#22c55e"
                    onSelectPlace={(place) => {
                      setOriginPlace(place);
                      setRouteError('');
                      if (destinationPlace) {
                        runRouteAnalysis(place, destinationPlace);
                      }
                    }}
                    onClear={() => {
                      setOriginPlace(null);
                      setRoutes([]);
                    }}
                  />

                  <PhotonLocationSearch
                    label="To"
                    fullWidth
                    value={destinationPlace}
                    excludeName={originPlace?.name}
                    placeholder="Select or search destination..."
                    dotColor="#ef4444"
                    onSelectPlace={(place) => {
                      setDestinationPlace(place);
                      setRouteError('');
                      if (originPlace) {
                        runRouteAnalysis(originPlace, place);
                      }
                    }}
                    onClear={() => {
                      setDestinationPlace(null);
                      setRoutes([]);
                    }}
                  />

                  {routeError && (
                    <div className="rounded-xl bg-red-500/15 border border-red-500/40 px-3 py-2 text-[11px] text-red-200 flex items-center gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                      <span>{routeError}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      disabled={isRouting}
                      onClick={() => runRouteAnalysis(originPlace, destinationPlace)}
                      className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-[0_0_18px_rgba(6,182,212,0.32)] active:scale-[0.98] transition-transform disabled:opacity-60"
                    >
                      {isRouting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Route className="w-3.5 h-3.5" />
                      )}
                      <span>{isRouting ? 'Computing Routes...' : 'Analyze Route'}</span>
                    </button>
                    {(originPlace || destinationPlace) && (
                      <button
                        type="button"
                        onClick={handleClearRoute}
                        className="px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 active:scale-95"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {/* Quick Corridors right inside mobile search sheet */}
                  <div className="pt-2 border-t border-slate-800/80">
                    <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Quick Corridors
                    </div>
                    <div className="flex gap-1.5 overflow-x-auto fs-overlay-scroll pb-0.5">
                      {EXAMPLE_SEARCH_PROMPTS.map((c) => (
                        <button
                          key={c.label}
                          type="button"
                          onClick={() => handleLoadPreset(c.originHubId, c.destinationHubId)}
                          className="shrink-0 px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-[10.5px] font-medium text-slate-200 active:scale-95"
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ===============================================================
                MOBILE-OPTIMIZED NATIVE SWIPEABLE BOTTOM SHEET (ZERO OVERLAP)
            =============================================================== */}
            <div
              className={`lg:hidden absolute bottom-0 left-0 right-0 z-30 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                mobileSearchOpen
                  ? 'translate-y-full opacity-0 pointer-events-none'
                  : 'translate-y-0 opacity-100'
              }`}
            >
              <div
                className="rounded-t-3xl border-t border-x border-slate-700/85 shadow-[0_-18px_50px_rgba(0,0,0,0.88)] flex flex-col overflow-hidden fs-sheet-spring"
                style={{
                  backgroundColor: 'rgba(9, 18, 36, 0.97)',
                  maxHeight:
                    mobileSheetMode === 'peek'
                      ? '168px'
                      : mobileSheetMode === 'graph'
                      ? '74dvh'
                      : '72dvh'
                }}
              >
                {/* Swipeable Drag Handle */}
                <div
                  onTouchStart={handleSheetTouchStart}
                  onTouchEnd={handleSheetTouchEnd}
                  onClick={() => {
                    setMapGraphBubble(null);
                    setMobileSheetMode((m) => (m === 'peek' ? 'expanded' : 'peek'));
                  }}
                  className="pt-2.5 pb-2 px-4 flex flex-col items-center cursor-pointer shrink-0"
                >
                  <span className="w-10 h-1 rounded-full bg-slate-600/90" />
                </div>

                {/* MODE 1: COMPACT PEEK BAR (MAP STAYS WIDE OPEN) */}
                {mobileSheetMode === 'peek' && (
                  <div className="px-4 pb-4 space-y-2.5">
                    {hasRoutes ? (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <div
                            onClick={() => setMobileSheetMode('expanded')}
                            className="min-w-0 flex-1 cursor-pointer"
                          >
                            <div className="flex items-baseline gap-2">
                              <span className="text-lg font-extrabold text-white leading-none">
                                {formatDuration(
                                  selectedRouteEnriched.flowSense.predictedDurationMinutes
                                )}
                              </span>
                              <span
                                className="text-xs font-bold truncate"
                                style={{ color: selectedRouteEnriched.flowSense.severity.color }}
                              >
                                {selectedRouteEnriched.flowSense.density}%{' '}
                                {selectedRouteEnriched.flowSense.severity.label}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400 truncate mt-1">
                              {selectedRouteEnriched.distanceKm} km ·{' '}
                              {smartDeparture?.headline || selectedRouteEnriched.name}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setMobileSheetMode('expanded')}
                              className="px-3 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-[11px] flex items-center gap-1 shadow-[0_0_14px_rgba(6,182,212,0.3)] active:scale-95 transition-transform"
                            >
                              <span>Routes ({routesEnriched.length})</span>
                              <ChevronUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setMobileSheetMode('graph')}
                              className="px-2.5 py-2 rounded-xl bg-slate-900 border border-cyan-500/40 text-cyan-300 font-bold text-[11px] flex items-center gap-1 active:scale-95 transition-transform"
                              title="24-Hour Graph"
                            >
                              <BarChart3 className="w-3.5 h-3.5" />
                              <span>24h</span>
                            </button>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold text-white flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                              <span>Quick Hyderabad Corridors</span>
                            </div>
                            <div className="text-[10.5px] text-slate-400">
                              Tap a corridor or search above to compare routes
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setMobileSheetMode('graph')}
                            className="px-2.5 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 font-bold text-[10.5px] flex items-center gap-1 shrink-0 active:scale-95"
                          >
                            <BarChart3 className="w-3.5 h-3.5" />
                            <span>24h Graph</span>
                          </button>
                        </div>

                        <div className="flex gap-2 overflow-x-auto fs-overlay-scroll pb-0.5">
                          {EXAMPLE_SEARCH_PROMPTS.map((c) => (
                            <button
                              key={c.label}
                              type="button"
                              disabled={isRouting}
                              onClick={() => handleLoadPreset(c.originHubId, c.destinationHubId)}
                              className="shrink-0 px-3 py-2 rounded-xl bg-slate-900/95 border border-slate-800 hover:border-cyan-500/40 text-left active:scale-95 transition-transform"
                            >
                              <div className="text-[11px] font-bold text-slate-100">{c.label}</div>
                              <div className="text-[9.5px] text-cyan-400/90">{c.tag}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* MODE 2: EXPANDED ROUTE DETAILS SHEET */}
                {mobileSheetMode === 'expanded' && (
                  <>
                    <div className="px-4 pb-2.5 border-b border-slate-800/80 flex items-center justify-between gap-2 shrink-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span className="text-xs font-bold text-white truncate">
                          {hasRoutes
                            ? `${originPlace?.name} → ${destinationPlace?.name}`
                            : 'Route Planner'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setMobileSheetMode('graph')}
                          className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/40 text-[10.5px] font-bold text-cyan-200 flex items-center gap-1 active:scale-95"
                        >
                          <BarChart3 className="w-3 h-3" />
                          <span>24h Graph</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setMobileSheetMode('peek')}
                          className="p-1.5 rounded-lg bg-slate-900 text-slate-300 active:scale-95"
                          aria-label="Minimize sheet"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="flex-1 overflow-y-auto fs-overlay-scroll px-4 py-3 pb-6">
                      {routePanelBody}
                    </div>
                  </>
                )}

                {/* MODE 3: 24-HOUR FORECAST GRAPH SHEET */}
                {mobileSheetMode === 'graph' && (
                  <div className="flex-1 overflow-y-auto fs-overlay-scroll px-4 pb-5">
                    {map24hGraphBody(() => {
                      setMobileSheetMode('peek');
                      setMapGraphBubble(null);
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* ===============================================================
                DESKTOP FLOATING TOP-CENTER BAR, LEFT OVERLAY & BOTTOM DOCK
            =============================================================== */}
            <div className="hidden lg:flex absolute top-3 left-1/2 -translate-x-1/2 z-40 flex-col items-center gap-2 max-w-[calc(100vw-24px)] pointer-events-none">
              <div className="relative z-50 pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-[#091224]/95 backdrop-blur-2xl border border-slate-700/80 shadow-[0_14px_40px_rgba(0,0,0,0.75)]">
                <PhotonLocationSearch
                  label="From"
                  value={originPlace}
                  excludeName={destinationPlace?.name}
                  placeholder="Select or search..."
                  dotColor="#22c55e"
                  onSelectPlace={(place) => {
                    setOriginPlace(place);
                    setRouteError('');
                    setLeftOverlayOpen(true);
                    if (destinationPlace) {
                      runRouteAnalysis(place, destinationPlace);
                    }
                  }}
                  onClear={() => {
                    setOriginPlace(null);
                    setRoutes([]);
                  }}
                />

                <button
                  type="button"
                  onClick={handleSwap}
                  title="Swap From & To"
                  className="p-2 rounded-xl text-slate-400 hover:text-cyan-300 hover:bg-slate-800/80 transition-colors"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                </button>

                <PhotonLocationSearch
                  label="To"
                  value={destinationPlace}
                  excludeName={originPlace?.name}
                  placeholder="Select or search..."
                  dotColor="#ef4444"
                  onSelectPlace={(place) => {
                    setDestinationPlace(place);
                    setRouteError('');
                    setLeftOverlayOpen(true);
                    if (originPlace) {
                      runRouteAnalysis(originPlace, place);
                    }
                  }}
                  onClear={() => {
                    setDestinationPlace(null);
                    setRoutes([]);
                  }}
                />

                <button
                  type="button"
                  disabled={isRouting}
                  onClick={() => runRouteAnalysis(originPlace, destinationPlace)}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-[0_0_18px_rgba(6,182,212,0.32)] transition-all disabled:opacity-60 active:scale-95"
                >
                  {isRouting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Route className="w-3.5 h-3.5" />
                  )}
                  <span>{isRouting ? 'Routing...' : 'Analyze Route'}</span>
                </button>

                {(originPlace || destinationPlace || hasRoutes) && (
                  <button
                    type="button"
                    onClick={handleClearRoute}
                    title="Clear route"
                    className="p-2 rounded-xl text-slate-400 hover:text-red-300 hover:bg-slate-800/80 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {isForecastTime && (
                <div className="relative z-10 pointer-events-auto flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#091a2e]/95 backdrop-blur-xl border border-cyan-400/50 text-xs shadow-xl">
                  <Clock className="w-3.5 h-3.5 text-cyan-300" />
                  <span className="font-semibold text-cyan-100">
                    Viewing Forecast: {selectedTimeLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedMinutes(currentMinutes)}
                    className="ml-1 px-2 py-0.5 rounded-full bg-cyan-400/20 hover:bg-cyan-400/35 text-[10px] font-bold text-cyan-200 transition-colors"
                  >
                    Return to Live
                  </button>
                </div>
              )}
            </div>

            {!isForecastTime && (
              <div className="hidden 2xl:flex absolute top-4 right-4 z-20 items-center gap-2 px-3 py-1.5 rounded-full bg-[#091224]/95 backdrop-blur-xl border border-slate-700/80 text-xs text-slate-200 shadow-lg">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <span className="font-mono font-semibold">{selectedTimeLabel}</span>
                <span className="text-slate-500">·</span>
                <span className="text-cyan-300 font-medium">
                  {dayType === 'weekend' ? 'Weekend' : 'Weekday'} · Recorded Data
                </span>
              </div>
            )}

            {/* DESKTOP FLOATING TOP-LEFT MERGED OVERLAY */}
            <div className="hidden lg:flex absolute top-[74px] left-3 bottom-20 z-20 items-start pointer-events-none">
              {leftOverlayOpen ? (
                <div className="pointer-events-auto w-[372px] max-h-full flex flex-col rounded-2xl bg-[#091224]/95 backdrop-blur-2xl border border-slate-700/80 shadow-[0_20px_50px_rgba(0,0,0,0.7)] overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-slate-800/80 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span className="text-xs font-bold text-white truncate">
                        {hasRoutes
                          ? `${originPlace?.name} → ${destinationPlace?.name}`
                          : 'FlowSense Route Planner'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLeftOverlayOpen(false)}
                      title="Collapse panel"
                      className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto fs-overlay-scroll p-3.5">
                    {routePanelBody}
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setLeftOverlayOpen(true)}
                  className="pointer-events-auto px-3.5 py-2.5 rounded-xl bg-[#091224]/95 backdrop-blur-2xl border border-cyan-500/40 text-xs font-bold text-cyan-200 flex items-center gap-2 shadow-xl hover:bg-slate-900 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Show Route Panel</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* DESKTOP BOTTOM DOCK & COLLAPSIBLE 24H GRAPH DRAWER */}
            <div className="hidden lg:flex absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex-col items-center w-[760px] max-w-[calc(100vw-24px)] pointer-events-none">
              {graphDrawerOpen && (
                <div
                  className="pointer-events-auto w-full mb-2 rounded-2xl border border-slate-700/90 shadow-[0_24px_60px_rgba(0,0,0,0.9)] p-4 fs-pop-in"
                  style={{ backgroundColor: '#081020' }}
                >
                  {map24hGraphBody(() => {
                    setGraphDrawerOpen(false);
                    setMapGraphBubble(null);
                  })}
                </div>
              )}

              <div className="pointer-events-auto flex items-center gap-3 px-4 py-2 rounded-full bg-[#091224]/95 backdrop-blur-2xl border border-slate-700/80 shadow-[0_12px_35px_rgba(0,0,0,0.7)]">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="font-mono font-bold text-white">{selectedTimeLabel}</span>
                  {selectedRouteEnriched && (
                    <>
                      <span className="text-slate-600">·</span>
                      <span className="font-semibold text-cyan-300">
                        {formatDuration(selectedRouteEnriched.flowSense.predictedDurationMinutes)}
                      </span>
                      <span
                        className="font-bold"
                        style={{ color: selectedRouteEnriched.flowSense.severity.color }}
                      >
                        {selectedRouteEnriched.flowSense.density}%{' '}
                        {selectedRouteEnriched.flowSense.severity.label}
                      </span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setGraphDrawerOpen((v) => !v);
                    setMapGraphBubble(null);
                  }}
                  className="px-3 py-1 rounded-full bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-xs font-bold text-cyan-200 flex items-center gap-1.5 transition-colors"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>
                    {graphDrawerOpen ? 'Hide 24h Graph' : 'Pick Other Times · View 24h Graph'}
                  </span>
                  {graphDrawerOpen ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronUp className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </section>

          {/* =================================================================
              PAGE 2: TRAFFIC ANALYTICS (WEEKDAY/WEEKEND + ALL HYDERABAD AREAS)
          ================================================================= */}
          <section className="w-full h-full overflow-y-auto fs-dark-scroll bg-[#060c18]">
            <header className="sticky top-0 z-20 min-h-[60px] py-2.5 bg-[#0b1220]/95 backdrop-blur-2xl border-b border-slate-800/75 px-3.5 sm:px-6 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden p-2 rounded-xl text-slate-300 hover:bg-slate-800 active:scale-95 shrink-0"
                >
                  <Menu className="w-4 h-4" />
                </button>
                <div className="min-w-0 flex-1">
                  <h1 className="text-sm sm:text-base font-bold text-white leading-tight truncate">
                    Traffic Analytics
                  </h1>
                  <p className="text-[10.5px] sm:text-[11px] text-slate-400 truncate mt-0.5">
                    {analyticsData.areaMeta.shortName} ·{' '}
                    {dayType === 'weekend' ? 'Weekend' : 'Weekday'} · Recorded Data
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center p-0.5 sm:p-1 rounded-xl bg-slate-950/90 border border-slate-800">
                  {[
                    { id: 'weekday', label: 'Weekday' },
                    { id: 'weekend', label: 'Weekend' }
                  ].map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setDayType(d.id);
                        setAnalyticsBubble(null);
                      }}
                      className={`px-2.5 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-all active:scale-95 ${
                        dayType === d.id
                          ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/45 shadow-[0_0_12px_rgba(6,182,212,0.18)]'
                          : 'text-slate-400 hover:text-slate-100 border border-transparent'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            </header>

            <div className="p-3.5 sm:p-6 pb-10 max-w-[1440px] mx-auto space-y-4 sm:space-y-5">
              {/* AREA & CORRIDOR SELECTOR BAR (SWIPEABLE CHIPS ON MOBILE) */}
              <div className="rounded-2xl bg-[#0b1220]/90 border border-slate-800/80 p-3 sm:p-3.5 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap fs-overlay-scroll pb-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1 shrink-0">
                      Corridors:
                    </span>
                    {[
                      { id: 'all', label: 'All Hyderabad' },
                      { id: 'it_corridor', label: 'IT Corridor' },
                      { id: 'commercial', label: 'Commercial' },
                      { id: 'arterial', label: 'Arterial Ring' },
                      { id: 'airport_orr', label: 'ORR / Airport' }
                    ].map((z) => (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => {
                          setAnalyticsZone(z.id);
                          setAnalyticsBubble(null);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0 transition-colors active:scale-95 ${
                          analyticsZone === z.id
                            ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/45'
                            : 'bg-slate-900/75 text-slate-400 hover:text-slate-100 border border-slate-800/80'
                        }`}
                      >
                        {z.label}
                      </button>
                    ))}
                  </div>
                  {analyticsData.areaMeta.hub && (
                    <button
                      type="button"
                      onClick={() => handleFocusNodeOnMap(analyticsData.areaMeta.hub)}
                      className="self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/35 text-[11px] font-semibold text-cyan-200 transition-colors shrink-0 active:scale-95"
                    >
                      <Crosshair className="w-3.5 h-3.5" />
                      View {analyticsData.areaMeta.hub.name} on Map
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap fs-overlay-scroll pt-2 border-t border-slate-800/70 pb-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1 shrink-0">
                    Areas:
                  </span>
                  {HYDERABAD_HUBS.map((hub) => {
                    const isActiveArea = analyticsZone === hub.id;
                    const hubNowD = Math.round(
                      clamp(
                        getZoneDensityAtMinute(hub.zone, selectedMinutes, dayType) *
                          hub.baseCongestion,
                        10,
                        96
                      )
                    );
                    const hubSev = getSeverityInfo(hubNowD);
                    return (
                      <button
                        key={hub.id}
                        type="button"
                        onClick={() => {
                          setAnalyticsZone(hub.id);
                          setAnalyticsBubble(null);
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium shrink-0 transition-all active:scale-95 ${
                          isActiveArea
                            ? 'bg-blue-500/20 text-cyan-100 border border-cyan-400/50 shadow-[0_0_12px_rgba(6,182,212,0.16)]'
                            : 'bg-slate-950/65 text-slate-300 hover:text-white border border-slate-800/75 hover:border-slate-700'
                        }`}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: hubSev.color }}
                        />
                        <span>{hub.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 1. TOP STRIP: RUSH HOURS (HORIZONTAL SNAP CAROUSEL ON MOBILE, 4-COL GRID ON PC) */}
              <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3 overflow-x-auto sm:overflow-visible snap-x snap-mandatory fs-overlay-scroll pb-1 sm:pb-0">
                {analyticsData.peakCards.map((p) => {
                  const sev = getSeverityInfo(p.peakDensity);
                  return (
                    <div
                      key={p.title}
                      className="min-w-[260px] sm:min-w-0 snap-start rounded-2xl bg-[#0b1220]/90 border border-slate-800/80 p-3.5 sm:p-4 flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <div className="text-xs font-bold text-slate-100">{p.title}</div>
                          <div className="text-[11px] font-mono text-cyan-300 mt-0.5">
                            {p.window}
                          </div>
                        </div>
                        <span
                          className="text-xs font-extrabold px-2 py-0.5 rounded-lg bg-slate-950/80 border border-slate-800 shrink-0"
                          style={{ color: sev.color }}
                        >
                          {p.peakDensity}%
                        </span>
                      </div>
                      <div className="text-[10.5px] font-medium text-slate-300 mb-1">
                        {p.corridor}
                      </div>
                      <p className="text-[10.5px] text-slate-400 leading-relaxed">{p.note}</p>
                    </div>
                  );
                })}
              </div>

              {/* 2. HISTORICAL VS PREDICTED CONGESTION */}
              <div className="rounded-2xl bg-[#0b1220]/90 border border-slate-800/80 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-sm font-bold text-white">
                        Historical vs. Predicted ·{' '}
                        <span className="text-cyan-300">{analyticsData.areaMeta.shortName}</span>
                      </h2>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                        {dayType === 'weekend' ? 'Weekend' : 'Weekday'}
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                      Tap any hour along the curve to pin that time and jump to the map forecast.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 sm:gap-4 text-[10.5px] sm:text-[11px] text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-1 rounded-full bg-gradient-to-r from-[#22c55e] via-[#facc15] to-[#ef4444]" />
                      Predicted
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-0.5 border-t-2 border-dashed border-slate-400" />
                      Historical
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4 p-3 rounded-xl bg-slate-950/65 border border-slate-800/75 text-xs">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      Predicted Peak
                    </div>
                    <div className="font-bold mt-0.5 flex items-center gap-1.5">
                      <span className="font-mono text-white">
                        {analyticsData.summary.peakHour}
                      </span>
                      <span
                        style={{
                          color: getSeverityInfo(analyticsData.summary.peakDensity).color
                        }}
                      >
                        {analyticsData.summary.peakDensity}%{' '}
                        {getSeverityInfo(analyticsData.summary.peakDensity).label}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      Best Daytime Window
                    </div>
                    <div className="font-bold mt-0.5 flex items-center gap-1.5">
                      <span className="font-mono text-white">
                        {analyticsData.summary.bestHour}
                      </span>
                      <span
                        style={{
                          color: getSeverityInfo(analyticsData.summary.bestDensity).color
                        }}
                      >
                        {analyticsData.summary.bestDensity}%{' '}
                        {getSeverityInfo(analyticsData.summary.bestDensity).label}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      Daily Avg Congestion
                    </div>
                    <div
                      className="font-bold mt-0.5"
                      style={{
                        color: getSeverityInfo(analyticsData.summary.avgDensity).color
                      }}
                    >
                      {analyticsData.summary.avgDensity}%{' '}
                      {getSeverityInfo(analyticsData.summary.avgDensity).label}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      Predicted Avg Speed
                    </div>
                    <div className="font-bold text-cyan-300 mt-0.5">
                      {analyticsData.summary.avgSpeed} km/h
                    </div>
                  </div>
                </div>

                <div
                  ref={analyticsChartBoxRef}
                  onClick={handleAnalyticsBoxFallbackClick}
                  className="relative h-64 sm:h-72 w-full cursor-pointer"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={analyticsData.hourlyComparison}
                      onMouseMove={handleAnalyticsChartMouseMove}
                      onClick={handleAnalyticsChartClick}
                      margin={{ top: 12, right: 12, left: -22, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="analyticsStrokeGrad" x1="0" y1="0" x2="0" y2="1">
                          {analyticsStrokeStops.map((st, idx) => (
                            <stop key={idx} offset={st.offset} stopColor={st.color} />
                          ))}
                        </linearGradient>
                        <linearGradient id="analyticsFillGrad" x1="0" y1="0" x2="0" y2="1">
                          {analyticsFillStops.map((st, idx) => (
                            <stop
                              key={idx}
                              offset={st.offset}
                              stopColor={st.color}
                              stopOpacity={st.opacity}
                            />
                          ))}
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis
                        dataKey="time"
                        stroke="#64748b"
                        tick={{ fill: '#94a3b8', fontSize: 10 }}
                        interval={isMobile ? 5 : 1}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        stroke="#64748b"
                        tick={{ fill: '#94a3b8', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        content={analyticsBubble ? () => null : <AnalyticsComparisonTooltip />}
                        wrapperStyle={{ zIndex: 25, pointerEvents: 'none' }}
                      />
                      <ReferenceLine
                        x={selectedHourTick}
                        stroke="#22d3ee"
                        strokeDasharray="3 3"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="predicted"
                        stroke="url(#analyticsStrokeGrad)"
                        strokeWidth={3}
                        fill="url(#analyticsFillGrad)"
                        activeDot={{
                          r: 7,
                          fill: '#22d3ee',
                          stroke: '#060c18',
                          strokeWidth: 2,
                          cursor: 'pointer',
                          onClick: (_, payload) => {
                            if (payload?.payload) {
                              selectAnalyticsGraphPoint(payload.payload, payload.cx, payload.cy);
                            }
                          }
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="historical"
                        stroke="#94a3b8"
                        strokeWidth={1.75}
                        strokeDasharray="5 4"
                        dot={false}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>

                  {analyticsBubble && (
                    <div
                      data-graph-bubble="true"
                      onClick={(e) => e.stopPropagation()}
                      className="absolute w-64 rounded-xl p-3"
                      style={{
                        left: analyticsBubble.x,
                        top: analyticsBubble.placeBelow
                          ? analyticsBubble.y + 14
                          : analyticsBubble.y - 14,
                        transform: analyticsBubble.placeBelow
                          ? 'translate(-50%, 0)'
                          : 'translate(-50%, -100%)',
                        backgroundColor: '#0a162d',
                        border: '1.5px solid #22d3ee',
                        boxShadow:
                          '0 20px 50px rgba(0, 0, 0, 0.96), 0 0 24px rgba(34, 211, 238, 0.28)',
                        opacity: 1,
                        zIndex: 70
                      }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-xs font-extrabold text-white flex items-center gap-1.5 truncate">
                          <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0" />
                          <span className="truncate">
                            {analyticsBubble.time} · {analyticsData.areaMeta.shortName}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setAnalyticsBubble(null)}
                          className="p-0.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between text-xs mt-1">
                        <span
                          className="font-bold"
                          style={{ color: getSeverityInfo(analyticsBubble.predicted).color }}
                        >
                          {analyticsBubble.predicted}%{' '}
                          {getSeverityInfo(analyticsBubble.predicted).label}
                        </span>
                        <span className="text-slate-300 text-[11px]">
                          Hist: {analyticsBubble.historical}%
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-200 mt-1 truncate">
                        {analyticsBubble.routeLabel} ·{' '}
                        <strong className="text-cyan-300">
                          {formatDuration(analyticsBubble.durationMinutes)}
                        </strong>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleShowTimeOnMap(analyticsBubble.minutes)}
                        className="mt-2.5 w-full py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-[11px] flex items-center justify-center gap-1.5 shadow-[0_0_16px_rgba(6,182,212,0.45)] transition-all"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        Show on Map
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* 3. HOURLY TRAFFIC VOLUME & VEHICLE CATEGORY DISTRIBUTION */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
                <div className="lg:col-span-2 rounded-2xl bg-[#0b1220]/90 border border-slate-800/80 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div>
                      <h2 className="text-sm font-bold text-white">
                        Hourly Traffic Volume · {analyticsData.areaMeta.shortName}
                      </h2>
                      <p className="text-[11px] sm:text-xs text-slate-400">
                        Vehicles per hour across{' '}
                        {dayType === 'weekend' ? 'weekend' : 'weekday'} traffic windows (Recorded
                        Data)
                      </p>
                    </div>
                  </div>
                  <div className="h-56 sm:h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={analyticsData.hourlyVolume}
                        margin={{ top: 6, right: 8, left: -16, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis
                          dataKey="time"
                          stroke="#64748b"
                          tick={{ fill: '#94a3b8', fontSize: 10 }}
                          interval={isMobile ? 5 : 2}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          stroke="#64748b"
                          tick={{ fill: '#94a3b8', fontSize: 10 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          content={<VolumeBarTooltip />}
                          cursor={{ fill: 'rgba(56, 189, 248, 0.08)' }}
                        />
                        <Bar dataKey="vehicles" radius={[6, 6, 0, 0]}>
                          {analyticsData.hourlyVolume.map((entry, idx) => (
                            <Cell
                              key={idx}
                              fill={getGraphGradientColorAt(entry.density)}
                              fillOpacity={0.88}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#0b1220]/90 border border-slate-800/80 p-5 flex flex-col justify-between">
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      Vehicle Category Distribution{' '}
                      <span className="text-cyan-300 font-semibold">(Overall Daily Avg)</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      (shows overall average every day) · Recorded Data
                    </p>
                  </div>

                  <div className="h-52 w-full my-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analyticsData.vehicleMix.filter((v) => v.value > 0)}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={54}
                          outerRadius={82}
                          paddingAngle={3}
                          stroke="#0b1220"
                          strokeWidth={2}
                        >
                          {analyticsData.vehicleMix
                            .filter((v) => v.value > 0)
                            .map((entry, idx) => (
                              <Cell key={idx} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip content={<VehicleMixTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/75 text-xs">
                    {analyticsData.vehicleMix.map((item) => (
                      <div key={item.name} className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-slate-300 truncate">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="truncate">{item.name}</span>
                        </span>
                        <span className="font-bold text-white">{item.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* =================================================================
              PAGE 3: CAMERA FEEDS (BUILT-IN PANJAGUTTA DUAL-MP4 + YOLOv8)
          ================================================================= */}
          <section className="w-full h-full overflow-y-auto fs-dark-scroll bg-[#060c18]">
            <header className="sticky top-0 z-20 min-h-[60px] py-2.5 bg-[#0b1220]/95 backdrop-blur-2xl border-b border-slate-800/75 px-3.5 sm:px-6 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden p-2 rounded-xl text-slate-300 hover:bg-slate-800 active:scale-95 shrink-0"
                >
                  <Menu className="w-4 h-4" />
                </button>
                <div className="min-w-0 flex-1">
                  <h1 className="text-sm sm:text-base font-bold text-white leading-tight truncate">
                    YOLOv8 + ByteTrack Cameras
                  </h1>
                  <p className="text-[10.5px] sm:text-[11px] text-slate-400 truncate mt-0.5">
                    {activeCamera.hasDualVideo
                      ? 'Panjagutta Live · Raw & YOLOv8 Sync'
                      : `Recorded Data · ${
                          dayType === 'weekend' ? 'Weekend' : 'Weekday'
                        } · ${selectedTimeLabel}`}
                  </p>
                </div>
              </div>
              <span className="px-2.5 sm:px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-[10.5px] sm:text-xs font-semibold text-cyan-300 whitespace-nowrap shrink-0">
                {activeCamera.hasDualVideo ? 'Live Dual MP4' : 'Recorded Data'}
              </span>
            </header>

            <div className="p-3.5 sm:p-6 pb-10 max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
              {/* Primary Camera Viewport */}
              <div className="lg:col-span-2 rounded-2xl bg-[#0b1220]/90 border border-slate-800/80 overflow-hidden">
                {activeCamera.hasDualVideo ? (
                  <DualSyncVideoPlayer
                    activeCamera={activeCamera}
                    selectedTimeLabel={selectedTimeLabel}
                    rawSrc={activeCamera.rawVideoSrc}
                    yoloSrc={activeCamera.yoloVideoSrc}
                  />
                ) : (
                  <div className="relative aspect-video bg-gradient-to-br from-[#050b16] via-[#091429] to-[#040914] overflow-hidden">
                    <svg
                      viewBox="0 0 800 450"
                      className="absolute inset-0 w-full h-full opacity-55"
                      preserveAspectRatio="none"
                    >
                      <polygon points="280,150 520,150 760,450 40,450" fill="#0f172a" />
                      <line
                        x1="400"
                        y1="150"
                        x2="400"
                        y2="450"
                        stroke="#38bdf8"
                        strokeWidth="2"
                        strokeDasharray="16 14"
                        opacity="0.45"
                      />
                      <line
                        x1="340"
                        y1="150"
                        x2="210"
                        y2="450"
                        stroke="#64748b"
                        strokeWidth="1.5"
                        strokeDasharray="12 14"
                        opacity="0.35"
                      />
                      <line
                        x1="460"
                        y1="150"
                        x2="590"
                        y2="450"
                        stroke="#64748b"
                        strokeWidth="1.5"
                        strokeDasharray="12 14"
                        opacity="0.35"
                      />
                      <rect
                        x="220"
                        y="255"
                        width="88"
                        height="56"
                        rx="4"
                        fill="rgba(56,189,248,0.08)"
                        stroke="#38bdf8"
                        strokeWidth="2"
                      />
                      <text x="224" y="248" fill="#38bdf8" fontSize="11" fontFamily="monospace">
                        CAR 0.94
                      </text>

                      <rect
                        x="445"
                        y="225"
                        width="104"
                        height="68"
                        rx="4"
                        fill="rgba(52,211,153,0.08)"
                        stroke="#34d399"
                        strokeWidth="2"
                      />
                      <text x="449" y="218" fill="#34d399" fontSize="11" fontFamily="monospace">
                        BUS 0.91
                      </text>

                      {activeCamera.allowTwoWheelers && (
                        <>
                          <rect
                            x="348"
                            y="310"
                            width="54"
                            height="50"
                            rx="4"
                            fill="rgba(250,204,21,0.08)"
                            stroke="#facc15"
                            strokeWidth="2"
                          />
                          <text x="350" y="303" fill="#facc15" fontSize="11" fontFamily="monospace">
                            2W 0.89
                          </text>
                        </>
                      )}
                    </svg>

                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-950/85 border border-slate-700/80 text-xs">
                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                        <span className="font-mono font-bold text-white">{activeCamera.code}</span>
                        <span className="text-slate-400">·</span>
                        <span className="text-cyan-300 font-semibold">Recorded Data</span>
                      </div>
                      <div
                        className="px-3 py-1 rounded-lg bg-slate-950/85 border border-slate-700/80 text-xs font-bold"
                        style={{ color: activeCamera.severity.color }}
                      >
                        {activeCamera.density}% {activeCamera.severity.label}
                      </div>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-950/85 border border-slate-800/80 text-xs">
                      <div>
                        <div className="font-bold text-white">{activeCamera.name}</div>
                        <div className="text-[11px] text-slate-400">{activeCamera.corridor}</div>
                      </div>
                      <div className="font-mono text-[11px] text-slate-300">
                        {activeCamera.lanes} Lanes · {activeCamera.fps} FPS · {selectedTimeLabel}
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-4 border-t border-slate-800/80 text-xs">
                  <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-2.5">
                    <div className="text-[10px] text-slate-400">Total Tracked</div>
                    <div className="text-base font-extrabold text-white">
                      {activeCamera.counts.total}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-2.5">
                    <div className="text-[10px] text-slate-400">Two-Wheelers</div>
                    <div className="text-base font-extrabold text-sky-400">
                      {activeCamera.counts.twoWheelers}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-2.5">
                    <div className="text-[10px] text-slate-400">Cars &amp; Cabs</div>
                    <div className="text-base font-extrabold text-indigo-400">
                      {activeCamera.counts.cars}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-2.5">
                    <div className="text-[10px] text-slate-400">Autos / 3W</div>
                    <div className="text-base font-extrabold text-amber-400">
                      {activeCamera.counts.autos}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-2.5">
                    <div className="text-[10px] text-slate-400">Buses &amp; Heavy</div>
                    <div className="text-base font-extrabold text-emerald-400">
                      {activeCamera.counts.heavy}
                    </div>
                  </div>
                </div>
              </div>

              {/* Camera Selector List */}
              <div className="rounded-2xl bg-[#0b1220]/90 border border-slate-800/80 p-4 space-y-2">
                <div className="text-xs font-bold text-white mb-2">Select Corridor Camera</div>
                {CAMERA_FEEDS.map((cam) => {
                  const camDensity = Math.round(
                    getZoneDensityAtMinute(cam.zone, selectedMinutes, dayType)
                  );
                  const camSev = getSeverityInfo(camDensity);
                  const isSelected = cam.id === activeCamera.id;
                  return (
                    <button
                      key={cam.id}
                      type="button"
                      onClick={() => setSelectedCameraId(cam.id)}
                      className={`w-full p-3 rounded-xl border text-left transition-all ${
                        isSelected
                          ? 'bg-cyan-500/15 border-cyan-400/50'
                          : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] text-cyan-300 font-bold">
                            {cam.code}
                          </span>
                          {cam.hasDualVideo && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/35 text-[9px] font-bold text-emerald-300">
                              Live MP4
                            </span>
                          )}
                        </div>
                        <span
                          className="text-[10.5px] font-bold"
                          style={{ color: camSev.color }}
                        >
                          {camDensity}% {camSev.label}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-white mt-0.5">{cam.name}</div>
                      <div className="text-[10.5px] text-slate-400 truncate">{cam.corridor}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <FlowSenseErrorBoundary>
      <FlowSenseApp />
    </FlowSenseErrorBoundary>
  );
}