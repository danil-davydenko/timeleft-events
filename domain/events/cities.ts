/** IANA time zone for each City in the feed (ADR 0001). */
const CITY_TIME_ZONES: Record<string, string> = {
  London: 'Europe/London',
  Paris: 'Europe/Paris',
  Lyon: 'Europe/Paris',
  Madrid: 'Europe/Madrid',
  Málaga: 'Europe/Madrid',
  Zürich: 'Europe/Zurich',
  Lisboa: 'Europe/Lisbon',
  Kraków: 'Europe/Warsaw',
  'São Paulo': 'America/Sao_Paulo',
  Manaus: 'America/Manaus',
  'New York': 'America/New_York',
  'Los Angeles': 'America/Los_Angeles',
  Melbourne: 'Australia/Melbourne',
  Bangkok: 'Asia/Bangkok',
};

/** The City's time zone, or `undefined` when the City isn't in the map. */
export function cityTimeZone(cityName: string): string | undefined {
  return CITY_TIME_ZONES[cityName.normalize('NFC')];
}
