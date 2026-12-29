import { Alert, Linking } from "react-native";
import { DOWNLOAD_URL } from "../../lib/config";

export function openDownload() {
  Linking.openURL(DOWNLOAD_URL).catch(() =>
    Alert.alert("Não deu para abrir o navegador", `Baixe em ${DOWNLOAD_URL}`),
  );
}
