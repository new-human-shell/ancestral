package org.rootenterprise.ancestral;

import android.content.Context;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.system.Os;

import java.io.*;
import java.net.URL;
import java.nio.file.Files;
import java.security.MessageDigest;
import java.util.Map;
import java.util.concurrent.CancellationException;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;
import java.util.zip.ZipInputStream;
import javax.net.ssl.HttpsURLConnection;

/** Adapted from native/ytdl/Engine and Ancestral TubeEngine. One synchronized
 * runtime install, then one private staging directory per approved video. */
final class LuTubeEngine {
    private static final String SIGNER = "50918d1c5a292916ebfcdda87d6a63a5f44c8d64ba3b0d012efffb57109bbb6d";
    private final Context context;
    private final String id;
    private volatile boolean cancelled;
    private volatile Process process;
    private volatile HttpsURLConnection connection;
    final File work;
    String problem = "Check your connection and storage, then try again.";

    LuTubeEngine(Context context, String id) {
        this.context = context.getApplicationContext();
        this.id = id;
        this.work = new File(context.getNoBackupFilesDir(), "lutube-" + id);
    }

    void cancel() {
        cancelled = true;
        HttpsURLConnection c = connection;
        if (c != null) c.disconnect();
        Process p = process;
        if (p != null) {
            try { p.getOutputStream().close(); } catch (IOException ignored) { p.destroy(); }
        }
    }

    void check() {
        if (cancelled) throw new CancellationException();
    }

    static void remove(File file) {
        if (!Files.isSymbolicLink(file.toPath()) && file.isDirectory()) {
            File[] children = file.listFiles();
            if (children != null) for (File child : children) remove(child);
        }
        file.delete();
    }

    void copy(InputStream input, OutputStream output, long limit) throws IOException {
        byte[] buffer = new byte[128 * 1024];
        int n;
        while ((n = input.read(buffer)) != -1) {
            check();
            if ((limit -= n) < 0) throw new IOException("Unexpected size");
            output.write(buffer, 0, n);
        }
    }

    // The standalone app bundles this exact archive. Ancestral ships the
    // small executables and retrieves the supporting package once. No
    // package installer, intent, account access or external app required.
    private void runtime(File root) throws Exception {
        if ("org.ld0.lutube".equals(context.getPackageName())) {
            try (InputStream stream = context.getAssets().open("runtime.zip")) {
                unpack(root, stream);
            }
            return;
        }
        File file = new File(work, "support.apk");
        HttpsURLConnection c = connection = (HttpsURLConnection)
            new URL("https://ld0.org/yhwh/android/ytdl.apk").openConnection();
        c.setInstanceFollowRedirects(false);
        c.setUseCaches(false);
        c.setConnectTimeout(15000);
        c.setReadTimeout(45000);
        try {
            if (c.getResponseCode() != 200) throw new IOException("Unable to get support files");
            try (InputStream src = c.getInputStream(); OutputStream out = new FileOutputStream(file)) {
                copy(src, out, 96L * 1024 * 1024);
            }
        } finally {
            c.disconnect();
            connection = null;
        }
        check();
        PackageInfo pkg = context.getPackageManager().getPackageArchiveInfo(
                file.getAbsolutePath(), PackageManager.GET_SIGNING_CERTIFICATES);
        if (pkg == null || !"org.rootenterprise.ytdl".equals(pkg.packageName)
                || pkg.signingInfo == null || pkg.getLongVersionCode() < 1)
            throw new IOException("Invalid package");
        Signature[] signers = pkg.signingInfo.getApkContentsSigners();
        if (signers.length != 1) throw new IOException("Wrong signer");
        byte[] hash = MessageDigest.getInstance("SHA-256").digest(signers[0].toByteArray());
        for (int i = 0; i < hash.length; i++)
            if ((hash[i] & 255) != Integer.parseInt(SIGNER.substring(2*i, 2*i+2), 16))
                throw new IOException("Wrong signing identity");
        try (ZipFile archive = new ZipFile(file)) {
            ZipEntry data = archive.getEntry("assets/runtime.zip");
            if (data == null) throw new IOException("Missing runtime");
            try (InputStream input = archive.getInputStream(data)) { unpack(root, input); }
        } finally {
            file.delete();
        }
    }

