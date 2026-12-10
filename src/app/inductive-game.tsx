import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Dimensions, SafeAreaView, Text, TouchableOpacity, View } from "react-native";
import { FigureView } from "../features/games/inductive/FigureView";
import { InductivePuzzle, checkAnswer, generatePuzzle } from "../features/games/inductive/logic";
import { useAudio } from "../providers/AudioProvider";
import { BackButton } from "../shared/components/BackButton";
import { GAME_SLUGS, useAppStore } from "../store/useAppStore";

const TIME_PER_QUESTION = 30;
const SESSION_TIME = 180;
const COLS = 3;
const CARD_W = Math.floor((Math.min(Dimensions.get("window").width - 32, 420) - (COLS - 1) * 12) / COLS);
const CARD_H = Math.round(CARD_W * 0.8);

const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

export default function InductiveGameScreen() {
    const router = useRouter();
    const { submitScore, increaseScore } = useAppStore();
    const { playWin, playLose } = useAudio();

    const [level, setLevel] = useState(1);
    const [correct, setCorrect] = useState(0);
    const [wrong, setWrong] = useState(0);
    const [puzzle, setPuzzle] = useState<InductivePuzzle | null>(null);
    const [selected, setSelected] = useState<number | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);
    const [sessionTime, setSessionTime] = useState(SESSION_TIME);
    const [isGameOver, setIsGameOver] = useState(false);
    const savedRef = useRef(false);

    useEffect(() => {
        if (isGameOver) return;
        setPuzzle(generatePuzzle(level));
        setSelected(null);
        setIsAnswered(false);
        setTimeLeft(TIME_PER_QUESTION);
    }, [level, isGameOver]);

    useEffect(() => {
        if (isGameOver || isAnswered) return;
        if (timeLeft <= 0) {
            playLose();
            setIsAnswered(true);
            setWrong((w) => w + 1);
            setTimeout(() => setLevel((l) => l + 1), 1500);
            return;
        }
        const t = setTimeout(() => setTimeLeft((x) => x - 1), 1000);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [timeLeft, isAnswered, isGameOver]);

    useEffect(() => {
        if (isGameOver) return;
        if (sessionTime <= 0) {
            setIsGameOver(true);
            return;
        }
        const t = setTimeout(() => setSessionTime((x) => x - 1), 1000);
        return () => clearTimeout(t);
    }, [sessionTime, isGameOver]);

    useEffect(() => {
        if (isGameOver && !savedRef.current) {
            savedRef.current = true;
            void submitScore(GAME_SLUGS.inductive, correct);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isGameOver]);

    const handleSelect = (i: number) => {
        if (isAnswered || !puzzle) return;
        setSelected(i);
        setIsAnswered(true);
        if (checkAnswer(puzzle, i)) {
            playWin();
            setCorrect((c) => c + 1);
            increaseScore(10);
        } else {
            playLose();
            setWrong((w) => w + 1);
            increaseScore(-2);
        }
        setTimeout(() => setLevel((l) => l + 1), 1500);
    };

    const restart = () => {
        savedRef.current = false;
        setLevel(1);
        setCorrect(0);
        setWrong(0);
        setSessionTime(SESSION_TIME);
        setIsGameOver(false);
    };

    if (isGameOver) {
        return (
            <View className="flex-1 bg-background justify-center items-center p-6">
                <View className="bg-surfaceLight p-8 rounded-[32px] w-full max-w-sm items-center border-[4px] border-borderDark shadow-[8px_8px_0px_#0F1B3D]">
                    <Text className="text-borderDark text-3xl font-black mb-2 text-center">Session Complete</Text>
                    <Text className="text-textSecondary font-bold text-lg mb-8 uppercase tracking-widest">Time&apos;s Up!</Text>
                    <View className="flex-row gap-6 mb-8">
                        <View className="items-center bg-surface p-4 rounded-2xl border-2 border-borderDark min-w-[90px]">
                            <Text className="text-success font-black text-3xl">{correct}</Text>
                            <Text className="text-borderDark font-bold">Solved</Text>
                        </View>
                        <View className="items-center bg-surface p-4 rounded-2xl border-2 border-borderDark min-w-[90px]">
                            <Text className="text-danger font-black text-3xl">{wrong}</Text>
                            <Text className="text-borderDark font-bold">Missed</Text>
                        </View>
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

    return (
        <View className="flex-1 bg-background">
            <SafeAreaView className="flex-1">
                <View className="flex-row justify-between items-center px-6 py-4 mt-12">
                    <BackButton />
                    <View className="items-center bg-surface px-6 py-2 rounded-2xl border-[3px] border-borderDark">
                        <Text className="text-textSecondary font-bold text-xs uppercase tracking-widest">Level {level}</Text>
                        <Text className="text-borderDark font-black text-xl">Inductive</Text>
                    </View>
                    <View className="bg-accent px-4 py-2.5 rounded-2xl border-[3px] border-borderDark">
                        <Text className="text-borderDark font-black">{fmt(sessionTime)}</Text>
                    </View>
                </View>

                <View className="flex-1 items-center px-4 pt-4">
                    <View className="w-full max-w-[420px] mb-5 flex-row items-center justify-between bg-surfaceLight px-4 py-2 rounded-xl border-2 border-borderDark">
                        <Text className="font-bold text-borderDark uppercase tracking-widest text-xs">Tap the odd one out</Text>
                        <Text className={`font-black text-lg ${timeLeft <= 5 ? "text-danger" : "text-borderDark"}`}>{timeLeft}s</Text>
                    </View>

                    <View className="flex-row flex-wrap justify-center" style={{ gap: 12 }}>
                        {puzzle?.figures.map((fig, i) => {
                            const isOdd = puzzle.oddIndex === i;
                            const showRight = isAnswered && isOdd;
                            const showWrong = isAnswered && selected === i && !isOdd;
                            return (
                                <TouchableOpacity
                                    key={i}
                                    disabled={isAnswered}
                                    activeOpacity={0.8}
                                    onPress={() => handleSelect(i)}
                                    style={{ width: CARD_W, height: CARD_H }}
                                    className={`items-center justify-center rounded-2xl border-[3px] shadow-[3px_3px_0px_#0F1B3D] ${showRight ? "border-success bg-surface" : showWrong ? "border-danger bg-surface" : "border-borderDark bg-surfaceLight"}`}
                                >
                                    <FigureView fig={fig} width={CARD_W - 12} height={CARD_H - 12} />
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    {isAnswered && puzzle && (
                        <Text className="text-textSecondary font-bold text-center mt-6 px-4">{puzzle.rule}</Text>
                    )}
                </View>
            </SafeAreaView>
        </View>
    );
}
