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
import java.util.Map;
import org.json.JSONArray;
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
        return seed(c, name, "clip.mp4");
    }

    private Uri seed(Context c, String name, String asset) throws Exception {
        ContentResolver r = c.getContentResolver();
        ContentValues v = new ContentValues();
        v.put(MediaStore.Video.Media.DISPLAY_NAME, name);
        v.put(MediaStore.Video.Media.MIME_TYPE, "video/mp4");
        v.put(MediaStore.Video.Media.RELATIVE_PATH, "Movies/LuTube/");
        v.put(MediaStore.Video.Media.IS_PENDING, 1);
        Uri uri = r.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, v);
        try (InputStream in = c.getAssets().open(asset); OutputStream out = r.openOutputStream(uri)) {
            byte[] bytes = new byte[8192];
            int n;
            while ((n = in.read(bytes)) > 0) out.write(bytes, 0, n);
        }
        v.clear();
        v.put(MediaStore.Video.Media.IS_PENDING, 0);
        check(r.update(uri, v, null, null) == 1, "Publish clip");
        return uri;
    }

    private float measureClip(Context c, String asset) throws Exception {
        Uri uri = seed(c, "LuTube test " + asset, asset);
        try {
            return LuTubeLoudness.measure(c, uri);
        } finally {
            check(c.getContentResolver().delete(uri, null, null) == 1, "Remove " + asset);
        }
    }

    private void checkNormalization(Context c, int percent) throws Exception {
        check(LuTubeActivity.normalizationEnabled(c), "Restore normalization after restart");
        float quiet = measureClip(c, "quiet.mp4");
        float loud = measureClip(c, "loud.mp4");
        // The AAC fixtures differ by 32 dB. Quiet speech must never be boosted.
        check(quiet == 1f, "Quiet clip gain " + quiet);
        check(loud > .11f && loud < .18f, "Loud clip gain " + loud);
        float cap = LuTubeActivity.volumeGain(percent);
        check(LuTubeActivity.playbackGain(percent, quiet) == cap, "Quiet clip changed volume cap");
        check(Math.abs(LuTubeActivity.playbackGain(percent, loud) - cap * loud) < .0001f,
                "Loud clip must scale the chosen volume");
        check(LuTubeActivity.playbackGain(0, loud) == 0f && LuTubeActivity.playbackGain(0, quiet) == 0f,
                "Normalization overrode mute");
        check(LuTubeActivity.playbackGain(percent, 2f) <= cap, "Gain exceeded the volume cap");
        check(LuTubeService.prefs(c).edit().putString("uiPreferences",
                new JSONObject().put("normalizeVolume", false).toString()).commit(), "Disable normalization");
        check(!LuTubeActivity.normalizationEnabled(c) && LuTubeActivity.maxVolume(c) == percent,
                "Turning normalization off changed the volume limit");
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
        if ("saveExtra".equals(step)) {
            JSONObject video = new JSONObject().put("id", id).put("title", "Extra " + id).put("channel", "Family");
            JSONObject unsaved = new JSONObject(video.toString()).put("id", "unsaved0001");
            runOnMainSync(() -> LuTubeService.approve(c, new JSONArray().put(video).put(unsaved), id.endsWith("1")));
            Uri uri = seed(c, "Extra " + id + ".mp4");
            check(LuTubeService.prefs(c).edit().putString("saved:" + id, uri.toString()).commit(), "Save extra");
            return;
        }
        boolean extra = "readExtra".equals(step) || "noExtra".equals(step);
        check(LuTubeService.catalog(c).containsKey(id) != extra, "Unexpected local approval");
        if ("volume".equals(step)) {
            check(LuTubeActivity.maxVolume(c) == 100, "Default volume");
            check(!LuTubeActivity.normalizationEnabled(c), "Normalization must be opt-in");
            check(LuTubeActivity.setMaxVolume(c, "-5"), "Lowering volume must stop speech");
            check(LuTubeActivity.volumeGain(LuTubeActivity.maxVolume(c)) == 0f, "Mute");
            check(!LuTubeActivity.setMaxVolume(c, "150"), "Raising volume should not stop speech");
            check(LuTubeActivity.maxVolume(c) == 100 && LuTubeActivity.volumeGain(100) == 1f, "Upper bound");
            check(LuTubeActivity.setMaxVolume(c, "37"), "Set volume limit");
            LuTubeActivity.setMaxVolume(c, "invalid");
            check(LuTubeActivity.maxVolume(c) == 37, "Invalid input changed the limit");
            // Flush prior apply() calls before the emulator starts a fresh process.
            check(LuTubeService.prefs(c).edit().putString("uiPreferences",
                    new JSONObject().put("normalizeVolume", true).toString()).commit(), "Flush volume");
            return;
        }
        if ("restoreVolume".equals(step)) {
            int percent = LuTubeActivity.maxVolume(c);
            check(percent == 37 && LuTubeActivity.volumeGain(percent) == .37f, "Restored playback gain");
            checkNormalization(c, percent);
            return;
        }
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
        Map<String,JSONObject> saved = LuTubeProvider.scan(c);
        check(!saved.containsKey("unsaved0001"), "Unsaved approval leaked");
        runOnMainSync(() -> LuTubeService.replacePeer(saved));
        Uri other = LuTubeService.saved(c, id);
        if ("absent".equals(step) || "noExtra".equals(step)) {
            check(!saved.containsKey(id) && other == null, "Stale or untrusted peer");
            if (extra) check(!LuTubeService.playable(c, id), "Stale peer approval");
            return;
        }
        check(saved.containsKey(id) && other != null, "Missing peer video");
        if (extra) {
            check(LuTubeProvider.available(c, id), "Peer playback blocked");
            JSONArray rows = LuTubeService.snapshot(c).getJSONArray("additions");
            int matches = 0;
            for (int i=0; i<rows.length(); i++) {
                JSONObject video = rows.getJSONObject(i);
                if (!id.equals(video.getString("id"))) continue;
                matches++;
                check(("Extra " + id).equals(video.getString("title")) && "Family".equals(video.getString("channel"))
                    && video.getBoolean("individual") == id.endsWith("1"), "Shared metadata changed");
            }
            check(matches == 1 && !LuTubeService.catalog(c).containsKey(id), "Peer approvals must stay temporary");
            try (Cursor old = r.query(LuTubeProvider.peerVideos(c), new String[]{"id"}, null, null, null)) {
                check(old != null && old.getColumnCount() == 1, "Old peer compatibility");
            }
        }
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
        if ("read".equals(step)) {
            // The provider exposes the original 0 dB fixture via a read-only content URI.
            float peerGain = LuTubeLoudness.measure(c, other);
            check(peerGain > .58f && peerGain < .85f, "Shared clip gain " + peerGain);
        }
        runOnMainSync(() -> LuTubeService.enqueue(c, id));
        check(!LuTubeService.prefs(c).getString("pending","").contains(id), "Duplicate save");
        for (String mode : new String[]{"w","rw"}) {
            try (ParcelFileDescriptor ignored = r.openFileDescriptor(other, mode)) {
                throw new AssertionError("Peer received write access");
            } catch (SecurityException | FileNotFoundException expected) {}
        }
        if (extra) {
            runOnMainSync(() -> LuTubeService.forgetPeer(id));
            check(!LuTubeService.playable(c, id) && LuTubeService.saved(c, id) == null, "Peer disconnect");
        }
    }
}
