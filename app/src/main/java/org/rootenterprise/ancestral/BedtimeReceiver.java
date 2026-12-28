package org.rootenterprise.ancestral;

import android.Manifest;
import android.app.Activity;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import java.util.Calendar;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** A single wakeup serves the next household message, even with the WebView closed. */
public final class BedtimeReceiver extends BroadcastReceiver {
    static final String OPEN = "org.rootenterprise.ancestral.BEDTIME";
    static final int PERMISSION = 1920;
    private static final String CHANNEL = "bedtime", TAG = "farm-bedtime";

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(TAG,Context.MODE_PRIVATE);
    }

    @Override public void onReceive(Context context, Intent intent) {
        if (!prefs(context).getBoolean("enabled",false)) return;
        try { reconcile(context,false,new JSONObject()); }
        catch (RuntimeException | JSONException failure) {
            android.util.Log.w(TAG,"Unable to schedule local bedtime reminders",failure);
        }
    }

    static JSONObject command(Activity host, String action, String raw) {
        SharedPreferences saved = prefs(host);
        JSONObject result = new JSONObject();
        try {
            if ("settings".equals(action)) {
                Intent intent;
                if (Build.VERSION.SDK_INT >= 26) {
                    intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                            .putExtra(Settings.EXTRA_APP_PACKAGE,host.getPackageName());
                } else intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                        Uri.fromParts("package",host.getPackageName(),null));
                host.startActivity(intent);
            }
            boolean enable = "enable".equals(action);
            if (enable || "disable".equals(action))
                saved.edit().putBoolean("enabled",enable).apply();
            if ("goodnight".equals(action))
                saved.edit().putInt("quietNight",BedtimeSchedule.evening(Calendar.getInstance())).apply();
            result.put("quiet",saved.getInt("quietNight",0) == BedtimeSchedule.evening(Calendar.getInstance()));
            if (!saved.getBoolean("enabled",false)) {
                if (!"disable".equals(action)) return result.put("enabled",false);
                saved.edit().remove("plan").apply();
            } else if (raw != null && !raw.equals(saved.getString("plan","[]"))) {
                if (raw.length() > 2048) throw new JSONException("Invalid schedule");
                JSONArray notes = new JSONArray(raw);
                if (notes.length() > 2) throw new JSONException("Invalid schedule");
                for (int i=0;i<notes.length();i++) {
                    JSONObject n = notes.getJSONObject(i);
                    int minute = "mei".equals(n.getString("id")) ? 30 : "ramya".equals(n.getString("id")) ? 40 : -1;
                    if (minute < 0 || minute != n.getInt("minute") || n.getString("name").length() > 60 ||
                            n.getString("body").length() > 120) throw new JSONException("Invalid reminder");
                }
                saved.edit().putString("plan",raw).apply();
            }
            reconcile(host,"test".equals(action),result);
            if (enable && Build.VERSION.SDK_INT >= 33 &&
                    host.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                host.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},PERMISSION);
        } catch (RuntimeException | JSONException failure) {
            try {
                result.put("enabled",saved.getBoolean("enabled",false));
                result.put("error","Check notifications for Ancestral in phone settings, then try again.");
            } catch (JSONException ignored) {}
        }
        return result;
    }

    // Commands and broadcast deliveries both run on the main thread. Only the
    // two short messages are stored here, separate from all family backups.
    private static void reconcile(Context c, boolean test, JSONObject result) throws JSONException {
        SharedPreferences saved = prefs(c);
        boolean enabled = saved.getBoolean("enabled",false);
        result.put("enabled",enabled);
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        AlarmManager alarms = c.getSystemService(AlarmManager.class);
        if (nm == null || alarms == null) throw new IllegalStateException("Notifications unavailable");
        if (enabled && Build.VERSION.SDK_INT >= 26)
            nm.createNotificationChannel(new NotificationChannel(CHANNEL,"Bedtime messages",NotificationManager.IMPORTANCE_DEFAULT));
        boolean allowed = (Build.VERSION.SDK_INT < 33 ||
                c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED)
                && (Build.VERSION.SDK_INT < 24 || nm.areNotificationsEnabled())
                && (Build.VERSION.SDK_INT < 26 || !enabled ||
                    nm.getNotificationChannel(CHANNEL).getImportance() != NotificationManager.IMPORTANCE_NONE);
        result.put("allowed",allowed);

        JSONArray notes = enabled && allowed ? new JSONArray(saved.getString("plan","[]")) : new JSONArray();
        Calendar now = Calendar.getInstance();
        int quietNight = saved.getInt("quietNight",0);
        boolean quiet = quietNight == BedtimeSchedule.evening(now);
        long next = Long.MAX_VALUE;
        boolean mei = false, ramya = false;
        for (int i=0;i<notes.length();i++) {
            JSONObject n = notes.getJSONObject(i);
            String id = n.getString("id");
            int minute = n.getInt("minute");
            if (minute == 30) mei = true;
            if (minute == 40) ramya = true;
            BedtimeSchedule time = new BedtimeSchedule(now,minute,saved.getInt(id,0),quietNight);
            next = Math.min(next,time.next);
            if (time.deliver) {
                post(c,nm,minute,n);
                saved.edit().putInt(id,time.day).apply();
            }
            if (test && i == 0) {
                post(c,nm,0,n);
                result.put("tested",true);
            }
        }
        if (!mei || quiet) nm.cancel(TAG,30);
        if (!ramya || quiet) nm.cancel(TAG,40);
        if (notes.length() == 0) nm.cancel(TAG,0);
        PendingIntent tick = PendingIntent.getBroadcast(c,0,new Intent(c,BedtimeReceiver.class),PendingIntent.FLAG_IMMUTABLE);
        if (next == Long.MAX_VALUE) alarms.cancel(tick);
        else alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,next,tick);
    }

    private static void post(Context c, NotificationManager nm, int id, JSONObject n) throws JSONException {
        Intent open = new Intent(c,MainActivity.class).setAction(OPEN);
        Notification.Builder builder = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c,CHANNEL)
                : new Notification.Builder(c).setDefaults(Notification.DEFAULT_ALL);
        builder.setSmallIcon(android.R.drawable.stat_notify_chat)
            .setContentTitle(n.getString("name") + (id == 0 ? " · Test" : ""))
            .setContentText(n.getString("body")).setVisibility(Notification.VISIBILITY_PRIVATE)
            .setCategory(Notification.CATEGORY_MESSAGE).setAutoCancel(true)
            .setContentIntent(PendingIntent.getActivity(c,0,open,PendingIntent.FLAG_IMMUTABLE));
        if (Build.VERSION.SDK_INT >= 26) builder.setTimeoutAfter(2*60*60*1000L);
        nm.notify(TAG,id,builder.build());
    }
}
