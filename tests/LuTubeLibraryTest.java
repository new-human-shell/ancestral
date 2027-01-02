package org.rootenterprise.ancestral;

import android.app.Instrumentation;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.media.MediaMetadataRetriever;
import android.net.Uri;
import android.os.Bundle;
import android.os.ParcelFileDescriptor;
import android.provider.MediaStore;
import java.io.*;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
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

    private Uri seed(Context c, String name) throws Exception {
        ContentResolver r = c.getContentResolver();
        ContentValues v = new ContentValues();
        v.put(MediaStore.Video.Media.DISPLAY_NAME, name);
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
        return uri;
    }

    private String displayName(Context c, Uri uri) {
        try (Cursor cursor = c.getContentResolver().query(uri,
                new String[]{MediaStore.Video.Media.DISPLAY_NAME}, null, null, null)) {
            check(cursor != null && cursor.moveToFirst(), "Lost video");
            return cursor.getString(0);
        }
    }

    private void runTest(Context c, String step, String id) throws Exception {
        ContentResolver r = c.getContentResolver();
        check(LuTubeService.catalog(c).containsKey(id), "Test needs an approved ID");
        if ("save".equals(step)) {
            Uri uri = seed(c, LuTubeService.catalog(c).get(id) + " [" + id + "].mp4");
            check(LuTubeService.prefs(c).edit().putString("saved:" + id, uri.toString()).commit(), "Store index");
            return;
        }
        if ("ten".equals(step) || "verify".equals(step)) {
            List<String> list = new ArrayList<>(LuTubeService.catalog(c).keySet());
            for (int i=list.indexOf(id); i<20; i+=2) {
                String key = list.get(i), title = LuTubeService.catalog(c).get(key);
                if ("ten".equals(step)) {
                    runTest(c, "save", key);
                    if (i == 2) {
                        Uri existing = seed(c, title + ".mp4");
                        check(LuTubeService.prefs(c).edit().putString("unrelated",existing.toString()).commit(), "Seed collision");
                    }
                } else {
                    Uri own = LuTubeService.own(c, key);
                    String actual = displayName(c, own);
                    if (i == 2) {
                        Uri existing = Uri.parse(LuTubeService.prefs(c).getString("unrelated",""));
                        check(!existing.equals(own) && (title + ".mp4").equals(displayName(c,existing)), "Collision lost original");
                        check(actual.startsWith(title) && !actual.contains(key) && !actual.equals(title + ".mp4"), actual);
                    } else check((title + ".mp4").equals(actual), actual);
                    try (InputStream clip = r.openInputStream(own); InputStream src = c.getAssets().open("clip.mp4")) {
                        check(Arrays.equals(clip.readAllBytes(),src.readAllBytes()), "Video changed");
                    }
                }
            }
            return;
        }
        if ("cleanup".equals(step)) {
            check("Blue Whale.mp4".equals(LuTubeNames.fileName("Blue Whale")), "Clean default");
            check("Blue [HD].mp4".equals(LuTubeNames.cleanName("Blue [HD] ["+id+"].mp4",id)), "Preserve brackets");
            check(LuTubeNames.cleanName("Blue [not-an-ID99].mp4",id)==null, "Wrong ID");
            Bundle before = LuTubeNames.run(c, false);
            check(before.getInt("matched")==20, "Expected 20 old filenames. Got "+before);
            Bundle result = LuTubeNames.run(c, true);
            check(result.getInt("renamed")==20 && result.getInt("failed")==0, "Rename failed "+result);
            check(LuTubeNames.run(c, true).getInt("matched")==0, "Renamed twice");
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
