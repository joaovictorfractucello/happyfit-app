import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { colors, fonts } from "../../ui/theme";

const ICONS = {
  camera:
    "M8.5 3h7l2 3H22v15H2V6h4.5zM12 8.5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 10.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6z",
  gallery:
    "M3 4h18v16H3zM6 16h12l-4-5.5-3 4-2-2.5zM8.5 7.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z",
  text: "M4 4h16v13H9l-5 4zM7 8v2h10V8zm0 4v2h7v-2z",
} as const;

export function CaptureOptions() {
  return (
    <View
      style={styles.block}
      accessible
      accessibilityLabel="Foto, galeria e descrição do prato chegam em breve"
    >
      <View style={styles.primary}>
        <Icon name="camera" size={26} />
        <Text style={styles.primaryLabel}>Tirar foto do prato</Text>
        <Text style={styles.soon}>Em breve</Text>
      </View>
      <View style={styles.row}>
        <View style={styles.secondary}>
          <Icon name="gallery" size={20} />
          <Text style={styles.secondaryLabel}>Galeria</Text>
        </View>
        <View style={styles.secondary}>
          <Icon name="text" size={20} />
          <Text style={styles.secondaryLabel}>Descrever</Text>
        </View>
      </View>
      <Text style={styles.caption}>A estimativa por foto e por texto chega na próxima etapa.</Text>
    </View>
  );
}

function Icon({ name, size }: { name: keyof typeof ICONS; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden>
      <Path d={ICONS[name]} fill={colors.textMuted} fillRule="evenodd" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  block: { gap: 8, opacity: 0.55 },
  primary: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.line,
  },
  primaryLabel: { flex: 1, fontFamily: fonts.bold, fontSize: 16, color: colors.textMuted },
  soon: {
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    fontFamily: fonts.bold,
    fontSize: 11,
    color: colors.textMuted,
    backgroundColor: colors.line,
  },
  row: { flexDirection: "row", gap: 8 },
  secondary: {
    flex: 1,
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.line,
  },
  secondaryLabel: { fontFamily: fonts.bold, fontSize: 14, color: colors.textMuted },
  caption: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textMuted,
    paddingHorizontal: 4,
  },
});
