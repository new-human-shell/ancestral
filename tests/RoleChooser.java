package org.rootenterprise.ancestral.uitest;

import android.app.Activity;
import android.app.Instrumentation;
import android.app.UiAutomation;
import android.accessibilityservice.AccessibilityServiceInfo;
import android.graphics.Rect;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.InputDevice;
import android.view.MotionEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.accessibility.AccessibilityWindowInfo;
import java.util.ArrayDeque;
import java.util.Locale;

/** Inspect native system windows directly. The game and role chooser run in their regular processes. */
public final class RoleChooser extends Instrumentation {
    @Override public void onCreate(Bundle options) { super.onCreate(options); start(); }

    private boolean choose(UiAutomation ui, boolean confirmation) {
        long limit = SystemClock.uptimeMillis() + 4500;
        do {
            ArrayDeque<AccessibilityNodeInfo> nodes = new ArrayDeque<>();
            for (AccessibilityWindowInfo window : ui.getWindows()) {
                AccessibilityNodeInfo root = window.getRoot();
                if (root != null) nodes.add(root);
            }
            AccessibilityNodeInfo active = ui.getRootInActiveWindow();
            if (active != null) nodes.add(active);
            while (!nodes.isEmpty()) {
                AccessibilityNodeInfo node = nodes.removeFirst();
                String app = String.valueOf(node.getPackageName());
                if (!app.equals("com.google.android.permissioncontroller") && !app.equals("com.android.permissioncontroller"))
                    continue;
                String label = String.valueOf(node.getText()).toLowerCase(Locale.ROOT).trim();
                boolean matches = confirmation ? label.equals("set as default") || label.equals("allow") || label.equals("ok") : label.equals("ancestral");
                if (matches && node.isEnabled() && node.isVisibleToUser()) {
                    Rect box = new Rect();
                    node.getBoundsInScreen(box);
                    if (!box.isEmpty()) {
                        long down = SystemClock.uptimeMillis();
                        for (int action : new int[]{MotionEvent.ACTION_DOWN,MotionEvent.ACTION_UP}) {
                            MotionEvent tap = MotionEvent.obtain(down,SystemClock.uptimeMillis(),action,box.centerX(),box.centerY(),0);
                            tap.setSource(InputDevice.SOURCE_TOUCHSCREEN);
                            ui.injectInputEvent(tap, true);
                            tap.recycle();
                        }
                        return true;
                    }
                }
                for (int i = 0; i < node.getChildCount(); i++) {
                    AccessibilityNodeInfo child = node.getChild(i);
                    if (child != null) nodes.add(child);
                }
            }
            SystemClock.sleep(200);
        } while (SystemClock.uptimeMillis() < limit);
        return false;
    }

    @Override public void onStart() {
        Bundle result = new Bundle();
        try {
            UiAutomation ui = getUiAutomation();
            AccessibilityServiceInfo service = ui.getServiceInfo();
            service.flags |= AccessibilityServiceInfo.FLAG_RETRIEVE_INTERACTIVE_WINDOWS | AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS;
            ui.setServiceInfo(service);
            boolean selected = choose(ui, false);
            result.putString("stage", selected && choose(ui, true) ? "confirmed" : selected ? "selected" : "unavailable");
        } catch (RuntimeException e) { result.putString("stage", "unavailable"); }
        finish(Activity.RESULT_OK, result);
    }
}
