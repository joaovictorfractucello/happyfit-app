import { StyleSheet, Text, View } from "react-native";
import { Button } from "../../ui/Button";
import { SheetHeader } from "../../ui/SheetHeader";
import { useInk } from "../../ui/ink";
import { fonts, radius, spacing } from "../../ui/theme";
import { FormError } from "../auth/AuthHeader";

const FACTS = [
  "A foto ou o texto do prato vai para o Google Gemini, fora do Brasil. Seu nome e e-mail não vão junto.",
  "Usamos a versão gratuita: o Google pode usar o que você enviar para melhorar os produtos dele, e pessoas podem ler.",
  "Não fotografe rostos, documentos nem nada pessoal.",
  "O HappyFit não guarda a foto.",
];

type AiNoticeProps = {
  problem: string | null;
  accepting: boolean;
  onAccept: () => void;
  onTypeValues: () => void;
};

export function AiNotice({ problem, accepting, onAccept, onTypeValues }: AiNoticeProps) {
  const ink = useInk();
  return (
    <View style={styles.notice}>
      <SheetHeader
        title="Antes de usar a IA"
        subtitle="Você só precisa responder uma vez, e pode usar o app sem ela."
      />
      <View style={styles.facts}>
        {FACTS.map((fact) => (
          <View key={fact} style={styles.fact}>
            <View style={[styles.bullet, { backgroundColor: ink.accent }]} />
            <Text style={[styles.factText, { color: ink.text }]}>{fact}</Text>
          </View>
        ))}
      </View>
      <FormError message={problem} />
      <View>
        <Button label="Concordo, analisar" onPress={onAccept} loading={accepting} />
        <Button label="Prefiro digitar os valores" variant="ghost" onPress={onTypeValues} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: { gap: spacing.md },
  facts: { gap: 12 },
  fact: { flexDirection: "row", gap: 12 },
  bullet: { width: 6, height: 6, marginTop: 8, borderRadius: radius.pill },
  factText: { flex: 1, fontFamily: fonts.medium, fontSize: 15, lineHeight: 22 },
});
