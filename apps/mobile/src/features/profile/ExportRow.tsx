import { describeError } from "../auth/auth-api";
import { SettingRow } from "../../ui/SettingRow";
import { useSaveMyData } from "./data-export";

export function ExportRow() {
  const saveMyData = useSaveMyData();

  function describe(): string {
    if (saveMyData.isPending) return "Preparando o arquivo...";
    if (saveMyData.isError) return describeError(saveMyData.error);
    if (saveMyData.data) return `Salvo como ${saveMyData.data}`;
    return "Um arquivo com tudo, na pasta que você escolher";
  }

  return (
    <SettingRow
      label="Baixar meus dados"
      description={describe()}
      busy={saveMyData.isPending}
      onPress={() => saveMyData.mutate()}
    />
  );
}
