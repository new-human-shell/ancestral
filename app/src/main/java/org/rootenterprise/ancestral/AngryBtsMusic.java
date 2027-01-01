package org.rootenterprise.ancestral;

import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.Context;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.os.Build;
import android.provider.MediaStore.Audio.Media;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import javax.net.ssl.HttpsURLConnection;

/** Only numbered tracks can be requested. Both entry points run on the
 * WebView resource thread, never on the UI thread. */
final class AngryBtsMusic {
    private static final String[] HOSTS = {"ld0.org", "thedynamiclinker.com"};
    private static final int[] BYTES = {5462756, 7320284, 7390460, 7887884, 10948172, 9338588};
    private static final String[] DIGESTS = {
        "dfc96118d95d50986ec39c85cc9ea5528c39d18ccf059832dbe1c0cd01f7725d",
        "303064de457b38c62e1bb009db6943d7e94b48788a6a372f4b68614fba544dc2",
        "daf87f5e14bd390dcac0c57ba1fd28201a43d7a0f102405a2b52a8f3af6ec907",
        "0020db7cc170178f287c9755068893ea2fefd4a730029bf75afd9983109d1f8f",
        "e1043144f64f422ddee28c6c2dd4226e55e1b2a7f391a9b105b4e9ece5320e83",
        "ada57edba04f6bee18617d3bcc5c6a71d5ec7a4aa4b7a7be84092944038dca66"
    };
    private static final Object[] LOCKS = {
        new Object(), new Object(), new Object(), new Object(), new Object(), new Object()
    };

    // A preload and play may race. Serialize just the requested track, and
    // keep only complete, verified recordings in persistent private storage.
    static InputStream score(Context context, int index) throws IOException {
        if (index < 0 || index >= BYTES.length) return null;
        synchronized (LOCKS[index]) {
            File dir = new File(context.getNoBackupFilesDir(), "bts-score-v1");
            if (!dir.isDirectory() && !dir.mkdirs() && !dir.isDirectory()) return null;
            File song = new File(dir, index + ".mp3");
            if (valid(song, index)) return new FileInputStream(song);
            File part = new File(dir, index + ".part");
            for (String host : HOSTS) {
                try {
                    download(host, index, part);
                    if (valid(part, index) && part.renameTo(song)) return new FileInputStream(song);
                } catch (IOException unavailable) {
                    // Try the mirror. If both fail, the player can skip or retry.
                } finally {
                    part.delete();
                }
            }
            return null;
        }
    }

    private static void download(String host, int index, File part) throws IOException {
        URL url = new URL("https://" + host + "/bts-house/score/v1/" + index + ".mp3");
        HttpsURLConnection c = (HttpsURLConnection)url.openConnection();
        try {
            c.setInstanceFollowRedirects(false);
            c.setUseCaches(false);
            c.setConnectTimeout(8000);
            c.setReadTimeout(15000);
            c.setRequestProperty("Accept-Encoding", "identity");
            int remaining = BYTES[index];
            if (c.getResponseCode() != 200 || c.getContentLength() > remaining) throw new IOException();
            try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(part)) {
                byte[] buffer = new byte[32768];
                for (int n; (n = in.read(buffer)) != -1;) {
                    if ((remaining -= n) < 0) throw new IOException();
                    out.write(buffer, 0, n);
                }
                if (remaining != 0) throw new IOException();
            }
        } finally {
            c.disconnect();
        }
    }

    private static boolean valid(File file, int index) throws IOException {
        if (file.length() != BYTES[index]) return false;
        try (InputStream in = new FileInputStream(file)) {
            MessageDigest hash = MessageDigest.getInstance("SHA-256");
            byte[] buffer = new byte[32768];
            for (int n; (n = in.read(buffer)) != -1;) hash.update(buffer, 0, n);
            String digest = DIGESTS[index];
            int i = 0;
            for (byte b : hash.digest()) {
                if (Character.forDigit((b & 255) >>> 4, 16) != digest.charAt(i++) ||
                        Character.forDigit(b & 15, 16) != digest.charAt(i++)) return false;
            }
            return true;
        } catch (NoSuchAlgorithmException e) {
            throw new IOException(e);
        }
    }

    // Family Fling's optional personal MP3s still use the media library.
    private static final String[] TRACKS = {
        "bts-방탄소년단-butter-official-mv.mp3",
        "bts-방탄소년단-dynamite-official-mv.mp3",
        "bts-방탄소년단-idol-official-mv.mp3",
        "bts-방탄소년단-작은-것들을-위한-시-boy-with-luv-feat-halsey-official-mv.mp3",
        "bts-방탄소년단-피-땀-눈물-blood-sweat-and-tears-official-mv.mp3",
        "bts-방탄소년단-permission-to-dance-official-mv.mp3"
    };

    static InputStream open(Context context, int index) throws IOException {
        if (index < 0 || index >= TRACKS.length) return null;
        String grant = Build.VERSION.SDK_INT >= 33 ? "android.permission.READ_MEDIA_AUDIO"
                : "android.permission.READ_EXTERNAL_STORAGE";
        if (context.checkSelfPermission(grant) != PackageManager.PERMISSION_GRANTED) return null;
        ContentResolver resolver = context.getContentResolver();
        try (Cursor rows = resolver.query(Media.EXTERNAL_CONTENT_URI, new String[]{Media._ID},
                Media.DISPLAY_NAME + " = ?", new String[]{TRACKS[index]}, Media.DATE_ADDED + " DESC")) {
            if (rows == null || !rows.moveToFirst()) return null;
            return resolver.openInputStream(ContentUris.withAppendedId(Media.EXTERNAL_CONTENT_URI, rows.getLong(0)));
        } catch (RuntimeException unavailable) {
            // Storage may disappear or its grant may be revoked mid-song.
            return null;
        }
    }

    private AngryBtsMusic() {}
}
