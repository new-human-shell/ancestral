package org.rootenterprise.ancestral;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import android.os.Build;
import java.util.ArrayList;

/** The PackageManager is the source of truth, including after an APK update. */
final class LauncherIcons {
    private static final int COUNT = 12;
    private static final int FLAGS = PackageManager.DONT_KILL_APP;

    private static ComponentName alias(Context context, int i) {
        String pkg = context.getPackageName();
        return new ComponentName(pkg, pkg + ".Launcher" + i);
    }

    private static boolean enabled(Context context, int i) {
        int state = context.getPackageManager().getComponentEnabledSetting(alias(context, i));
        return state == PackageManager.COMPONENT_ENABLED_STATE_ENABLED
            || (state == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT && i == 0);
    }

    private static int mask(Context context) {
        int result = 0;
        for (int i = 0; i < COUNT; i++) if (enabled(context, i)) result |= 1 << i;
        return result;
    }

    static synchronized int current(Context context) {
        try {
            int active = mask(context);
            int index = active == 0 ? 0 : Integer.numberOfTrailingZeros(active);
            // Recover a legacy switch interrupted between enable and disable.
            if (active != (1 << index)) select(context, index);
            return index;
        } catch (RuntimeException unavailable) {
            return 0;
        }
    }

    // Return to manifest defaults whenever possible. Only Launcher0 starts enabled.
    private static int state(int i, boolean enabled) {
        if (i == 0) return enabled ? PackageManager.COMPONENT_ENABLED_STATE_DEFAULT
                                   : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
        return enabled ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                       : PackageManager.COMPONENT_ENABLED_STATE_DEFAULT;
    }

    static synchronized boolean select(Context context, int index) {
        if (index < 0 || index >= COUNT) return false;
        try {
            int before = mask(context), desired = 1 << index;
            if (before == desired) return true;
            if (Build.VERSION.SDK_INT >= 33) {
                Api33.apply(context, before ^ desired, index);
            } else {
                // Before API 33 there is no atomic switch. Verify the new launcher
                // before retiring any old one, even on devices that ignore a write.
                PackageManager manager = context.getPackageManager();
                boolean added = (before & desired) == 0;
                if (added) {
                    manager.setComponentEnabledSetting(alias(context, index), state(index, true), FLAGS);
                    if (!enabled(context, index)) return false;
                }
                try {
                    for (int i = 0; i < COUNT; i++) {
                        if (i != index && (before & (1 << i)) != 0)
                            manager.setComponentEnabledSetting(alias(context, i), state(i, false), FLAGS);
                    }
                } finally {
                    // If an OEM kept the old alias, avoid leaving a duplicate.
                    if (added && (mask(context) & before) != 0)
                        manager.setComponentEnabledSetting(alias(context, index), state(index, false), FLAGS);
                }
            }
            return mask(context) == desired;
        } catch (RuntimeException unavailable) {
            return false;
        }
    }

    // Isolate API 33 references so older phones never load this class.
    private static class Api33 {
        static void apply(Context context, int changed, int selected) {
            ArrayList<PackageManager.ComponentEnabledSetting> batch = new ArrayList<>();
            for (int i = 0; i < COUNT; i++) {
                if ((changed & (1 << i)) != 0)
                    batch.add(new PackageManager.ComponentEnabledSetting(alias(context, i), state(i, i == selected), FLAGS));
            }
            context.getPackageManager().setComponentEnabledSettings(batch);
        }
    }
}
