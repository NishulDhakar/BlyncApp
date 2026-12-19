import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Linking, Platform, SafeAreaView, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { authClient } from "../lib/auth-client";
import { PRIVACY_URL, TERMS_URL } from "../lib/config";
import { BackButton } from "../shared/components/BackButton";
import { Field } from "../shared/components/Field";

type Mode = "signin" | "signup";

export default function LoginScreen() {
    const router = useRouter();
    const [mode, setMode] = useState<Mode>("signin");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState<null | "google" | "email">(null);
    const [error, setError] = useState<string | null>(null);

    const done = () => (router.canGoBack() ? router.back() : router.replace("/"));

    const signInWithGoogle = async () => {
        setError(null);
        setBusy("google");
        try {
            const res = await authClient.signIn.social({ provider: "google", callbackURL: "/" });
            if (res?.error) setError(res.error.message || "Google sign-in failed. Please try again.");
            else done();
        } catch {
            setError("Google sign-in was cancelled or failed.");
        } finally {
            setBusy(null);
        }
    };

    const submitEmail = async () => {
        setError(null);
        if (!email.trim() || !password) return setError("Enter your email and password.");
        if (mode === "signup" && !name.trim()) return setError("Enter your name.");
        if (mode === "signup" && password.length < 6) return setError("Password must be at least 6 characters.");
        setBusy("email");
        try {
            const res =
                mode === "signup"
                    ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
                    : await authClient.signIn.email({ email: email.trim(), password });
            if (res.error) setError(res.error.message || "Something went wrong. Please try again.");
            else done();
        } catch {
            setError("Network error. Check your connection and try again.");
        } finally {
            setBusy(null);
        }
    };

    return (
        <View className="flex-1 bg-background">
            <StatusBar style="dark" />
            <SafeAreaView className="flex-1">
                <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
                    <ScrollView className="flex-1 px-6" keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
                        <View className="mt-10 mb-6"><BackButton /></View>

                        <Text className="text-4xl font-black text-borderDark mb-2">
                            {mode === "signin" ? "Welcome back" : "Create account"}
                        </Text>
                        <Text className="text-textSecondary font-bold mb-8">
                            One Blync account for the app and gamifiedaptitude.com. Save scores and join the leaderboard.
                        </Text>

                        <TouchableOpacity
                            disabled={busy !== null}
                            onPress={signInWithGoogle}
                            className="flex-row items-center justify-center bg-surfaceLight border-[3px] border-borderDark rounded-2xl py-4 mb-6 shadow-[4px_4px_0px_#0F1B3D]"
                        >
                            {busy === "google" ? <ActivityIndicator color="#0F1B3D" /> : (
                                <>
                                    <MaterialCommunityIcons name="google" size={22} color="#0F1B3D" />
                                    <Text className="text-borderDark font-black text-base ml-3">Continue with Google</Text>
                                </>
                            )}
                        </TouchableOpacity>

                        <Text className="text-textSecondary font-bold text-center mb-6 uppercase tracking-widest text-xs">or use email</Text>

                        {mode === "signup" && <Field label="Name" value={name} onChangeText={setName} autoCapitalize="words" autoComplete="name" />}
                        <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" />
                        <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete={mode === "signup" ? "new-password" : "current-password"} />

                        {error && <Text className="text-danger font-bold mb-4">{error}</Text>}

                        <TouchableOpacity
                            disabled={busy !== null}
                            onPress={submitEmail}
                            className="bg-accent border-[3px] border-borderDark rounded-2xl py-4 items-center shadow-[4px_4px_0px_#0F1B3D]"
                        >
                            {busy === "email" ? <ActivityIndicator color="#0F1B3D" /> : (
                                <Text className="text-borderDark font-black text-base">{mode === "signin" ? "Sign in" : "Create account"}</Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity className="mt-6 items-center" onPress={() => { setError(null); setMode(mode === "signin" ? "signup" : "signin"); }}>
                            <Text className="text-borderDark font-bold">
                                {mode === "signin" ? "New to Blync? Create an account" : "Already have an account? Sign in"}
                            </Text>
                        </TouchableOpacity>

                        <Text className="text-textSecondary text-xs text-center mt-8 leading-5">
                            By continuing you agree to our{" "}
                            <Text className="underline" onPress={() => Linking.openURL(TERMS_URL)}>Terms</Text> and{" "}
                            <Text className="underline" onPress={() => Linking.openURL(PRIVACY_URL)}>Privacy Policy</Text>.
                        </Text>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
}
