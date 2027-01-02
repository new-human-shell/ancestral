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
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.TreeMap;

/** WebView streams selected Files. Only Home movies can register a playback batch. */
class MediaChooser extends WebChromeClient {
    private static final int PICK_MEDIA = 19;
    private static final String PHOTO_FOLDER = "application/vnd.ancestral.photo-folder";
    private static final String DOCUMENT = "*/*";
    private static final String CALENDAR = "text/calendar";
    private static final String VOICES = "application/json";
    private static final String VOICE_PICKER =
        "!!document.querySelector('input[type=file][data-family-pack]')";
    private static final String WHAT_PICKER =
        "!!document.querySelector('#modal[open] #wt .wt-compose input[type=file][accept=\"*/*\"]')";
    private static final String ATTACHMENT = "image/*,video/mp4,video/webm,video/quicktime";
    private final Activity host;
    private final WebView web;
    private ValueCallback<Uri[]> pending;
    private boolean multiple;
    private String mime;
    interface VideoBatch { void deliver(Runnable ready); }
    interface Videos { VideoBatch prepare(Uri[] files); }
    Videos videos;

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
        boolean attachment = mode == FileChooserParams.MODE_OPEN && types != null
            && (Arrays.equals(types, ATTACHMENT.split(",")) || (types.length == 1 && ATTACHMENT.equals(types[0])));
        boolean calendar = mode == FileChooserParams.MODE_OPEN && types != null &&
            (Arrays.equals(types, new String[]{".ics", CALENDAR}) || types.length == 1 &&
                (CALENDAR.equals(types[0]) || ".ics".equals(types[0]) || ".ics,text/calendar".equals(types[0])));
        boolean voices = mode == FileChooserParams.MODE_OPEN && types != null && types.length > 0;
        if (voices) for (String type : types) {
            if (!(VOICES.equals(type) || ".json".equals(type) || "application/json,.json".equals(type))) {
                voices = false;
                break;
            }
        }
        // WebView versions can reduce a wildcard accept list to an empty list.
        // Require the open What? composer that received the server's upload grant.
        boolean document = mode == FileChooserParams.MODE_OPEN && types != null &&
            (types.length == 0 || (types.length == 1 && (DOCUMENT.equals(types[0]) || "".equals(types[0]))));
        boolean media = types != null && types.length == 1 &&
            ("video/*".equals(types[0]) || "image/*".equals(types[0]) || "audio/*".equals(types[0])
                || (PHOTO_FOLDER.equals(types[0]) && mode == FileChooserParams.MODE_OPEN_MULTIPLE));
        if (view != web || !atHome() || pending != null || params.isCaptureEnabled()
                || (!attachment && !media && !document && !calendar && !voices)
                || (mode != FileChooserParams.MODE_OPEN && mode != FileChooserParams.MODE_OPEN_MULTIPLE))
            return false;
        pending = callback;
        mime = document ? DOCUMENT : attachment ? ATTACHMENT : calendar ? CALENDAR : voices ? VOICES : types[0];
        multiple = mode == FileChooserParams.MODE_OPEN_MULTIPLE;
        if (document || voices) {
            web.evaluateJavascript(voices ? VOICE_PICKER : WHAT_PICKER, allowed -> {
                if (pending != callback) return;
                if (!atHome() || !"true".equals(allowed)) close();
                else launch();
            });
        } else launch();
        return true;
    }

    private void launch() {
        boolean attachment = ATTACHMENT.equals(mime);
        Intent pick = PHOTO_FOLDER.equals(mime)
            ? new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE)
            : new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType(attachment ? "*/*" : mime).putExtra(Intent.EXTRA_ALLOW_MULTIPLE, multiple);
        if (attachment) pick.putExtra(Intent.EXTRA_MIME_TYPES, ATTACHMENT.split(","));
        if (!DOCUMENT.equals(mime)) pick.putExtra(Intent.EXTRA_LOCAL_ONLY, true);
        pick.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try {
            host.startActivityForResult(pick, PICK_MEDIA);
        } catch (RuntimeException unavailable) {
            close();
            Toast.makeText(host, "Couldn’t open the media picker.", Toast.LENGTH_SHORT).show();
        }
    }

    private boolean matches(Uri uri, String prefix) {
        if (uri == null || !"content".equals(uri.getScheme())) return false;
        try {
            if (host.checkUriPermission(uri, Process.myPid(), Process.myUid(), Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    != PackageManager.PERMISSION_GRANTED) return false;
            if (DOCUMENT.equals(prefix)) return true;
            String type = host.getContentResolver().getType(uri);
            if (CALENDAR.equals(prefix) || VOICES.equals(prefix)) {
                if (!prefix.equalsIgnoreCase(type)) return false;
                try (Cursor row = host.getContentResolver().query(uri, new String[]{Document.COLUMN_SIZE}, null, null, null)) {
                    if (row == null || !row.moveToNext() || row.isNull(0)) return false;
                    long bytes = row.getLong(0);
                    return bytes > 0 && bytes <= (VOICES.equals(prefix) ? 3 * 1024 * 1024 : 5_000_000);
                }
            }
            if (ATTACHMENT.equals(prefix))
                return type != null && (type.startsWith("image/") || "video/mp4".equals(type)
                    || "video/webm".equals(type) || "video/quicktime".equals(type));
            return type != null && type.regionMatches(true, 0, prefix, 0, prefix.length());
        } catch (RuntimeException unavailable) {
            return false;
        }
    }

    private Uri[] selected(Intent data, String prefix, boolean many) {
        LinkedHashSet<Uri> files = new LinkedHashSet<>();
        try {
            Uri first = data.getData();
            ClipData clip = data.getClipData();
            if (VOICES.equals(prefix) && clip != null && (clip.getItemCount() != 1
                    || (first != null && !first.equals(clip.getItemAt(0).getUri())))) return null;
            if (matches(first, prefix)) files.add(first);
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
        String prefix = folder ? null : (ATTACHMENT.equals(mime) || DOCUMENT.equals(mime)
                || CALENDAR.equals(mime) || VOICES.equals(mime))
            ? mime : mime.substring(0, mime.length() - 1);
        new Thread(() -> {
            Uri[] files = folder ? inFolder(data) : selected(data, prefix, many);
            VideoBatch batch = files != null && many && "video/".equals(prefix) && videos != null
                ? videos.prepare(files) : null;
            Runnable deliver = () -> {
                if (pending != callback) return;
                pending = null;
                boolean active = atHome();
                callback.onReceiveValue(active ? files : null);
                if (active && folder && files == null)
                    Toast.makeText(host, "No readable photos in this folder.", Toast.LENGTH_SHORT).show();
                if (active && CALENDAR.equals(prefix) && files == null)
                    Toast.makeText(host, "Choose a readable .ics file up to 5 MB.", Toast.LENGTH_SHORT).show();
                if (active && VOICES.equals(prefix) && files == null)
                    Toast.makeText(host, "Choose one local JSON voice pack up to 3 MiB.", Toast.LENGTH_SHORT).show();
            };
            host.runOnUiThread(() -> {
                if (pending == callback && batch != null && atHome()) batch.deliver(deliver);
                else deliver.run();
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
