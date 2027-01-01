package org.rootenterprise.ancestral;

import android.Manifest;
import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.role.RoleManager;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.Telephony;
import android.telephony.PhoneNumberUtils;
import android.telephony.SmsManager;
import android.telephony.SubscriptionManager;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import org.json.JSONArray;
import org.json.JSONObject;

final class CarrierSms {
    static final String SENT_ACTION = "org.rootenterprise.ancestral.SMS_SENT";
    private static final String CHANNEL = "carrier-texts";
    static final int ROLE_REQUEST = 17;
    static final int NOTICE_REQUEST = 18;

    private CarrierSms() {}

    static boolean held(Context c) {
        if (Build.VERSION.SDK_INT >= 29) {
            RoleManager roles = c.getSystemService(RoleManager.class);
            return roles != null && roles.isRoleHeld(RoleManager.ROLE_SMS);
        }
        return c.getPackageName().equals(Telephony.Sms.getDefaultSmsPackage(c));
    }

    static boolean available(Context c) {
        if (Build.VERSION.SDK_INT >= 29) {
            RoleManager roles = c.getSystemService(RoleManager.class);
            return roles != null && roles.isRoleAvailable(RoleManager.ROLE_SMS);
        }
        return c.getPackageManager().hasSystemFeature(PackageManager.FEATURE_TELEPHONY);
    }

    static void requestRole(Activity activity) {
        if (!available(activity) || held(activity)) return;
        Intent chooser = Build.VERSION.SDK_INT >= 29
            ? activity.getSystemService(RoleManager.class).createRequestRoleIntent(RoleManager.ROLE_SMS)
            : new Intent(Telephony.Sms.Intents.ACTION_CHANGE_DEFAULT)
                    .putExtra(Telephony.Sms.Intents.EXTRA_PACKAGE_NAME, activity.getPackageName());
        activity.startActivityForResult(chooser, ROLE_REQUEST);
    }

    static String[] draft(Intent incoming) {
        if (incoming == null || incoming.getData() == null) return null;
        Uri data = incoming.getData();
        String scheme = data.getScheme();
        if (!"sms".equals(scheme) && !"smsto".equals(scheme) && !"mms".equals(scheme) && !"mmsto".equals(scheme)) return null;
        String encoded = data.getEncodedSchemeSpecificPart();
        if (encoded == null || encoded.length() > 32000) return null;
        int query = encoded.indexOf('?');
        String phone = Uri.decode(query < 0 ? encoded : encoded.substring(0, query));
        if (phone.startsWith("//")) phone = phone.substring(2);
        String body = incoming.getStringExtra("sms_body");
        if (body == null) {
            CharSequence extra = incoming.getCharSequenceExtra(Intent.EXTRA_TEXT);
            body = extra == null ? null : extra.toString();
        }
        if (body == null && query >= 0) {
            for (String item : encoded.substring(query + 1).split("&")) {
                if (item.startsWith("body=")) { body = Uri.decode(item.substring(5)); break; }
            }
        }
        if (phone.length() > 150 || (body != null && body.length() > 6000)) return null;
        return new String[]{phone, body == null ? "" : body};
    }

    private static boolean samePhone(String left, String right) {
        if (left == null || right == null) return false;
        if (left.equals(right)) return true;
        return numeric(left) && numeric(right) && PhoneNumberUtils.compare(left, right);
    }

    private static boolean numeric(String value) {
        return value != null && value.length() <= 80 && value.matches("\\+?[0-9(). \\-]+")
                && !PhoneNumberUtils.stripSeparators(value).replace("+", "").isEmpty();
    }

    static String thread(Context c, String phone) {
        JSONArray rows = new JSONArray();
        if (phone == null || phone.isEmpty()) return "[]";
        String[] projection = {"_id","address","body","date","type"};
        try (Cursor cursor = c.getContentResolver().query(Telephony.Sms.CONTENT_URI, projection,
                "type IN (1,2,4,5,6)", null, "date DESC, _id DESC")) {
            if (cursor == null) return "null";
            while (cursor.moveToNext() && rows.length() < 250) {
                if (!samePhone(phone, cursor.getString(1))) continue;
                rows.put(new JSONObject().put("id",cursor.getLong(0)).put("body",cursor.getString(2))
                        .put("time",cursor.getLong(3)).put("type",cursor.getInt(4)));
            }
        } catch (Exception denied) { return "null"; }
        return rows.toString();
    }

