This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## This app

- Runs in **Expo Go** (SDK 58) on the iOS simulator. We stay in Expo Go: no prebuild, no development build, no `expo run:ios|android`.
- The user runs Metro in their own terminal on port 8081. Don't start, stop or restart it (`npx expo start`); assume the app is live there. If it seems down, ask.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npm run lint                # lint (expo lint)
npm test                    # jest (jest-expo + @testing-library/react-native), tests in __tests__/
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. This app stays in Expo Go, so a library that needs native code not in Expo Go is not an option: find an alternative.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## How we work here

### Runtime
- The app runs in Expo Go. Only libraries that ship in Expo Go; no prebuild, no dev build.
- Add packages with `npx expo install <pkg>`.

### Before done
- `npx tsc --noEmit`, `npm run lint` and `npm test` pass.
- Code follows `CODING_STANDARDS.md`.

### Simulator
- Simulator checks go through the `sim-check` subagent with the ticket's checklist. The main chat doesn't drive the simulator.
- Force failure and slow states in code before a check (wrong URL, a delay), revert after.

### Rules
- A rule I ask for goes into a repo file: code rules into `CODING_STANDARDS.md`, how-we-work rules here or into `.claude/agents/`. Not into memory: the next chat may not have it.

## Agent skills

### Issue tracker

Issues and specs are local markdown files under `.scratch/<feature>/`, committed to git. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`, recorded as a `Status:` line in each ticket. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
