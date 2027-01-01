package org.rootenterprise.ancestral;

import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.UriPermission;
import android.database.Cursor;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.provider.DocumentsContract.Document;
import java.io.IOException;
import java.io.InterruptedIOException;
import java.util.ArrayDeque;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;

/** Videos remembers only the read-only trees selected in Videos. File handles
 * are rebuilt on every scan. All operations run on a single background queue. */
final class VideoFolders {
    private static final int READ = Intent.FLAG_GRANT_READ_URI_PERMISSION;
    private static final Pattern VIDEO = Pattern.compile("(?i).+[.](mp4|m4v|webm|mov|mkv|3gpp?)");
    private final ContentResolver resolver;
    private final SharedPreferences saved;
    private final Map<String, Entry> files = new HashMap<>();

    private static final class Entry {
        final Uri uri;
        final String folder, name;
        Entry(String folder, Uri uri, String name) { this.folder = folder; this.uri = uri; this.name = name; }
    }

    VideoFolders(Context context) {
        resolver = context.getContentResolver();
        saved = context.getSharedPreferences("videos-folders", Context.MODE_PRIVATE);
    }

    private String label(Uri root) throws IOException {
        try (Cursor c = resolver.query(root, new String[]{Document.COLUMN_DISPLAY_NAME,
                Document.COLUMN_MIME_TYPE}, null, null, null)) {
            if (c == null || !c.moveToFirst() || !Document.MIME_TYPE_DIR.equals(c.getString(1)))
                throw new IOException();
            String name = c.getString(0);
            return name == null || name.trim().isEmpty() ? "Folder" : name;
        }
    }

    JSONObject add(Intent result) throws Exception {
        Uri tree = result.getData();
        if (tree == null || !"content".equals(tree.getScheme()) || tree.getAuthority() == null
                || tree.getPathSegments().size() != 2 || (result.getFlags() & READ) == 0)
            throw new IOException();
        Uri root = TubeFolders.root(tree);
        String key = TubeFolders.key(root), name = label(root);
        resolver.takePersistableUriPermission(tree, READ);
        if (!saved.edit().putString("tree." + key, tree.toString()).putString("name." + key, name).commit()) {
            release(tree);
            throw new IOException();
        }
        return new JSONObject().put("key", key).put("label", name);
    }

    private void release(Uri tree) {
        // A read/write grant belongs to a Tubes download destination too.
        for (UriPermission grant : resolver.getPersistedUriPermissions()) {
            if (tree.equals(grant.getUri()) && grant.isReadPermission() && !grant.isWritePermission()) {
                try { resolver.releasePersistableUriPermission(tree, READ); }
                catch (SecurityException ignored) { /* Already revoked. */ }
            }
        }
    }

    void remove(String key) throws IOException {
        String raw = saved.getString("tree." + key, null);
        if (raw == null) return;
        if (!saved.edit().remove("tree." + key).remove("name." + key).commit()) throw new IOException();
        for (Iterator<Entry> it = files.values().iterator(); it.hasNext(); )
            if (key.equals(it.next().folder)) it.remove();
        release(Uri.parse(raw));
    }

    JSONArray list() throws Exception {
        files.clear();
        JSONArray folders = new JSONArray();
        Set<Uri> readable = new HashSet<>();
        for (UriPermission grant : resolver.getPersistedUriPermissions())
            if (grant.isReadPermission()) readable.add(grant.getUri());
        for (String pref : saved.getAll().keySet()) {
            if (!pref.startsWith("tree.")) continue;
            String key = pref.substring(5);
            Uri tree = Uri.parse(saved.getString(pref, ""));
            JSONArray rows = new JSONArray();
            JSONObject folder = new JSONObject().put("key", key).put("files", rows)
                    .put("label", saved.getString("name." + key, "Folder"));
            folders.put(folder);
            try {
                if (!readable.contains(tree)) throw new IOException();
                Uri root = TubeFolders.root(tree);
                folder.put("label", label(root));
                scan(key, root, rows);
            } catch (InterruptedIOException stop) {
                throw stop;
            } catch (IOException | RuntimeException denied) {
                folder.put("unavailable", true);
            }
        }
        return folders;
    }

    private void scan(String folder, Uri root, JSONArray rows) throws Exception {
        ArrayDeque<Uri> pending = new ArrayDeque<>();
        Set<Uri> seen = new HashSet<>();
        pending.add(root);
        seen.add(root);
        while (!pending.isEmpty()) {
            if (Thread.currentThread().isInterrupted()) throw new InterruptedIOException();
            Uri parent = pending.remove();
            try (Cursor c = TubeFolders.contents(resolver, parent)) {
                while (c.moveToNext()) {
                    if (Thread.currentThread().isInterrupted()) throw new InterruptedIOException();
                    String id = c.getString(0), name = c.getString(1);
                    if (id == null || id.isEmpty() || name == null || name.startsWith(".")
                            || name.indexOf('/') >= 0 || name.indexOf('\\') >= 0) continue;
                    if (Document.MIME_TYPE_DIR.equals(c.getString(2))) {
                        Uri child = DocumentsContract.buildDocumentUriUsingTree(root, id);
                        if (seen.add(child)) pending.add(child);
                    } else if (VIDEO.matcher(name).matches()) {
                        Uri uri = DocumentsContract.buildDocumentUriUsingTree(root, id);
                        String key = TubeFolders.key(uri);
                        if (files.containsKey(key)) continue;
                        files.put(key, new Entry(folder, uri, name));
                        rows.put(new JSONObject().put("key", key).put("name", name));
                    }
                }
                TubeFolders.checkComplete(c);
            } catch (InterruptedIOException stop) {
                throw stop;
            } catch (IOException | RuntimeException missing) {
                // One inaccessible child must not hide its siblings.
                if (parent.equals(root)) throw missing;
            }
        }
    }

    String open(String key, TubeMovies movies) throws IOException {
        Entry file = files.get(key);
        if (file == null) throw new IOException();
        return movies.playVideo(file.uri, file.name);
    }
}
