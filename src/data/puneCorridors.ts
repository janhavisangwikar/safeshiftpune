import type {
  CorridorData,
  CorridorId,
  RouteSafetyAnalysis,
} from '@/types/safety';

export const PUNE_CENTER: [number, number] = [18.552, 73.842];

export const CORRIDOR_LIST: CorridorData[] = [
  {
    id: 'pashan-fc-road',
    label: 'Pashan → FC Road',
    shortLabel: 'Pashan → FC Rd',
    center: [18.534, 73.817],
    zoom: 13,
    distanceSafeKm: '7.4 km',
    distanceFastestKm: '6.6 km',
    etaSafeMins: 21,
    etaFastestMins: 18,
    fastestRouteCoords: [
      [18.5362, 73.7924],
      [18.5418, 73.8035],
      [18.5458, 73.8145],
      [18.5432, 73.8258],
      [18.5342, 73.8338],
      [18.5229, 73.8414],
    ],
    safeRouteCoords: [
      [18.5362, 73.7924],
      [18.5382, 73.8058],
      [18.5394, 73.8185],
      [18.5348, 73.8286],
      [18.5284, 73.8345],
      [18.5229, 73.8414],
    ],
    unlitStretchNote:
      'Range Hills backroad & SPPU rear perimeter have 900m of broken LED poles and sparse late-night footfall.',
    defaultSosCoords: {
      lat: 18.5348,
      lng: 73.8286,
      landmark: 'Senapati Bapat Rd / Chaturshrungi Junction',
    },
    safeHavens: [
      {
        id: 'sh-pashan-apollo',
        name: '24/7 Apollo Pharmacy — SB Road',
        category: 'pharmacy',
        categoryLabel: '24/7 Apollo Pharmacy',
        lat: 18.5318,
        lng: 73.8304,
        address: 'Ground Floor, Pavilion Annex, Senapati Bapat Rd',
        hours: 'Open 24 Hours',
        verifiedAmenities: ['Security Guard', 'CCTV Coverage', 'First-Aid & Sanitary Supplies'],
        distanceHint: '120m off Safe Route',
      },
      {
        id: 'sh-pashan-metro',
        name: 'Shivajinagar / Deccan Metro Access',
        category: 'metro',
        categoryLabel: 'Pune Metro Station',
        lat: 18.5239,
        lng: 73.8442,
        address: 'JM Road / Deccan Gymkhana Metro Gate 2',
        hours: '06:00 AM – 11:30 PM (24/7 Police Booth Outside)',
        verifiedAmenities: ['MahaMetro Security', 'Bright Forecourt', 'Auto Stand'],
        distanceHint: '180m from FC Road End',
      },
      {
        id: 'sh-pashan-eatery',
        name: 'Goodluck Night Café & Well-Lit Corner',
        category: 'eatery',
        categoryLabel: 'Well-Lit 24/7 Eatery',
        lat: 18.5218,
        lng: 73.8411,
        address: 'FC Road Main Chowk, Deccan Gymkhana',
        hours: 'Open Late / 24x7 Tea & Food Stalls Nearby',
        verifiedAmenities: ['High Footfall', 'Street Floodlights', 'Women-Friendly Staff'],
        distanceHint: 'On Safe Route',
      },
      {
        id: 'sh-pashan-washroom',
        name: 'Pashan Chowk She-Toilet & Pad Dispenser',
        category: 'washroom',
        categoryLabel: 'Verified Washroom with Sanitary Pads',
        lat: 18.5376,
        lng: 73.7995,
        address: 'Near NCL Gate / Pashan Main Bus Bay',
        hours: '24/7 Attendant & Keypad Lock',
        verifiedAmenities: ['Sanitary Pad Vending', '24/7 Female Caretaker', 'Emergency Bell'],
        distanceHint: '80m from Start',
      },
    ],
    initialHazards: [
      {
        id: 'hz-pashan-1',
        hazardType: 'Streetlight Outage',
        location: 'SPPU Back Gate / Range Hills Cut',
        severity: 'high',
        sanitizedSummary:
          '3 consecutive sodium streetlamps non-functional along tree-lined cut; visibility under 10m after 10 PM.',
        lat: 18.5449,
        lng: 73.8165,
        reportedAt: '18 mins ago',
      },
      {
        id: 'hz-pashan-2',
        hazardType: 'Deserted Stretch',
        location: 'Model Colony Internal Lane 4',
        severity: 'medium',
        sanitizedSummary:
          'Shops shuttered early and stray dog pack near construction hoarding; prefer main SB Road.',
        lat: 18.5326,
        lng: 73.8355,
        reportedAt: '42 mins ago',
      },
    ],
    communityDots: [
      {
        id: 'cd-p1',
        zoneLabel: 'Pashan Sus Grid (~250m)',
        lat: 18.5372,
        lng: 73.7988,
        activeAgo: '2m ago',
        verifiedBadge: 'Verified Commuter',
      },
      {
        id: 'cd-p2',
        zoneLabel: 'University Chowk Grid (~250m)',
        lat: 18.5389,
        lng: 73.8195,
        activeAgo: '1m ago',
        verifiedBadge: 'Verified Student',
      },
      {
        id: 'cd-p3',
        zoneLabel: 'SB Road Pavilion Grid (~250m)',
        lat: 18.5305,
        lng: 73.8308,
        activeAgo: '4m ago',
        verifiedBadge: 'Verified Night-Shift',
      },
      {
        id: 'cd-p4',
        zoneLabel: 'FC Road North Grid (~250m)',
        lat: 18.5245,
        lng: 73.8402,
        activeAgo: 'Just now',
        verifiedBadge: 'Verified Commuter',
      },
    ],
  },
  {
    id: 'hinjawadi-balewadi',
    label: 'Hinjawadi Phase 1 → Balewadi',
    shortLabel: 'Hinjawadi → Balewadi',
    center: [18.583, 73.760],
    zoom: 13,
    distanceSafeKm: '6.8 km',
    distanceFastestKm: '5.9 km',
    etaSafeMins: 19,
    etaFastestMins: 15,
    fastestRouteCoords: [
      [18.5913, 73.7389],
      [18.5865, 73.7495],
      [18.5815, 73.7605],
      [18.5778, 73.7705],
      [18.5725, 73.7810],
    ],
    safeRouteCoords: [
      [18.5913, 73.7389],
      [18.5948, 73.7512],
      [18.5918, 73.7642],
      [18.5836, 73.7718],
      [18.5762, 73.7775],
      [18.5725, 73.7810],
    ],
    unlitStretchNote:
      'Mula river service road and NH-48 underpass shortcut lack functional streetlights and patrol visibility.',
    defaultSosCoords: {
      lat: 18.5918,
      lng: 73.7642,
      landmark: 'Wakad Flyover Chowk / Mumbai-Pune Hwy',
    },
    safeHavens: [
      {
        id: 'sh-hinj-apollo',
        name: '24/7 Apollo Pharmacy — Wakad Chowk',
        category: 'pharmacy',
        categoryLabel: '24/7 Apollo Pharmacy',
        lat: 18.5936,
        lng: 73.7615,
        address: 'Opposite Bhumkar Chowk Bus Bay, Wakad',
        hours: 'Open 24 Hours',
        verifiedAmenities: ['24x7 Pharmacist', 'Bright LED Canopy', 'Emergency Charging'],
        distanceHint: '90m off Safe Route',
      },
      {
        id: 'sh-hinj-metro',
        name: 'Hinjawadi Phase 1 Metro / IT Shuttle Hub',
        category: 'metro',
        categoryLabel: 'Pune Metro Station',
        lat: 18.5924,
        lng: 73.7418,
        address: 'Wipro Circle / Metro Line 3 Terminal Plaza',
        hours: '24/7 Security & IT Patrol Desk',
        verifiedAmenities: ['Pink Auto Bay', 'CCTV Grid', 'Security Guard'],
        distanceHint: 'On Safe Route',
      },
      {
        id: 'sh-hinj-eatery',
        name: 'Balewadi High Street 24/7 Bistro & Security',
        category: 'eatery',
        categoryLabel: 'Well-Lit 24/7 Eatery',
        lat: 18.5734,
        lng: 73.7798,
        address: 'Balewadi High Street Entrance Plaza',
        hours: 'Open 24 Hours (Night Diner & Guarded Plaza)',
        verifiedAmenities: ['Private Security 24/7', 'Well-Lit Promenade', 'Cab Pickup Bay'],
        distanceHint: 'Destination Haven',
      },
      {
        id: 'sh-hinj-washroom',
        name: 'Balewadi Phata Verified Restroom & Pad Hub',
        category: 'washroom',
        categoryLabel: 'Verified Washroom with Sanitary Pads',
        lat: 18.5818,
        lng: 73.7726,
        address: 'IOCL Smart Fuel Station, Baner-Balewadi Link',
        hours: 'Open 24 Hours',
        verifiedAmenities: ['Sanitary Pad Dispenser', 'Attendant On-Duty', 'Floodlit Forecourt'],
        distanceHint: 'On Safe Route',
      },
    ],
    initialHazards: [
      {
        id: 'hz-hinj-1',
        hazardType: 'Unlit Underpass',
        location: 'NH-48 Wakad-Balewadi Service Underpass',
        severity: 'high',
        sanitizedSummary:
          'Heavy truck parking blocks sightlines; zero working overhead lights inside service tunnel.',
        lat: 18.5822,
        lng: 73.7588,
        reportedAt: '12 mins ago',
      },
      {
        id: 'hz-hinj-2',
        hazardType: 'No Active Shops',
        location: 'Mula Bridge Riverbank Cut',
        severity: 'medium',
        sanitizedSummary:
          'Isolated 600m approach road with waterlogging and minimal night traffic after 11 PM.',
        lat: 18.5782,
        lng: 73.7685,
        reportedAt: '31 mins ago',
      },
    ],
    communityDots: [
      {
        id: 'cd-h1',
        zoneLabel: 'Hinjawadi Ph1 Grid (~250m)',
        lat: 18.5919,
        lng: 73.7422,
        activeAgo: '1m ago',
        verifiedBadge: 'Verified IT Commuter',
      },
      {
        id: 'cd-h2',
        zoneLabel: 'Wakad Bridge Grid (~250m)',
        lat: 18.5931,
        lng: 73.7568,
        activeAgo: '3m ago',
        verifiedBadge: 'Verified IT Commuter',
      },
      {
        id: 'cd-h3',
        zoneLabel: 'Balewadi Phata Grid (~250m)',
        lat: 18.5804,
        lng: 73.7735,
        activeAgo: '2m ago',
        verifiedBadge: 'Verified Resident',
      },
      {
        id: 'cd-h4',
        zoneLabel: 'High Street Grid (~250m)',
        lat: 18.5742,
        lng: 73.7792,
        activeAgo: 'Just now',
        verifiedBadge: 'Verified Commuter',
      },
    ],
  },
  {
    id: 'viman-nagar-kp',
    label: 'Viman Nagar → Koregaon Park',
    shortLabel: 'Viman Nagar → KP',
    center: [18.552, 73.903],
    zoom: 13,
    distanceSafeKm: '5.3 km',
    distanceFastestKm: '4.6 km',
    etaSafeMins: 15,
    etaFastestMins: 12,
    fastestRouteCoords: [
      [18.5679, 73.9143],
      [18.5588, 73.9138],
      [18.5502, 73.9112],
      [18.5418, 73.9045],
      [18.5362, 73.8939],
    ],
    safeRouteCoords: [
      [18.5679, 73.9143],
      [18.5618, 73.9072],
      [18.5578, 73.9032],
      [18.5485, 73.8998],
      [18.5418, 73.8958],
      [18.5362, 73.8939],
    ],
    unlitStretchNote:
      'Ghorpadi-riverbank shortcut passes dark railway boundary walls with patchy street lighting.',
    defaultSosCoords: {
      lat: 18.5485,
      lng: 73.8998,
      landmark: 'Kalyani Nagar Central Ave / Aga Khan Bridge',
    },
    safeHavens: [
      {
        id: 'sh-vn-apollo',
        name: '24/7 Apollo Pharmacy — Kalyani Nagar',
        category: 'pharmacy',
        categoryLabel: '24/7 Apollo Pharmacy',
        lat: 18.5494,
        lng: 73.9006,
        address: 'Central Avenue, Near Bishop School Chowk, Kalyani Nagar',
        hours: 'Open 24 Hours',
        verifiedAmenities: ['24x7 Staff', 'CCTV Outside', 'First-Aid & Sanitary Care'],
        distanceHint: '60m off Safe Route',
      },
      {
        id: 'sh-vn-metro',
        name: 'Ramwadi Pune Metro Station',
        category: 'metro',
        categoryLabel: 'Pune Metro Station',
        lat: 18.5582,
        lng: 73.9038,
        address: 'Nagar Road, Ramwadi Aqua Line Station',
        hours: '06:00 AM – 11:30 PM (24/7 Station Guard)',
        verifiedAmenities: ['Aqua Line Security', 'Bright Skywalk', 'Police Beat Chowky'],
        distanceHint: 'On Safe Route',
      },
      {
        id: 'sh-vn-eatery',
        name: 'Viman Nagar 24/7 Cafe & Late-Night Hub',
        category: 'eatery',
        categoryLabel: 'Well-Lit 24/7 Eatery',
        lat: 18.5665,
        lng: 73.9125,
        address: 'Near Phoenix East Court / Datta Mandir Chowk',
        hours: 'Open 24 Hours',
        verifiedAmenities: ['High Footfall', '24/7 Cab Stand', 'Bright Streetlamps'],
        distanceHint: '110m from Start',
      },
      {
        id: 'sh-vn-washroom',
        name: 'KP Lane 5 Verified Restroom & Pad Dispenser',
        category: 'washroom',
        categoryLabel: 'Verified Washroom with Sanitary Pads',
        lat: 18.5374,
        lng: 73.8949,
        address: 'North Main Road, Koregaon Park Lane 5 Corner',
        hours: '24/7 Smart Access',
        verifiedAmenities: ['Sanitary Pad Vending', 'Panic Button', '24x7 Guarded Zone'],
        distanceHint: 'On Safe Route',
      },
    ],
    initialHazards: [
      {
        id: 'hz-vn-1',
        hazardType: 'Dark Riverside Stretch',
        location: 'Mula-Mutha Bund Shortcut',
        severity: 'high',
        sanitizedSummary:
          'Blind curves along unlit compound wall with zero active storefronts after 10:30 PM.',
        lat: 18.5462,
        lng: 73.9082,
        reportedAt: '9 mins ago',
      },
      {
        id: 'hz-vn-2',
        hazardType: 'Flickering Streetlights',
        location: 'Ghorpadi Rail Crossing Approach',
        severity: 'medium',
        sanitizedSummary:
          'Intermittent pole outage near bridge ramp; low pedestrian presence.',
        lat: 18.5546,
        lng: 73.9125,
        reportedAt: '37 mins ago',
      },
    ],
    communityDots: [
      {
        id: 'cd-v1',
        zoneLabel: 'Viman Nagar Grid (~250m)',
        lat: 18.5648,
        lng: 73.9102,
        activeAgo: '2m ago',
        verifiedBadge: 'Verified Commuter',
      },
      {
        id: 'cd-v2',
        zoneLabel: 'Ramwadi Metro Grid (~250m)',
        lat: 18.5568,
        lng: 73.9031,
        activeAgo: '1m ago',
        verifiedBadge: 'Verified Night-Shift',
      },
      {
        id: 'cd-v3',
        zoneLabel: 'Kalyani Nagar Grid (~250m)',
        lat: 18.5472,
        lng: 73.8991,
        activeAgo: '3m ago',
        verifiedBadge: 'Verified Resident',
      },
      {
        id: 'cd-v4',
        zoneLabel: 'KP North Main Grid (~250m)',
        lat: 18.5382,
        lng: 73.8945,
        activeAgo: 'Just now',
        verifiedBadge: 'Verified Commuter',
      },
    ],
  },
];

