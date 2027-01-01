package org.rootenterprise.ancestral;

import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.Context;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.provider.MediaStore.MediaColumns;
import android.provider.OpenableColumns;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayInputStream;
import java.io.FileInputStream;
import java.io.IOException;
import java.util.ArrayDeque;
import java.util.Collection;
import java.util.Collections;
import java.util.HashMap;
import java.util.Iterator;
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
    private final ArrayDeque<Map<String, Movie>> choices = new ArrayDeque<>();
    private final Map<String, Movie> playing = new LinkedHashMap<>();
    private boolean closed;

    TubeMovies(Context context) { this.context = context; }

    static boolean validSource(String source) {
        return source != null && ("astounding".equals(source) || source.matches("[A-Za-z0-9_-]{11}"));
    }

    private static boolean knownSource(String source) {
        return validSource(source) || TubeFilm.find(source) != null;
    }

    private static SharedPreferences saved(Context context) {
        return context.getSharedPreferences("tubes-recordings", Context.MODE_PRIVATE);
    }

    // Remember the last successful save per recording and format, even if the
    // user chose a completely different name or a one-time destination.
    static synchronized void remember(Context context, String source, String ext, Uri target, long size) {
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
        String source;
        boolean removable, stale;

        Movie(Uri uri, String name, long size) {
            this.uri = uri;
            this.name = name;
            this.ext = name.substring(name.lastIndexOf('.')).toLowerCase(Locale.ROOT);
            this.size = size;
        }
    }

    private static boolean usable(String name, long size) {
        if (name == null || name.length() > 255 || name.startsWith(".") || size <= 0
                || name.indexOf('/') >= 0 || name.indexOf('\\') >= 0) return false;
        String lower = name.toLowerCase(Locale.ROOT);
        return lower.endsWith(".mp4") || lower.endsWith(".mp3")
                || (lower.endsWith(".webm") && TubeFilm.named(name) == TubeFilm.CHANDELIER);
    }

    private void scan(Map<Uri, Movie> found, Uri collection, String folder) {
        scan(found, collection, folder, false);
    }

    private void scan(Map<Uri, Movie> found, Uri collection, String folder, boolean filmsOnly) {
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
        String title = MediaColumns.DISPLAY_NAME;
        selection += " AND " + MediaColumns.SIZE + ">0 AND (" + (filmsOnly ?
                title + " LIKE 'chandelier-yahweh%' OR " + title + " LIKE 'take-me-to-church-yahweh%' OR " +
                title + " LIKE 'chandelier-starlight%' OR " + title + " LIKE 'chandelier-reanimated%' OR " +
                title + " LIKE 'chandelier-ancestral%' OR " + title + " LIKE 'take-me-to-church-reanimated%'" :
                title + " LIKE '%.mp4' OR " + title + " LIKE '%.mp3' OR " +
                title + " LIKE 'chandelier-reanimated%.webm' OR " + title + " LIKE 'chandelier-ancestral%.webm'") + ")";
        try (Cursor c = context.getContentResolver().query(collection,
                new String[]{MediaColumns._ID, MediaColumns.DISPLAY_NAME, MediaColumns.SIZE},
                selection, args, MediaColumns.DATE_ADDED + " DESC")) {
            if (c == null) return;
            for (int i = 0; i < LIMIT && c.moveToNext(); i++) {
                String name = c.getString(1);
                long size = c.getLong(2);
                if (!usable(name, size) || (filmsOnly && TubeFilm.named(name) == null)) continue;
                Uri uri = ContentUris.withAppendedId(collection, c.getLong(0));
                if (!found.containsKey(identity(uri))) found.put(identity(uri), new Movie(uri, name, size));
            }
        } catch (RuntimeException ignored) { /* Other collections may still be readable. */ }
    }

    private void addSaved(Map<Uri, Movie> found, SharedPreferences prefs, String source) {
        TubeFilm film = TubeFilm.find(source);
        String[] extensions = film == null ? new String[]{".mp4", ".mp3"} :
                film == TubeFilm.CHANDELIER ? new String[]{".mp4", ".webm"} : new String[]{film.ext};
        for (String ext : extensions) {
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

    private Collection<Movie> catalog(Collection<String> ids) {
        Map<Uri, Movie> found = new LinkedHashMap<>();
        SharedPreferences prefs = saved(context);
        boolean films = false;
        for (String source : ids) {
            if (Thread.currentThread().isInterrupted()) return Collections.emptyList();
            if (TubeFilm.find(source) != null) films = true;
            addSaved(found, prefs, source);
        }
        scan(found, MediaStore.Video.Media.EXTERNAL_CONTENT_URI, TubeFolders.MOVIES_PATH);
        scan(found, MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, TubeFolders.MUSIC_PATH);
        String legacy = Environment.DIRECTORY_DOWNLOADS + "/";
        if (Build.VERSION.SDK_INT >= 29) {
            scan(found, MediaStore.Downloads.EXTERNAL_CONTENT_URI, legacy);
            // Copies saved by another app can be visible through the video
            // collection with existing media permission, but not through Downloads.
            if (films) scan(found, MediaStore.Video.Media.EXTERNAL_CONTENT_URI, legacy, true);
        } else {
            scan(found, MediaStore.Video.Media.EXTERNAL_CONTENT_URI, legacy);
            scan(found, MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, legacy);
        }

        // Avoid matching another known download just because the names are similar.
        for (Map.Entry<String, ?> e : prefs.getAll().entrySet()) {
            String id = e.getKey();
            int dot = id.lastIndexOf('.');
            if (!(e.getValue() instanceof String) || dot <= 0) continue;
            String source = id.substring(0, dot);
            if (!knownSource(source)) continue;
            Uri uri = identity(Uri.parse((String)e.getValue()));
            Movie movie = found.get(uri);
            if (movie != null && movie.size == prefs.getLong(id + ".size", -1) && id.endsWith(movie.ext)) {
                movie.source = source;
                // A matching title alone is enough for playback, never for removal.
                movie.removable = ids.contains(source);
            }
        }
        return found.values();
    }

    JSONArray list(JSONArray sources, boolean inventory) throws Exception {
        if (sources == null || sources.length() < 1 || sources.length() > 128) return new JSONArray();
        LinkedHashSet<String> ids = new LinkedHashSet<>();
        for (int i = 0; i < sources.length(); i++) {
            Object id = sources.opt(i);
            if (!(id instanceof String) || !knownSource((String)id)) return new JSONArray();
            ids.add((String)id);
        }
        // A lookup can start from any edition. Resolve the recordings first
        // so all sibling receipts are included regardless of enum order.
        for (TubeFilm film : TubeFilm.values())
            if (ids.contains(film.source)) ids.add(film.recording);
        for (TubeFilm film : TubeFilm.values())
            if (ids.contains(film.recording)) ids.add(film.source);
        Map<String, Movie> next = new HashMap<>();
        JSONArray rows = new JSONArray();
        for (Movie movie : catalog(ids)) {
            TubeFilm film = movie.source == null ? TubeFilm.named(movie.name) : TubeFilm.find(movie.source);
            if (film != null) {
                // Superseded app downloads remain manageable but never satisfy playback.
                movie.stale = !film.current(movie.name, movie.size);
                if (movie.stale && !movie.removable) continue;
                movie.source = film.source;
            }
            String key = inventory ? Integer.toString(rows.length()) : UUID.randomUUID().toString();
            if (!inventory) next.put(key, movie);
            rows.put(new JSONObject().put("key", key).put("name", movie.name).put("source", movie.source)
                    .put("removable", movie.removable).put("stale", movie.stale));
        }
        // Shelf row numbers are not playback handles. Keep outstanding selections.
        if (inventory) return rows;
        synchronized (this) {
            if (closed) return new JSONArray();
            // A later lookup in Videos or Tubes can finish before an open picker is used.
            if (choices.size() >= 4) choices.removeFirst();
            choices.addLast(next);
        }
        return rows;
    }

    private Movie consume(String key) {
        for (Map<String, Movie> batch : choices) {
            Movie movie = batch.remove(key);
            if (movie != null) return movie;
        }
        return null;
    }

    synchronized String play(String key) throws IOException {
        Movie movie = consume(key);
        if (movie == null || movie.stale) throw new IOException();
        return register(movie);
    }

    // Use a fresh one-use choice, never an inventory row, guessed title, path or JS-provided URI.
    // Reads and deletes run on the same worker as play. Never hold the playback lock during I/O.
    Collection<String> removeTubeDownload(String key, String source) throws IOException {
        Movie movie;
        synchronized (this) {
            movie = consume(key);
            if (closed || movie == null || !movie.removable || !source.equals(movie.source))
                throw new IOException();
        }
        String id = source + movie.ext;
        SharedPreferences prefs = saved(context);
        String stored = prefs.getString(id, null);
        if (stored == null || prefs.getLong(id + ".size", -1) != movie.size) throw new IOException();
        Uri target = Uri.parse(stored);
        Uri selected = identity(movie.uri);
        if (!"content".equals(target.getScheme()) || !selected.equals(identity(target))) throw new IOException();
        ContentResolver resolver = context.getContentResolver();
        boolean store = MediaStore.AUTHORITY.equals(target.getAuthority());
        if (store) {
            if (Build.VERSION.SDK_INT < 29 || ContentUris.parseId(target) <= 0) throw new IOException();
        } else if (!DocumentsContract.isDocumentUri(context, target)) throw new IOException();
        String[] columns = {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE,
                store ? MediaColumns.OWNER_PACKAGE_NAME : DocumentsContract.Document.COLUMN_MIME_TYPE};
        try (Cursor c = resolver.query(target, columns, null, null, null)) {
            if (c == null || c.getCount() != 1 || !c.moveToFirst() || !movie.name.equals(c.getString(0))
                    || movie.size != c.getLong(1) || c.isNull(2)) throw new IOException();
            if (store ? !context.getPackageName().equals(c.getString(2))
                    : DocumentsContract.Document.MIME_TYPE_DIR.equals(c.getString(2))) throw new IOException();
        }
        boolean removed = store ? resolver.delete(target, null, null) == 1
                : DocumentsContract.deleteDocument(resolver, target);
        if (!removed) throw new IOException();
        // A replacement can finish while a remote document provider processes the deletion.
        synchronized (TubeMovies.class) {
            if (stored.equals(prefs.getString(id, null)) && movie.size == prefs.getLong(id + ".size", -1))
                prefs.edit().remove(id).remove(id + ".size").apply();
        }
        Collection<String> released = new LinkedHashSet<>();
        synchronized (this) {
            for (Map<String, Movie> batch : choices) {
                Iterator<Movie> entries = batch.values().iterator();
                while (entries.hasNext()) if (selected.equals(identity(entries.next().uri))) entries.remove();
            }
            for (Map.Entry<String, Movie> entry : playing.entrySet())
                if (selected.equals(identity(entry.getValue().uri))) released.add(entry.getKey());
            playing.keySet().removeAll(released);
        }
        return released;
    }

    // Videos looks up a document through its own read-only folder index.
    // Resolve its size only when selected, keeping large scans metadata-only.
    String playVideo(Uri uri, String name) throws IOException {
        try (ParcelFileDescriptor fd = context.getContentResolver().openFileDescriptor(uri, "r")) {
            long size = fd == null ? -1 : fd.getStatSize();
            if (size <= 0) throw new IOException();
            return register(new Movie(uri, name, size));
        }
    }

    private synchronized String register(Movie movie) throws IOException {
        if (movie == null || closed) throw new IOException();
        String path = "/tube-movies/" + UUID.randomUUID() + movie.ext;
        // Allow outstanding selections to be released independently. No
        // descriptors are held between requests, even if a reply is lost.
        if (playing.size() >= 4) playing.remove(playing.keySet().iterator().next());
        playing.put(path, movie);
        return path;
    }

    synchronized void release(String path) { playing.remove(path); }

    synchronized Uri playbackUri(String path) {
        Movie movie = playing.get(path);
        return movie == null ? null : movie.uri;
    }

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
        String mime;
        switch (movie.ext) {
            case ".mp3": mime = "audio/mpeg"; break;
            case ".webm": mime = "video/webm"; break;
            case ".mov": mime = "video/quicktime"; break;
            case ".mkv": mime = "video/x-matroska"; break;
            case ".3gp": case ".3gpp": mime = "video/3gpp"; break;
            default: mime = "video/mp4";
        }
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
                    range == null ? 200 : 206, range == null ? "OK" : "Partial Content", headers, body.forWebView());
            fd = null; // WebView owns and closes the response stream.
            return response;
        } catch (IOException | RuntimeException missing) {
            return null;
        } finally {
            if (fd != null) try { fd.close(); } catch (IOException ignored) {}
        }
    }
}
