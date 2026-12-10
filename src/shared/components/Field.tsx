import React from "react";
import { Text, TextInput, TextInputProps, View } from "react-native";

export function Field({ label, ...props }: TextInputProps & { label: string }) {
    return (
        <View className="mb-4">
            <Text className="text-borderDark font-bold text-xs uppercase tracking-widest mb-2">{label}</Text>
            <TextInput
                placeholderTextColor="#8A94AD"
                autoCapitalize="none"
                className="bg-surfaceLight border-[3px] border-borderDark rounded-2xl px-4 py-3 text-borderDark text-base"
                {...props}
            />
        </View>
    );
}
