import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

// During server rendering and hydration React uses the server snapshot,
// then switches to the client snapshot, so this is safe for static web output.
export function useClientOnlyValue<S, C>(server: S, client: C): S | C {
  return useSyncExternalStore<S | C>(
    subscribe,
    () => client,
    () => server,
  );
}
