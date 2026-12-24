package org.rootenterprise.ancestral;

import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.provider.Telephony;

/** Preserve carrier download notices in Android's shared inbox while handling text SMS. */
public final class MmsReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context, Intent intent) {
        if (!Telephony.Sms.Intents.WAP_PUSH_DELIVER_ACTION.equals(intent.getAction())
                || !"application/vnd.wap.mms-message".equals(intent.getType())
                || !context.getPackageName().equals(Telephony.Sms.getDefaultSmsPackage(context))) return;
        try {
            long now = System.currentTimeMillis()/1000;
            MmsNotice notice = MmsNotice.parse(intent.getByteArrayExtra("data"), now);
            if (notice == null) return;
            if (!store(context, intent, notice, now)) return;
            notifyUser(context);
            setResultCode(Activity.RESULT_OK);
        } catch (RuntimeException unavailable) {
            setResultCode(Telephony.Sms.Intents.RESULT_SMS_GENERIC_ERROR);
            notifyUser(context);
        }
    }

    private boolean store(Context context, Intent intent, MmsNotice n, long now) {
        ContentResolver db = context.getContentResolver();
        Object subscription = intent.getExtras() == null ? null : intent.getExtras().get("subscription");
        int sub = subscription instanceof Number ? ((Number)subscription).intValue() : -1;
        try (Cursor exists = db.query(Telephony.Mms.Inbox.CONTENT_URI, new String[]{"_id"},
                "m_type=? AND ct_l=? AND sub_id=?", new String[]{"130", n.location, String.valueOf(sub)}, null)) {
            if (exists != null && exists.moveToFirst()) return false;
        }
        ContentValues row = new ContentValues();
        row.put("m_type", 0x82);
        row.put("ct_l", n.location);
        row.put("tr_id", n.transaction);
        row.put("v", n.version);
        row.put("date", now);
        row.put("m_size", n.size);
        if (n.expires>0) row.put("exp", n.expires);
        row.put("read", 0);
        row.put("seen", 0);
        row.put("sub_id", sub);
        if (n.sender != null && !n.sender.isEmpty()) {
            row.put("thread_id", Telephony.Threads.getOrCreateThreadId(context, n.sender));
        }
        Uri uri = db.insert(Telephony.Mms.Inbox.CONTENT_URI, row);
        if (uri == null) throw new IllegalStateException();
        if (n.sender != null && !n.sender.isEmpty()) {
            ContentValues from = new ContentValues();
            from.put("address", n.sender); from.put("type", 137); from.put("charset", 106);
            db.insert(Uri.parse("content://mms/" + ContentUris.parseId(uri) + "/addr"), from);
        }
        return true;
    }

    private void notifyUser(Context context) {
        try {
            NotificationManager manager = context.getSystemService(NotificationManager.class);
            String channel = "carrier-multimedia";
            Notification.Builder builder;
            if (Build.VERSION.SDK_INT >= 26) {
                manager.createNotificationChannel(new NotificationChannel(channel, "Carrier MMS", NotificationManager.IMPORTANCE_DEFAULT));
                builder = new Notification.Builder(context, channel);
            } else builder = new Notification.Builder(context);
            Intent settings = new Intent(Settings.ACTION_MANAGE_DEFAULT_APPS_SETTINGS);
            PendingIntent open = PendingIntent.getActivity(context, 404, settings,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            String text = "Choose an MMS-capable default SMS app to download carrier pictures and group messages.";
            manager.notify(404, builder.setSmallIcon(android.R.drawable.stat_notify_chat)
                .setContentTitle("Carrier MMS received").setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setContentIntent(open).setAutoCancel(true).build());
        } catch (RuntimeException disabled) { /* User controls notification availability. */ }
    }
}
