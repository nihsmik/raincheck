// Shared by the web app (via the @shared alias) and the Edge Functions (Deno).
// Keep this file dependency-free.

export type City = {
  id: string
  name: string
  country: string
  flag: string
  venue: string
  station: string
  timezone: string
  /** Settlement point (the station), used for Open-Meteo requests. */
  lat: number
  lon: number
  /** Approx. probability of a measurable rain day, Jan..Dec */
  climatology: number[]
}

export const CITIES: City[] = [
  { id: 'nyc', name: 'New York', country: 'United States', flag: '🇺🇸', venue: 'Central Park', station: 'KNYC · Central Park ASOS', timezone: 'America/New_York', lat: 40.7789, lon: -73.9692,
    climatology: [0.34, 0.33, 0.36, 0.37, 0.38, 0.36, 0.34, 0.32, 0.29, 0.29, 0.32, 0.34] },
  { id: 'lon', name: 'London', country: 'United Kingdom', flag: '🇬🇧', venue: 'Hyde Park', station: 'EGLC · London City', timezone: 'Europe/London', lat: 51.5048, lon: 0.0495,
    climatology: [0.42, 0.38, 0.36, 0.34, 0.32, 0.30, 0.29, 0.31, 0.32, 0.40, 0.43, 0.43] },
  { id: 'tyo', name: 'Tokyo', country: 'Japan', flag: '🇯🇵', venue: 'Yoyogi Park', station: 'RJTT · Tokyo Haneda', timezone: 'Asia/Tokyo', lat: 35.5494, lon: 139.7798,
    climatology: [0.16, 0.20, 0.33, 0.34, 0.34, 0.45, 0.38, 0.30, 0.42, 0.38, 0.26, 0.17] },
  { id: 'sel', name: 'Seoul', country: 'South Korea', flag: '🇰🇷', venue: 'Han River Park', station: 'RKSS · Seoul Gimpo', timezone: 'Asia/Seoul', lat: 37.5583, lon: 126.7906,
    climatology: [0.20, 0.19, 0.24, 0.26, 0.28, 0.32, 0.52, 0.46, 0.28, 0.20, 0.26, 0.22] },
  { id: 'syd', name: 'Sydney', country: 'Australia', flag: '🇦🇺', venue: 'Bondi Beach', station: 'Observatory Hill · BoM', timezone: 'Australia/Sydney', lat: -33.8607, lon: 151.205,
    climatology: [0.38, 0.40, 0.40, 0.36, 0.34, 0.36, 0.30, 0.28, 0.30, 0.32, 0.36, 0.34] },
  { id: 'par', name: 'Paris', country: 'France', flag: '🇫🇷', venue: 'Jardin des Tuileries', station: 'Paris-Montsouris · Météo-France', timezone: 'Europe/Paris', lat: 48.8217, lon: 2.3378,
    climatology: [0.36, 0.32, 0.33, 0.32, 0.34, 0.30, 0.28, 0.28, 0.28, 0.34, 0.36, 0.38] },
  { id: 'lax', name: 'Los Angeles', country: 'United States', flag: '🇺🇸', venue: 'Santa Monica Pier', station: 'KLAX · Los Angeles Intl', timezone: 'America/Los_Angeles', lat: 33.9416, lon: -118.4085,
    climatology: [0.18, 0.20, 0.17, 0.10, 0.04, 0.02, 0.01, 0.01, 0.03, 0.07, 0.10, 0.16] },
  { id: 'sin', name: 'Singapore', country: 'Singapore', flag: '🇸🇬', venue: 'Marina Bay', station: 'WSSS · Changi', timezone: 'Asia/Singapore', lat: 1.3644, lon: 103.9915,
    climatology: [0.55, 0.42, 0.50, 0.52, 0.48, 0.44, 0.44, 0.46, 0.46, 0.52, 0.62, 0.64] },
  { id: 'ber', name: 'Berlin', country: 'Germany', flag: '🇩🇪', venue: 'Tiergarten', station: 'Berlin-Tempelhof · DWD', timezone: 'Europe/Berlin', lat: 52.473, lon: 13.4039,
    climatology: [0.34, 0.30, 0.30, 0.26, 0.28, 0.30, 0.30, 0.28, 0.26, 0.28, 0.32, 0.34] },
  { id: 'yyz', name: 'Toronto', country: 'Canada', flag: '🇨🇦', venue: 'High Park', station: 'CYYZ · Toronto Pearson', timezone: 'America/Toronto', lat: 43.6777, lon: -79.6248,
    climatology: [0.36, 0.32, 0.34, 0.36, 0.36, 0.34, 0.32, 0.32, 0.32, 0.36, 0.38, 0.38] },
  { id: 'dxb', name: 'Dubai', country: 'United Arab Emirates', flag: '🇦🇪', venue: 'Jumeirah Beach', station: 'OMDB · Dubai Intl', timezone: 'Asia/Dubai', lat: 25.2532, lon: 55.3657,
    climatology: [0.08, 0.09, 0.07, 0.04, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.03, 0.06] },
  { id: 'rio', name: 'Rio de Janeiro', country: 'Brazil', flag: '🇧🇷', venue: 'Ipanema Beach', station: 'SBGL · Galeão', timezone: 'America/Sao_Paulo', lat: -22.809, lon: -43.2506,
    climatology: [0.44, 0.40, 0.42, 0.36, 0.28, 0.22, 0.20, 0.20, 0.28, 0.34, 0.36, 0.44] },
]

export const cityById = (id: string) => CITIES.find((c) => c.id === id)
