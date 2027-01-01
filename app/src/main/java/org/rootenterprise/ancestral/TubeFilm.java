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
    CHANDELIER("pixel-chandelier", "2vjPBrBU-TM", "Chandelier-Reanimated.webm", 27514848,
            "3c7bde6ae94da1efa24acae20b1549584bbd66edcae7da82cfd4bd7be6033456"),
    CHURCH("pixel-church", "PVjiKRfKpPI", "Take-Me-to-Church-Reanimated.mp4", 17110847,
            "48f0c5fed9228d6d0c9cb643728d3cf550903dc63a13ebee1143db1f52771446");

    private static final String BASE = "https://ld0.org/ancestral/tubes/v2/";
    private static final Pattern DUPLICATE = Pattern.compile("\\s*\\([0-9]+\\)(?=\\.[^.]+$)");
    final String source, recording, filename, ext;
    final int bytes;
    private final String sha256;

    TubeFilm(String source, String recording, String filename, int bytes, String sha256) {
        this.source = source;
        this.recording = recording;
        this.filename = filename;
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
        // Recognize the previous name so its .mp4 is excluded from the current shelf.
        if ("chandelier-reanimated.mp4".equalsIgnoreCase(normalized)) return CHANDELIER;
        for (TubeFilm film : values()) if (film.filename.equalsIgnoreCase(normalized)) return film;
        return null;
    }

    void download(TubeEngine engine, File file, TubeEngine.Listener progress) throws Exception {
        HttpsURLConnection c = (HttpsURLConnection)new URL(BASE + filename).openConnection();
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
