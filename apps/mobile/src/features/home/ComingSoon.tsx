import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import coin from "../../../assets/coin/paw.webp";
import { Button } from "../../ui/Button";
import { SheetHeader } from "../../ui/SheetHeader";
import { useInk } from "../../ui/ink";
import { colors } from "../../ui/theme";
import { fonts, radius, spacing } from "../../ui/theme";
import { Glyph, type GlyphName } from "./HomeIcons";

const ART_SIZE = 96;

export type SoonTopic = "streak" | "coins";

type Topic = { glyph?: GlyphName; title: string; subtitle: string; facts: string[] };

const TOPICS: Record<SoonTopic, Topic> = {
  streak: {
    glyph: "flame",
    title: "Sequência diária",
    subtitle: "Abra o app em dias seguidos e ganhe recompensas.",
    facts: [
      "Os prêmios crescem com a sequência: XP, moedas, ovos e baús.",
      "Perdeu um dia? Vai dar para recuperar, até 3 vezes por mês.",
    ],
  },
  coins: {
    title: "Moedas",
    subtitle: "O dinheiro do jogo, que você ganha usando o app.",
    facts: [
      "Vêm ao subir o nível do pinguim e na sequência diária.",
      "Compram ovos, que chocam novas espécies de pinguim.",
    ],
  },
};

type ComingSoonProps = { topic: SoonTopic; onClose: () => void };

export function ComingSoon({ topic, onClose }: ComingSoonProps) {
  const ink = useInk();
  const { glyph, title, subtitle, facts } = TOPICS[topic];
  return (
    <View style={styles.root}>
      <View style={styles.art}>
        {glyph ? (
          <Glyph name={glyph} color={colors.food} size={ART_SIZE} />
        ) : (
          <Image source={coin} style={styles.coin} />
        )}
        <Text style={[styles.soon, { backgroundColor: ink.field, color: ink.accent }]}>
          Em breve
        </Text>
      </View>
      <SheetHeader title={title} subtitle={subtitle} />
      <View style={styles.facts}>
        {facts.map((fact) => (
          <View key={fact} style={styles.fact}>
            <View style={[styles.bullet, { backgroundColor: ink.accent }]} />
            <Text style={[styles.factText, { color: ink.text }]}>{fact}</Text>
          </View>
        ))}
      </View>
      <Button label="Entendi" onPress={onClose} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.md },
  art: { alignItems: "center", gap: 12 },
  coin: { width: ART_SIZE, height: ART_SIZE },
  soon: {
    overflow: "hidden",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
    fontFamily: fonts.bold,
    fontSize: 14,
  },
  facts: { gap: 12, paddingBottom: spacing.sm },
  fact: { flexDirection: "row", gap: 12 },
  bullet: { width: 6, height: 6, marginTop: 8, borderRadius: radius.pill },
  factText: { flex: 1, fontFamily: fonts.medium, fontSize: 15, lineHeight: 22 },
});
