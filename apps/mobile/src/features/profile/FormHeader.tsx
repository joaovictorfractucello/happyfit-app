import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import { BackButton } from "../../ui/IconButton";
import { AuthHeader } from "../auth/AuthHeader";

export function FormHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const router = useRouter();
  return (
    <View style={styles.header}>
      <View style={styles.back}>
        <BackButton onPress={() => router.back()} />
      </View>
      <AuthHeader title={title} subtitle={subtitle} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: 8 },
  back: { marginLeft: -10, alignSelf: "flex-start" },
});
