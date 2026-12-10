import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Linking, SafeAreaView, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { fetchIsPro } from "../lib/api";
import { authClient } from "../lib/auth-client";
import { DELETE_ACCOUNT_URL, PRIVACY_URL, SUPPORT_EMAIL, TERMS_URL } from "../lib/config";
import { BackButton } from "../shared/components/BackButton";

function Row({ label, onPress, danger }: { label: string; onPress: () => void; danger?: boolean }) {
    return (
        <TouchableOpacity onPress={onPress} className="bg-surfaceLight border-[3px] border-borderDark rounded-2xl px-5 py-4 mb-3">
            <Text className={`font-black text-base ${danger ? "text-danger" : "text-borderDark"}`}>{label}</Text>
        </TouchableOpacity>
    );
}

export default function AccountScreen() {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();
    const [isPro, setIsPro] = useState<boolean | null>(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (session) fetchIsPro().then(setIsPro);
    }, [session]);

    const signOut = async () => {
        await authClient.signOut();
        router.replace("/");
    };

    const confirmDelete = () =>
        Alert.alert(
            "Delete account?",
            "This permanently deletes your Blync account, scores and streaks on the app and website. This cannot be undone. If you have a Pro subscription, cancel it on the website first.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        setBusy(true);
                        try {
                            const res = await authClient.deleteUser();
                            if (res?.error) {
                                const expired = /fresh|expired|session/i.test(res.error.message || "");
                                Alert.alert(
                                    expired ? "Please sign in again" : "Could not delete account",
                                    expired
                                        ? "For your security, sign out, sign back in, then delete your account again."
                                        : res.error.message || `Try again, or email ${SUPPORT_EMAIL}.`
                                );
                            } else {
                                await authClient.signOut().catch(() => { });
                                Alert.alert("Account deleted", "Your account and data have been removed.");
                                router.replace("/");
                            }
                        } catch {
                            Alert.alert("Network error", "Check your connection and try again.");
                        } finally {
                            setBusy(false);
                        }
                    },
                },
            ]
        );

    return (
        <View className="flex-1 bg-background">
            <StatusBar style="dark" />
            <SafeAreaView className="flex-1">
                <View className="flex-row items-center px-6 py-4 mt-8">
                    <BackButton />
                    <Text className="text-3xl font-black text-borderDark ml-6">Account</Text>
                </View>
                <ScrollView className="flex-1 px-6" contentContainerStyle={{ paddingBottom: 40 }}>
                    {isPending ? (
                        <ActivityIndicator color="#0F1B3D" className="mt-10" />
                    ) : session ? (
                        <>
                            <View className="bg-accent border-[3px] border-borderDark rounded-3xl p-6 mb-6 shadow-[4px_4px_0px_#0F1B3D]">
                                <Text className="text-borderDark font-black text-2xl">{session.user.name || "Blync player"}</Text>
                                <Text className="text-borderDark font-bold mt-1">{session.user.email}</Text>
                                <View className="self-start mt-4 bg-surfaceLight border-2 border-borderDark rounded-xl px-3 py-1">
                                    <Text className="text-borderDark font-black text-xs uppercase tracking-widest">
                                        {isPro === null ? "Checking plan" : isPro ? "Pro" : "Free plan"}
                                    </Text>
                                </View>
                            </View>
                                            <Row label="Sign out" onPress={signOut} />
                        </>
                    ) : (
                        <>
                            <Text className="text-textSecondary font-bold mb-4">Sign in to save your scores and join the leaderboard.</Text>
                            <Row label="Sign in or create account" onPress={() => router.push("/login")} />
                        </>
                    )}

                    <Text className="text-textSecondary font-bold text-xs uppercase tracking-widest mt-6 mb-3">About</Text>
                    <Row label="Privacy Policy" onPress={() => Linking.openURL(PRIVACY_URL)} />
                    <Row label="Terms of Service" onPress={() => Linking.openURL(TERMS_URL)} />
                    <Row label="Contact support" onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)} />

                    {session && (
                        <>
                            <Text className="text-textSecondary font-bold text-xs uppercase tracking-widest mt-6 mb-3">Danger zone</Text>
                            <Row label={busy ? "Deleting..." : "Delete account"} danger onPress={busy ? () => { } : confirmDelete} />
                            <Text className="text-textSecondary text-xs" onPress={() => Linking.openURL(DELETE_ACCOUNT_URL)}>
                                Deletion help: {DELETE_ACCOUNT_URL}
                            </Text>
                        </>
                    )}
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
