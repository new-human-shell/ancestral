package org.rootenterprise.ancestral;

import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.Context;
import android.content.pm.PackageManager;
import android.content.res.AssetManager;
import android.database.Cursor;
import android.os.Build;
import android.provider.MediaStore.Audio.Media;
import java.io.IOException;
import java.io.InputStream;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

/** The six original downloads, streamed locally. No file paths or general
 * media queries are accepted from the WebView. Runs on its resource thread. */
final class AngryBtsMusic {
    // Read only named assets. No code from the other app is loaded. The six
    // recordings live in BTS House Offline, outside the public release.
    private static final String HOUSE = "org.rootenterprise.btshouse.offline";
    private static final int[] BYTES = {5605508, 7486892, 7557068, 8053868, 11114780, 9476156};
    private static final String[] DIGESTS = {
        "1e146feab0549613e36b79e0e09dcfc62ecedcbfd806463c0a7bc006b9444432",
        "20e92d81c0405108c38d88a72c93c33eaf5aa3589c1f16736610f986e4d9a49a",
        "955cfa4ee5658fb0db1fc6a4d2fa3c5898a1a786554b826204dcaf794f5bb60e",
        "538cc0ebb204c2c658a26f82236ae8a178183aa23f3e1b066be8b71fccb8d5d3",
        "fa03cdb13dfdaef2d962a6e6fc3d483f6b112aa9fac6b39b7b878279b2f1615e",
        "de65574fe914c9b38d20c3e4ea67caa8a3f643a296a1e20e5cb129ea9b0973f0"
    };

    static boolean installed(Context context) {
        try {
            return context.getPackageManager().getApplicationInfo(HOUSE, 0).enabled;
        } catch (PackageManager.NameNotFoundException | SecurityException e) {
            return false;
        }
    }

    static InputStream score(Context context, int index) throws IOException {
        if (index < 0 || index >= BYTES.length) return null;
        try {
            AssetManager assets = context.getPackageManager().getResourcesForApplication(HOUSE).getAssets();
            return checked(assets.open("bts-score/" + index + ".mp3", AssetManager.ACCESS_RANDOM), index);
        } catch (PackageManager.NameNotFoundException | SecurityException e) {
            return null;
        }
    }

    // AssetInputStream can rewind in the same signed APK without allocating
    // a second copy of the song. Check the exact bytes before playback.
    private static InputStream checked(InputStream source, int index) throws IOException {
        boolean valid = false;
        try {
            MessageDigest hash = MessageDigest.getInstance("SHA-256");
            source.mark(BYTES[index] + 1);
            byte[] buffer = new byte[32768];
            int remaining = BYTES[index];
            for (int n; (n = source.read(buffer)) != -1;) {
                if (n > remaining) return null;
                hash.update(buffer, 0, n);
                remaining -= n;
            }
            if (remaining != 0) return null;
            String digest = DIGESTS[index];
            int i = 0;
            for (byte b : hash.digest()) {
                if (Character.forDigit((b & 255) >>> 4, 16) != digest.charAt(i++) ||
                        Character.forDigit(b & 15, 16) != digest.charAt(i++)) return null;
            }
            source.reset();
            valid = true;
            return source;
        } catch (NoSuchAlgorithmException e) {
            throw new IOException(e);
        } finally {
            if (!valid) source.close();
        }
    }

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
