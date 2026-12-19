# Play Console: Data safety answers

Based on what the app does today (account on the Blync backend, scores saved to it, no ads, no analytics SDK, payments only on the website).

**Does your app collect or share any of the required user data types?** Yes
**Is all of the user data collected by your app encrypted in transit?** Yes (HTTPS)
**Do you provide a way for users to request that their data be deleted?** Yes
**Account deletion URL:** https://www.gamifiedaptitude.com/delete-account (and in the app: Account > Delete account)

| Data type | Collected | Shared | Optional | Purpose |
|---|---|---|---|---|
| Personal info: Name | Yes | No | No | App functionality, Account management |
| Personal info: Email address | Yes | No | No | App functionality, Account management |
| Personal info: User IDs | Yes | No | No | App functionality, Account management |
| App activity: Other user-generated content / in-app actions (game scores) | Yes | No | No | App functionality (leaderboard, progress) |
| Photos and videos | No | | | |
| Financial info | No (purchases happen on the website, not in the app) | | | |
| Location, Contacts, Messages, Health, Audio | No | | | |
| Device or other IDs | See note | | | |

Notes
- "Shared" is No because Google sign-in, hosting and the database host act as service providers for us. Google's rules do not count that as sharing.
- Sign-in sessions on the server keep an IP address and user-agent for security. To be safe, also tick "Device or other IDs" as collected (not shared, purpose: Security and fraud prevention, required).
- The Google profile picture is only a link stored on the account and shown on the website leaderboard. It does not need its own entry.
- If you later add analytics, crash reporting, ads or Play Billing, this form must be updated first.

# Other Play Console declarations
- **App access:** Some features need login. Give reviewers a test account (email and password) in "App access". Create it on the website first and do not use your personal account.
- **Ads:** No ads.
- **Target audience:** 13+ (do not select under-13, which would trigger the Families policy).
- **News app / Government / Financial features / Health:** No.
- **Content rating (IARC questionnaire):** category "Reference, News or Educational" or "Utility". Violence none, sexual content none, language none, controlled substances none, gambling none, user-generated content: no chat or posting, only names on a leaderboard. Expected rating: Everyone / 3+.
- **Data deletion:** completed above.
- **Advertising ID:** the app does not use it. Answer No.
