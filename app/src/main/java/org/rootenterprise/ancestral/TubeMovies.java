package org.rootenterprise.ancestral;

import android.content.ContentUris;
import android.content.Context;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import android.provider.MediaStore;
import android.provider.MediaStore.MediaColumns;
import android.provider.OpenableColumns;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayInputStream;
import java.io.FileInputStream;
import java.io.IOException;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.json.JSONArray;
import org.json.JSONObject;

/** Candidate keys never leave this WebView. Only native code knows the URI
 * returned by MediaStore or the document provider when a recording was saved. */
final class TubeMovies {
    private static final int LIMIT = 512;
    private final Context context;
    private final Map<String, Movie> choices = new HashMap<>();
    private final Map<String, Movie> playing = new LinkedHashMap<>();
    private boolean closed;

    TubeMovies(Context context) { this.context = context; }

    static boolean validSource(String source) {
        return source != null && ("astounding".equals(source) || source.matches("[A-Za-z0-9_-]{11}"));
    }

    private static SharedPreferences saved(Context context) {
        return context.getSharedPreferences("tubes-recordings", Context.MODE_PRIVATE);
    }

    // Remember the last successful save per recording and format, even if the
    // user chose a completely different name or a one-time destination.
    static void remember(Context context, String source, String ext, Uri target, long size) {
        saved(context).edit().putString(source + ext, target.toString()).putLong(source + ext + ".size", size).apply();
    }

    // Inserts may return the primary volume while a collection query uses
    // the merged external volume. Both address the same MediaStore row.
    private static Uri identity(Uri uri) {
        String prefix = "content://media/external_primary/";
        String value = uri.toString();
        return value.startsWith(prefix) ? Uri.parse("content://media/external/" + value.substring(prefix.length())) : uri;
    }

    private static final class Movie {
        final Uri uri;
        final String name, ext;
        final long size;

        Movie(Uri uri, String name, long size) {
            this.uri = uri;
            this.name = name;
            this.ext = name.substring(name.length() - 4).toLowerCase(Locale.ROOT);
            this.size = size;
        }
    }

    private static boolean usable(String name, long size) {
        if (name == null || name.length() > 255 || name.startsWith(".") || size <= 0
                || name.indexOf('/') >= 0 || name.indexOf('\\') >= 0) return false;
        String lower = name.toLowerCase(Locale.ROOT);
        return lower.endsWith(".mp4") || lower.endsWith(".mp3");
    }

    private void scan(Map<Uri, Movie> found, Uri collection, String folder) {
        // Before Android 10 the downloader is unavailable. Existing indexed
        // media can still be read if the user has already granted access.
        String selection;
        String[] args;
        if (Build.VERSION.SDK_INT >= 29) {
            selection = MediaColumns.RELATIVE_PATH + "=? AND " + MediaColumns.IS_PENDING + "=0";
            args = new String[]{folder};
        } else {
            String base = Environment.getExternalStorageDirectory().getPath() + "/" + folder;
            selection = MediaColumns.DATA + " LIKE ? AND " + MediaColumns.DATA + " NOT LIKE ?";
            args = new String[]{base + "%", base + "%/%"};
        }
        selection += " AND " + MediaColumns.SIZE + ">0 AND (" + MediaColumns.DISPLAY_NAME +
                " LIKE '%.mp4' OR " + MediaColumns.DISPLAY_NAME + " LIKE '%.mp3')";
        try (Cursor c = context.getContentResolver().query(collection,
                new String[]{MediaColumns._ID, MediaColumns.DISPLAY_NAME, MediaColumns.SIZE},
                selection, args, MediaColumns.DATE_ADDED + " DESC")) {
            if (c == null) return;
            for (int i = 0; i < LIMIT && c.moveToNext(); i++) {
                String name = c.getString(1);
                long size = c.getLong(2);
                if (!usable(name, size)) continue;
                Uri uri = ContentUris.withAppendedId(collection, c.getLong(0));
                if (!found.containsKey(identity(uri))) found.put(identity(uri), new Movie(uri, name, size));
            }
        } catch (RuntimeException ignored) { /* Other collections may still be readable. */ }
    }

