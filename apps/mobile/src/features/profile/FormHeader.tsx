import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import { BACK_BUTTON_EDGE, BackButton } from "../../ui/IconButton";
import { spacing } from "../../ui/theme";
import { AuthHeader } from "../auth/AuthHeader";

type FormHeaderProps = { title: string; subtitle?: string; backLabel?: string };

export function FormHeader({ title, subtitle, backLabel }: FormHeaderProps) {
  const router = useRouter();
  return (
    <View style={styles.header}>
      <View style={styles.back}>
        <BackButton label={backLabel} onPress={() => router.back()} />
      </View>
      <AuthHeader title={title} subtitle={subtitle} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: 8 },
  back: {
    marginTop: BACK_BUTTON_EDGE - spacing.lg,
    marginLeft: BACK_BUTTON_EDGE - spacing.lg,
  },
});
