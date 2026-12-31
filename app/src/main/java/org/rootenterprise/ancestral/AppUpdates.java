package org.rootenterprise.ancestral;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.ConnectivityManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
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
    private final MainActivity host;
    private final WebView view;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private volatile HttpsURLConnection connection;
    private boolean busy;
    private JSONObject staged;
    private long newest;

    AppUpdates(MainActivity host, WebView view) {
        this.host = host;
        this.view = view;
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
        host.runOnUiThread(() -> {
            if (!active()) return;
            if (!"downloading".equals(step)) busy = false;
            view.evaluateJavascript("window.FarmUpdates?.reply(" + JSONObject.quote(step) + ","
                + JSONObject.quote(current) + "," + JSONObject.quote(next) + ")", null);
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
                String current = "", version = "";
                try {
                    PackageManager pm = host.getPackageManager();
                    PackageInfo me = pm.getPackageInfo(host.getPackageName(), flags());
                    current = me.versionName;
                    // The phone may have been left open through several releases.
                    // A tap consents to the version shown, never a replacement.
                    if (install && staged == null) throw new IOException();
                    String requested = install ? staged.getString("sha256") : "";
                    JSONObject item = latest();
                    boolean confirmed = requested.equals(item.getString("sha256"));
                    version = item.getString("versionName");
                    long offered = item.getLong("versionCode");
                    if (offered < code(me)) throw new Publishing();
                    if (offered == code(me)) {
                        staged = null;
                        UpdateFile.path(host).delete();
                        report("current", current, "");
                        return;
                    }
                    File file = UpdateFile.path(host);
                    if (!file.isFile() || !verified(me, item, file, sha256(file))) {
                        staged = null;
                        if (confirmed) throw new IOException();
                        ConnectivityManager net = (ConnectivityManager)host.getSystemService(MainActivity.CONNECTIVITY_SERVICE);
                        if (!allowMetered && (net == null || net.isActiveNetworkMetered())) {
                            report("metered", current, version);
                            return;
                        }
                        report("downloading", current, version);
                        File temp = File.createTempFile("ancestral-update-", ".apk", host.getCacheDir());
                        try {
                            try (FileOutputStream out = new FileOutputStream(temp)) {
                                fetch(APK, out, MAX_APK);
                                out.getFD().sync();
                            }
                            // The APK and catalog can change between requests. Refresh
                            // the small catalog once before rejecting a new download.
                            String digest = sha256(temp);
                            if (!item.getString("sha256").equals(digest)) {
                                item = latest();
                                version = item.getString("versionName");
                            }
                            if (!verified(me, item, temp, digest) || !temp.renameTo(file)) throw new IOException();
                        } finally {
                            temp.delete();
                        }
                    }
                    staged = item;
                    boolean permission = Build.VERSION.SDK_INT < 26 || pm.canRequestPackageInstalls();
                    if (confirmed) {
                        String before = current, after = version;
                        host.runOnUiThread(() -> launch(permission, before, after));
                    } else report(permission ? "ready" : "permission", current, version);
                } catch (Publishing pending) {
                    report("publishing", current, "");
                } catch (Exception e) {
                    report("failed", current, version);
                }
            });
        });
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
        } catch (java.net.UnknownHostException | java.net.SocketException offline) {
            // An already verified download can still be installed offline.
            if (staged == null) throw offline;
            return staged;
        }
        if (staged != null && !live.equals(staged.getString("sha256"))) staged = null;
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
        fetch(url, bytes, 128 * 1024);
        JSONObject index = new JSONObject(new String(bytes.toByteArray(), StandardCharsets.UTF_8));
        if (index.getInt("schema") != 1) throw new IOException();
        JSONArray apps = index.getJSONArray("apps");
        JSONObject found = null;
        for (int i = 0; i < apps.length(); i++) {
            JSONObject entry = apps.getJSONObject(i);
            if (!host.getPackageName().equals(entry.getString("packageName"))) continue;
            if (found != null || !APK.equals(entry.getString("url"))
                || !entry.getString("versionName").matches("[0-9]+([.][0-9]+){2}")
                || !entry.getString("sha256").matches("[0-9a-f]{64}")
                || entry.getLong("versionCode") < 1) throw new IOException();
            found = entry;
        }
        if (found == null) throw new IOException();
        newest = Math.max(newest, found.getLong("versionCode"));
        if (staged != null && newest > staged.getLong("versionCode")) staged = null;
        return found;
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

    private void fetch(String url, OutputStream out, int limit) throws IOException {
        HttpsURLConnection c = connect(url, APK.equals(url));
        try {
            int status = c.getResponseCode();
            if (status != 200 || c.getContentLength() > limit) throw new IOException();
            try (InputStream in = c.getInputStream()) {
                byte[] buffer = new byte[32768];
                int n;
                while ((n = in.read(buffer)) != -1) {
                    if (worker.isShutdown() || (limit -= n) < 0) throw new IOException();
                    out.write(buffer, 0, n);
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
            while ((n = in.read(buffer)) != -1) digest.update(buffer, 0, n);
        }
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
