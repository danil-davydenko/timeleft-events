# timeleft-events

Browse, filter and share social dining **Events**. An Expo Router app (SDK 58) that runs in Expo Go.

- Spec, tickets and open questions: `.scratch/event-discovery/` (open questions in `questions.md`).
- Vocabulary: `GLOSSARY.md`. Decisions: `docs/adr/`.

```bash
npx expo start   # then open in Expo Go
npm test
npm run lint
npx tsc --noEmit
```

## Known issues

- **Back loses the list's scroll position after using search.** Search and filters are kept, but if the search field had focus, the list returns to the top. If the search field is never touched, the position is kept. The likely cause is iOS giving focus back to the search field on Back and scrolling it into view. This is not confirmed.
- **In Expo Go, a Shared link opened from a fully closed app opens the list, not the Event.** A link opened while the app is running works. On iOS, Expo Router reads the launch URL from `expo-linking`'s `getLinkingURL()`, which is `null` on a cold start in Expo Go, so the app starts at `/`. `Linking.getInitialURL()` still has the link. It hasn't been checked in a standalone build.

Details are in `.scratch/event-discovery/issues/03-event-detail-and-shared-links.md`.
