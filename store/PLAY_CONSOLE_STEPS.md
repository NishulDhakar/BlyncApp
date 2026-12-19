# Launch checklist (Play Console, in order)

Only you can do these, because they happen in your Play Console account.

## 0. Before you start
- Open these three links and confirm each loads (they are what Play reviewers will open):
  https://www.gamifiedaptitude.com/privacy-policy
  https://www.gamifiedaptitude.com/delete-account
  https://www.gamifiedaptitude.com/terms-of-service
- Create a reviewer account on the website (email + password) and keep it for step 5.

## 1. Developer account
Finish sign-up and identity verification. Note the account type (personal or organization). A personal account created after Nov 2023 must run a closed test (12 testers, 14 days) before production access. An organization account skips that.

## 2. Create the app
All apps > Create app. Name `Blync: Aptitude Game Practice`, default language English (India), App, Free. Accept the declarations.

## 3. Upload the release bundle
Testing > Internal testing > Create new release. Choose "Use Play App Signing" (default). Upload `blync-1.0.0-release.aab`. Release name 1.0.0. Save, then Roll out to internal testing. Add yourself as a tester under the Testers tab and install from the Play link to test.
Keep the upload keystore and its password safe (see KEYS.txt). If you lose it you can ask Google to reset the upload key, but backing it up avoids that.

## 4. Store listing (Grow users > Store presence > Main store listing)
Copy text from `store/listing.md`. Upload `play-icon-512.png` (icon), `feature-graphic-1024x500.png`, and 2 to 8 phone screenshots (install the APK, take screenshots on your phone). Category Education.

## 5. App content (Policy and programs > App content)
Use `store/data-safety.md` for everything: Privacy policy URL, App access (give the reviewer account from step 0), Ads = No, Content rating questionnaire, Target audience 13+, Data safety form, account deletion URL, News = No, Government = No, Financial features = None, Health = None.

## 6. Production
- Organization account: Production > Create new release > pick the bundle from the library > Review > Start rollout.
- Personal account: run the closed test first (Testing > Closed testing, add 12+ testers by email or a Google Group, keep them opted in 14 days), then "Apply for production".
First review usually takes a few days.

## After launch
Pro purchases inside the app need Play Billing (not in this release). Nothing in the app links to the website's payment page on purpose.
