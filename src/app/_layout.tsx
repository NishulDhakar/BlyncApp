import { SpaceGrotesk_500Medium, SpaceGrotesk_700Bold, useFonts } from "@expo-google-fonts/space-grotesk";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { Text, TextInput } from "react-native";
import "../../global.css";
import { AudioProvider } from "../providers/AudioProvider";

SplashScreen.preventAutoHideAsync().catch(() => { });

// Brand font: Space Grotesk everywhere unless a component sets its own family.
const TextAny = Text as any;
const InputAny = TextInput as any;
TextAny.defaultProps = { ...TextAny.defaultProps, style: [{ fontFamily: "SpaceGrotesk_700Bold" }] };
InputAny.defaultProps = { ...InputAny.defaultProps, style: [{ fontFamily: "SpaceGrotesk_500Medium" }] };

export default function RootLayout() {
  const [loaded, error] = useFonts({ SpaceGrotesk_500Medium, SpaceGrotesk_700Bold });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync().catch(() => { });
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <AudioProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </AudioProvider>
  );
}
