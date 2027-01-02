package org.rootenterprise.ancestral;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.provider.OpenableColumns;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Set;
import java.util.TreeSet;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Filename changes never alter the private catalog key. No folder-wide
 * rename, copies or deletes. All provider work runs off the UI thread. */
final class LuTubeNames {
    private static final Pattern OLD = Pattern.compile(
        "^(.+?) +\\[([A-Za-z0-9_-]{11})\\]( ?\\([0-9]+\\))?(\\.[A-Za-z0-9]{1,10})$");
    private static volatile Uri renaming;

    static String fileName(String title) {
        String stem = title.replaceAll("[\\p{Cntrl}/\\\\:*?\"<>|]+", " ")
            .replaceAll("\\s+", " ").trim().replaceFirst("(?i)[.]mp4$", "");
        while (!stem.isEmpty() && (stem.getBytes(StandardCharsets.UTF_8).length > 180 ||
                Character.isHighSurrogate(stem.charAt(stem.length()-1))))
            stem = stem.substring(0, stem.length()-1);
        stem = stem.replaceAll("^[. ]+|[. ]+$", "");
        return (stem.isEmpty() ? "Video" : stem) + ".mp4";
    }

    // Preserve any other bracketed text, collision suffix and extension.
    static String cleanName(String name, String id) {
        if (name == null) return null;
        Matcher m = OLD.matcher(name);
        if (!m.matches() || !m.group(2).equals(id) || m.group(1).trim().isEmpty()) return null;
        return m.group(1) + (m.group(3) == null ? "" : m.group(3)) + m.group(4);
    }

    static boolean moving(Uri uri) { return uri.equals(renaming); }

    private static String displayName(ContentResolver r, Uri uri) {
        try (Cursor q = r.query(uri, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            return q != null && q.moveToFirst() ? q.getString(0) : null;
        }
    }

    // We write directly into the chosen tree, so only its immediate
    // children can collide. Ask the provider for names, never raw paths.
    private static String freeName(ContentResolver r, Uri tree, String name) throws IOException {
        Uri children = DocumentsContract.buildChildDocumentsUriUsingTree(tree, DocumentsContract.getTreeDocumentId(tree));
        Set<String> used = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
        try (Cursor q = r.query(children, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (q == null || q.getExtras().getBoolean(DocumentsContract.EXTRA_LOADING))
                throw new IOException("Could not check folder");
            while (q.moveToNext()) if (!q.isNull(0)) used.add(q.getString(0));
        }
        int dot = name.lastIndexOf('.');
        String candidate = name;
        for (int n = 1; used.contains(candidate); n++)
            candidate = name.substring(0, dot) + " (" + n + ")" + name.substring(dot);
        return candidate;
    }

    static synchronized Uri create(ContentResolver r, Uri tree, String name) throws IOException {
        Uri parent = DocumentsContract.buildDocumentUriUsingTree(tree, DocumentsContract.getTreeDocumentId(tree));
        return DocumentsContract.createDocument(r, parent, "video/mp4", freeName(r, tree, name));
    }

    private static boolean media(Uri uri) {
        return "media".equals(uri.getAuthority()) && uri.getPath() != null
            && uri.getPath().matches("/external(?:_primary)?/video/media/[0-9]+");
    }

    private static void rename(Context c, String id, Uri uri, String name) throws IOException {
        ContentResolver r = c.getContentResolver();
        if (!uri.equals(LuTubeService.own(c, id))) throw new IOException("Library entry changed");
        if (media(uri)) {
            // MediaStore resolves duplicate names itself, including collisions
            // with rows invisible under scoped storage. Never write DATA.
            ContentValues change = new ContentValues();
            change.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
            if (r.update(uri, change, null, null) != 1) throw new IOException("MediaStore rename failed");
        } else {
            String destination = freeName(r, uri, name);
            Uri updated = DocumentsContract.renameDocument(r, uri, destination);
            if (updated == null || !"content".equals(updated.getScheme()) ||
                !uri.getAuthority().equals(updated.getAuthority())) throw new IOException("Rename failed");
            if (!uri.equals(updated) && !LuTubeService.prefs(c).edit()
                    .putString("saved:" + id, updated.toString()).commit())
                throw new IOException("Could not persist new document handle");
            uri = updated;
        }
        String after = displayName(r, uri);
        if (after == null || cleanName(after, id) != null) throw new IOException("Name unchanged");
    }

    static synchronized Bundle local(Context c, boolean clean) {
        int matched = 0, renamed = 0;
        for (String id : LuTubeService.catalog(c).keySet()) {
            Uri uri = LuTubeService.own(c, id);
            if (uri == null || !(media(uri) || DocumentsContract.isTreeUri(uri))) continue;
            try {
                String name = cleanName(displayName(c.getContentResolver(), uri), id);
                if (name == null) continue;
                matched++;
                if (clean) {
                    renaming = uri;
                    rename(c, id, uri, name);
                    renamed++;
                }
            } catch (IOException | RuntimeException ignored) {
                // A revoked folder grant or a read-only provider must not
                // prevent subsequent recordings from being handled.
            } finally { renaming = null; }
        }
        Bundle result = new Bundle();
        result.putInt("matched", matched);
        result.putInt("renamed", renamed);
        result.putInt("failed", clean ? matched - renamed : 0);
        if (renamed > 0) LuTubeProvider.notifyPeer(c);
        return result;
    }

    // No cross-app call while holding the local rename lock. The exported
    // operation only performs local(), never a recursive peer call.
    static Bundle run(Context c, boolean clean) {
        Bundle result = local(c, clean);
        Bundle other = LuTubeProvider.names(c, clean);
        if (other != null) {
            for (String key : new String[]{"matched", "renamed", "failed"})
                result.putInt(key, result.getInt(key) + other.getInt(key));
        } else result.putBoolean("localOnly", true);
        return result;
    }
}
