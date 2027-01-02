package org.rootenterprise.ancestral;

import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;
import java.util.TreeMap;

/** One local origin for storage, no remote pages, subframes or user-supplied code.
 * Only code packaged in the APK can call the native family and account bridges. */
final class LocalAssets extends WebViewClient {
    @Override public void onPageFinished(WebView view,String url){
        super.onPageFinished(view,url);
        org.yhwh.surface.FeatureSurfaceProvider.navigation(view,url,HOME);
        org.yhwh.surface.FeatureSurfaceProvider.documentReady(view);
        if (HOME.equals(url)) onHomeReady.run();
    }
    @Override public void onPageStarted(WebView view,String url,android.graphics.Bitmap icon){
        org.yhwh.surface.FeatureSurfaceProvider.navigation(view,url,HOME);
        super.onPageStarted(view,url,icon);
    }

    private static final String HOST = "appassets.androidplatform.net";
    static final String HOME = "https://" + HOST + "/index.html";
    // Exact public MP4 names. No remote document or executable can use this route.
    private static final String CREATOR =
              "https://ld0.org/ancestral/tubes/v4/Chandelier-Yahweh.mp4 "
            + "https://ld0.org/ancestral/tubes/v5/Chandelier-Yahweh-V2.mp4 "
            + "https://ld0.org/ancestral/tubes/v12/Chandelier-Yahweh-V3.mp4 "
            + "https://ld0.org/ancestral/tubes/v4/Take-Me-to-Church-Yahweh.mp4 "
            + "https://ld0.org/ancestral/tubes/v5/Take-Me-to-Church-Yahweh-V2.mp4 "
            + "https://ld0.org/ancestral/tubes/v12/Take-Me-to-Church-Yahweh-V3.mp4 "
            + "https://ld0.org/ancestral/tubes/v6/Bound-2-Yahweh.mp4 "
            + "https://ld0.org/ancestral/tubes/v7/Milk-and-Honey-Yahweh.mp4 "
            + "https://ld0.org/ancestral/tubes/v15/Milk-and-Honey-Yahweh-V2.mp4 "
            + "https://ld0.org/ancestral/tubes/v19/Milk-and-Honey-Yahweh-V3.mp4 "
            + "https://ld0.org/ancestral/tubes/v20/Milk-and-Honey-Yahweh-V4.mp4 "
            + "https://ld0.org/ancestral/tubes/v7/100-Years-Yahweh.mp4 "
            + "https://ld0.org/ancestral/tubes/v15/100-Years-Yahweh-V2.mp4 "
            + "https://ld0.org/ancestral/tubes/v8/Elastic-Heart-Yahweh.mp4 "
            + "https://ld0.org/ancestral/tubes/v11/Elastic-Heart-YHWH-Abraham-V2.mp4 "
            + "https://ld0.org/ancestral/tubes/v9/From-Gods-Perspective-YHWH.mp4 "
            + "https://ld0.org/ancestral/tubes/v14/My-Eyes.mp4 "
            + "https://ld0.org/ancestral/tubes/v18/My-Eyes-V2.mp4 "
            + "https://ld0.org/ancestral/tubes/v10/I-Drink-Your-Milkshake-YHWH.mp4 "
            + "https://ld0.org/ancestral/tubes/v16/I-Drink-Your-Milkshake-YHWH-V2.mp4";
    private final AssetManager assets;
    private final Runnable onHomeReady;
    interface TrackSource { InputStream open(int index) throws IOException; }
    private final TrackSource music, score;
    interface MovieSource { WebResourceResponse open(String path, WebResourceRequest request); }
    private final MovieSource movies;

    LocalAssets(AssetManager assets) {
        this(assets, () -> {}, index -> null, index -> null, (path, request) -> null);
    }

    LocalAssets(AssetManager assets, Runnable onHomeReady, TrackSource music, TrackSource score,
                MovieSource movies) {
        this.movies = movies;
        this.score = score;
        this.music = music;
        this.assets = assets;
        this.onHomeReady = onHomeReady;
    }