export const CORRIDOR_MAP: Record<CorridorId, CorridorData> = {
  'pashan-fc-road': CORRIDOR_LIST[0],
  'hinjawadi-balewadi': CORRIDOR_LIST[1],
  'viman-nagar-kp': CORRIDOR_LIST[2],
};

export function getCachedRouteSafety(corridorId: CorridorId): RouteSafetyAnalysis {
  const corridor = CORRIDOR_MAP[corridorId] ?? CORRIDOR_LIST[0];
  const extraMinutes = Math.max(1, corridor.etaSafeMins - corridor.etaFastestMins);

  const cachedNarratives: Record<
    CorridorId,
    {
      headline: string;
      whySafer: string;
      lightingAndCrowd: string;
      safetyScoreSafe: number;
      safetyScoreFastest: number;
    }
  > = {
    'pashan-fc-road': {
      headline: 'Stick to Pashan Main → University Chowk → SB Road (+3 mins, 2x brighter)',
      whySafer:
        'SafeShift routes around the unlit SPPU rear perimeter and Range Hills backroad, keeping you on continuous 4-lane arterial roads with active 24/7 pharmacies, PMPML night buses, and Chaturshrungi police beat patrols.',
      lightingAndCrowd:
        '92% continuous LED street lighting along Pashan Main & SB Road with steady student and hospitality footfall near Pavilion & FC Road; fastest shortcut drops into unlit 900m tree-canopy stretches.',
      safetyScoreSafe: 91,
      safetyScoreFastest: 54,
    },
    'hinjawadi-balewadi': {
      headline: 'Take Wakad Chowk → Baner-Balewadi Spine instead of the NH-48 service cut',
      whySafer:
        'Avoids the dark NH-48 Wakad service underpass and isolated Mula riverbank bridge. Keeps you near IT shuttle corridors, Bhumkar Chowk CCTV cameras, and 24/7 guarded plazas at Balewadi High Street.',
      lightingAndCrowd:
        'High visibility along Wakad Chowk and Balewadi High Street with late-night shift cabs and open fuel stations; fastest route crosses unlit truck-parked service lanes.',
      safetyScoreSafe: 89,
      safetyScoreFastest: 48,
    },
    'viman-nagar-kp': {
      headline: 'Via Ramwadi Metro & Kalyani Nagar Central Ave (+3 mins, continuous 24/7 havens)',
      whySafer:
        'Bypasses the dark Mula-Mutha riverside shortcut and Ghorpadi rail boundary walls in favor of Ramwadi Metro Aqua Line, Kalyani Nagar Central Ave, and Aga Khan Bridge with active security booths.',
      lightingAndCrowd:
        'Brightly lit commercial avenues with 24/7 Apollo Pharmacy, night cafés, and airport cab traffic; the fastest shortcut has multiple zero-storefront blind stretches.',
      safetyScoreSafe: 93,
      safetyScoreFastest: 52,
    },
  };

  const narrative = cachedNarratives[corridor.id];

  return {
    corridorId: corridor.id,
    source: 'cached-offline',
    headline: narrative.headline,
    whySafer: narrative.whySafer,
    lightingAndCrowd: narrative.lightingAndCrowd,
    nearbySafeHavensSummary: corridor.safeHavens.map(
      (h) => `${h.name} (${h.hours})`
    ),
    safetyScoreSafe: narrative.safetyScoreSafe,
    safetyScoreFastest: narrative.safetyScoreFastest,
    extraMinutes,
    generatedAt: 'Offline Cached Pune Intel',
  };
}
