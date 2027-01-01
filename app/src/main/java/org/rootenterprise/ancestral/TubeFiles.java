package org.rootenterprise.ancestral;

import android.app.Activity;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.SystemClock;
import android.provider.OpenableColumns;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.util.Collection;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/** Only the packaged library has this bridge. The YouTube player remains isolated. */
final class TubeFiles {
    private static final int PICK = 6845, PICK_VIDEO_FOLDER = 6846;
    private final Activity host;
    private final WebView web;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    // A slow Files provider on the shelf must not delay the selected song.
    private final ExecutorService inventory = Executors.newSingleThreadExecutor();
    private final ExecutorService videoWorker = Executors.newSingleThreadExecutor();
    private final VideoFolders videos;
    final TubeMovies movies;
    private String picking;
    private final Map<String, Uri> pickedVideos = new HashMap<>();
    private JSONObject soundtrack;
    private long sampled;
    private boolean visible;
    private SoundtrackService.Track background;

    TubeFiles(Activity host, WebView web) {
        this.host = host;
        this.web = web;
        movies = new TubeMovies(host.getApplicationContext());
        videos = new VideoFolders(host.getApplicationContext());
    }

    void close() {
        clearSoundtrack();
        pickedVideos.clear();
        worker.shutdownNow(); inventory.shutdownNow(); videoWorker.shutdownNow(); movies.close();
    }

    private boolean active() {
        return !worker.isShutdown() && !host.isFinishing() && !host.isDestroyed()
                && LocalAssets.HOME.equals(web.getUrl());
    }

    private void event(String name, JSONObject result, Runnable done) {
        String data = JSONObject.quote(result.toString()).replace("\u2028", "\\u2028").replace("\u2029", "\\u2029");
        host.runOnUiThread(() -> {
            if (active()) web.evaluateJavascript(
                "window.dispatchEvent(new CustomEvent('" + name + "',{detail:JSON.parse(" + data + ")}))",
                done == null ? null : ignored -> done.run());
            else if (done != null) done.run();
        });
    }

    private void reply(String id, String key, Object value) {
        try {
            event("tubes-reply", new JSONObject().put("id", id).put(key, value), null);
        } catch (org.json.JSONException impossible) { throw new IllegalStateException(impossible); }
    }

