package org.rootenterprise.ancestral;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.UriPermission;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.DocumentsContract;
import android.provider.DocumentsContract.Document;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.TreeMap;
import java.util.UUID;
import org.json.JSONArray;
import org.json.JSONObject;

/** Tubes knows only its own folder picks. Never interpret a WebView string as a path or URI. */
final class TubeFolders {
    private static final String DOWNLOADS = "downloads";
    static final String MOVIES_PATH = Environment.DIRECTORY_MOVIES + "/Ancestral/";
    static final String MUSIC_PATH = Environment.DIRECTORY_MUSIC + "/Ancestral/";
    private static final int ACCESS = Intent.FLAG_GRANT_READ_URI_PERMISSION
            | Intent.FLAG_GRANT_WRITE_URI_PERMISSION;

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences("tubes-folders", Context.MODE_PRIVATE);
    }

    // Stable even when a provider changes its sort order. A key is just an index:
    // the stored document and the corresponding persisted tree grant must both exist.
    private static String key(Uri document) {
        return UUID.nameUUIDFromBytes(document.toString().getBytes(StandardCharsets.UTF_8)).toString();
    }

    private static JSONObject item(String key, String label) throws Exception {
        return new JSONObject().put("key", key).put("label", label);
    }

    private static Uri root(Uri tree) {
        return DocumentsContract.buildDocumentUriUsingTree(tree, DocumentsContract.getTreeDocumentId(tree));
    }

    static JSONObject register(Context context, Intent resultData) throws Exception {
        Uri tree = resultData == null ? null : resultData.getData();
        if (tree == null || !"content".equals(tree.getScheme()) || tree.getAuthority() == null
                || tree.getPathSegments().size() != 2 || (resultData.getFlags() & ACCESS) != ACCESS)
            throw new IOException("Choose a folder that allows saving.");
        Uri document = root(tree);
        String key = key(document), label;
        ContentResolver resolver = context.getContentResolver();
        try (Cursor c = resolver.query(document, new String[]{Document.COLUMN_DISPLAY_NAME,
                Document.COLUMN_MIME_TYPE, Document.COLUMN_FLAGS}, null, null, null)) {
            if (c == null || !c.moveToFirst() || !Document.MIME_TYPE_DIR.equals(c.getString(1))
                    || (c.getInt(2) & Document.FLAG_DIR_SUPPORTS_CREATE) == 0)
                throw new IOException("Choose a writable folder.");
            label = c.getString(0);
        }
        if (label == null || label.trim().isEmpty()) label = "Folder";
        resolver.takePersistableUriPermission(tree, ACCESS);
        if (!prefs(context).edit().putString("dir." + key, document.toString())
                .putString("root." + key, label).commit())
            throw new IOException("Could not remember the folder.");
        return item(key, label);
    }

    static JSONArray list(Context context) throws Exception {
        JSONArray result = new JSONArray().put(item(DOWNLOADS, "Downloads"));
        SharedPreferences saved = prefs(context);
        for (UriPermission permission : context.getContentResolver().getPersistedUriPermissions()) {
            Uri tree = permission.getUri();
            if (!permission.isReadPermission() || !permission.isWritePermission()
                    || tree.getPathSegments().size() != 2 || !"tree".equals(tree.getPathSegments().get(0))) continue;
            String key = key(root(tree)), label = saved.getString("root." + key, null);
            if (label != null) result.put(item(key, label));
        }
        return result;
    }

    private static Uri resolve(Context context, String key) throws IOException {
        SharedPreferences saved = prefs(context);
        String value = key != null && key.length() == 36 ? saved.getString("dir." + key, null) : null;
        if (value != null) {
            Uri document = Uri.parse(value);
            Uri tree = DocumentsContract.buildTreeDocumentUri(document.getAuthority(),
                    DocumentsContract.getTreeDocumentId(document));
            if (saved.contains("root." + key(root(tree)))) {
                for (UriPermission p : context.getContentResolver().getPersistedUriPermissions()) {
                    if (tree.equals(p.getUri()) && p.isReadPermission() && p.isWritePermission()) return document;
                }
            }
        }
        throw new IOException("Choose this folder again to allow saving.");
    }

    private static Cursor contents(ContentResolver resolver, Uri parent) throws IOException {
        Uri children = DocumentsContract.buildChildDocumentsUriUsingTree(parent,
                DocumentsContract.getDocumentId(parent));
        Cursor c = resolver.query(children, new String[]{Document.COLUMN_DOCUMENT_ID,
                Document.COLUMN_DISPLAY_NAME, Document.COLUMN_MIME_TYPE}, null, null, null);
        if (c == null) throw new IOException("Could not open this folder.");
        return c;
    }

    // A partial cloud directory isn't reliable for either browsing or checking duplicate names.
    private static void checkComplete(Cursor c) throws IOException {
        Bundle extras = c.getExtras();
        if (extras != null && (extras.getBoolean(DocumentsContract.EXTRA_LOADING, false)
                || extras.containsKey(DocumentsContract.EXTRA_ERROR)))
            throw new IOException("Folder not ready. Try again.");
    }

    static JSONArray children(Context context, String key) throws Exception {
        if (DOWNLOADS.equals(key)) return new JSONArray();
        Uri parent = resolve(context, key);
        SharedPreferences.Editor edit = prefs(context).edit();
        TreeMap<String, JSONObject> entries = new TreeMap<>();
        try (Cursor c = contents(context.getContentResolver(), parent)) {
            while (c.moveToNext()) {
                if (!Document.MIME_TYPE_DIR.equals(c.getString(2))) continue;
                String id = c.getString(0), label = c.getString(1);
                if (id == null || id.isEmpty() || label == null || label.isEmpty()) continue;
                Uri child = DocumentsContract.buildDocumentUriUsingTree(parent, id);
                if (child.equals(parent)) continue;
                String childKey = key(child);
                edit.putString("dir." + childKey, child.toString());
                entries.put(label.toLowerCase(Locale.ROOT) + "\0" + childKey, item(childKey, label));
            }
            checkComplete(c);
        }
        if (!edit.commit()) throw new IOException("Could not remember these folders.");
        return new JSONArray(entries.values());
    }

    // Use createDocument, never a write to an existing document. Some providers don't
    // auto-rename duplicates, so choose a free name and reject reused document IDs too.
    private static Uri create(ContentResolver resolver, Uri parent, String name, String mime,
                              TubeEngine engine) throws IOException {
        Set<String> ids = new HashSet<>(), names = new HashSet<>();
        try (Cursor c = contents(resolver, parent)) {
            while (c.moveToNext()) {
                engine.check();
                ids.add(c.getString(0));
                if (!c.isNull(1)) names.add(c.getString(1).toLowerCase(Locale.ROOT));
            }
            checkComplete(c);
        }
        String candidate = name;
        int ext = name.lastIndexOf('.');
        for (int i = 1; names.contains(candidate.toLowerCase(Locale.ROOT)); i++)
            candidate = name.substring(0, ext) + " (" + i + ")" + name.substring(ext);
        engine.check();
        Uri uri = DocumentsContract.createDocument(resolver, parent, mime, candidate);
        if (uri == null || !parent.getAuthority().equals(uri.getAuthority()))
            throw new IOException("Could not create a file in this folder.");
        String id = DocumentsContract.getDocumentId(uri);
        if (id == null || id.isEmpty() || ids.contains(id) || id.equals(DocumentsContract.getDocumentId(parent)))
            throw new IOException("Choose another file name.");
        return DocumentsContract.buildDocumentUriUsingTree(parent, id);
    }

    static String save(Context context, File media, String filename, String folder, TubeEngine engine, String source)
            throws IOException {
        engine.check();
        if (filename == null || !filename.matches("(?i)[^/\\\\\\p{Cntrl}]+\\.(mp[34]|webm)") || filename.startsWith("."))
            throw new IOException("Choose a supported file name.");
        if (!media.isFile() || media.length() == 0) throw new IOException("No media to save.");
        String ext = filename.substring(filename.lastIndexOf('.')).toLowerCase(Locale.ROOT);
        String mime = ext.equals(".mp3") ? "audio/mpeg" : ext.equals(".webm") ? "video/webm" : "video/mp4";
        ContentResolver resolver = context.getContentResolver();
        boolean store = DOWNLOADS.equals(folder) || "movies".equals(folder) || "music".equals(folder);
        Uri target;
        if (store) {
            if (Build.VERSION.SDK_INT < 29) throw new IOException("Choose a folder to save here.");
            Uri collection;
            String path;
            if (DOWNLOADS.equals(folder)) {
                collection = MediaStore.Downloads.EXTERNAL_CONTENT_URI;
                path = Environment.DIRECTORY_DOWNLOADS + "/";
            } else if ("movies".equals(folder) && mime.startsWith("video/")) {
                collection = MediaStore.Video.Media.EXTERNAL_CONTENT_URI;
                path = MOVIES_PATH;
            } else if ("music".equals(folder) && filename.endsWith(".mp3")) {
                collection = MediaStore.Audio.Media.EXTERNAL_CONTENT_URI;
                path = MUSIC_PATH;
            } else throw new IOException("Choose the matching audio or video folder.");
            ContentValues row = new ContentValues();
            row.put(MediaStore.MediaColumns.DISPLAY_NAME, filename);
            row.put(MediaStore.MediaColumns.MIME_TYPE, mime);
            row.put(MediaStore.MediaColumns.RELATIVE_PATH, path);
            row.put(MediaStore.MediaColumns.IS_PENDING, 1);
            target = resolver.insert(collection, row);
            if (target == null) throw new IOException("Could not create a download.");
        } else {
            target = create(resolver, resolve(context, folder), filename, mime, engine);
        }
        boolean saved = false;
        try {
            engine.check();
            try (InputStream input = new FileInputStream(media); OutputStream output = resolver.openOutputStream(target)) {
                if (output == null) throw new IOException("Could not write the file.");
                engine.copy(input, output, new byte[128 * 1024]);
            }
            engine.check();
            if (store) {
                ContentValues ready = new ContentValues();
                ready.put(MediaStore.MediaColumns.IS_PENDING, 0);
                if (resolver.update(target, ready, null, null) != 1) throw new IOException("Could not finish saving.");
            }
            saved = true;
        } finally {
            if (!saved) {
                try {
                    if (store) resolver.delete(target, null, null);
                    else DocumentsContract.deleteDocument(resolver, target);
                } catch (Exception ignored) { /* Keep the original failure or cancellation. */ }
            }
        }
        TubeMovies.remember(context, source, ext, target, media.length());
        // MediaStore and document providers can both choose a different display name.
        try (Cursor c = resolver.query(target, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (c != null && c.moveToFirst() && !c.isNull(0)) return c.getString(0);
        } catch (RuntimeException ignored) { /* The write already succeeded. */ }
        return filename;
    }
}
