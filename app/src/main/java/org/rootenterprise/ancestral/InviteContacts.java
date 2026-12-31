package org.rootenterprise.ancestral;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.provider.ContactsContract;
import android.provider.ContactsContract.CommonDataKinds.Email;
import android.provider.ContactsContract.CommonDataKinds.Phone;
import android.provider.ContactsContract.Contacts;
import android.provider.ContactsContract.Data;
import android.webkit.WebView;

import org.json.JSONArray;
import org.json.JSONObject;
import java.text.Normalizer;
import java.util.HashSet;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Pattern;

/** Invite suggestions stay local. Read just the open field, never a contact photo or notes. */
final class InviteContacts {
    static final int ALLOW = 1463, PICK = 1464;
    private final Activity host;
    private final WebView web;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private volatile Request current;
    private Request picker;
    private boolean requesting;

    InviteContacts(Activity host, WebView web) { this.host = host; this.web = web; }

    private static final class Request {
        final String token, query, type;
        final boolean roster;
        Request(String token, String field, String query) {
            this.token = token;
            this.query = query;
            roster = "name".equals(field);
            type = "phone".equals(field) ? Phone.CONTENT_ITEM_TYPE : Email.CONTENT_ITEM_TYPE;
        }
    }
    private boolean local() {
        return !host.isDestroyed() && !host.isFinishing() && LocalAssets.HOME.equals(web.getUrl());
    }
    private boolean allowed() {
        return host.checkSelfPermission(Manifest.permission.READ_CONTACTS) == PackageManager.PERMISSION_GRANTED;
    }

    void start(String token, String field, String query, String action) {
        if (!local() || worker.isShutdown() || token == null || token.isEmpty() || token.length() > 80 ||
                query == null || query.length() > 320) return;
        if ("name".equals(field)) {
            if (!query.isEmpty() || !("roster".equals(action) || "allowRoster".equals(action))) return;
        } else if (!("phone".equals(field) || "email".equals(field)) ||
                !("search".equals(action) || "allow".equals(action) || "pick".equals(action))) return;
        Request request = current = new Request(token, field, query);
        try {
            if ("pick".equals(action)) {
                // ACTION_PICK grants temporary access to one row without READ_CONTACTS.
                if (picker != null || requesting) { finish(request, null, "cancel"); return; }
                picker = request;
                Uri uri = "phone".equals(field) ? Phone.CONTENT_URI : Email.CONTENT_URI;
                host.startActivityForResult(new Intent(Intent.ACTION_PICK, uri), PICK);
            } else if (requesting) {
                // Use the latest typed query when this permission sheet closes.
                return;
            } else if (allowed()) {
                lookup(request, null);
            } else if ("allow".equals(action) || "allowRoster".equals(action)) {
                requesting = true;
                host.requestPermissions(new String[]{Manifest.permission.READ_CONTACTS}, ALLOW);
            } else finish(request, null, "permission");
        } catch (RuntimeException unavailable) {
            requesting = false;
            if (picker == request) picker = null;
            finish(request, null, "error");
        }
    }

    void permission() {
        requesting = false;
        Request request = current;
        if (request == null || !local()) return;
        if (allowed()) lookup(request, null);
        else finish(request, null, "denied");
    }
    void result(int result, Intent data) {
        Request request = picker;
        picker = null;
        if (request == null || request != current || !local()) return;
        Uri uri = data == null ? null : data.getData();
        if (result != Activity.RESULT_OK) finish(request, null, "cancel");
        else if (uri == null || !"content".equals(uri.getScheme()) ||
                !ContactsContract.AUTHORITY.equals(uri.getAuthority()) || uri.getLastPathSegment() == null ||
                !uri.getLastPathSegment().matches("[0-9]+")) finish(request, null, "error");
        else lookup(request, uri);
    }

    private void lookup(Request request, Uri picked) {
        worker.execute(() -> {
            if (request != current) return;
            if (request.roster) {
                try { roster(request); }
                catch (SecurityException denied) { post(request, null, "denied"); }
                catch (Exception unavailable) { post(request, null, "error"); }
                return;
            }
            boolean single = picked != null;
            Matches matches = new Matches(Phone.CONTENT_ITEM_TYPE.equals(request.type), single ? "" : request.query);
            JSONArray rows = new JSONArray();
            String[] columns = {Data.DISPLAY_NAME, Data.DATA1, Data.MIMETYPE};
            try (Cursor c = host.getContentResolver().query(single ? picked : Data.CONTENT_URI, columns,
                    single ? null : Data.MIMETYPE + " = ?", single ? null : new String[]{request.type},
                    single ? null : Data.DISPLAY_NAME + " ASC, " + Data.IS_SUPER_PRIMARY + " DESC")) {
                if (c == null) { post(request, null, "error"); return; }
                while (request == current && c.moveToNext()) {
                    String name = c.getString(0), value = c.getString(1);
                    if (name == null) name = "";
                    if (request.type.equals(c.getString(2)) && matches.add(name, value))
                        rows.put(new JSONObject().put("name", name).put("value", value.trim()));
                    if (single || rows.length() == 8) break;
                }
                post(request, rows, single && rows.length() == 0 ? "error" : "ok");
            } catch (SecurityException denied) {
                post(request, null, single ? "error" : "denied");
            } catch (Exception unavailable) {
                post(request, null, "error");
            }
        });
    }