    private void unpack(File root, InputStream input) throws Exception {
        String prefix = root.getCanonicalPath() + "/";
        try (ZipInputStream archive = new ZipInputStream(new BufferedInputStream(input))) {
            ZipEntry entry;
            while ((entry = archive.getNextEntry()) != null) {
                check();
                if (entry.isDirectory()) continue;
                File file = new File(root, entry.getName());
                if (!file.getCanonicalPath().startsWith(prefix)) throw new IOException("Invalid path");
                file.getParentFile().mkdirs();
                try (FileOutputStream out = new FileOutputStream(file)) {
                    copy(archive, out, 512L * 1024 * 1024);
                }
            }
        }
        for (String line : Files.readAllLines(new File(root, "links").toPath())) {
            String[] fields = line.split("\t", 2);
            if (fields.length != 2 || new File(fields[1]).isAbsolute()) throw new IOException("Invalid link");
            File link = new File(root, fields[0]);
            File target = new File(link.getParentFile(), fields[1]);
            if (!link.getCanonicalPath().startsWith(prefix) || !target.getCanonicalPath().startsWith(prefix))
                throw new IOException("Invalid link");
            Os.symlink(fields[1], link.getPath());
        }
    }

    private File install() throws Exception {
        synchronized (LuTubeEngine.class) {
            check();
            File root = new File(context.getNoBackupFilesDir(), "lutube.runtime");
            String revision = "org.ld0.lutube".equals(context.getPackageName())
                ? Long.toString(context.getPackageManager().getPackageInfo(context.getPackageName(), 0).getLongVersionCode())
                : "arm64-0.18.1-2";
            File ready = new File(root, "ready-" + revision);
            if (ready.isFile()) return root;
            remove(root);
            if (!root.mkdirs()) throw new IOException("Cannot create runtime folder");
            runtime(root);
            if (!ready.createNewFile()) throw new IOException("Could not finish setup");
            return root;
        }
    }

    private void environment(ProcessBuilder builder, File root, String bin) {
        String python = root + "/python/usr";
        Map<String, String> env = builder.environment();
        env.put("LD_LIBRARY_PATH", python + "/lib:" + root + "/ffmpeg/usr/lib");
        env.put("PYTHONHOME", python);
        env.put("PYTHONUTF8", "1");
        env.put("HOME", work.getPath());
        env.put("TMPDIR", work.getPath());
        env.put("SSL_CERT_FILE", python + "/lib/python3.12/site-packages/certifi/cacert.pem");
        env.put("PATH", env.get("PATH") + ":" + bin);
        env.remove("YTDL_SESSION_LENGTH");
    }

    // Metadata only. A channel is resolved from a validated YouTube channel ID.
    org.json.JSONArray search(String query, boolean channel) throws Exception {
        remove(work);
        if (!work.mkdir()) throw new IOException("Cannot prepare search");
        try {
            File root = install();
            check();
            String bin = context.getApplicationInfo().nativeLibraryDir;
            String target = channel ? "https://www.youtube.com/channel/" + query + "/videos" : "ytsearch12:" + query;
            ProcessBuilder builder = new ProcessBuilder(bin + "/libpython.so", "-B", "-u", root + "/launcher.py",
                "--ignore-config", "--no-plugin-dirs", "--no-remote-components", "--no-cache-dir",
                "--flat-playlist", "--skip-download", "--playlist-end", "12", "--dump-json",
                "--no-warnings", "--socket-timeout", "12", "--retries", "1", "--", target)
                .directory(work).redirectErrorStream(true);
            environment(builder, root, bin);
            Process p = process = builder.start();
            org.json.JSONArray results = new org.json.JSONArray();
            try (BufferedReader output = new BufferedReader(new InputStreamReader(p.getInputStream()))) {
                String line;
                while ((line = output.readLine()) != null) {
                    check();
                    if (!line.startsWith("{") || line.length() > 1000000) continue;
                    try {
                        org.json.JSONObject raw = new org.json.JSONObject(line);
                        String id = raw.optString("id"), title = raw.optString("title");
                        String cid = raw.optString("channel_id");
                        if (!id.matches("[A-Za-z0-9_-]{11}") || title.isEmpty() || raw.optBoolean("is_live")
                            || "is_upcoming".equals(raw.optString("live_status"))) continue;
                        org.json.JSONObject row = new org.json.JSONObject();
                        row.put("id", id);
                        row.put("title", title.substring(0, Math.min(300, title.length())));
                        String name = raw.optString("channel", raw.optString("uploader", "YouTube"));
                        row.put("channel", name.substring(0, Math.min(200, name.length())));
                        if (cid.matches("UC[A-Za-z0-9_-]{22}")) row.put("channelId", cid);
                        results.put(row);
                    } catch (org.json.JSONException ignored) {}
                }
                if (p.waitFor() != 0 && results.length() == 0) throw new IOException("Search unavailable");
                return results;
            } finally { process = null; p.destroy(); }
        } finally { remove(work); }
    }

