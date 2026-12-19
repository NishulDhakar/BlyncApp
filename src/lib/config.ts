// Backend that serves the website, the better-auth endpoints and the score APIs.
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || "https://www.gamifiedaptitude.com").replace(/\/$/, "");
export const SITE_URL = "https://www.gamifiedaptitude.com";
export const PRIVACY_URL = `${SITE_URL}/privacy-policy`;
export const TERMS_URL = `${SITE_URL}/terms-of-service`;
export const DELETE_ACCOUNT_URL = `${SITE_URL}/delete-account`;
export const SUPPORT_EMAIL = "nishul@gamifiedaptitude.com";
