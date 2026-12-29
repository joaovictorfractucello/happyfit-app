import { TopTabs } from "expo-router/js-top-tabs";
import { ReminderOffer } from "../../../src/features/reminders/ReminderOffer";
import { useReminderSync } from "../../../src/features/reminders/useReminderSync";
import { useReminderTap } from "../../../src/features/reminders/useReminderTap";
import { UpdateNotice } from "../../../src/features/version/UpdateNotice";
import { TabBar } from "../../../src/ui/TabBar";
import { colors } from "../../../src/ui/theme";

export default function TabsLayout() {
  useReminderSync();
  useReminderTap();

  return (
    <>
      <TopTabs
        tabBarPosition="bottom"
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{ sceneStyle: { backgroundColor: colors.background } }}
      >
        <TopTabs.Screen name="index" options={{ title: "Início" }} />
        <TopTabs.Screen name="training" options={{ title: "Treino" }} />
        <TopTabs.Screen name="register" options={{ title: "Registrar" }} />
        <TopTabs.Screen name="progress" options={{ title: "Evolução" }} />
        <TopTabs.Screen name="collection" options={{ title: "Coleção" }} />
      </TopTabs>
      <ReminderOffer />
      <UpdateNotice />
    </>
  );
}
