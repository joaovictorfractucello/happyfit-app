import {
  REMINDER_KINDS,
  dailyReminderText,
  type Reminder,
  type ReminderKind,
} from "@happyfit/shared";
import * as Notifications from "expo-notifications";

const CHANNEL_ID = "reminders";
const TEST_DELAY_SECONDS = 10;
const { DATE, TIME_INTERVAL } = Notifications.SchedulableTriggerInputTypes;

// Without a handler Android shows nothing while the app is on screen.
Notifications.setNotificationHandler(null);

let queue: Promise<unknown> = Promise.resolve();

// Two schedules at once would leave duplicated reminders behind.
function inOrder(task: () => Promise<void>): Promise<void> {
  const next = queue.then(task, task);
  queue = next;
  return next;
}

// Expo Go on Android rejects channel creation; Android then uses its fallback channel.
async function createChannel() {
  try {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Lembretes",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  } catch (error) {
    console.warn("Reminder channel unavailable", error);
  }
}

async function clearReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.dismissAllNotificationsAsync();
}

export const cancelReminders = () => inOrder(clearReminders);

export function replaceReminders(reminders: Reminder[]) {
  return inOrder(async () => {
    await createChannel();
    await clearReminders();
    for (const { kind, title, body, at } of reminders) {
      await Notifications.scheduleNotificationAsync({
        content: { title, body, data: { kind } },
        trigger: { type: DATE, date: at, channelId: CHANNEL_ID },
      });
    }
  });
}

export async function sendTestReminder(kind: ReminderKind) {
  await askNotificationPermission();
  await Notifications.scheduleNotificationAsync({
    content: { ...dailyReminderText(kind, new Date()), data: { kind } },
    trigger: { type: TIME_INTERVAL, seconds: TEST_DELAY_SECONDS, channelId: CHANNEL_ID },
  });
}

export const readNotificationPermission = () => Notifications.getPermissionsAsync();

// Android only shows the permission window after a channel exists.
export async function askNotificationPermission() {
  await createChannel();
  return Notifications.requestPermissionsAsync();
}

export function useTappedReminder(): ReminderKind | undefined {
  const response = Notifications.useLastNotificationResponse();
  const kind = response?.notification.request.content.data?.kind;
  return REMINDER_KINDS.find((known) => known === kind);
}

export const forgetTappedReminder = () => Notifications.clearLastNotificationResponse();
