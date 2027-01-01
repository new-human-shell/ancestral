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
import android.database.sqlite.SQLiteException;
import android.net.Uri;
import android.os.Build;
import android.provider.Telephony;
import android.telephony.PhoneNumberUtils;
import android.telephony.SmsManager;
import android.telephony.SubscriptionManager;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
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

    private static final int PAGE = 250;
    private static final int BATCH = 500;
    private static final String[] PREVIEW_KEYS = {"threadId","phone","time","preview","type","unread"};
    private static final String TYPES = "type IN (1,2,4,5,6)";
    private static final String NEWEST = "date DESC, _id DESC";

    // Only scan metadata to classify replies. Fetch bodies separately for the
    // requested page or the newest qualifying preview in each conversation.
    private static Cursor metadata(Context c, String threadId, boolean includeAddress) {
        boolean scoped = threadId != null && !threadId.isEmpty();
        String where = TYPES + (scoped ? " AND thread_id=?" : "");
        String[] args = scoped ? new String[]{threadId} : null;
        List<String> columns = new ArrayList<>();
        Collections.addAll(columns, "thread_id", "_id", "type");
        if (includeAddress) columns.add("address");
        columns.add(Telephony.Sms.CREATOR);
        try {
            return c.getContentResolver().query(Telephony.Sms.CONTENT_URI, columns.toArray(new String[0]),
                    where, args, "date ASC, _id ASC");
        } catch (IllegalArgumentException | SQLiteException unsupported) {
            // Some provider variants omit creator. Leave unattributed sends
            // in Old World, while joined senders and Old World still work.
            columns.remove(Telephony.Sms.CREATOR);
            return c.getContentResolver().query(Telephony.Sms.CONTENT_URI, columns.toArray(new String[0]),
                    where, args, "date ASC, _id ASC");
        }
    }

    private static SmsWorld classify(Map<Long, SmsWorld> threads, Cursor cursor, int creator, String owner) {
        long thread = cursor.getLong(0);
        SmsWorld state = threads.get(thread);
        if (state == null) threads.put(thread, state = new SmsWorld());
        state.add(cursor.getLong(1), cursor.getInt(2), creator >= 0 && owner.equals(cursor.getString(creator)));
        return state;
    }

    private static String idSelection(int count) {
        return "_id IN (" + android.text.TextUtils.join(",", Collections.nCopies(count, "?")) + ")";
    }

    static String thread(Context c, String phone) {
        return threadPage(c, phone, "old", "", "");
    }

    static String threadPage(Context c, String phone, String world, String beforeId, String threadId) {
        if (phone == null || phone.isEmpty()) return "[]";
        if (c.checkSelfPermission(Manifest.permission.READ_SMS) != PackageManager.PERMISSION_GRANTED) return "null";
        Map<Long, SmsWorld> threads = new HashMap<>();
        Map<String, Boolean> matches = new HashMap<>();
        LinkedHashMap<String, Boolean> ids = new LinkedHashMap<>();
        String owner = c.getPackageName();
        boolean found = beforeId == null || beforeId.isEmpty();
        try (Cursor cursor = metadata(c, threadId, true)) {
            if (cursor == null) return "null";
            int creator = cursor.getColumnIndex(Telephony.Sms.CREATOR);
            while (cursor.moveToNext()) {
                String address = cursor.getString(3);
                Boolean match = matches.get(address);
                if (match == null) matches.put(address, match = samePhone(phone, address));
                if (!match) continue;
                long id = cursor.getLong(1);
                if (String.valueOf(id).equals(beforeId)) { found = true; break; }
                SmsWorld state = classify(threads, cursor, creator, owner);
                if (!state.visible(world)) continue;
                ids.put(String.valueOf(id), state.latestNew == id);
                if (ids.size() > PAGE) ids.remove(ids.keySet().iterator().next());
            }
        } catch (RuntimeException denied) { return "null"; }
        if (!found || ids.isEmpty()) return "[]";
        JSONArray rows = new JSONArray();
        try (Cursor cursor = c.getContentResolver().query(Telephony.Sms.CONTENT_URI,
                new String[]{"_id","body","date","type","read"}, idSelection(ids.size()),
                ids.keySet().toArray(new String[0]), NEWEST)) {
            if (cursor == null) return "null";
            while (cursor.moveToNext()) {
                long id = cursor.getLong(0);
                rows.put(new JSONObject().put("id",id).put("body",cursor.getString(1))
                        .put("time",cursor.getLong(2)).put("type",cursor.getInt(3))
                        .put("unread",cursor.getInt(4) == 0 && cursor.getInt(3) == Telephony.Sms.MESSAGE_TYPE_INBOX)
                        .put("ancestral",ids.get(String.valueOf(id))));
            }
        } catch (Exception denied) { return "null"; }
        return rows.toString();
    }

    static String senders(Context c) {
        if (c.checkSelfPermission(Manifest.permission.READ_SMS) != PackageManager.PERMISSION_GRANTED) return "null";
        // Access order gives us conversation order without depending on provider
        // row IDs being chronological (e.g. when restoring old phone backups).
        Map<Long, SmsWorld> threads = new LinkedHashMap<>(16, 0.75f, true);
        String owner = c.getPackageName();
        try (Cursor cursor = metadata(c, null, false)) {
            if (cursor == null) return "null";
            int creator = cursor.getColumnIndex(Telephony.Sms.CREATOR);
            while (cursor.moveToNext()) classify(threads, cursor, creator, owner);
        } catch (RuntimeException denied) { return "null"; }
        ArrayList<String> ids = new ArrayList<>();
        for (SmsWorld state : threads.values()) {
            ids.add(String.valueOf(state.latest));
            if (state.latestNew != 0 && state.latestNew != state.latest) ids.add(String.valueOf(state.latestNew));
            if (state.latestJoined != 0 && state.latestJoined != state.latest && state.latestJoined != state.latestNew)
                ids.add(String.valueOf(state.latestJoined));
        }
        Map<Long, JSONObject> previews = new HashMap<>();
        String[] projection = {"_id","thread_id","address","date","read","body","type"};
        for (int start = 0; start < ids.size(); start += BATCH) {
            List<String> batch = ids.subList(start, Math.min(start + BATCH, ids.size()));
            try (Cursor cursor = c.getContentResolver().query(Telephony.Sms.CONTENT_URI,
                    projection, idSelection(batch.size()), batch.toArray(new String[0]), null)) {
                if (cursor == null) return "null";
                while (cursor.moveToNext()) {
                    String address = cursor.getString(2);
                    if (address == null) continue;
                    String text = cursor.getString(5);
                    if (text != null && text.length() > 120)
                        text = text.substring(0, Character.isHighSurrogate(text.charAt(119)) ? 119 : 120);
                    previews.put(cursor.getLong(0), new JSONObject().put("threadId",cursor.getString(1))
                            .put("phone",address).put("time",cursor.getLong(3))
                            .put("preview",text).put("type",cursor.getInt(6))
                            .put("unread",cursor.getInt(4) == 0 && cursor.getInt(6) == Telephony.Sms.MESSAGE_TYPE_INBOX));
                }
            } catch (Exception denied) { return "null"; }
        }
        JSONArray rows = new JSONArray();
        List<SmsWorld> ordered = new ArrayList<>(threads.values());
        Collections.reverse(ordered);
        for (SmsWorld state : ordered) {
            JSONObject latest = previews.get(state.latest);
            if (latest == null) continue;
            try {
                // The same row can be the newest in multiple worlds. Keep the
                // top-level object distinct to avoid circular JSON references.
                JSONObject row = new JSONObject(latest, PREVIEW_KEYS);
                rows.put(row.put("latestNew", previews.get(state.latestNew))
                        .put("latestJoined", previews.get(state.latestJoined)));
            } catch (org.json.JSONException invalid) { return "null"; }
        }
        return rows.toString();
    }

    static void markRowsRead(Context c, String phone, String ids) {
        if (ids == null || ids.isEmpty()) return;
        try {
            JSONArray selected = new JSONArray(ids);
            Set<Long> visible = new HashSet<>();
            for (int i = 0; i < selected.length(); i++) visible.add(selected.getLong(i));
            if (!visible.isEmpty()) markRead(c, phone, visible);
        } catch (org.json.JSONException invalid) { /* A missing selection must never open the whole thread. */ }
    }

    static void markRead(Context c, String phone) {
        markRead(c, phone, null);
    }

    private static void markRead(Context c, String phone, Set<Long> visible) {
        if (phone == null || phone.isEmpty() || !held(c)) return;
        // Only mark rows this page actually displayed. Hidden messages retain
        // both the provider unread flag and their address's notification.
        ArrayList<String> ids = new ArrayList<>();
        Set<String> addresses = new HashSet<>(), hidden = new HashSet<>();
        try (Cursor cursor = c.getContentResolver().query(Telephony.Sms.Inbox.CONTENT_URI,
                new String[]{"_id","address"}, "read=0", null, null)) {
            if (cursor == null) return;
            while (cursor.moveToNext()) {
                String address = cursor.getString(1);
                if (!samePhone(phone, address)) continue;
                long id = cursor.getLong(0);
                if (visible != null && !visible.contains(id)) { hidden.add(address); continue; }
                ids.add(String.valueOf(id));
                addresses.add(address);
            }
            ContentValues values = new ContentValues();
            values.put("read",1);
            values.put("seen",1);
            for (int start = 0; start < ids.size(); start += BATCH) {
                List<String> batch = ids.subList(start, Math.min(start + BATCH, ids.size()));
                c.getContentResolver().update(Telephony.Sms.Inbox.CONTENT_URI, values,
                        idSelection(batch.size()) + " AND read=0 AND type=1", batch.toArray(new String[0]));
            }
            addresses.removeAll(hidden);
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
