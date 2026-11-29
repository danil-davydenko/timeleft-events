# CODING_STANDARDS.md: Expo / React Native

**The template's conventions win.** Where the Expo template already has a pattern (Expo Router layout, themed components, color scheme hook), follow it. These rules cover everything else.
Before using an Expo API, check the Expo major in package.json and the docs for that version, not memory.

## Install & native
- **One package manager: the lockfile's.** `package-lock.json` → npm, `yarn.lock` → yarn, `pnpm-lock.yaml` → pnpm, `bun.lock` → bun. Use it for installs and scripts (`<pm> expo …`). Never run another manager's install or create a second lockfile: it re-resolves `node_modules` and breaks native Pods paths.
- Add packages with `npx expo install <pkg>`: it picks the version that matches the Expo SDK, then runs the repo's own package manager.
- The app runs in Expo Go: only libraries that ship in Expo Go, no custom native code.
- Add no new dependency without saying why. Prefer what the repo already has.
- Never edit `ios/` or `android/` (CNG); use app.config + config plugins.
- No secrets in source or in `EXPO_PUBLIC_*`.

## Outdated patterns (use → not)
- expo-image → react-native Image (for remote images)
- expo-video / expo-audio → expo-av
- SafeAreaView from react-native-safe-area-context → from react-native
- FlashList v2: no `estimatedItemSize`

## Data & state
- Server state: TanStack Query. No raw fetch in useEffect without cleanup/abort.
- API data is untrusted: parse and validate it at the boundary, once. Repair what can be repaired, drop what can't be shown, never let one bad record break a screen.
- Every data screen: loading, error (with retry) and empty state.
- Client state: local first; global store only when shared; narrow selectors. Server data never copied into a client store or useState.

## Lists & performance
- Long or growing lists: FlashList/FlatList with a stable keyExtractor, memoized renderItem; paginate if data can grow.
- Never `.map()` a large array inside ScrollView.
- No needless re-renders: stable callbacks/props where it matters; no derived state in useState.
- Effects clean up timers, subscriptions, listeners and in-flight requests.

## Navigation
- Expo Router if the repo uses it: routes only in `app/`, params via useLocalSearchParams.
- Pass IDs in params, never whole objects.

## UI, forms, accessibility
- All text inside <Text>. Touchables have accessibilityLabel (and role where useful).
- Forms: validated, keyboard handled (KeyboardAvoidingView / keyboardShouldPersistTaps).
- Use the repo's theme tokens. No one-off hard-coded colors or spacing.

## TypeScript & structure
- Strict types: no `any`; type route params and API responses.
- Components PascalCase, hooks/functions camelCase. Reuse existing components before writing new ones.
- No extra abstractions or libraries "just in case".
