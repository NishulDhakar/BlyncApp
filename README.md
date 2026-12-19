# Blync (Android app)

Expo SDK 54 app for [gamifiedaptitude.com](https://www.gamifiedaptitude.com). Same account, scores and leaderboard as the website (better-auth backend in BlyncWeb).

## Run
```
npm install
npx expo start
```
`EXPO_PUBLIC_API_URL` (default https://www.gamifiedaptitude.com) points to the backend, see `.env.example`.

## Scripts
- `npm run typecheck`, `npm run lint`
- `npx eas-cli build --platform android --profile preview` (APK) or `--profile production` (AAB)

## Layout
- `src/app` screens (Expo Router): home, login, account, leaderboard, rules, one screen per game
- `src/features/games` game logic and boards
- `src/lib` auth client and API helpers
- `store/` Play Store listing text, Data safety answers and release steps