    // Match the FileList to the selection in order. JS only receives a batch
    // identifier and File metadata. A provider URI never crosses the bridge.
    MediaChooser.VideoBatch picked(Uri[] files) {
        String batch = UUID.randomUUID().toString();
        JSONArray rows = new JSONArray();
        String[] columns = {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        for (Uri file : files) {
            JSONObject row = new JSONObject();
            try (Cursor c = host.getContentResolver().query(file, columns, null, null, null)) {
                if (c != null && c.moveToFirst()) {
                    int size = c.getColumnIndex(OpenableColumns.SIZE);
                    row.put("name", c.getString(c.getColumnIndexOrThrow(OpenableColumns.DISPLAY_NAME)))
                        .put("size", size < 0 || c.isNull(size) ? -1 : c.getLong(size));
                }
            } catch (RuntimeException | org.json.JSONException ignored) { /* still usable in the WebView */ }
            rows.put(row);
        }
        return ready -> {
            pickedVideos.clear();
            for (int i = 0; i < files.length; i++) pickedVideos.put("picked:" + batch + ":" + i, files[i]);
            try {
                event("soundtrack-picked", new JSONObject().put("batch", batch).put("files", rows), ready);
            } catch (org.json.JSONException impossible) { ready.run(); }
        };
    }

    private void clearSoundtrack() {
        if (background != null) SoundtrackService.reclaim(background);
        background = null;
        soundtrack = null;
    }

    private Uri localFile(String url) {
        return url.startsWith("picked:") ? pickedVideos.get(url) : movies.playbackUri(url);
    }

    private void sample(JSONObject payload, boolean stop) {
        String url = payload.optString("url"), token = payload.optString("token");
        boolean same = soundtrack != null && url.equals(soundtrack.optString("url"))
            && token.equals(soundtrack.optString("token"));
        if (stop) {
            if (same) clearSoundtrack();
            return;
        }
        if (!visible || token.isEmpty() || token.length() > 128 || localFile(url) == null) return;
        if (!payload.optBoolean("playing")) {
            if (same) clearSoundtrack();
            return;
        }
        soundtrack = payload;
        sampled = SystemClock.elapsedRealtime();
    }

    void pause() {
        visible = false;
        if (soundtrack == null || background != null || !active()) return;
        Uri uri = localFile(soundtrack.optString("url"));
        if (uri == null) { clearSoundtrack(); return; }
        float volume = (float) soundtrack.optDouble("volume", 1);
        float rate = (float) soundtrack.optDouble("rate", 1);
        double seconds = soundtrack.optDouble("position", 0);
        if (!(volume >= 0 && volume <= 1 && rate >= .5 && rate <= 2 && seconds >= 0 && seconds < 2147483)) return;
        int position = (int) (seconds * 1000 + rate * Math.min(1000, SystemClock.elapsedRealtime() - sampled));
        background = new SoundtrackService.Track(uri, soundtrack.optString("title", "Ancestral"),
            soundtrack.optString("artist", ""), position, rate, volume);
        // A muted video can continue when the screen returns without holding
        // audio focus, waking the phone or running a silent service.
        if (volume > 0 && !SoundtrackService.begin(host, background)) {
            background.playing = false;
            background.error = true;
        }
        event("soundtrack-pause", soundtrack, null);
    }

    void resume() {
        visible = true;
        SoundtrackService.Track track = background;
        if (track == null) return;
        JSONObject result = soundtrack;
        clearSoundtrack();
        try {
            result.put("position", track.position / 1000.0).put("playing", track.playing)
                .put("ended", track.ended).put("stopped", track.stopped).put("error", track.error);
            event("soundtrack-state", result, null);
        } catch (org.json.JSONException impossible) { throw new IllegalStateException(impossible); }
    }

    @JavascriptInterface public void request(String raw) {
        if (raw == null || raw.length() > 2048) return;
        JSONObject payload;
        try { payload = new JSONObject(raw); } catch (org.json.JSONException invalid) { return; }
        String id = payload.optString("id"), op = payload.optString("op");
        if (!id.matches("tube-[0-9]{1,16}")) return;
        host.runOnUiThread(() -> {
            if (!active()) return;
            if ("soundtrack".equals(op) || "soundtrackStop".equals(op)) {
                sample(payload, "soundtrackStop".equals(op));
                return;
            }
            if ("state".equals(op)) {
                reply(id, "state", TubeService.state());
                return;
            }
            if ("release".equals(op)) {
                if (soundtrack != null && payload.optString("url").equals(soundtrack.optString("url")))
                    clearSoundtrack();
                movies.release(payload.optString("url"));
                reply(id, "released", true);
                return;
            }
            if ("videoFolders".equals(op) || "openVideo".equals(op)) {
                videoWorker.execute(() -> {
                    try {
                        if ("videoFolders".equals(op)) reply(id, "folders", videos.list());
                        else reply(id, "url", videos.open(payload.optString("key"), movies));
                    } catch (Exception missing) { reply(id, "error", "Could not open the video or folder."); }
                });
                return;
            }
            boolean shelf = "inventory".equals(op);
            if (shelf || "movies".equals(op) || "play".equals(op)) {
                (shelf ? inventory : worker).execute(() -> {
                    try {
                        if ("play".equals(op)) reply(id, "url", movies.play(payload.optString("key")));
                        else reply(id, "movies", movies.list(shelf ? payload.optJSONArray("sources")
                                : new JSONArray().put(payload.opt("source")), shelf));
                    } catch (Exception missing) { reply(id, "error", "Recording unavailable."); }
                });
                return;
            }
            if ("folders".equals(op) || "children".equals(op)) {
                worker.execute(() -> {
                    try {
                        reply(id, "folders", "folders".equals(op) ? TubeFolders.list(host)
                                : TubeFolders.children(host, payload.optString("folder")));
                    } catch (Exception denied) { reply(id, "error", "Choose the folder again to allow access."); }
                });
                return;
            }
            web.evaluateJavascript("navigator.userActivation && navigator.userActivation.isActive", gesture -> {
                if (!active()) return;
                if (!"true".equals(gesture) || !host.hasWindowFocus()) {
                    reply(id, "error", "Tap again to continue.");
                    return;
                }
                if ("removeTubeDownload".equals(op)) {
                    worker.execute(() -> {
                        try {
                            Collection<String> released = movies.removeTubeDownload(
                                    payload.optString("key"), payload.optString("source"));
                            host.runOnUiThread(() -> {
                                if (soundtrack != null && released.contains(soundtrack.optString("url")))
                                    clearSoundtrack();
                                reply(id, "removed", true);
                            });
                        } catch (Exception e) {
                            reply(id, "error", "Could not remove that download. Check your files and try again.");
                        }
                    });
                    return;
                }
                if ("removeVideoFolder".equals(op)) {
                    videoWorker.execute(() -> {
                        try {
                            videos.remove(payload.optString("folder"));
                            reply(id, "removed", true);
                        } catch (Exception e) { reply(id, "error", "Could not remove that folder."); }
                    });
                    return;
                }
                boolean videoFolder = "addVideoFolder".equals(op);
                if (videoFolder || "pick".equals(op)) {
                    if (picking != null) { reply(id, "error", "Close the other folder picker first."); return; }
                    try {
                        picking = id;
                        Intent tree = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE)
                                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION
                                        | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION | Intent.FLAG_GRANT_PREFIX_URI_PERMISSION);
                        if (!videoFolder) tree.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                        host.startActivityForResult(tree, videoFolder ? PICK_VIDEO_FOLDER : PICK);
                    } catch (RuntimeException missing) {
                        picking = null;
                        reply(id, "error", videoFolder ? "Could not open Files." : "Could not open Files. Try Downloads.");
                    }
                    return;
                }
                try {
                    if ("cancel".equals(op)) TubeService.cancel(host);
                    else if ("start".equals(op)) TubeService.start(host, payload.optString("source"),
                            payload.optString("format"), payload.optString("name"), payload.optString("folder"));
                    else { reply(id, "error", "Unknown action."); return; }
                    reply(id, "state", TubeService.state());
                } catch (IllegalArgumentException | IllegalStateException error) {
                    reply(id, "error", error.getMessage());
                }
            });
        });
    }

    boolean result(int code, int result, Intent data) {
        if (code != PICK && code != PICK_VIDEO_FOLDER) return false;
        String id = picking;
        picking = null;
        if (id == null || !active()) return true;
        if (result != Activity.RESULT_OK || data == null) reply(id, "cancelled", true);
        else if (code == PICK_VIDEO_FOLDER) videoWorker.execute(() -> {
            try { reply(id, "folder", videos.add(data)); }
            catch (Exception e) { reply(id, "error", "Choose a folder this device can read."); }
        });
        else worker.execute(() -> {
            try { reply(id, "folder", TubeFolders.register(host, data)); }
            catch (Exception e) { reply(id, "error", "Choose a folder that allows saving."); }
        });
        return true;
    }
}