    static String senders(Context c) {
        JSONArray rows = new JSONArray();
        // Android also grants read-only history on some phones. Only the SMS
        // role holder writes the provider and marks texts read.
        if (c.checkSelfPermission(Manifest.permission.READ_SMS) != PackageManager.PERMISSION_GRANTED) return "null";
        Set<Long> threads = new HashSet<>();
        try (Cursor cursor = c.getContentResolver().query(Telephony.Sms.CONTENT_URI,
                new String[]{"thread_id","address","date","read","body","type"}, "type IN (1,2,4,5,6)", null, "date DESC, _id DESC")) {
            if (cursor == null) return "null";
            while (cursor.moveToNext() && rows.length() < 250) {
                String address = cursor.getString(1);
                if (address == null || !threads.add(cursor.getLong(0))) continue;
                String text = cursor.getString(4);
                if (text != null && text.length() > 120)
                    text = text.substring(0, Character.isHighSurrogate(text.charAt(119)) ? 119 : 120);
                rows.put(new JSONObject().put("phone", address).put("time",cursor.getLong(2))
                        .put("preview",text).put("type",cursor.getInt(5))
                        .put("unread",cursor.getInt(3) == 0 && cursor.getInt(5) == Telephony.Sms.MESSAGE_TYPE_INBOX));
            }
        } catch (Exception denied) { return "null"; }
        return rows.toString();
    }

    static void markRead(Context c, String phone) {
        if (phone == null || phone.isEmpty() || !held(c)) return;
        // Only examine unread addresses; do not create system conversation IDs on open.
        Set<Long> threads = new HashSet<>();
        Set<String> addresses = new HashSet<>();
        try (Cursor cursor = c.getContentResolver().query(Telephony.Sms.Inbox.CONTENT_URI,
                new String[]{"thread_id","address"}, "read=0", null, null)) {
            if (cursor == null) return;
            while (cursor.moveToNext()) {
                String address = cursor.getString(1);
                if (samePhone(phone, address)) {
                    threads.add(cursor.getLong(0));
                    addresses.add(address);
                }
            }
            ContentValues values = new ContentValues();
            values.put("read",1);
            values.put("seen",1);
            for (long thread : threads) c.getContentResolver().update(Telephony.Sms.Inbox.CONTENT_URI,
                    values, "thread_id=? AND read=0", new String[]{String.valueOf(thread)});
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            if (nm != null) for (String address : addresses) nm.cancel(address, 1);
        } catch (RuntimeException denied) { /* Role may have changed since the view opened. */ }
    }

    static int subscription(Intent intent) {
        return intent.getIntExtra("android.telephony.extra.SUBSCRIPTION_INDEX",
                intent.getIntExtra("subscription",SubscriptionManager.INVALID_SUBSCRIPTION_ID));
    }

    static String send(Context c, String phone, String body, int subId) {
        if (!numeric(phone) || body == null || body.trim().isEmpty() || body.length() > 6000)
            return "Enter a valid phone number and a text of up to 6,000 characters.";
        if (c.checkSelfPermission(Manifest.permission.SEND_SMS) != PackageManager.PERMISSION_GRANTED)
            return "Allow SMS sending or choose Ancestral as your SMS app.";
        Uri row = null;
        String attempt = UUID.randomUUID().toString();
        try {
            SmsManager manager = subId >= 0 ? SmsManager.getSmsManagerForSubscriptionId(subId) : SmsManager.getDefault();
            ArrayList<String> parts = manager.divideMessage(body);
            if (parts.isEmpty()) return "Write a message first.";
            ArrayList<PendingIntent> callbacks = new ArrayList<>();
            long id = -1;
            if (held(c)) {
                ContentValues values = new ContentValues();
                values.put("address", phone);
                values.put("body", body);
                values.put("date", System.currentTimeMillis());
                values.put("read", 1);
                values.put("seen", 1);
                int chosen = manager.getSubscriptionId();
                if (chosen >= 0) values.put("sub_id", chosen);
                row = c.getContentResolver().insert(Telephony.Sms.Outbox.CONTENT_URI, values);
                if (row == null) return "Could not save the outgoing SMS. Your draft is still here.";
                id = ContentUris.parseId(row);
            }
            // Android owns the sent row when we're not the default. Still
            // collect every part's result, including when READ_SMS is denied.
            Set<String> waiting = new HashSet<>();
            for (int part = 0; part < parts.size(); part++) {
                waiting.add(String.valueOf(part));
                Uri token = new Uri.Builder().scheme("ancestral-result").authority("sms").appendPath(attempt)
                        .appendPath(String.valueOf(id)).appendPath(String.valueOf(part)).build();
                Intent result = new Intent(c, SmsResultReceiver.class).setAction(SENT_ACTION).setData(token);
                callbacks.add(PendingIntent.getBroadcast(c, 0, result, PendingIntent.FLAG_IMMUTABLE));
            }
            if (!pending(c).edit().putStringSet(attempt, waiting).commit())
                throw new IllegalStateException("Could not save SMS tracking");
            if (parts.size() == 1) manager.sendTextMessage(phone, null, body, callbacks.get(0), null);
            else manager.sendMultipartTextMessage(phone, null, parts, callbacks, null);
            return "Submitted to Android";
        } catch (RuntimeException failed) {
            if (row != null) {
                try { setType(c, ContentUris.parseId(row), Telephony.Sms.MESSAGE_TYPE_FAILED, 0); }
                catch (RuntimeException ignored) {}
            }
            pending(c).edit().remove(attempt).apply();
            return "Android could not send this text. Check SMS access and your SIM.";
        }
    }

