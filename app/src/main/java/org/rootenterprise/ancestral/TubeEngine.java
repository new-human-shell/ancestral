package org.rootenterprise.ancestral;

import android.content.Context;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.os.Build;
import android.system.Os;

import java.io.BufferedInputStream;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.file.Files;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CancellationException;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import javax.net.ssl.HttpsURLConnection;

/**
 * Adapted from thedynamiclinker.com/native/ytdl. Use the signed CEO package's
 * installed binaries and packaged runtime, never its UI, account or private data.
 * Keep the temporary media, runtime and process under Ancestral's own UID.
 */
final class TubeEngine {
    private static final String PACKAGE = "org.rootenterprise.ytdl";
    private static final String CERT = "50918d1c5a292916ebfcdda87d6a63a5f44c8d64ba3b0d012efffb57109bbb6d";
    private final Context context;
    private volatile Process process;
    volatile HttpsURLConnection connection;
    private volatile boolean cancelled;
    final File work;

    TubeEngine(Context context) {
        this.context = context.getApplicationContext();
        work = new File(this.context.getNoBackupFilesDir(), "tubes-transfer");
    }

    // Both the signing identity and the binary paths come from this same snapshot.
    private static PackageInfo installed(Context context) throws Exception {
        PackageInfo pkg = context.getPackageManager().getPackageInfo(PACKAGE, PackageManager.GET_SIGNING_CERTIFICATES);
        Signature[] signers = pkg.signingInfo.getApkContentsSigners();
        if (signers.length != 1 || !pkg.applicationInfo.enabled) throw new IOException();
        byte[] hash = MessageDigest.getInstance("SHA-256").digest(signers[0].toByteArray());
        for (int i = 0; i < hash.length; i++) {
            if ((hash[i] & 255) != Integer.parseInt(CERT.substring(2*i, 2*i+2), 16))
                throw new IOException("Unexpected YTDL signing certificate");
        }
        for (String name : new String[]{"python", "qjs", "ffmpeg", "ffprobe"}) {
            File file = new File(pkg.applicationInfo.nativeLibraryDir, "lib" + name + ".so");
            if (!file.isFile() || !file.canExecute()) throw new IOException("Missing YTDL component");
        }
        return pkg;
    }

    static String unavailable(Context context) {
        if (Build.VERSION.SDK_INT < 29 || !Arrays.asList(Build.SUPPORTED_ABIS).contains("arm64-v8a"))
            return "Downloads need a 64-bit ARM phone with Android 10 or later.";
        try {
            installed(context);
            return "";
        } catch (PackageManager.NameNotFoundException missing) {
            return "Install YTDL with Update All to save songs and videos.";
        } catch (Exception invalid) {
            return "Check that YTDL is enabled and up to date in Update All.";
        }
    }

    void cancel() {
        cancelled = true;
        HttpsURLConnection pending = connection;
        if (pending != null) pending.disconnect();
        Process p = process;
        if (p != null) {
            // YTDL's launcher watches stdin for EOF and also stops any child converters.
            try { p.getOutputStream().close(); }
            catch (IOException ignored) { p.destroy(); }
        }
    }

    void check() {
        if (cancelled) throw new CancellationException();
    }

    static void remove(File file) {
        if (!Files.isSymbolicLink(file.toPath()) && file.isDirectory()) {
            File[] files = file.listFiles();
            if (files != null) for (File child : files) remove(child);
        }
        file.delete();
    }

    void copy(InputStream input, OutputStream output, byte[] buffer) throws IOException {
        int read;
        while ((read = input.read(buffer)) >= 0) {
            check();
            output.write(buffer, 0, read);
        }
    }

    private File install(PackageInfo pkg) throws Exception {
        File root = new File(context.getNoBackupFilesDir(), "tubes-runtime");
        File ready = new File(root, "installed-" + pkg.getLongVersionCode() + "-" + pkg.lastUpdateTime);
        if (ready.isFile()) return root;
        remove(root);
        if (!root.mkdirs()) throw new IOException("Cannot create runtime folder");
        byte[] buffer = new byte[64 * 1024];
        String inside = root.getCanonicalPath() + "/";
        try (ZipInputStream input = new ZipInputStream(new BufferedInputStream(
                context.getPackageManager().getResourcesForApplication(pkg.applicationInfo)
                    .getAssets().open("runtime.zip")))) {
            ZipEntry entry;
            while ((entry = input.getNextEntry()) != null) {
                check();
                if (entry.isDirectory()) continue;
                File file = new File(root, entry.getName());
                if (!file.getCanonicalPath().startsWith(inside)) throw new IOException("Invalid package");
                file.getParentFile().mkdirs();
                try (FileOutputStream out = new FileOutputStream(file)) {
                    copy(input, out, buffer);
                }
            }
        }
        for (String line : Files.readAllLines(new File(root, "links").toPath())) {
            String[] fields = line.split("\t", 2);
            if (fields.length != 2 || new File(fields[1]).isAbsolute()) throw new IOException("Invalid link");
            File link = new File(root, fields[0]);
            File target = new File(link.getParentFile(), fields[1]);
            if (!link.getCanonicalPath().startsWith(inside) || !target.getCanonicalPath().startsWith(inside))
                throw new IOException("Invalid link");
            Os.symlink(fields[1], link.getPath());
        }
        if (!ready.createNewFile()) throw new IOException("Could not finish setup");
        return root;
    }

