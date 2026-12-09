/**
 * 9I's destination roster — the top 50 arrival cities, each with a
 * generated photoreal aerial built around the city's ICONIC landmark
 * (the Golden Gate for SFO, the Opera House for SYD...), not a generic
 * skyline. The images live in /public/flight-city/{code}.jpg, all
 * 3:4 portrait, golden hour, haze in the distance — one consistent
 * approach-view language behind the porthole glass.
 */
export type FlightCity = { code: string; city: string }

export const FLIGHT_CITIES: FlightCity[] = [
  // ── US ──────────────────────────────────────────────────────────────
  { code: 'ATL', city: 'Atlanta' },
  { code: 'AUS', city: 'Austin' },
  { code: 'BOS', city: 'Boston' },
  { code: 'ORD', city: 'Chicago' },
  { code: 'DFW', city: 'Dallas' },
  { code: 'DEN', city: 'Denver' },
  { code: 'HNL', city: 'Honolulu' },
  { code: 'IAH', city: 'Houston' },
  { code: 'LAS', city: 'Las Vegas' },
  { code: 'LAX', city: 'Los Angeles' },
  { code: 'MIA', city: 'Miami' },
  { code: 'BNA', city: 'Nashville' },
  { code: 'MSY', city: 'New Orleans' },
  { code: 'JFK', city: 'New York' },
  { code: 'PHX', city: 'Phoenix' },
  { code: 'PDX', city: 'Portland' },
  { code: 'SAN', city: 'San Diego' },
  { code: 'SFO', city: 'San Francisco' },
  { code: 'SEA', city: 'Seattle' },
  { code: 'DCA', city: 'Washington, D.C.' },
  // ── International ───────────────────────────────────────────────────
  { code: 'AMS', city: 'Amsterdam' },
  { code: 'ATH', city: 'Athens' },
  { code: 'AKL', city: 'Auckland' },
  { code: 'BKK', city: 'Bangkok' },
  { code: 'BCN', city: 'Barcelona' },
  { code: 'BER', city: 'Berlin' },
  { code: 'EZE', city: 'Buenos Aires' },
  { code: 'CUN', city: 'Cancún' },
  { code: 'CPT', city: 'Cape Town' },
  { code: 'DOH', city: 'Doha' },
  { code: 'DXB', city: 'Dubai' },
  { code: 'HKG', city: 'Hong Kong' },
  { code: 'IST', city: 'Istanbul' },
  { code: 'LIS', city: 'Lisbon' },
  { code: 'LHR', city: 'London' },
  { code: 'MAD', city: 'Madrid' },
  { code: 'MEX', city: 'Mexico City' },
  { code: 'KIX', city: 'Osaka' },
  { code: 'CDG', city: 'Paris' },
  { code: 'PRG', city: 'Prague' },
  { code: 'GIG', city: 'Rio de Janeiro' },
  { code: 'FCO', city: 'Rome' },
  { code: 'ICN', city: 'Seoul' },
  { code: 'SIN', city: 'Singapore' },
  { code: 'SYD', city: 'Sydney' },
  { code: 'HND', city: 'Tokyo' },
  { code: 'YYZ', city: 'Toronto' },
  { code: 'YVR', city: 'Vancouver' },
  { code: 'VIE', city: 'Vienna' },
  { code: 'ZRH', city: 'Zurich' },
]

/** The aerial behind the glass for an arrival code. */
export const cityView = (code: string) => `/flight-city/${code.toLowerCase()}.jpg`
