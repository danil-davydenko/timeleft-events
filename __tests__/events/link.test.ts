import { ExecutionEnvironment } from 'expo-constants';

import { eventIdFromLink, sharedLink } from '@/domain/events';

// expo-linking builds the link from the app manifest, which Jest doesn't have.
jest.mock('expo-constants', () => ({
  __esModule: true,
  ...jest.requireActual('expo-constants'),
  default: {},
}));
const mockConstants: Record<string, unknown> = jest.requireMock('expo-constants').default;

const expoGo = {
  executionEnvironment: ExecutionEnvironment.StoreClient,
  expoConfig: { scheme: 'timeleftevents', hostUri: '127.0.0.1:8081' },
  expoGoConfig: { developer: { tool: 'expo-cli' } },
  linkingUri: 'exp://127.0.0.1:8081/--/',
};
const standalone = {
  executionEnvironment: ExecutionEnvironment.Standalone,
  expoConfig: { scheme: 'timeleftevents' },
  manifest2: {},
  linkingUri: 'timeleftevents://',
};

describe.each([
  ['Expo Go', expoGo, 'exp://127.0.0.1:8081/--/events/evt_219'],
  ['a standalone build', standalone, 'timeleftevents://events/evt_219'],
])('Shared link in %s', (_, constants, expected) => {
  beforeEach(() => {
    for (const key of Object.keys(mockConstants)) delete mockConstants[key];
    Object.assign(mockConstants, constants);
  });

  it('points at the Event route and ends with the Event ID', () => {
    expect(sharedLink('evt_219')).toBe(expected);
  });

  it.each(['evt_219', 'evt_1', 'evt 2'])('parses back to the same Event ID (%s)', (id) => {
    expect(eventIdFromLink(sharedLink(id))).toBe(id);
  });
});

describe('eventIdFromLink', () => {
  it('reads an Expo Go link', () => {
    expect(eventIdFromLink('exp://127.0.0.1:8081/--/events/evt_359')).toBe('evt_359');
  });

  it('reads a link with the app scheme', () => {
    expect(eventIdFromLink('timeleftevents://events/evt_359')).toBe('evt_359');
  });

  it.each([
    ['empty', ''],
    ['not a URL', 'hello'],
    ['the list', 'timeleftevents://'],
    ['no ID', 'timeleftevents://events/'],
    ['another route', 'timeleftevents://settings/evt_1'],
    ['extra segments', 'timeleftevents://events/evt_1/edit'],
    ['bad escape', 'timeleftevents://events/%E0%A4%A'],
  ])('rejects a malformed link (%s)', (_, url) => {
    expect(eventIdFromLink(url)).toBeUndefined();
  });
});