    // No filenames or free-form URLs enter the command. Prefer H.264 + AAC
    // for phone playback, and require an audio stream for every MP4.
    static List<String> arguments(String source, String format, String bin) {
        if (!TubeMovies.validSource(source)) throw new IllegalArgumentException("Invalid recording.");
        List<String> args = new ArrayList<>(Arrays.asList(
            "--ignore-config", "--no-plugin-dirs", "--no-remote-components", "--no-cache-dir",
            "--no-playlist", "--playlist-items", "1", "--no-simulate", "--match-filters", "!is_live",
            "--abort-on-unavailable-fragments", "--socket-timeout", "30", "--retries", "3",
            "--no-js-runtimes", "--js-runtimes", "quickjs:" + bin + "/libqjs.so",
            "--ffmpeg-location", bin + "/libffmpeg.so", "--color", "never", "--newline", "--progress",
            "--progress-delta", "0.5", "--progress-template", "download:percent=%(progress._percent_str)s",
            "--print", "post_process:processing=%(ext)s", "--print", "after_move:complete=%(ext)s",
            "-o", "media.%(ext)s"));
        if ("mp3".equals(format)) {
            Collections.addAll(args, "-f", "ba/b", "--extract-audio", "--audio-format", "mp3", "--audio-quality", "0");
        } else if ("m4a".equals(format)) {
            // Only the native picture-track job requests this temporary file.
            Collections.addAll(args, "-f", "ba[ext=m4a][acodec^=mp4a]");
        } else if ("mp4".equals(format)) {
            Collections.addAll(args, "-f", "bv[ext=mp4][vcodec^=avc1]+ba[ext=m4a]/b[ext=mp4][vcodec^=avc1]/bv[ext=mp4]+ba[ext=m4a]/b[ext=mp4]",
                    "--merge-output-format", "mp4");
        } else throw new IllegalArgumentException("Choose MP3 or MP4.");
        Collections.addAll(args, "--", "astounding".equals(source) ? GPTBridge.MOVIE : "https://www.youtube.com/watch?v=" + source);
        return args;
    }

    interface Listener { void update(String line); }

    void prepare() throws IOException {
        check();
        remove(work);
        if (!work.mkdir()) throw new IOException("Cannot prepare storage");
    }

    void run(String source, String format, Listener listener) throws Exception {
        prepare();
        PackageInfo pkg = installed(context);
        File root = install(pkg);
        check();
        String bin = pkg.applicationInfo.nativeLibraryDir;
        String python = root + "/python/usr";
        List<String> command = new ArrayList<>();
        Collections.addAll(command, bin + "/libpython.so", "-B", "-u", root + "/launcher.py");
        command.addAll(arguments(source, format, bin));
        ProcessBuilder builder = new ProcessBuilder(command).directory(work).redirectErrorStream(true);
        Map<String, String> env = builder.environment();
        env.put("LD_LIBRARY_PATH", python + "/lib:" + root + "/ffmpeg/usr/lib");
        env.put("PYTHONHOME", python);
        env.put("PYTHONUTF8", "1");
        env.put("HOME", work.getPath());
        env.put("TMPDIR", work.getPath());
        env.put("SSL_CERT_FILE", python + "/lib/python3.12/site-packages/certifi/cacert.pem");
        env.put("PATH", env.get("PATH") + ":" + bin);
        Process p = process = builder.start();
        try (BufferedReader output = new BufferedReader(new InputStreamReader(p.getInputStream()))) {
            check();
            listener.update("starting");
            String line;
            while ((line = output.readLine()) != null) {
                check();
                listener.update(line);
            }
            int code = p.waitFor();
            check();
            if (code != 0) throw new IOException("Download failed");
        } finally {
            process = null;
            try { p.getOutputStream().close(); } catch (IOException ignored) { p.destroy(); }
        }
    }
}
