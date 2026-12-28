import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "../../ui/ScreenHeader";
import { SnowBackdrop } from "../../ui/SnowBackdrop";
import { spacing } from "../../ui/theme";

type SubpageScreenProps = { title: string; overlay?: ReactNode; children: ReactNode };

export function SubpageScreen({ title, overlay, children }: SubpageScreenProps) {
  const router = useRouter();
  return (
    <View style={styles.root}>
      <SnowBackdrop />
      <SafeAreaView edges={["top", "bottom"]} style={styles.root}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ScreenHeader title={title} back={{ label: "Perfil", onPress: () => router.back() }} />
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
