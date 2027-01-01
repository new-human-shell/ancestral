package org.rootenterprise.ancestral;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.security.MessageDigest;
import java.util.regex.Pattern;
import javax.net.ssl.HttpsURLConnection;

/** Pinned complete downloads. The file passed to MediaStore must match the release exactly. */
enum TubeFilm {
    CHANDELIER("pixel-chandelier", "2vjPBrBU-TM", "v3", "Chandelier-Starlight.mp4", 135676341,
            "768abedd73966098bfce64ce4474e7341a1e1baa741288c6e6891583c28f1617"),
    CHURCH("pixel-church", "PVjiKRfKpPI", "v2", "Take-Me-to-Church-Reanimated.mp4", 17110847,
            "48f0c5fed9228d6d0c9cb643728d3cf550903dc63a13ebee1143db1f52771446");

    private static final Pattern DUPLICATE = Pattern.compile("\\s*\\([0-9]+\\)(?=\\.[^.]+$)");
    final String source, recording, filename, ext;
    final int bytes;
    private final String url, sha256;

    TubeFilm(String source, String recording, String version, String filename, int bytes, String sha256) {
        this.source = source;
        this.recording = recording;
        this.filename = filename;
        this.url = "https://ld0.org/ancestral/tubes/" + version + "/" + filename;
        this.ext = filename.substring(filename.lastIndexOf('.'));
        this.bytes = bytes;
        this.sha256 = sha256;
    }

    static TubeFilm find(String source) {
        for (TubeFilm film : values()) if (film.source.equals(source)) return film;
        return null;
    }

    // Accept Files' duplicate suffix, but never infer a film from just the song title.
    static TubeFilm named(String name) {
        String normalized = DUPLICATE.matcher(name).replaceFirst("");
        // Retired names remain reserved. A receipt may still allow their removal.
        if ("chandelier-reanimated.mp4".equalsIgnoreCase(normalized)
                || "chandelier-reanimated.webm".equalsIgnoreCase(normalized)
                || "chandelier-ancestral.webm".equalsIgnoreCase(normalized)) return CHANDELIER;
        for (TubeFilm film : values()) if (film.filename.equalsIgnoreCase(normalized)) return film;
        return null;
    }

    boolean current(String name, long size) {
        return size == bytes && filename.equalsIgnoreCase(DUPLICATE.matcher(name).replaceFirst(""));
    }

    void download(TubeEngine engine, File file, TubeEngine.Listener progress) throws Exception {
        HttpsURLConnection c = (HttpsURLConnection)new URL(url).openConnection();
        engine.connection = c;
        try {
            engine.check();
            c.setInstanceFollowRedirects(false);
            c.setUseCaches(false);
            c.setConnectTimeout(10000);
            c.setReadTimeout(16000);
            c.setRequestProperty("Accept-Encoding", "identity");
            if (c.getResponseCode() != 200 || c.getContentLengthLong() > bytes) throw new IOException();
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            try (InputStream input = c.getInputStream(); FileOutputStream out = new FileOutputStream(file)) {
                byte[] buffer = new byte[65536];
                int total = 0, reported = -1;
                for (int n; (n = input.read(buffer)) != -1;) {
                    engine.check();
                    total += n;
                    if (total > bytes) throw new IOException();
                    digest.update(buffer, 0, n);
                    out.write(buffer, 0, n);
                    int percent = (int)(100L * total / bytes);
                    if (percent >= reported + 2) {
                        progress.update("percent=" + percent);
                        reported = percent;
                    }
                }
                if (total != bytes) throw new IOException();
            }
            int i = 0;
            for (byte b : digest.digest()) {
                if (Character.forDigit((b & 255) >>> 4, 16) != sha256.charAt(i++) ||
                        Character.forDigit(b & 15, 16) != sha256.charAt(i++)) throw new IOException();
            }
        } finally {
            engine.connection = null;
            c.disconnect();
        }
    }
}
