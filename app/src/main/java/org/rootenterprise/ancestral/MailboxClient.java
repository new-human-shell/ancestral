package org.rootenterprise.ancestral;

import android.content.SharedPreferences;
import android.util.Base64;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

/** The local WebView has no network access. Only these inbox operations can reach the relay. */
final class MailboxClient {
    private static final String API = "https://thedynamiclinker.com/api/ancestral/v1/";
    private static final String ACTIVE = "activeNumber";
    private static final SecureRandom RANDOM = new SecureRandom();
    private final SharedPreferences prefs;
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final Callback callback;

    interface Callback {
        void complete(String id, boolean success, String json);
    }

    MailboxClient(SharedPreferences prefs, Callback callback) {
        this.prefs = prefs;
        this.callback = callback;
    }

    void request(String id, String action, String raw) {
        if (id == null || !id.matches("[a-zA-Z0-9_-]{1,96}") || executor.isShutdown()) return;
        executor.execute(() -> {
            try {
                if (raw == null || raw.length() > 32768) throw new IOException("Invalid inbox request.");
                JSONObject result = perform(action, new JSONObject(raw));
                callback.complete(id, true, result.toString());
            } catch (MailboxException e) {
                callback.complete(id, false, JSONObject.quote(e.getMessage()));
            } catch (Exception e) {
                callback.complete(id, false, JSONObject.quote("Could not reach your inbox. Check your connection and try again."));
            }
        });
    }

    private JSONObject perform(String action, JSONObject input) throws Exception {
        String active = prefs.getString(ACTIVE, "");
        if ("status".equals(action)) return new JSONObject().put("phone", active);
        if ("claim".equals(action)) {
            String phone = input.optString("phone");
            if (!phone.matches("\\+[1-9][0-9]{6,14}")) throw new MailboxException("Enter your number with its country code.");
            if (!active.isEmpty() && !active.equals(phone)) throw new MailboxException("This installation already has an inbox.");
            String field = "key." + phone;
            String key = input.optString("recoveryKey");
            if (key.isEmpty()) key = prefs.getString(field, "");
            if (key.isEmpty()) {
                byte[] random = new byte[32];
                RANDOM.nextBytes(random);
                key = Base64.encodeToString(random, Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
            }
            if (!key.matches("[a-zA-Z0-9_-]{32,128}")) throw new MailboxException("Check the recovery key and try again.");
            if (active.isEmpty() && !prefs.contains(field)) save(prefs.edit().putString(field, key));
            JSONObject result = post(action, new JSONObject().put("phone", phone), key);
            if (!phone.equals(result.optString("phone"))) throw new IOException("Unexpected claim response");
            save(prefs.edit().putString(field, key).putString(ACTIVE, phone));
            return result;
        }
        if (active.isEmpty()) throw new MailboxException("Set up your phone number in Messages.");
        String key = prefs.getString("key." + active, "");
        if ("recovery".equals(action)) return new JSONObject().put("recoveryKey", key);
        if (!"inbox".equals(action) && !"peer".equals(action) && !"thread".equals(action) && !"send".equals(action))
            throw new MailboxException("Unknown inbox action.");
        return post(action, input, key);
    }

    private static void save(SharedPreferences.Editor edit) throws MailboxException {
        if (!edit.commit()) throw new MailboxException("Your device could not save your inbox key. Check free space and try again.");
    }

    private static JSONObject post(String action, JSONObject input, String key) throws Exception {
        HttpsURLConnection connection = (HttpsURLConnection) new URL(API + action).openConnection();
        try {
            connection.setInstanceFollowRedirects(false);
            connection.setConnectTimeout(10000);
            connection.setReadTimeout(15000);
            connection.setUseCaches(false);
            connection.setRequestMethod("POST");
            connection.setRequestProperty("Authorization", "Bearer " + key);
            connection.setRequestProperty("Content-Type", "application/json; charset=utf-8");
            connection.setRequestProperty("Accept", "application/json");
            byte[] data = input.toString().getBytes(StandardCharsets.UTF_8);
            connection.setDoOutput(true);
            connection.setFixedLengthStreamingMode(data.length);
            try (OutputStream out = connection.getOutputStream()) { out.write(data); }
            int status = connection.getResponseCode();
            boolean ok = status >= 200 && status < 300;
            try (InputStream in = ok ? connection.getInputStream() : connection.getErrorStream()) {
                if (in == null) throw new IOException();
                ByteArrayOutputStream buffer = new ByteArrayOutputStream();
                byte[] bytes = new byte[8192];
                int count;
                while ((count = in.read(bytes)) != -1) {
                    if (buffer.size() + count > 3000000) throw new IOException();
                    buffer.write(bytes, 0, count);
                }
                JSONObject result = new JSONObject(buffer.toString("UTF-8"));
                if (!ok) throw new MailboxException(result.optString("error", "Inbox request failed. Try again."));
                return result;
            }
        } finally {
            connection.disconnect();
        }
    }

    private static final class MailboxException extends Exception {
        MailboxException(String message) { super(message); }
    }

    void close() { executor.shutdownNow(); }
}
