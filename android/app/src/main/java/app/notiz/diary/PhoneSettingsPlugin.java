package app.notiz.diary;

import android.content.ComponentName;
import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;

/**
 * Opens settings pages of the phone that decide whether reminders survive in the background.
 * Android has no common address for "autostart", every maker hides it in an app of its own,
 * so we try the known ones and fall back to the ordinary "App info" page.
 */
@CapacitorPlugin(name = "PhoneSettings")
public class PhoneSettingsPlugin extends Plugin {

    @PluginMethod
    public void open(PluginCall call) {
        String app = getContext().getPackageName();
        List<Intent> pages = new ArrayList<>();
        switch (call.getString("screen", "")) {
            case "autostart":
                // Xiaomi, Redmi, POCO
                pages.add(page("com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"));
                // Realme, OPPO
                pages.add(page("com.coloros.safecenter", "com.coloros.safecenter.startupapp.StartupAppListActivity"));
                break;
            case "battery":
                pages.add(
                    page("com.miui.powerkeeper", "com.miui.powerkeeper.ui.HiddenAppsConfigActivity")
                        .putExtra("package_name", app)
                        .putExtra("package_label", getContext().getString(R.string.app_name))
                );
                break;
            case "notifications":
                pages.add(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, app));
                break;
            default:
                call.reject("Unknown screen");
                return;
        }
        pages.add(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", app, null)));

        for (Intent intent : pages) {
            try {
                getActivity().startActivity(intent);
                call.resolve();
                return;
            } catch (RuntimeException notOnThisPhone) {
                // The page is missing or closed to other apps: try the next one.
            }
        }
        call.reject("No settings page opened");
    }

    private static Intent page(String app, String screen) {
        return new Intent().setComponent(new ComponentName(app, screen));
    }
}