    private static SharedPreferences pending(Context c) {
        return c.getSharedPreferences("carrier-sms-parts", Context.MODE_PRIVATE);
    }

    private static void setType(Context c, long id, int type, int code) {
        ContentValues values = new ContentValues();
        values.put("type", type);
        values.put("error_code", code);
        if (type == Telephony.Sms.MESSAGE_TYPE_SENT) values.put("date_sent",System.currentTimeMillis());
        c.getContentResolver().update(ContentUris.withAppendedId(Telephony.Sms.CONTENT_URI,id),
                values,"type=?",new String[]{String.valueOf(Telephony.Sms.MESSAGE_TYPE_OUTBOX)});
    }

    static void sent(Context c, Uri token, int result) {
        if (token == null || !"ancestral-result".equals(token.getScheme()) || !"sms".equals(token.getAuthority())
                || token.getPathSegments().size() != 3) return;
        String attempt = token.getPathSegments().get(0), part = token.getLastPathSegment();
        SharedPreferences prefs = pending(c);
        Set<String> waiting = new HashSet<>(prefs.getStringSet(attempt, java.util.Collections.emptySet()));
        if (!waiting.remove(part)) return;
        if (result == Activity.RESULT_OK && !waiting.isEmpty()) {
            prefs.edit().putStringSet(attempt, waiting).commit();
            return;
        }
        try {
            long id = Long.parseLong(token.getPathSegments().get(1));
            if (id >= 0) setType(c,id,result == Activity.RESULT_OK ? Telephony.Sms.MESSAGE_TYPE_SENT : Telephony.Sms.MESSAGE_TYPE_FAILED,
                    result == Activity.RESULT_OK ? 0 : result);
            if (result != Activity.RESULT_OK || c.checkSelfPermission(Manifest.permission.READ_SMS) != PackageManager.PERMISSION_GRANTED)
                android.widget.Toast.makeText(c, result == Activity.RESULT_OK ? "SMS sent." :
                    "SMS failed. Check your SIM and signal.", android.widget.Toast.LENGTH_LONG).show();
        } finally { prefs.edit().remove(attempt).apply(); }
    }

    static boolean alertsAllowed(Context c) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            if (nm == null) return false;
            nm.createNotificationChannel(new NotificationChannel(CHANNEL,"Carrier texts",NotificationManager.IMPORTANCE_HIGH));
        }
        return FamilyMailJob.allowed(c, CHANNEL);
    }

    static void notifyIncoming(Context c, String phone) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null || !alertsAllowed(c)) return;
        Notification.Builder notice = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CHANNEL)
                : new Notification.Builder(c).setDefaults(Notification.DEFAULT_ALL).setPriority(Notification.PRIORITY_HIGH);
        Intent open = new Intent(Intent.ACTION_SENDTO, Uri.fromParts("smsto",phone,null), c, MainActivity.class);
        PixelNotice.style(c,notice,"sms","New text message")
                .setCategory(Notification.CATEGORY_MESSAGE).setAutoCancel(true)
                .setContentIntent(PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_IMMUTABLE));
        nm.notify(phone, 1, notice.build());
    }
}
