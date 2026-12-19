# Release steps for Blync (Android)

Everything below is something only you can do (accounts, secrets, console). Code is ready.

## 1. Merge and deploy the website change first
Merge the BlyncWeb PR "Support the Android app". Vercel redeploys. It adds the Expo auth plugin, accepts the `blync://` redirect, enables account deletion, adds https://www.gamifiedaptitude.com/delete-account and rewrites the privacy policy to match the app.
No new env vars are needed on Vercel. Check that these already exist there: `BETTER_AUTH_URL` (=https://www.gamifiedaptitude.com), `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `DATABASE_URL`.
In Google Cloud > APIs & Services > Credentials > your Web OAuth client, the authorised redirect URI `https://www.gamifiedaptitude.com/api/auth/callback/google` must be listed (it already is if web login works).

## 2. Build an installable test APK
```
npm install
npx eas-cli login
npx eas-cli build --platform android --profile preview
```
Open the link EAS prints on your phone, install the APK, and test: Google sign-in, email sign-up, play a game, check the score on the website leaderboard, delete a test account.
No secrets are needed for the build. The backend URL is set in eas.json.

## 3. Production build (AAB for Play)
```
npx eas-cli build --platform android --profile production
```
EAS creates and stores the upload keystore for you. Keep Play App Signing on (default).

## 4. Play Console (https://play.google.com/console)
1. Create app: name "Blync: Aptitude Game Practice", Free, App.
2. Fill App content: Privacy policy URL, Ads = No, App access (test account), Content rating, Target audience 13+, Data safety (see data-safety.md), Account deletion URL.
3. Store listing: copy from listing.md, upload play-icon-512.png, feature-graphic-1024x500.png and phone screenshots.
4. Upload the .aab to Internal testing first, then promote.
5. If your developer account is a personal account created after Nov 2023, Google requires a closed test with 12 testers opted in for 14 days before you can apply for production.

## 5. Later: Pro and billing
This release is free with login. Pro status shows in Account (read only) and nothing in the app links to the website's payment page, because Google Play requires Play Billing for digital subscriptions sold inside an app. Add Play Billing (react-native-iap or RevenueCat) before putting any purchase button in the app.