    // Walk the two provider cursors in ID order, including people with only
    // a name. No query per person and no whole-book array in the native app.
    private void roster(Request request) throws Exception {
        String[] columns = {Data.CONTACT_ID, Data.MIMETYPE, Data.DATA1, Data.DATA2};
        String[] types = {Phone.CONTENT_ITEM_TYPE, Email.CONTENT_ITEM_TYPE};
        try (Cursor names = host.getContentResolver().query(Contacts.CONTENT_URI,
                new String[]{Contacts._ID, Contacts.DISPLAY_NAME}, null, null, Contacts._ID + " ASC");
             Cursor fields = host.getContentResolver().query(Data.CONTENT_URI, columns,
                Data.MIMETYPE + " IN (?,?)", types, Data.CONTACT_ID + " ASC, " + Data.IS_SUPER_PRIMARY +
                " DESC, " + Data.IS_PRIMARY + " DESC")) {
            if (names == null || fields == null) throw new IllegalStateException();
            boolean available = fields.moveToNext();
            JSONArray batch = new JSONArray();
            while (request == current && names.moveToNext()) {
                String name = names.getString(1);
                if (name == null || name.trim().isEmpty() || name.length() > 512) continue;
                long id = names.getLong(0);
                String phone = "", mobile = "", email = "";
                while (available && fields.getLong(0) <= id) {
                    if (fields.getLong(0) == id) {
                        String value = fields.getString(2);
                        if (value != null && !value.trim().isEmpty() && value.length() <= 254) {
                            if (Phone.CONTENT_ITEM_TYPE.equals(fields.getString(1))) {
                                if (phone.isEmpty()) phone = value.trim();
                                if (mobile.isEmpty() && fields.getInt(3) == Phone.TYPE_MOBILE) mobile = value.trim();
                            } else if (email.isEmpty()) email = value.trim();
                        }
                    }
                    available = fields.moveToNext();
                }
                batch.put(new JSONObject().put("name", name).put("phone", mobile.isEmpty() ? phone : mobile).put("email", email));
                if (batch.length() == 250) {
                    JSONArray page = batch;
                    host.runOnUiThread(() -> deliver(request, page, "ok", true));
                    batch = new JSONArray();
                }
            }
            post(request, batch, "ok");
        }
    }

    // Compare formatted phone numbers as digits and collapse US aliases.
    static final class Matches {
        private static final Pattern MARKS = Pattern.compile("\\p{M}+"), NON_DIGITS = Pattern.compile("[^0-9]");
        private final HashSet<String> seen = new HashSet<>();
        private final boolean phone;
        private final String text, digits;
        Matches(boolean phone, String query) {
            this.phone = phone;
            this.text = fold(query.trim());
            this.digits = phone && text.matches("[+(). 0-9-]+") ? number(text) : "";
        }
        private static String fold(String s) {
            return MARKS.matcher(Normalizer.normalize(s, Normalizer.Form.NFD)).replaceAll("").toLowerCase(Locale.ROOT);
        }
        private static String number(String s) {
            String digits = NON_DIGITS.matcher(s).replaceAll("");
            return digits.length() == 11 && digits.startsWith("1") ? digits.substring(1) : digits;
        }
        boolean add(String name, String value) {
            if (value == null || value.trim().isEmpty() || value.length() > 254 || name.length() > 512) return false;
            String key = phone ? number(value) : value.trim().toLowerCase(Locale.ROOT);
            if (key.isEmpty()) return false;
            boolean match = text.isEmpty() || fold(name).contains(text) || (phone
                    ? !digits.isEmpty() && NON_DIGITS.matcher(value).replaceAll("").contains(digits)
                    : key.contains(text));
            return match && seen.add(key);
        }
    }
    private void post(Request request, JSONArray rows, String status) {
        host.runOnUiThread(() -> finish(request, rows, status));
    }
    private void finish(Request request, JSONArray rows, String status) {
        deliver(request, rows, status, false);
    }
    private void deliver(Request request, JSONArray rows, String status, boolean more) {
        if (request != current) return;
        if (!more) current = null;
        if (!local()) return;
        String target = request.roster ? "window.FarmDirectory" : "window.FarmInvites";
        web.evaluateJavascript(target + "?.contactResults?.(" + JSONObject.quote(request.token) +
                "," + (rows == null ? "[]" : rows.toString()) + "," + JSONObject.quote(status) +
                (request.roster ? "," + more : "") + ")", null);
    }
    void close() {
        current = picker = null;
        worker.shutdownNow();
    }
}
