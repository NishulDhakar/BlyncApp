import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Dimensions, SafeAreaView, Text, TouchableOpacity, View } from "react-native";
import {
    GridDot,
    SymmetryChallenge,
    generateDots,
    generateSymmetryChallenge,
    getLevelConfig,
} from "../features/games/grid/logic";
import { useAudio } from "../providers/AudioProvider";
import { BackButton } from "../shared/components/BackButton";
import { GAME_SLUGS, useAppStore } from "../store/useAppStore";

const MAX_LIVES = 3;
const FIELD_W = Math.min(Dimensions.get("window").width - 32, 420);
const FIELD_H = Math.round(FIELD_W * 0.8);
const ASPECT = FIELD_W / FIELD_H;
const DOT = 34;

type Phase = "blinking" | "symmetry" | "recall" | "results";

interface State {
    phase: Phase;
    level: number;
    lives: number;
    score: number;
    dots: GridDot[];
    memoryDotIds: number[];
    blinkDotId: number | null;
    currentDotIndex: number;
    dotsToRemember: number;
    symmetryChallenge: SymmetryChallenge | null;
    symmetryTimeLeft: number;
    symmetryAnswered: boolean;
    lastSymmetryCorrect: boolean | null;
    recallClicks: number[];
    recallShake: boolean;
    symCorrect: number;
    symWrong: number;
}

function makeLevel(level: number) {
    const cfg = getLevelConfig(level);
    const dots = generateDots(cfg.totalDots, ASPECT);
    const shuffled = [...dots].sort(() => Math.random() - 0.5);
    const memoryDotIds = shuffled.slice(0, cfg.dotsToRemember).map((d) => d.id);
    return { dots, memoryDotIds, cfg };
}

function initialState(): State {
    const { dots, memoryDotIds, cfg } = makeLevel(1);
    return {
        phase: "blinking",
        level: 1,
        lives: MAX_LIVES,
        score: 0,
        dots,
        memoryDotIds,
        blinkDotId: memoryDotIds[0] ?? null,
        currentDotIndex: 0,
        dotsToRemember: cfg.dotsToRemember,
        symmetryChallenge: null,
        symmetryTimeLeft: Math.round(cfg.symmetryDisplayMs / 1000),
        symmetryAnswered: false,
        lastSymmetryCorrect: null,
        recallClicks: [],
        recallShake: false,
        symCorrect: 0,
        symWrong: 0,
    };
}

function MiniGrid({ grid }: { grid: boolean[][] }) {
    const size = grid.length;
    const cell = Math.floor((Math.min(FIELD_W / 2 - 24, 160)) / size);
    return (
        <View className="border-[3px] border-borderDark rounded-xl overflow-hidden bg-surfaceLight">
            {grid.map((row, r) => (
                <View key={r} className="flex-row">
                    {row.map((on, c) => (
                        <View key={c} style={{ width: cell, height: cell }} className={on ? "bg-borderDark" : "bg-surfaceLight"} />
                    ))}
                </View>
            ))}
        </View>
    );
}

