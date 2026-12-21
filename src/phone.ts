/**
 * Everything that talks to the phone itself. The rest of the app is an ordinary web page.
 *
 * How a reminder works: we hand Android a time and a text, and Android's own alarm clock
 * (AlarmManager) keeps them. Our app does not need to be running when the time comes.
 * After a reboot Android forgets its alarms, so the plugin sets them again on startup.
 */
import { LocalNotifications } from '@capacitor/local-notifications';
import { t } from './i18n';

/** Android groups notifications into "channels"; the user can mute each one in settings. */
const CHANNEL = 'reminders';

export interface Reminder {
  /** Scheduling the same id again replaces the earlier reminder. */
  id: number;
  title: string;
  body: string;
  at: Date;
  /** Number for the app icon. The launcher decides whether to show it. */
  badge?: number;
}

export const phone = {
  /** Shows the system "allow notifications?" dialog. */
  async allow() {
    await LocalNotifications.requestPermissions();
  },

  async schedule(reminders: Reminder[]) {
    // importance 4 = sound plus a banner on top of the screen
    await LocalNotifications.createChannel({ id: CHANNEL, name: t.channel, importance: 4, vibration: true });
    await LocalNotifications.schedule({
      notifications: reminders.map(({ at, ...n }) => ({
        ...n,
        channelId: CHANNEL,
        // allowWhileIdle: fire even when the phone is in deep sleep
        schedule: { at, allowWhileIdle: true },
      })),
    });
  },

  async clear() {
    await LocalNotifications.cancelAll();
  },

  async status() {
    const [permission, exact, pending] = await Promise.all([
      LocalNotifications.checkPermissions(),
      LocalNotifications.checkExactNotificationSetting(),
      LocalNotifications.getPending(),
    ]);
    return {
      notifications: permission.display === 'granted',
      exact: exact.exact_alarm === 'granted',
      pending: pending.notifications.sort((a, b) => a.id - b.id),
    };
  },
};
