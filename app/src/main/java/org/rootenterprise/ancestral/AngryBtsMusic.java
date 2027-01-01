package org.rootenterprise.ancestral;

import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.Context;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.os.Build;
import android.provider.MediaStore.Audio.Media;
import java.io.IOException;
import java.io.InputStream;

/** The six original downloads, streamed locally. No file paths or general
 * media queries are accepted from the WebView. Runs on its resource thread. */
final class AngryBtsMusic {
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
