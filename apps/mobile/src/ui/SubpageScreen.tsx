import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "./ScreenHeader";
import { SnowBackdrop } from "./SnowBackdrop";
import { spacing } from "./theme";

type SubpageScreenProps = {
  title: string;
  backLabel: string;
  overlay?: ReactNode;
  children: ReactNode;
};

export function SubpageScreen({ title, backLabel, overlay, children }: SubpageScreenProps) {
  const router = useRouter();
  return (
    <View style={styles.root}>
      <SnowBackdrop />
      <SafeAreaView edges={["top", "bottom"]} style={styles.root}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ScreenHeader title={title} back={{ label: backLabel, onPress: () => router.back() }} />
          {children}
        </ScrollView>
      </SafeAreaView>
      {overlay}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
});