    @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        return !request.isForMainFrame() || !HOME.equals(request.getUrl().toString());
    }

    @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
        return !HOME.equals(url);
    }

    // A What? attachment is never a page or an executable resource. Keep
    // the transfer in WebView so it can stream selected documents and seek
    // within a movie without copying the bytes through the JavaScript bridge.
    private static final String WHAT_FILES = "/yhwh/ios/ancestral/api/what-files/";
    private static final String WHAT_SOURCE = "https://thedynamiclinker.com" + WHAT_FILES;

    private static boolean whatFile(WebResourceRequest request, Uri url, String path) {
        if (path == null || !path.startsWith(WHAT_FILES) || request.isForMainFrame()
                || !"https".equals(url.getScheme()) || !"thedynamiclinker.com".equals(url.getEncodedAuthority())
                || url.getEncodedQuery() != null || url.getEncodedFragment() != null) return false;
        String object = path.substring(WHAT_FILES.length());
        Map<String,String> headers = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
        headers.putAll(request.getRequestHeaders());
        if (headers.containsKey("Cookie") || headers.containsKey("Authorization")
                || headers.containsKey("Proxy-Authorization")) return false;
        boolean preflight = "OPTIONS".equals(request.getMethod());
        String method = preflight ? headers.get("Access-Control-Request-Method") : request.getMethod();
        if ("GET".equals(method) || "HEAD".equals(method)) return object.matches("[a-f0-9]{64}");
        return "PUT".equals(method) && object.matches("[a-f0-9]{64}/(?:0|[1-9][0-9]?|[1-5][0-9]{2}|6[0-3][0-9])")
                && (preflight || "application/octet-stream".equalsIgnoreCase(headers.get("Content-Type")));
    }

    @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        Uri url = request.getUrl();
        String path = url.getEncodedPath();
        if (whatFile(request, url, path)) return null;
        // Besides What? and weather, permit only the named Creator media resources.
        String method = request.getMethod();
        if (!request.isForMainFrame() && ("GET".equals(method) || "HEAD".equals(method)
                || "OPTIONS".equals(method)) && "ld0.org".equals(url.getEncodedAuthority())) {
            for (String film : CREATOR.split(" ")) if (film.equals(url.toString())) return null;
        }
        // Top-level navigation and every subframe remain locked to the package.
        if (!request.isForMainFrame() && "GET".equals(request.getMethod())
                && "https".equals(url.getScheme()) && url.getEncodedFragment() == null
                && (("api.open-meteo.com".equals(url.getEncodedAuthority()) && "/v1/forecast".equals(path))
                || ("thedynamiclinker.com".equals(url.getEncodedAuthority()) && url.getEncodedQuery() == null
                    && path != null && path.matches("/yhwh/ios/ancestral/api/weather/[a-z]{3,16}"))
                || ("geocoding-api.open-meteo.com".equals(url.getEncodedAuthority()) && "/v1/search".equals(path)))) return null;
        if (!"GET".equals(request.getMethod()) || !"https".equals(url.getScheme())
                || !HOST.equals(url.getEncodedAuthority()) || path == null
                || url.getEncodedQuery() != null || url.getEncodedFragment() != null
                || (request.isForMainFrame() && !HOME.equals(url.toString()))) return missing();
        if (path.startsWith("/tube-movies/")) {
            // Only an exact, live capability can open a recording on this WebView.
            WebResourceResponse response = movies.open(path, request);
            return response == null ? missing() : response;
        }
        // Only numbered MP3s. Never pass a URI or a path to the provider.
        boolean song = path.matches("/angry-bts/[0-5][.]mp3");
        boolean concert = path.matches("/bts-score/[0-5][.]mp3");
        String type;
        if ("/index.html".equals(path)) type = "text/html";
        else if (path.matches("/[a-zA-Z0-9_-]+\\.js")) type = "application/javascript";
        else if (path.matches("/[a-zA-Z0-9_-]+\\.css")) type = "text/css";
        else if (path.matches("/fonts/[a-zA-Z0-9_-]+\\.ttf")) type = "font/ttf";
        else if (path.matches("/fonts/[a-zA-Z0-9_-]+\\.woff")) type = "font/woff";
        else if (path.matches("/art/[a-zA-Z0-9_-]+\\.png")) type = "image/png";
        else if (path.matches("/art/(?:scarborough/)?[a-zA-Z0-9_-]+\\.webp")) type = "image/webp";
        else if (path.matches("/six-music/[a-z]+(?:-[a-z]+)*\\.opus")) type = "audio/ogg";
        else if ("/lutube/index.html".equals(path)) type = "text/html";
        else if ("/lutube/player.html".equals(path)) type = "text/html";
        else if (path.matches("/lutube/[A-Za-z0-9_-]+[.]js")) type = "application/javascript";
        else if (path.matches("/lutube/[A-Za-z0-9_-]+[.]css")) type = "text/css";
        else if (path.matches("/lutube/[A-Za-z0-9_-]+[.]json")) type = "application/json";
        else if (path.matches("/lutube/[A-Za-z0-9_-]+[.]svg")) type = "image/svg+xml";
        else if (path.matches("/lutube/[A-Za-z0-9_-]+[.]png")) type = "image/png";
        else if (path.matches("/lutube/[A-Za-z0-9_-]+[.]webp")) type = "image/webp";
        else if (path.matches("/lutube/[A-Za-z0-9_-]+[.]woff")) type = "font/woff";
        else if (song || concert) type = "audio/mpeg";
        else return missing();

        try {
            InputStream data = concert ? score.open(path.charAt("/bts-score/".length()) - '0')
                    : song ? music.open(path.charAt("/angry-bts/".length()) - '0')
                    : assets.open(path.substring(1), AssetManager.ACCESS_STREAMING);
            if (data == null) return missing();
            Map<String, String> headers = new HashMap<>();
            if (concert) headers.put("Content-Length", String.valueOf(data.available()));
            headers.put("Cache-Control", "no-store");
            headers.put("X-Content-Type-Options", "nosniff");
            headers.put("Content-Security-Policy", "default-src 'none'; script-src 'self'; "
                + "style-src 'self'; font-src 'self'; img-src 'self' data: blob:; "
                + "media-src 'self' blob: " + WHAT_SOURCE + " " + CREATOR + "; connect-src " + WHAT_SOURCE
                + " wss://thedynamiclinker.com/yhwh/ios/ancestral/api/together https://thedynamiclinker.com/yhwh/ios/ancestral/api/weather/ https://api.open-meteo.com/v1/forecast https://geocoding-api.open-meteo.com/v1/search; worker-src blob:; "
                + "frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
            return new WebResourceResponse(type, type.startsWith("image/") || type.startsWith("font/") || type.startsWith("audio/") ? null : "UTF-8",
                200, "OK", headers, data);
        } catch (IOException e) {
            return missing();
        }
    }

    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
            null, new ByteArrayInputStream(new byte[0]));
    }
}

