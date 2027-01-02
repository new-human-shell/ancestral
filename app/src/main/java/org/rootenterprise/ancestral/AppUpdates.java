package org.rootenterprise.ancestral;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.ConnectivityManager;
import android.net.Uri;
import android.os.Build;
import android.os.SystemClock;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.DigestOutputStream;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONArray;
import org.json.JSONObject;

/** The bridge accepts no paths, URLs, package names, digests or script from the caller.
 * Stage a complete, verified update in private cache. Only a tap opens Android's installer. */
final class AppUpdates {
    private static final String BASE = "https://ld0.org/yhwh/android/";
    private static final String APK = BASE + "ancestral.apk";
    private static final String INDEX = BASE + "mobile/updates.json";
    private static final String MIRROR = "https://thedynamiclinker.com/yhwh/android/mobile/updates.json";
    private static final int MAX_APK = 256 * 1024 * 1024;
    // A replacement Activity may open while its predecessor is shutting down.
    private static final Object CACHE_LOCK = new Object();
    private final MainActivity host;
    private final WebView view;
    private final ExecutorService worker = Executors.newFixedThreadPool(2);
    private final File receipt;
    private volatile HttpsURLConnection connection;
    private boolean busy;
    private JSONObject staged;
    private long newest;

    AppUpdates(MainActivity host, WebView view) {
        this.host = host;
        this.view = view;
        receipt = new File(host.getCacheDir(), "ancestral-update.meta");
    }

    void close() {
        worker.shutdownNow();
        HttpsURLConnection pending = connection;
        if (pending != null) pending.disconnect();
    }

    private boolean active() {
        return !worker.isShutdown() && !host.isDestroyed() && !host.isFinishing()
            && LocalAssets.HOME.equals(view.getUrl());
    }

    private void report(String step, String current, String next) {
        report(step, current, next, 0, -1, "");
    }

    private void report(String step, String current, String next, int received, int total, String notes) {
        host.runOnUiThread(() -> {
            if (!"downloading".equals(step)) busy = false;
            if (!active()) return;
            view.evaluateJavascript("window.FarmUpdates?.reply(" + JSONObject.quote(step) + ","
                + JSONObject.quote(current) + "," + JSONObject.quote(next) + "," + received + "," + total
                + "," + JSONObject.quote(notes) + ")", null);
        });
    }

    @JavascriptInterface public void check(boolean allowMetered) {
        start(allowMetered, false);
    }
    @JavascriptInterface public void install() {
        start(false, true);
    }

    private void start(boolean allowMetered, boolean install) {
        host.runOnUiThread(() -> {
            if (!active() || busy) return;
            busy = true;
            worker.execute(() -> {
                synchronized (CACHE_LOCK) {
                    if (!worker.isShutdown()) prepare(allowMetered, install);
                }
            });
        });
    }

    private void prepare(boolean allowMetered, boolean install) {
        String current = "", version = "";
        Future<String> localHash = null;
        try {
            PackageManager pm = host.getPackageManager();
            PackageInfo me = pm.getPackageInfo(host.getPackageName(), flags());
            current = me.versionName;
            // A tap consents only to the version already shown by this bridge.
            if (install && staged == null) throw new IOException();
            String requested = install ? staged.getString("sha256") : "";
            File file = UpdateFile.path(host);
            if (staged == null) restore(me, file);
            // Check the bytes in parallel with the live release. An install
            // never trusts a saved receipt or a previous process's verification.
            if (file.isFile() && file.length() <= MAX_APK) {
                localHash = worker.submit(() -> {
                    try { return sha256(file); }
                    catch (IOException evicted) { return ""; }
                });
            }
            JSONObject item = latest();
            boolean confirmed = requested.equals(item.getString("sha256"));
            version = item.getString("versionName");
            long offered = item.getLong("versionCode");
            if (offered < code(me)) throw new Publishing();
            if (offered == code(me)) {
                forget();
                file.delete();
                report("current", current, "");
                return;
            }
            if (localHash == null || !verified(me, item, file, localHash.get())) {
                // Offline latest() returns the saved entry itself. A damaged
                // copy cannot be recovered or offered as a new download then.
                boolean offline = item == staged;
                forget();
                if (confirmed || offline) throw new IOException();
                ConnectivityManager net = (ConnectivityManager)host.getSystemService(MainActivity.CONNECTIVITY_SERVICE);
                if (!allowMetered && (net == null || net.isActiveNetworkMetered())) {
                    report("metered", current, version);
                    return;
                }
                report("downloading", current, version);
                item = download(me, item, file);
                version = item.getString("versionName");
            }
            if (worker.isShutdown()) return;
            if (staged == null || !receipt.isFile()) remember(item);
            staged = item;
            boolean permission = Build.VERSION.SDK_INT < 26 || pm.canRequestPackageInstalls();
            if (confirmed) {
                String before = current, after = version;
                host.runOnUiThread(() -> launch(permission, before, after));
            } else report(permission ? "ready" : "permission", current, version, 0, -1, releaseNotes(file));
        } catch (Publishing pending) {
            report("publishing", current, "");
        } catch (Exception e) {
            report("failed", current, version);
        } finally {
            if (localHash != null) localHash.cancel(true);
        }
    }