    interface Progress { void send(int pct, long eta, String phase); }

    File download(Progress progress) throws Exception {
        check();
        if (!id.matches("[a-zA-Z0-9_-]{11}") || !LuTubeService.catalog(context).containsKey(id))
            throw new IOException("Video not approved");
        remove(work);
        if (!work.mkdir()) throw new IOException("Cannot prepare storage");
        File root = install();
        check();
        String bin = context.getApplicationInfo().nativeLibraryDir;
        // No user-provided URLs, flags, destinations or account data.
        ProcessBuilder builder = new ProcessBuilder(bin + "/libpython.so", "-B", "-u", root + "/launcher.py",
            "--ignore-config", "--no-plugin-dirs", "--no-remote-components", "--no-cache-dir",
            "--no-playlist", "--playlist-items", "1", "--no-simulate", "--match-filters", "!is_live",
            "--abort-on-unavailable-fragments", "--socket-timeout", "25", "--retries", "3",
            "--concurrent-fragments", "3", "--sleep-requests", "0.75",
            "--no-js-runtimes", "--js-runtimes", "quickjs:" + bin + "/libqjs.so",
            "--ffmpeg-location", bin + "/libffmpeg.so", "--color", "never", "--newline", "--progress",
            "--progress-delta", "0.7", "--progress-template", "download:percent=%(progress._percent_str)s|%(progress.eta)s|%(info.vcodec)s|%(info.acodec)s",
            "--print", "after_move:complete=%(id)s.%(ext)s", "-o", "media.%(ext)s",
            "-f", "bv[height<=720][ext=mp4][vcodec^=avc1]+ba[ext=m4a]/b[ext=mp4][vcodec^=avc1]/b[ext=mp4]",
            "--merge-output-format", "mp4", "--", "https://www.youtube.com/watch?v=" + id)
                .directory(work).redirectErrorStream(true);
        environment(builder, root, bin);
        Process p = process = builder.start();
        try (BufferedReader output = new BufferedReader(new InputStreamReader(p.getInputStream()))) {
            check();
            boolean complete = false;
            String line;
            while ((line = output.readLine()) != null) {
                check();
                if (line.equals("complete=" + id + ".mp4")) complete = true;
                else if (line.startsWith("percent=")) {
                    try {
                        String[] fields = line.substring(8).split("\\|", -1);
                        float value = Float.parseFloat(fields[0].replace("%", "").trim());
                        if (!Float.isFinite(value) || fields.length != 4) continue;
                        boolean audio = "none".equals(fields[2]);
                        boolean videoOnly = "none".equals(fields[3]);
                        int pct = Math.max(0, Math.min(98, Math.round(audio ? 80 + value * .18f : videoOnly ? value * .8f : value * .98f)));
                        long eta = -1;
                        try { eta = Long.parseLong(fields[1]); } catch (NumberFormatException ignored) {}
                        progress.send(pct, eta, audio ? "Audio" : videoOnly ? "Video" : "Downloading");
                    } catch (NumberFormatException ignored) {}
                } else if (line.startsWith("ERROR:")) {
                    String error = line.toLowerCase(java.util.Locale.ROOT);
                    if (error.contains("space left")) problem = "Free up space, then try again.";
                    else if (error.contains("403"))
                        problem = "YouTube refused the download. Try again later or add an MP4 in Grown-ups.";
                    else if (error.contains("sign in") || error.contains("private") || error.contains("drm"))
                        problem = "YouTube needs access for this video. Try another one.";
                    else if (error.contains("requested format") || error.contains("unavailable"))
                        problem = "This video is unavailable to save right now.";
                }
            }
            File media = new File(work, "media.mp4");
            if (p.waitFor() != 0 || !complete || media.length() == 0) throw new IOException("Incomplete download");
            check();
            return media;
        } finally {
            process = null;
            try { p.getOutputStream().close(); } catch (IOException ignored) { p.destroy(); }
        }
    }
}
