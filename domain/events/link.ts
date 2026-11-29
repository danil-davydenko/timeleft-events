import * as Linking from 'expo-linking';

/** The Event detail route, `app/events/[id].tsx`. */
const ROUTE = 'events';

/**
 * The Shared link for an Event: `exp://…/--/events/<id>` in Expo Go, the
 * `timeleftevents` scheme outside it. Expo Router opens it on the detail screen.
 */
export function sharedLink(eventId: string): string {
  return Linking.createURL(`${ROUTE}/${eventId}`);
}

const URL_PATTERN = /^([a-z][a-z0-9+.-]*):\/\/([^?#]*)/i;
/** Schemes whose first segment is a host, not part of the route. */
const HOSTED = new Set(['exp', 'exps', 'http', 'https']);

/**
 * The Event ID in a Shared link, or `undefined` when the link isn't one. Pure: it
 * doesn't depend on the running app, so a link from another Expo Go host still reads.
 */
export function eventIdFromLink(url: string): string | undefined {
  const match = URL_PATTERN.exec(url.trim());
  if (!match) return undefined;
  const [, scheme, rest] = match;
  // Expo Go puts the route after `/--/`; a custom scheme's "host" is the first segment.
  const expo = rest.indexOf('/--/');
  const route =
    expo >= 0 ? rest.slice(expo + 4) : HOSTED.has(scheme.toLowerCase()) ? rest.replace(/^[^/]*/, '') : rest;
  const segments = route.split('/').filter(Boolean);
  if (segments.length !== 2 || segments[0] !== ROUTE) return undefined;
  try {
    return decodeURIComponent(segments[1]) || undefined;
  } catch {
    return undefined;
  }
}
