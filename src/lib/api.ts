import { authClient } from "./auth-client";
import { API_URL } from "./config";

/** fetch against the Blync backend with the signed-in user's session cookie. */
export async function apiFetch(path: string, init: RequestInit = {}) {
    const cookie = authClient.getCookie();
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(init.headers as Record<string, string> | undefined),
    };
    if (cookie) headers.Cookie = cookie;
    return fetch(`${API_URL}${path}`, { ...init, headers, credentials: "omit" });
}

export async function fetchIsPro(): Promise<boolean> {
    try {
        const res = await apiFetch("/api/subscription/status");
        if (!res.ok) return false;
        const data = await res.json();
        return data?.isPro === true;
    } catch {
        return false;
    }
}
