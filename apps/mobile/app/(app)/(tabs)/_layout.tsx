import { Tabs } from "expo-router/tabs";
import { TabBar } from "../../../src/ui/TabBar";
import { colors } from "../../../src/ui/theme";

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      <Tabs.Screen name="index" options={{ title: "Início" }} />
      <Tabs.Screen name="register" options={{ title: "Registrar" }} />
      <Tabs.Screen name="progress" options={{ title: "Evolução" }} />
      <Tabs.Screen name="profile" options={{ title: "Perfil" }} />
    </Tabs>
  );
}
