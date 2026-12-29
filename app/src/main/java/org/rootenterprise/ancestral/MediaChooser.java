package org.rootenterprise.ancestral;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Process;
import android.provider.DocumentsContract;
import android.provider.DocumentsContract.Document;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.widget.Toast;
import java.util.LinkedHashSet;
import java.util.TreeMap;

/** Let WebView stream selected media as Files without a JS bridge or media library access. */
final class MediaChooser extends WebChromeClient {
    private static final int PICK_MEDIA = 19;
    private static final String PHOTO_FOLDER = "application/vnd.ancestral.photo-folder";
    private final Activity host;
    private final WebView web;
    private ValueCallback<Uri[]> pending;
    private boolean multiple;
    private String mime;

    MediaChooser(Activity host, WebView web) {
        this.host = host;
        this.web = web;
    }

    private boolean atHome() {
        return !host.isFinishing() && !host.isDestroyed() && LocalAssets.HOME.equals(web.getUrl());
    }

    @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
        String[] types = params.getAcceptTypes();
        int mode = params.getMode();
        if (view != web || !atHome() || pending != null || params.isCaptureEnabled()
                || types == null || types.length != 1
                || !("video/*".equals(types[0]) || "image/*".equals(types[0])
                    || ("audio/*".equals(types[0]) && mode == FileChooserParams.MODE_OPEN)
                    || (PHOTO_FOLDER.equals(types[0]) && mode == FileChooserParams.MODE_OPEN_MULTIPLE))
                || (mode != FileChooserParams.MODE_OPEN && mode != FileChooserParams.MODE_OPEN_MULTIPLE))
            return false;
        pending = callback;
        mime = types[0];
        multiple = mode == FileChooserParams.MODE_OPEN_MULTIPLE;
        Intent pick = PHOTO_FOLDER.equals(mime)
            ? new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE)
            : new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType(mime).putExtra(Intent.EXTRA_ALLOW_MULTIPLE, multiple);
        pick.putExtra(Intent.EXTRA_LOCAL_ONLY, true).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try {
            host.startActivityForResult(pick, PICK_MEDIA);
        } catch (RuntimeException unavailable) {
            close();
            Toast.makeText(host, "Couldn’t open the media picker.", Toast.LENGTH_SHORT).show();
        }
        return true;
    }

    private boolean matches(Uri uri, String prefix) {
        if (uri == null || !"content".equals(uri.getScheme())) return false;
        try {
            if (host.checkUriPermission(uri, Process.myPid(), Process.myUid(), Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    != PackageManager.PERMISSION_GRANTED) return false;
            String type = host.getContentResolver().getType(uri);
            return type != null && type.regionMatches(true, 0, prefix, 0, prefix.length());
        } catch (RuntimeException unavailable) {
            return false;
        }
    }

    private Uri[] selected(Intent data, String prefix, boolean many) {
        LinkedHashSet<Uri> files = new LinkedHashSet<>();
        try {
            Uri first = data.getData();
            if (matches(first, prefix)) files.add(first);
            ClipData clip = data.getClipData();
            if (clip != null) for (int i = 0; i < clip.getItemCount() && (many || files.isEmpty()); i++) {
                Uri uri = clip.getItemAt(i).getUri();
                if (matches(uri, prefix)) files.add(uri);
            }
        } catch (RuntimeException malformed) {
            return null;
        }
        return files.isEmpty() ? null : files.toArray(new Uri[0]);
    }

    // A photo URI grants no permission to inspect its siblings. Only a separate
    // folder pick may list children. Never persist the grant or walk subfolders.
    private Uri[] inFolder(Intent data) {
        try {
            Uri tree = data.getData();
            if (tree == null || !"content".equals(tree.getScheme()) || tree.getAuthority() == null
                    || (data.getFlags() & Intent.FLAG_GRANT_READ_URI_PERMISSION) == 0
                    || host.checkUriPermission(tree, Process.myPid(), Process.myUid(),
                        Intent.FLAG_GRANT_READ_URI_PERMISSION) != PackageManager.PERMISSION_GRANTED) return null;
            String root = DocumentsContract.getTreeDocumentId(tree);
            if (root == null || root.isEmpty()) return null;
            Uri children = DocumentsContract.buildChildDocumentsUriUsingTree(tree, root);
            String[] columns = {Document.COLUMN_DOCUMENT_ID, Document.COLUMN_MIME_TYPE, Document.COLUMN_DISPLAY_NAME};
            TreeMap<String, Uri> photos = new TreeMap<>();
            try (Cursor rows = host.getContentResolver().query(children, columns, null, null, null)) {
                if (rows == null) return null;
                while (rows.moveToNext()) {
                    String id = rows.getString(0), type = rows.getString(1), name = rows.getString(2);
                    if (id == null || type == null || !type.startsWith("image/")) continue;
                    Uri photo = DocumentsContract.buildDocumentUriUsingTree(tree, id);
                    if (matches(photo, "image/")) photos.put(name + "\0" + id, photo);
                }
            }
            return photos.isEmpty() ? null : photos.values().toArray(new Uri[0]);
        } catch (RuntimeException unavailable) {
            return null;
        }
    }

    boolean result(int request, int result, Intent data) {
        if (request != PICK_MEDIA) return false;
        if (pending == null) return true;
        if (result != Activity.RESULT_OK || data == null || !atHome()) {
            close();
            return true;
        }
        // Document providers may need IPC for each MIME type. Never copy the media bytes.
        ValueCallback<Uri[]> callback = pending;
        boolean many = multiple;
        boolean folder = PHOTO_FOLDER.equals(mime);
        String prefix = folder ? null : mime.substring(0, mime.length() - 1);
        new Thread(() -> {
            Uri[] files = folder ? inFolder(data) : selected(data, prefix, many);
            host.runOnUiThread(() -> {
                if (pending != callback) return;
                pending = null;
                boolean active = atHome();
                callback.onReceiveValue(active ? files : null);
                if (active && folder && files == null)
                    Toast.makeText(host, "No readable photos in this folder.", Toast.LENGTH_SHORT).show();
            });
        }, "ancestral-media").start();
        return true;
    }

    void close() {
        ValueCallback<Uri[]> callback = pending;
        pending = null;
        if (callback != null) callback.onReceiveValue(null);
    }
}