    // Only read the description inside a verified package. Old packages may
    // lack this optional entry. Its absence must never prevent an install.
    private String releaseNotes(File apk) {
        try (java.util.zip.ZipFile zip = new java.util.zip.ZipFile(apk)) {
            java.util.zip.ZipEntry entry = zip.getEntry("assets/ancestral-checkpoint.json");
            if (entry == null || entry.getSize() < 1 || entry.getSize() > 98304) return "";
            try (InputStream in = zip.getInputStream(entry)) {
                ByteArrayOutputStream bytes = new ByteArrayOutputStream();
                byte[] chunk = new byte[4096];
                int n;
                while ((n = in.read(chunk)) != -1) {
                    if (bytes.size() + n > 98304) return "";
                    bytes.write(chunk, 0, n);
                }
                return new String(bytes.toByteArray(), StandardCharsets.UTF_8);
            }
        } catch (IOException ignored) { return ""; }
    }

    private JSONObject download(PackageInfo me, JSONObject item, File file) throws Exception {
        // One private scratch file, even if Android killed the previous process.
        File temp = new File(host.getCacheDir(), "ancestral-update.part.apk");
        try {
            MessageDigest sha = MessageDigest.getInstance("SHA-256");
            String version = item.getString("versionName");
            try (FileOutputStream out = new FileOutputStream(temp)) {
                fetch(APK, new DigestOutputStream(out, sha), MAX_APK,
                    (done, total) -> report("downloading", me.versionName, version, done, total, ""));
                out.getFD().sync();
            }
            // The APK and catalog can change between requests. Refresh
            // the small catalog once before rejecting a new download.
            String digest = hex(sha);
            if (!item.getString("sha256").equals(digest)) item = latest();
            if (!verified(me, item, temp, digest) || worker.isShutdown() || !temp.renameTo(file))
                throw new IOException();
            return item;
        } finally {
            temp.delete();
        }
    }

    // Keep only the catalog entry alongside the APK, out of user backups.
    // readUTF bounds the record to 64 KiB. An interrupted write is a cache miss.
    private void remember(JSONObject item) {
        try (DataOutputStream out = new DataOutputStream(new FileOutputStream(receipt))) {
            out.writeUTF(item.toString());
        } catch (IOException unavailable) {
            receipt.delete();
        }
    }

    private void restore(PackageInfo me, File file) {
        if (!receipt.isFile()) return;
        try (DataInputStream in = new DataInputStream(new FileInputStream(receipt))) {
            JSONObject item = new JSONObject(in.readUTF());
            validate(item);
            long offered = item.getLong("versionCode");
            if (offered <= code(me)) file.delete();
            if (!file.isFile() || offered <= code(me) || offered < newest) {
                forget();
                return;
            }
            newest = offered;
            staged = item;
        } catch (Exception invalid) {
            forget();
        }
    }

    private void forget() {
        staged = null;
        receipt.delete();
    }

