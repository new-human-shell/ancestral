package org.rootenterprise.ancestral;

import android.app.Instrumentation;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.media.MediaMetadataRetriever;
import android.net.Uri;
import android.os.Bundle;
import android.os.ParcelFileDescriptor;
import android.provider.MediaStore;
import java.io.*;
import java.util.Set;
import org.json.JSONObject;

/** Compiled only into disposable test packages on an emulator. */
public final class LuTubeLibraryTest extends Instrumentation {
    private Bundle args;
    @Override public void onCreate(Bundle arguments) {
        args = arguments;
        start();
    }

    private static void check(boolean value, String message) {
        if (!value) throw new AssertionError(message);
    }

    @Override public void onStart() {
        Bundle result = new Bundle();
        try {
            runTest(getTargetContext(), args.getString("step"), args.getString("video"));
            result.putString("lutube", "passed");
            finish(-1, result);
        } catch (Throwable failure) {
            result.putString("failure", android.util.Log.getStackTraceString(failure));
            finish(0, result);
        }
    }

    private void runTest(Context c, String step, String id) throws Exception {
        ContentResolver r = c.getContentResolver();
        check(LuTubeService.catalog(c).containsKey(id), "Test needs an approved ID");
        if ("save".equals(step)) {
            // Seed the same MediaStore row and private index as the previous version.
            ContentValues v = new ContentValues();
            v.put(MediaStore.Video.Media.DISPLAY_NAME, "LuTube test [" + id + "].mp4");
            v.put(MediaStore.Video.Media.MIME_TYPE, "video/mp4");
            v.put(MediaStore.Video.Media.RELATIVE_PATH, "Movies/LuTube/");
            v.put(MediaStore.Video.Media.IS_PENDING, 1);
            Uri uri = r.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, v);
            try (InputStream in = c.getAssets().open("clip.mp4"); OutputStream out = r.openOutputStream(uri)) {
                byte[] bytes = new byte[8192];
                int n;
                while ((n = in.read(bytes)) > 0) out.write(bytes, 0, n);
            }
            v.clear();
            v.put(MediaStore.Video.Media.IS_PENDING, 0);
            check(r.update(uri, v, null, null) == 1, "Publish clip");
            check(LuTubeService.prefs(c).edit().putString("saved:" + id, uri.toString()).commit(), "Store index");
            return;
        }
        if ("remove".equals(step)) {
            check(r.delete(LuTubeService.saved(c,id), null, null) == 1, "Delete own test clip");
            return; // Deliberately leave the stale preference to test recovery.
        }
        Set<String> ids = LuTubeProvider.scan(c);
        runOnMainSync(() -> LuTubeService.replacePeer(c, ids));
        Uri other = LuTubeService.saved(c, id);
        if ("absent".equals(step)) {
            check(!ids.contains(id) && other == null, "Stale or untrusted peer");
            return;
        }
        check(ids.contains(id) && other != null, "Missing peer video");
        check(!LuTubeService.prefs(c).contains("saved:" + id), "Peer pointer persisted as our own");
        JSONObject row = LuTubeService.snapshot(c).getJSONObject("items").getJSONObject(id);
        check("ready".equals(row.getString("status")) && row.getBoolean("shared"), "Offline state");
        try (ParcelFileDescriptor file = r.openFileDescriptor(other, "r")) {
            check(file.getStatSize() > 0, "Not seekable");
        }
        MediaMetadataRetriever media = new MediaMetadataRetriever();
        try {
            media.setDataSource(c, other);
            check(media.getFrameAtTime(0) != null, "Decoding failed");
        } finally { media.release(); }
        runOnMainSync(() -> LuTubeService.enqueue(c, id));
        check(!LuTubeService.prefs(c).getString("pending","").contains(id), "Duplicate save");
        for (String mode : new String[]{"w","rw"}) {
            try (ParcelFileDescriptor ignored = r.openFileDescriptor(other, mode)) {
                throw new AssertionError("Peer received write access");
            } catch (SecurityException | FileNotFoundException expected) {}
        }
    }
}
