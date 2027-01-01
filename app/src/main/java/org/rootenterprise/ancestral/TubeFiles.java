package org.rootenterprise.ancestral;

import android.app.Activity;
import android.content.Intent;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/** Only the packaged library has this bridge. The YouTube player remains isolated. */
final class TubeFiles {
    private static final int PICK = 6845;
    private final Activity host;
    private final WebView web;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    // A slow Files provider on the shelf must not delay the selected song.
    private final ExecutorService inventory = Executors.newSingleThreadExecutor();
    final TubeMovies movies;
    private String picking;

    TubeFiles(Activity host, WebView web) {
        this.host = host;
        this.web = web;
        movies = new TubeMovies(host.getApplicationContext());
    }

    void close() { worker.shutdownNow(); inventory.shutdownNow(); movies.close(); }

    private boolean active() {
        return !worker.isShutdown() && !host.isFinishing() && !host.isDestroyed()
                && LocalAssets.HOME.equals(web.getUrl());
    }

    private void reply(String id, String key, Object value) {
        try {
            JSONObject result = new JSONObject().put("id", id).put(key, value);
            String data = JSONObject.quote(result.toString()).replace("\u2028", "\\u2028").replace("\u2029", "\\u2029");
            host.runOnUiThread(() -> {
                if (active()) web.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('tubes-reply',{detail:JSON.parse(" + data + ")}))", null);
            });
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
            if ("state".equals(op)) {
                reply(id, "state", TubeService.state());
                return;
            }
            if ("release".equals(op)) {
                movies.release(payload.optString("url"));
                reply(id, "released", true);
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
                if ("pick".equals(op)) {
                    if (picking != null) { reply(id, "error", "Close the other folder picker first."); return; }
                    try {
                        picking = id;
                        host.startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE)
                                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION
                                        | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION | Intent.FLAG_GRANT_PREFIX_URI_PERMISSION), PICK);
                    } catch (RuntimeException missing) {
                        picking = null;
                        reply(id, "error", "Could not open Files. Try Downloads.");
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
        if (code != PICK) return false;
        String id = picking;
        picking = null;
        if (id == null || !active()) return true;
        if (result != Activity.RESULT_OK || data == null) reply(id, "cancelled", true);
        else worker.execute(() -> {
            try { reply(id, "folder", TubeFolders.register(host, data)); }
            catch (Exception e) { reply(id, "error", "Choose a folder that allows saving."); }
        });
        return true;
    }
}