    private void launch(boolean permission, String current, String version) {
        if (!active()) return;
        try {
            if (!host.hasWindowFocus()) {
                report(permission ? "ready" : "permission", current, version);
                return;
            }
            if (permission) {
                Intent intent = new Intent(Intent.ACTION_INSTALL_PACKAGE, UpdateFile.URI);
                intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                host.startActivity(intent);
            } else {
                host.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + host.getPackageName())));
            }
            report(permission ? "ready" : "permission", current, version);
        } catch (RuntimeException unavailable) {
            report("failed", current, version);
        }
    }

    private static final class Publishing extends IOException {}

    private JSONObject latest() throws Exception {
        // The download can advance before either catalog. Its ETag is a
        // freshness signal only. Still require the catalog and package checks.
        String live;
        try {
            live = liveDigest();
        } catch (java.net.UnknownHostException | java.net.SocketException | java.net.SocketTimeoutException offline) {
            // An already verified download can still be installed offline.
            if (staged == null) throw offline;
            return staged;
        }
        if (staged != null && !live.equals(staged.getString("sha256"))) forget();
        JSONObject item;
        try {
            item = catalog(INDEX);
        } catch (IOException unavailable) {
            item = null;
        }
        if (item == null || !live.equals(item.getString("sha256"))) {
            item = catalog(MIRROR);
            if (!live.equals(item.getString("sha256"))) throw new Publishing();
        }
        if (item.getLong("versionCode") < newest) throw new Publishing();
        return item;
    }

    private JSONObject catalog(String url) throws Exception {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        fetch(url, bytes, 128 * 1024, null);
        JSONObject index = new JSONObject(new String(bytes.toByteArray(), StandardCharsets.UTF_8));
        if (index.getInt("schema") != 1) throw new IOException();
        JSONArray apps = index.getJSONArray("apps");
        JSONObject found = null;
        for (int i = 0; i < apps.length(); i++) {
            JSONObject entry = apps.getJSONObject(i);
            if (!host.getPackageName().equals(entry.getString("packageName"))) continue;
            if (found != null) throw new IOException();
            validate(entry);
            found = entry;
        }
        if (found == null) throw new IOException();
        newest = Math.max(newest, found.getLong("versionCode"));
        if (staged != null && newest > staged.getLong("versionCode")) forget();
        return found;
    }

    private void validate(JSONObject entry) throws Exception {
        if (!host.getPackageName().equals(entry.getString("packageName")) || !APK.equals(entry.getString("url"))
            || !entry.getString("versionName").matches("[0-9]+([.][0-9]+){2}")
            || !entry.getString("sha256").matches("[0-9a-f]{64}")
            || entry.getLong("versionCode") < 1) throw new IOException();
    }

    private HttpsURLConnection connect(String url, boolean download) throws IOException {
        HttpsURLConnection c = (HttpsURLConnection)new URL(url).openConnection();
        c.setUseCaches(false);
        c.setInstanceFollowRedirects(false);
        c.setConnectTimeout(download ? 10000 : 6000);
        c.setReadTimeout(download ? 16000 : 7000);
        c.setRequestProperty("Cache-Control", "no-cache");
        c.setRequestProperty("Accept-Encoding", "identity");
        connection = c;
        return c;
    }

    private String liveDigest() throws IOException {
        HttpsURLConnection c = connect(APK, false);
        try {
            c.setRequestMethod("HEAD");
            if (c.getResponseCode() != 200) throw new IOException();
            String tag = c.getHeaderField("ETag");
            if (tag == null || !tag.matches("\"sha256-[0-9a-f]{64}\"")) throw new IOException();
            return tag.substring(8, tag.length() - 1);
        } finally {
            connection = null;
            c.disconnect();
        }
    }

    private interface Progress { void bytes(int received, int total); }

    private void fetch(String url, OutputStream out, int limit, Progress progress) throws IOException {
        HttpsURLConnection c = connect(url, APK.equals(url));
        try {
            int status = c.getResponseCode();
            if (status != 200 || c.getContentLength() > limit) throw new IOException();
            try (InputStream in = c.getInputStream()) {
                byte[] buffer = new byte[32768];
                long last = SystemClock.elapsedRealtime();
                int n, received = 0, total = c.getContentLength();
                while ((n = in.read(buffer)) != -1) {
                    if (worker.isShutdown() || (limit -= n) < 0) throw new IOException();
                    out.write(buffer, 0, n);
                    // A healthy slow download can outlast the WebView watchdog.
                    // Extend it only when new bytes have actually arrived.
                    long now = SystemClock.elapsedRealtime();
                    received += n;
                    if (progress != null && (now - last >= 400 || received == total)) {
                        last = now;
                        progress.bytes(received, total);
                    }
                }
            }
        } finally {
            connection = null;
            c.disconnect();
        }
    }

    private static int flags() {
        return Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
    }
    private static long code(PackageInfo info) {
        return Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode;
    }
    private static Signature[] signers(PackageInfo info) {
        if (Build.VERSION.SDK_INT < 28) return info.signatures;
        return info.signingInfo == null ? null : info.signingInfo.getApkContentsSigners();
    }
    private static String sha256(File file) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        try (InputStream in = new FileInputStream(file)) {
            byte[] buffer = new byte[32768];
            int n;
            while ((n = in.read(buffer)) != -1) {
                if (Thread.currentThread().isInterrupted()) throw new IOException();
                digest.update(buffer, 0, n);
            }
        }
        return hex(digest);
    }
    private static String hex(MessageDigest digest) {
        StringBuilder sha = new StringBuilder();
        for (byte b : digest.digest()) {
            sha.append(Character.forDigit((b & 255) >>> 4, 16));
            sha.append(Character.forDigit(b & 15, 16));
        }
        return sha.toString();
    }
    private boolean verified(PackageInfo me, JSONObject item, File file, String digest) throws Exception {
        if (!item.getString("sha256").equals(digest)) return false;
        PackageInfo candidate = host.getPackageManager().getPackageArchiveInfo(file.getAbsolutePath(), flags());
        if (candidate == null || !me.packageName.equals(candidate.packageName) ||
            code(candidate) != item.getLong("versionCode") || code(candidate) <= code(me) ||
            !item.getString("versionName").equals(candidate.versionName)) return false;
        Signature[] mine = signers(me), theirs = signers(candidate);
        return mine != null && mine.length == 1 && theirs != null && theirs.length == 1 && mine[0].equals(theirs[0]);
    }
}
