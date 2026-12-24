import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../../ui/theme";
import { Stroke } from "../home/HomeIcons";
import { describeDay } from "./format";
import { useSelectedDay } from "./selected-day";

export function DayHeader({ title }: { title: string }) {
  const { date, today, goBack, goForward } = useSelectedDay();
  const label = describeDay(date, today);

  return (
    <View style={styles.header}>
      <View style={styles.text}>
        <Text style={[styles.date, date !== today && styles.pastDate]}>
          {label.title} · {label.subtitle}
        </Text>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
      </View>
      <DayButton direction="previous" onPress={goBack} />
      <DayButton direction="next" onPress={goForward} />
    </View>
  );
}

function DayButton({
  direction,
  onPress,
}: {
  direction: "previous" | "next";
  onPress?: () => void;
}) {
  const disabled = !onPress;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={direction === "previous" ? "Dia anterior" : "Próximo dia"}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.button,
        disabled && styles.buttonDisabled,
        pressed && styles.pressed,
      ]}
    >
      <Stroke name={direction} color={colors.text} size={20} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 4 },
  text: { flex: 1, gap: 2 },
  date: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted },
  pastDate: { color: colors.brand, fontFamily: fonts.semiBold },
  title: { fontFamily: fonts.extraBold, fontSize: 28, color: colors.text, letterSpacing: -0.8 },
  button: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  buttonDisabled: { opacity: 0.25 },
  pressed: { opacity: 0.6 },
});