export default function GridGameScreen() {
    const router = useRouter();
    const { submitScore, increaseScore } = useAppStore();
    const { playWin, playLose, playClick } = useAudio();
    const [state, setState] = useState<State>(initialState);
    const savedRef = useRef(false);

    // Save the session once, when it ends.
    useEffect(() => {
        if (state.phase === "results" && !savedRef.current) {
            savedRef.current = true;
            void submitScore(GAME_SLUGS.grid, state.score);
            increaseScore(Math.max(0, state.score));
        }
    }, [state.phase, state.score, submitScore, increaseScore]);

    // Blinking -> symmetry
    useEffect(() => {
        if (state.phase !== "blinking") return;
        const cfg = getLevelConfig(state.level);
        const t = setTimeout(() => {
            setState((s) => ({
                ...s,
                phase: "symmetry",
                symmetryChallenge: generateSymmetryChallenge(cfg.gridSize),
                symmetryTimeLeft: Math.round(cfg.symmetryDisplayMs / 1000),
                symmetryAnswered: false,
                lastSymmetryCorrect: null,
            }));
        }, cfg.blinkDurationMs);
        return () => clearTimeout(t);
    }, [state.phase, state.level, state.currentDotIndex]);

    // Symmetry countdown
    useEffect(() => {
        if (state.phase !== "symmetry" || state.symmetryAnswered) return;
        if (state.symmetryTimeLeft <= 0) {
            setState((s) => ({ ...s, symmetryAnswered: true, lastSymmetryCorrect: null }));
            return;
        }
        const t = setTimeout(() => setState((s) => ({ ...s, symmetryTimeLeft: s.symmetryTimeLeft - 1 })), 1000);
        return () => clearTimeout(t);
    }, [state.phase, state.symmetryAnswered, state.symmetryTimeLeft]);

    // Symmetry answered -> next dot or recall
    useEffect(() => {
        if (state.phase !== "symmetry" || !state.symmetryAnswered) return;
        const delay = state.lastSymmetryCorrect !== null ? 650 : 0;
        const t = setTimeout(() => {
            setState((s) => {
                const next = s.currentDotIndex + 1;
                if (next >= s.dotsToRemember) return { ...s, phase: "recall", currentDotIndex: next };
                const cfg = getLevelConfig(s.level);
                return {
                    ...s,
                    phase: "blinking",
                    currentDotIndex: next,
                    blinkDotId: s.memoryDotIds[next],
                    symmetryAnswered: false,
                    lastSymmetryCorrect: null,
                    symmetryTimeLeft: Math.round(cfg.symmetryDisplayMs / 1000),
                };
            });
        }, delay);
        return () => clearTimeout(t);
    }, [state.phase, state.symmetryAnswered, state.lastSymmetryCorrect]);

    const handleAnswer = useCallback((isSymmetric: boolean) => {
        setState((s) => {
            if (s.symmetryAnswered || s.phase !== "symmetry" || !s.symmetryChallenge) return s;
            const correct = isSymmetric === s.symmetryChallenge.isSymmetric;
            return {
                ...s,
                symmetryAnswered: true,
                lastSymmetryCorrect: correct,
                score: s.score + (correct ? 3 : -1),
                symCorrect: correct ? s.symCorrect + 1 : s.symCorrect,
                symWrong: correct ? s.symWrong : s.symWrong + 1,
            };
        });
    }, []);

    const handleDot = useCallback(
        (dotId: number) => {
            setState((s) => {
                if (s.phase !== "recall" || s.recallShake) return s;
                const expected = s.memoryDotIds[s.recallClicks.length];
                if (dotId === expected) {
                    const clicks = [...s.recallClicks, dotId];
                    const complete = clicks.length === s.dotsToRemember;
                    if (complete) {
                        setTimeout(() => {
                            setState((p) => {
                                const level = p.level + 1;
                                const { dots, memoryDotIds, cfg } = makeLevel(level);
                                return {
                                    ...p,
                                    phase: "blinking",
                                    level,
                                    dots,
                                    memoryDotIds,
                                    blinkDotId: memoryDotIds[0],
                                    currentDotIndex: 0,
                                    dotsToRemember: cfg.dotsToRemember,
                                    symmetryTimeLeft: Math.round(cfg.symmetryDisplayMs / 1000),
                                    symmetryAnswered: false,
                                    lastSymmetryCorrect: null,
                                    recallClicks: [],
                                    recallShake: false,
                                };
                            });
                        }, 700);
                    }
                    return { ...s, recallClicks: clicks, score: s.score + (complete ? 10 * s.dotsToRemember : 10) };
                }
                const lives = s.lives - 1;
                if (lives <= 0) {
                    setTimeout(() => setState((p) => ({ ...p, recallShake: false, phase: "results" })), 500);
                    return { ...s, recallShake: true, lives: 0, score: Math.max(0, s.score - 5) };
                }
                setTimeout(() => setState((p) => ({ ...p, recallShake: false, recallClicks: [] })), 500);
                return { ...s, recallShake: true, lives, score: Math.max(0, s.score - 5) };
            });
        },
        []
    );

    useEffect(() => {
        if (state.phase === "recall") playClick();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [state.phase]);
    useEffect(() => {
        if (state.lastSymmetryCorrect === true) playWin();
        if (state.lastSymmetryCorrect === false) playLose();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [state.lastSymmetryCorrect]);

    const restart = () => {
        savedRef.current = false;
        setState(initialState());
    };

    if (state.phase === "results") {
        return (
            <View className="flex-1 bg-background justify-center items-center p-6">
                <View className="bg-surfaceLight p-8 rounded-[32px] w-full max-w-sm items-center border-[4px] border-borderDark shadow-[8px_8px_0px_#0F1B3D]">
                    <Text className="text-borderDark text-3xl font-black mb-2 text-center">Game Over</Text>
                    <Text className="text-textSecondary font-bold mb-6 uppercase tracking-widest">Reached level {state.level}</Text>
                    <View className="flex-row gap-6 mb-6">
                        <View className="items-center bg-surface p-4 rounded-2xl border-2 border-borderDark min-w-[90px]">
                            <Text className="text-success font-black text-3xl">{state.symCorrect}</Text>
                            <Text className="text-borderDark font-bold">Symmetry</Text>
                        </View>
                        <View className="items-center bg-surface p-4 rounded-2xl border-2 border-borderDark min-w-[90px]">
                            <Text className="text-danger font-black text-3xl">{state.symWrong}</Text>
                            <Text className="text-borderDark font-bold">Missed</Text>
                        </View>
                    </View>
                    <View className="mb-6 items-center bg-accent p-6 rounded-2xl w-full border-[3px] border-borderDark shadow-[4px_4px_0px_#0F1B3D]">
                        <Text className="text-borderDark font-bold uppercase tracking-widest text-xs mb-1">Score</Text>
                        <Text className="text-borderDark font-black text-5xl">{state.score}</Text>
                    </View>
                    <TouchableOpacity className="bg-accent border-[3px] border-borderDark px-8 py-4 rounded-2xl w-full items-center mb-3" onPress={restart}>
                        <Text className="text-borderDark font-black text-lg">Play again</Text>
                    </TouchableOpacity>
                    <TouchableOpacity className="bg-surfaceLight border-[3px] border-borderDark px-8 py-4 rounded-2xl w-full items-center" onPress={() => router.back()}>
                        <Text className="text-borderDark font-black text-lg">Return to Menu</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    const label =
        state.phase === "blinking"
            ? `Memorize  ${state.currentDotIndex + 1}/${state.dotsToRemember}`
            : state.phase === "symmetry"
              ? "Are the grids symmetric?"
              : `Tap the dots in order  ${state.recallClicks.length}/${state.dotsToRemember}`;

    return (
        <View className="flex-1 bg-background">
            <SafeAreaView className="flex-1">
                <View className="flex-row justify-between items-center px-6 py-4 mt-12">
                    <BackButton />
                    <View className="items-center bg-surface px-6 py-2 rounded-2xl border-[3px] border-borderDark">
                        <Text className="text-textSecondary font-bold text-xs uppercase tracking-widest">Level {state.level}</Text>
                        <Text className="text-borderDark font-black text-xl">Grid</Text>
                    </View>
                    <View className="bg-accent px-4 py-2 rounded-2xl border-[3px] border-borderDark items-center">
                        <Text className="text-borderDark font-black">{state.score}</Text>
                        <View className="flex-row">
                            {Array.from({ length: MAX_LIVES }).map((_, i) => (
                                <MaterialCommunityIcons key={i} name="heart" size={12} color={i < state.lives ? "#0F1B3D" : "#ffffff80"} />
                            ))}
                        </View>
                    </View>
                </View>

                <View className="flex-1 items-center px-4 pt-6">
                    <Text className="text-borderDark font-black text-lg mb-4 text-center">{label}</Text>

                    {state.phase === "symmetry" && state.symmetryChallenge ? (
                        <View className="w-full items-center">
                            <View className="flex-row justify-center gap-4 mb-4">
                                <MiniGrid grid={state.symmetryChallenge.gridA} />
                                <MiniGrid grid={state.symmetryChallenge.gridB} />
                            </View>
                            <Text className="text-textSecondary font-bold mb-4">{state.symmetryChallenge.label}  ·  {state.symmetryTimeLeft}s</Text>
                            <View className="flex-row gap-4 w-full max-w-[420px]">
                                {[true, false].map((v) => {
                                    const chosen = state.symmetryAnswered;
                                    const isRight = chosen && state.symmetryChallenge!.isSymmetric === v;
                                    return (
                                        <TouchableOpacity
                                            key={String(v)}
                                            disabled={chosen}
                                            onPress={() => handleAnswer(v)}
                                            className={`flex-1 border-[3px] border-borderDark rounded-2xl py-4 items-center shadow-[4px_4px_0px_#0F1B3D] ${isRight ? "bg-success" : "bg-surfaceLight"}`}
                                        >
                                            <Text className="text-borderDark font-black text-lg">{v ? "Symmetric" : "Different"}</Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>
                    ) : (
                        <View
                            style={{ width: FIELD_W, height: FIELD_H }}
                            className={`bg-surfaceLight border-[3px] rounded-3xl ${state.recallShake ? "border-danger" : "border-borderDark"}`}
                        >
                            {state.dots.map((d) => {
                                const blinking = state.phase === "blinking" && state.blinkDotId === d.id;
                                const order = state.recallClicks.indexOf(d.id);
                                return (
                                    <TouchableOpacity
                                        key={d.id}
                                        activeOpacity={0.7}
                                        disabled={state.phase !== "recall"}
                                        onPress={() => handleDot(d.id)}
                                        style={{
                                            position: "absolute",
                                            left: (d.x / 100) * FIELD_W - DOT / 2,
                                            top: (d.y / 100) * FIELD_H - DOT / 2,
                                            width: DOT,
                                            height: DOT,
                                            borderRadius: DOT / 2,
                                            alignItems: "center",
                                            justifyContent: "center",
                                            borderWidth: 2,
                                            borderColor: "#0F1B3D",
                                            backgroundColor: blinking ? "#3392FF" : order >= 0 ? "#4FB477" : "#E3EEFF",
                                        }}
                                    >
                                        {order >= 0 && <Text className="text-borderDark font-black text-xs">{order + 1}</Text>}
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    )}
                </View>
            </SafeAreaView>
        </View>
    );
}
