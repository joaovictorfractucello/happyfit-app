import { StyleSheet, View } from "react-native";
import { Button } from "../../ui/Button";
import { SheetHeader } from "../../ui/SheetHeader";
import { spacing } from "../../ui/theme";
import { FormError } from "../auth/AuthHeader";
import { DescriptionInput } from "./DescriptionInput";

type DescribeFormProps = {
  description: string;
  problem: string | null;
  onDescribe: (text: string) => void;
  onAnalyze: () => void;
  onTypeValues: () => void;
};

export function DescribeForm({
  description,
  problem,
  onDescribe,
  onAnalyze,
  onTypeValues,
}: DescribeFormProps) {
  return (
    <View style={styles.form}>
      <SheetHeader
        title="Escreva o prato"
        subtitle="Com quantidades, a estimativa fica mais certa."
      />
      <DescriptionInput
        label="O que você comeu?"
        placeholder="Ex.: 1 pão francês, 2 ovos mexidos e café com leite"
        value={description}
        onChangeText={onDescribe}
      />
      <FormError message={problem} />
      <View>
        <Button label="Calcular com IA" onPress={onAnalyze} />
        <Button label="Digitar os valores" variant="ghost" onPress={onTypeValues} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.md } });
