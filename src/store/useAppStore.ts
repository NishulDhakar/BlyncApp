import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { apiFetch } from "../lib/api";
import { API_URL } from "../lib/config";

export type Theme = "light" | "dark" | "system";

export type GameId = "memory" | "motion" | "switch" | "grid" | "digit" | "deductive" | "inductive" | null;

// App game id -> slug used by the website scores and leaderboard.
export const GAME_SLUGS: Record<string, string> = {
    switch: "switch-challenge",
    digit: "digit-challenge",
    deductive: "deductive-challenge",
    motion: "motion-challenge",
    grid: "grid-challenge",
    inductive: "inductive-challenge",
};

interface AppState {
    // Theme State
    theme: Theme;
    setTheme: (theme: Theme) => void;

    // Game State
    activeGame: GameId;
    isGameActive: boolean;
    score: number;
    level: number;

    startGame: (game: GameId) => void;
    endGame: () => void;
    increaseScore: (points: number) => void;
    submitScore: (gameSlug: string, value: number) => Promise<boolean>;
    nextLevel: () => void;
    fetchLeaderboard: () => Promise<any[]>;
}

export const useAppStore = create<AppState>()(
    persist(
        (set, get) => ({
            // Theme State
            theme: "system",
            setTheme: (theme) => set({ theme }),

            // Game State
            activeGame: null,
            isGameActive: false,
            score: 0,
            level: 1,

            startGame: (game) =>
                set({
                    activeGame: game,
                    isGameActive: true,
                }),

            endGame: () => set({ isGameActive: false, activeGame: null }),

            // Local running total shown on the home screen.
            increaseScore: (points: number) =>
                set((state) => ({ score: Math.max(0, state.score + points) })),

            // Saves one finished session to the account (same table as the website).
            submitScore: async (gameSlug: string, value: number) => {
                try {
                    const res = await apiFetch("/api/scores", {
                        method: "POST",
                        body: JSON.stringify({ gameId: gameSlug, score: Math.max(0, Math.round(value)) }),
                    });
                    return res.ok;
                } catch {
                    return false;
                }
            },

            nextLevel: () => set((state) => ({ level: state.level + 1 })),

            fetchLeaderboard: async () => {
                try {
                    const response = await fetch(`${API_URL}/api/leaderboard`);
                    if (!response.ok) throw new Error("Leaderboard fetch failed");
                    const data = await response.json();
                    return data;
                } catch (error) {
                    console.error(error);
                    return [];
                }
            }
        }),
        {
            name: "cognitive-games-storage",
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                score: state.score,
                level: state.level,
                theme: state.theme,
            }),
        }
    )
);