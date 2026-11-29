import { cityTimeZone } from './cities';
import { readEventTime } from './eventTime';
import type { Event, ParseIssue, ParseResult } from './types';

type Raw = Record<string, unknown>;
type City = { id: number; name: string; country: string };
type ZoneInfo = { name?: string; city?: City };

const isObject = (value: unknown): value is Raw =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isId = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

const text = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() ? value.trim() : undefined;

const isSeatCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

const deviceTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

function readCity(raw: unknown): City | undefined {
  if (!isObject(raw) || !isId(raw.id)) return undefined;
  const name = text(raw.name);
  const country = isObject(raw.country) ? text(raw.country.name) : undefined;
  return name && country ? { id: raw.id, name, country } : undefined;
}

/** What the feed as a whole knows about each Zone ID, used to repair single records. */
function zoneDirectory(raw: unknown[]): Map<number, ZoneInfo> {
  const zones = new Map<number, ZoneInfo>();
  for (const record of raw) {
    if (!isObject(record) || !isObject(record.zone) || !isId(record.zone.id)) continue;
    const info = zones.get(record.zone.id) ?? {};
    info.name ??= text(record.zone.name);
    info.city ??= readCity(record.zone.city);
    zones.set(record.zone.id, info);
  }
  return zones;
}

export function parseEvents(raw: unknown): ParseResult {
  const events: Event[] = [];
  const issues: ParseIssue[] = [];
  if (!Array.isArray(raw)) {
    issues.push({ index: -1, action: 'dropped', reason: 'response is not a list' });
    return { events, issues };
  }
  const zones = zoneDirectory(raw);
  const seen = new Set<string>();

  raw.forEach((record: unknown, index) => {
    const id = isObject(record) ? text(record.id) : undefined;
    const report = (action: ParseIssue['action'], reason: string) => {
      issues.push({ index, id, action, reason });
    };
    if (!isObject(record) || !id) return report('dropped', 'not an event record');
    if (seen.has(id)) return report('dropped', `duplicate id ${id}, keeping the first`);

    const rawType = record.type;
    const type = typeof rawType === 'string' ? rawType.trim().toLowerCase() : '';
    if (!type) return report('dropped', `no type (${JSON.stringify(rawType)})`);
    if (type !== rawType) report('repaired', `type ${JSON.stringify(rawType)} → "${type}"`);

    const eventTime = readEventTime(record.date);
    if (!eventTime) return report('dropped', `no readable date (${JSON.stringify(record.date)})`);

    const zone = record.zone;
    if (!isObject(zone) || !isId(zone.id)) return report('dropped', 'no zone');
    const known = zones.get(zone.id);

    let zoneName = text(zone.name);
    if (!zoneName) {
      zoneName = known?.name;
      if (!zoneName) return report('dropped', `zone ${zone.id} has no name`);
      report('repaired', `zone ${zone.id} name filled in as "${zoneName}"`);
    }

    let city = readCity(zone.city);
    if (!city) {
      city = known?.city;
      if (!city) return report('dropped', `zone ${zone.id} can't be placed in a city`);
      report('repaired', `zone ${zone.id} city filled in as "${city.name}"`);
    }

    const capacity = isSeatCount(record.capacity) ? record.capacity : null;
    if (capacity === null) report('repaired', `capacity ${JSON.stringify(record.capacity)} → unknown`);
    const booked = isSeatCount(record.booked) ? record.booked : null;
    if (record.booked != null && booked === null) {
      report('repaired', `booked ${JSON.stringify(record.booked)} → unknown`);
    }

    let timeZone = cityTimeZone(city.name);
    if (!timeZone) {
      timeZone = deviceTimeZone();
      report('warning', `no time zone for "${city.name}", using the device's (${timeZone})`);
    }

    // Marked only once kept, so a dropped record doesn't block a valid one with the same ID.
    seen.add(id);
    events.push({
      id,
      type,
      eventTime,
      zone: { id: zone.id, name: zoneName },
      city: { id: city.id, name: city.name, timeZone },
      country: city.country,
      booked,
      capacity,
      cancelled: record.status === 'cancelled',
    });
  });
  return { events, issues };
}
