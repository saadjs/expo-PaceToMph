import { Stack } from "expo-router";
import { Text, useColorScheme, useWindowDimensions } from "react-native";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { fontScale: rawFontScale } = useWindowDimensions();
  const fontScale = rawFontScale || 1;

  const backgroundColor = isDark ? "#050505" : "#f6f6f6";
  const tintColor = isDark ? "#f7f7f7" : "#111111";

  return (
    <Stack
      screenOptions={{
        headerTintColor: tintColor,
        headerTitle: () => (
          <Text
            allowFontScaling
            style={{
              color: tintColor,
              fontSize: 20 * fontScale,
              fontWeight: "700",
            }}
          >
            🏃 Run the Numbers
          </Text>
        ),
        headerStyle: {
          backgroundColor,
        },
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor,
        },
      }}
    />
  );
}
