import { expoClient } from "@better-auth/expo/client";
import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";
import { API_URL } from "./config";

// Same better-auth backend as the website, so one account works in both places.
export const authClient = createAuthClient({
    baseURL: API_URL,
    plugins: [
        expoClient({
            scheme: "blync",
            storagePrefix: "blync",
            storage: SecureStore,
        }),
    ],
});
