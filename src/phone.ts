/**
 * Everything that talks to the phone itself. The rest of the app is an ordinary web page.
 *
 * How a reminder works: we hand Android a time and a text, and Android's own alarm clock
 * (AlarmManager) keeps them. Our app does not need to be running when the time comes.
 * After a reboot Android forgets its alarms, so the plugin sets them again once the phone
 * has been unlocked, provided the phone's autostart setting allows it.
 */
import { App as NativeApp } from '@capacitor/app';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';
import { t } from './i18n';

/** Our own small plugin: android/app/src/main/java/app/notiz/diary/PhoneSettingsPlugin.java */
const PhoneSettings = registerPlugin<{
  open(options: { screen: 'autostart' | 'battery' | 'notifications' }): Promise<void>;
}>('PhoneSettings');

/** Android groups notifications into "channels"; the user can mute each one in settings. */
const CHANNEL = 'reminders';
/** Smaller ids belong to the reminder test screen, which sync() leaves alone. */
const FIRST_ID = 1000;

export interface Reminder {
  /** Scheduling the same id again replaces the earlier reminder. */
  id: number;
  title: string;
  body: string;
  at: Date;
  /** Number for the app icon. The launcher decides whether to show it. */
  badge?: number;
}

/** What was already handed to Android since the app started, to send only changes. */
const sent = new Map<number, string>();
let syncing = Promise.resolve();

export const phone = {
  isNative: Capacitor.isNativePlatform(),

  /** Shows the system "allow notifications?" dialog. After two refusals only the settings help. */
  async allow() {
    const { display } = await LocalNotifications.requestPermissions();
    if (display !== 'granted' && phone.isNative) await PhoneSettings.open({ screen: 'notifications' });
  },

  /** A short buzz under the finger, like a key press. */
  buzz() {
    navigator.vibrate?.(18);
  },

  async allowExact() {
    await LocalNotifications.changeExactNotificationSetting();
  },

  async openSettings(screen: 'autostart' | 'battery') {
    await PhoneSettings.open({ screen });
  },

  async schedule(reminders: Reminder[]) {
    if (reminders.length === 0) return;
    // importance 4 = sound plus a banner on top of the screen
    await LocalNotifications.createChannel({ id: CHANNEL, name: t.channel, importance: 4, vibration: true });
    await LocalNotifications.schedule({
      notifications: reminders.map(({ at, ...n }) => ({
        // Lets a text longer than one line unfold.
        ...(n.body && { largeBody: n.body }),
        ...n,
        channelId: CHANNEL,
        // allowWhileIdle: fire even when the phone is in deep sleep
        schedule: { at, allowWhileIdle: true },
      })),
    });
  },

  /** Makes the waiting reminders exactly these: adds, replaces and cancels as needed. */
  sync(reminders: Reminder[]): Promise<void> {
    const run = async () => {
      const wanted = new Set(reminders.map((r) => r.id));
      const { notifications } = await LocalNotifications.getPending();
      const stale = notifications.filter((n) => n.id >= FIRST_ID && !wanted.has(n.id)).map(({ id }) => ({ id }));
      if (stale.length > 0) await LocalNotifications.cancel({ notifications: stale });
      for (const { id } of stale) sent.delete(id);

      const changed = reminders.filter((r) => sent.get(r.id) !== JSON.stringify(r));
      await phone.schedule(changed);
      for (const r of changed) sent.set(r.id, JSON.stringify(r));
    };
    const result = syncing.then(run);
    syncing = result.catch(() => undefined);
    return result;
  },

  async clear() {
    await LocalNotifications.cancelAll();
    sent.clear();
  },

  async permissions() {
    const [permission, exact] = await Promise.all([
      LocalNotifications.checkPermissions(),
      LocalNotifications.checkExactNotificationSetting().catch(() => ({ exact_alarm: 'granted' })),
    ]);
    return { notifications: permission.display === 'granted', exact: exact.exact_alarm === 'granted' };
  },

  async status() {
    const [permissions, pending] = await Promise.all([phone.permissions(), LocalNotifications.getPending()]);
    return { ...permissions, pending: pending.notifications.sort((a, b) => a.id - b.id) };
  },

  /** Offers the file through the system "Share" menu. Returns false when the menu was dismissed. */
  async shareFile(name: string, text: string): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      link.download = name;
      link.click();
      return true;
    }
    const { uri } = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 });
    try {
      await Share.share({ title: name, files: [uri] });
      return true;
    } catch (e) {
      if (e instanceof Error && /cancel/i.test(e.message)) return false;
      throw e;
    }
  },

  /** `handle` returns false when Back should leave the app. */
  onBack(handle: () => boolean) {
    if (!Capacitor.isNativePlatform()) return () => undefined;
    const listener = NativeApp.addListener('backButton', () => {
      if (!handle()) void NativeApp.minimizeApp();
    });
    return () => void listener.then((l) => l.remove());
  },
};