    private void addSaved(Map<Uri, Movie> found, SharedPreferences prefs, String source) {
        for (String ext : new String[]{".mp4", ".mp3"}) {
            String raw = prefs.getString(source + ext, null);
            if (raw == null) continue;
            Uri uri = Uri.parse(raw);
            try (Cursor c = context.getContentResolver().query(uri,
                    new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE}, null, null, null)) {
                if (c == null || !c.moveToFirst()) continue;
                String name = c.getString(0);
                long size = c.getLong(1);
                if (size == prefs.getLong(source + ext + ".size", -1) && usable(name, size)
                        && name.toLowerCase(Locale.ROOT).endsWith(ext)) found.put(identity(uri), new Movie(uri, name, size));
            } catch (RuntimeException ignored) { /* Removed or no longer shared with this app. */ }
        }
    }

    JSONArray list(JSONArray sources, boolean inventory) throws Exception {
        if (sources == null || sources.length() < 1 || sources.length() > 128) return new JSONArray();
        LinkedHashSet<String> ids = new LinkedHashSet<>();
        for (int i = 0; i < sources.length(); i++) {
            Object id = sources.opt(i);
            if (!(id instanceof String) || !validSource((String)id)) return new JSONArray();
            ids.add((String)id);
        }
        Map<Uri, Movie> found = new LinkedHashMap<>();
        SharedPreferences prefs = saved(context);
        for (String source : ids) {
            if (Thread.currentThread().isInterrupted()) return new JSONArray();
            addSaved(found, prefs, source);
        }
        scan(found, MediaStore.Video.Media.EXTERNAL_CONTENT_URI, TubeFolders.MOVIES_PATH);
        scan(found, MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, TubeFolders.MUSIC_PATH);
        String legacy = Environment.DIRECTORY_DOWNLOADS + "/";
        if (Build.VERSION.SDK_INT >= 29) scan(found, MediaStore.Downloads.EXTERNAL_CONTENT_URI, legacy);
        else {
            scan(found, MediaStore.Video.Media.EXTERNAL_CONTENT_URI, legacy);
            scan(found, MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, legacy);
        }

        // Avoid matching another known download just because the names are similar.
        Map<Uri, String> owners = new HashMap<>();
        for (Map.Entry<String, ?> e : prefs.getAll().entrySet()) {
            String id = e.getKey();
            if (!(e.getValue() instanceof String) || id.length() <= 4) continue;
            String source = id.substring(0, id.length() - 4);
            if (!validSource(source)) continue;
            Uri uri = identity(Uri.parse((String)e.getValue()));
            Movie movie = found.get(uri);
            if (movie != null && movie.size == prefs.getLong(id + ".size", -1) && id.endsWith(movie.ext))
                owners.put(uri, source);
        }
        Map<String, Movie> next = new HashMap<>();
        JSONArray rows = new JSONArray();
        for (Movie movie : found.values()) {
            String key = inventory ? Integer.toString(rows.length()) : UUID.randomUUID().toString();
            if (!inventory) next.put(key, movie);
            rows.put(new JSONObject().put("key", key).put("name", movie.name).put("source", owners.get(identity(movie.uri))));
        }
        // Shelf row numbers are not playback handles. Keep outstanding selections.
        if (inventory) return rows;
        synchronized (this) {
            if (closed) return new JSONArray();
            choices.clear();
            choices.putAll(next);
        }
        return rows;
    }

    synchronized String play(String key) throws IOException {
        Movie movie = choices.remove(key);
        if (movie == null || closed) throw new IOException();
        String path = "/tube-movies/" + UUID.randomUUID() + movie.ext;
        // Allow outstanding selections to be released independently. No
        // descriptors are held between requests, even if a reply is lost.
        if (playing.size() >= 4) playing.remove(playing.keySet().iterator().next());
        playing.put(path, movie);
        return path;
    }

    synchronized void release(String path) { playing.remove(path); }

    synchronized void close() {
        closed = true;
        choices.clear();
        playing.clear();
    }

    WebResourceResponse open(String path, WebResourceRequest request) {
        Movie movie;
        synchronized (this) { movie = playing.get(path); }
        if (movie == null) return null;
        // shouldInterceptRequest runs on a WebView resource thread.
        String range = null;
        for (Map.Entry<String, String> header : request.getRequestHeaders().entrySet())
            if ("Range".equalsIgnoreCase(header.getKey())) range = header.getValue();
        Map<String, String> headers = new HashMap<>();
        headers.put("Cache-Control", "no-store");
        headers.put("X-Content-Type-Options", "nosniff");
        headers.put("Accept-Ranges", "bytes");
        String mime = movie.ext.equals(".mp3") ? "audio/mpeg" : "video/mp4";
        ParcelFileDescriptor fd = null;
        try {
            fd = context.getContentResolver().openFileDescriptor(movie.uri, "r");
            if (fd == null || fd.getStatSize() != movie.size) return null;
            FileInputStream data = new ParcelFileDescriptor.AutoCloseInputStream(fd);
            TubeRange body;
            try {
                body = new TubeRange(data, movie.size, range);
            } catch (IllegalArgumentException invalid) {
                headers.put("Content-Range", "bytes */" + movie.size);
                headers.put("Content-Length", "0");
                return new WebResourceResponse(mime, null, 416, "Range Not Satisfiable", headers,
                        new ByteArrayInputStream(new byte[0]));
            }
            headers.put("Content-Length", Long.toString(body.length));
            if (range != null) headers.put("Content-Range", "bytes " + body.start + "-" + body.end + "/" + movie.size);
            WebResourceResponse response = new WebResourceResponse(mime, null,
                    range == null ? 200 : 206, range == null ? "OK" : "Partial Content", headers, body);
            fd = null; // WebView owns and closes the response stream.
            return response;
        } catch (IOException | RuntimeException missing) {
            return null;
        } finally {
            if (fd != null) try { fd.close(); } catch (IOException ignored) {}
        }
    }
}
