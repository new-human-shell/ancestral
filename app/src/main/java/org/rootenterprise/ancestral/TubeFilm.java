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
    CHANDELIER("pixel-chandelier", "2vjPBrBU-TM", "v4", "Chandelier-Yahweh.mp4", 193535684,
            "27a92bb800b18796a7c5d930d7eba17338a1823293f154f7b2812ff87f0e0feb"),
    CHURCH("pixel-church", "PVjiKRfKpPI", "v4", "Take-Me-to-Church-Yahweh.mp4", 50870485,
            "82938902d9b0c3564592dab27c183fcf1ea9c04424eba62febef6861f6b7bb90"),
    CHANDELIER_V2("pixel-chandelier-v2", "2vjPBrBU-TM", "v5", "Chandelier-Yahweh-V2.mp4", 247832995,
            "5ae49441ec45f9aaeceec161e5f8b13a0fb8a129843f155a5724bfe7594f8380"),
    CHANDELIER_V3("pixel-chandelier-v3", "2vjPBrBU-TM", "v12", "Chandelier-Yahweh-V3.mp4", 245724426,
            "231cf6e3e37ab00b9efab356be83120db5f452c0dbf72b6aab7a49e581be002e"),
    CHURCH_V2("pixel-church-v2", "PVjiKRfKpPI", "v5", "Take-Me-to-Church-Yahweh-V2.mp4", 115424940,
            "59531ad0f2f5b358a4a25f7f872b3b448330422e3ca7d9bc697e737a1e0d2065"),
    CHURCH_V3("pixel-church-v3", "PVjiKRfKpPI", "v12", "Take-Me-to-Church-Yahweh-V3.mp4", 120706889,
            "d095bb4eb716620f3a686595648b4974d800306619a2feeac2ee3176cc970f60"),
    BOUND_2("pixel-bound-2", "BBAtAM7vtgc", "v6", "Bound-2-Yahweh.mp4", 187858481,
            "cc9f8e966b7551d58cd7d6748f3f97f61d9781cb0df6cec2c21f908bf2552cf0"),
    MILK_HONEY("pixel-milk-honey", "YHWH_SHORT1", "v7", "Milk-and-Honey-Yahweh.mp4", 58205859,
            "c3f0c0c7e7041a4c27954f01028d1f8d227a00230dc5706964ca3e82ea47cb88"),
    MILK_HONEY_V2("pixel-milk-honey-v2", "YHWH_SHORT1", "v15", "Milk-and-Honey-Yahweh-V2.mp4", 67516261,
            "dbc6b966ac57c53f45fcb8051409a632b4f9bf84d939e625a8089008f143bf29"),
    MILK_HONEY_V3("pixel-milk-honey-v3", "YHWH_SHORT1", "v19", "Milk-and-Honey-Yahweh-V3.mp4", 67519339,
            "b30f97e161268ea7cf1c78580412012a683107519d5ceb1d28075ffbeb0f1e3c"),
    MILK_HONEY_V4("pixel-milk-honey-v4", "YHWH_SHORT1", "v20", "Milk-and-Honey-Yahweh-V4.mp4", 71629066,
            "fecb0c37eddd79c37752e0a8cc434717008d5debcc0e791b11f43eaec9afc9a4"),
    HUNDRED_YEARS("pixel-100-years", "YHWH_SHORT2", "v7", "100-Years-Yahweh.mp4", 59380169,
            "271e9c185f939a71f6ad4255e06dc9fcc1f6003c79a36ccd46bba650eca70eda"),
    HUNDRED_YEARS_V2("pixel-100-years-v2", "YHWH_SHORT2", "v15", "100-Years-Yahweh-V2.mp4", 69774593,
            "33c1a7cfdd67933a42d670620fa5ffd9bf635d6f837e860e0326da8f80e6ed9e"),
    ELASTIC_HEART("pixel-elastic-heart", "KWZGAExj-es", "v8", "Elastic-Heart-Yahweh.mp4", 178990560,
            "2823d38c0352be579f74c58742383ac59e7edca73b83212b04b0b5a0bc800c79"),
    ELASTIC_HEART_V2("pixel-elastic-heart-v2", "KWZGAExj-es", "v11", "Elastic-Heart-YHWH-Abraham-V2.mp4", 302155075,
            "1932b85236438b25156cd2131e9d82571f3d1d41bd4cf0448d4414f422cd05ad"),
    GODS_PERSPECTIVE("pixel-gods-perspective", "YHWH_PIANO1", "v9", "From-Gods-Perspective-YHWH.mp4", 204210610,
            "e850a0b6d4f049ebd0b8bb839623a686b58c84e4eb895016dcb96f8ecf743bbe"),
    MY_EYES("pixel-my-eyes", "YHWH_EYES01", "v14", "My-Eyes.mp4", 147043447,
            "a32c6ee5815da74ca9041708b26ca050bbfadcd48206e5ae0964d52f28aa59bd"),
    MY_EYES_V2("pixel-my-eyes-v2", "YHWH_EYES01", "v18", "My-Eyes-V2.mp4", 161135484,
            "f6c70b1169a4b548fd973d4620991a73edebff47d41bd2e4ff2a2c212aba161e"),
    MILKSHAKE("pixel-milkshake", "YHWH_SHAKE1", "v10", "I-Drink-Your-Milkshake-YHWH.mp4", 55746533,
            "c4413a652071794411095e2fa628d60948dcf6286301476570048276a325fa68"),
    MILKSHAKE_V2("pixel-milkshake-v2", "YHWH_SHAKE1", "v16", "I-Drink-Your-Milkshake-YHWH-V2.mp4", 107619378,
            "318a83ec841c45f30b2bc52fbebfab5c35eda8be408d9d2c3087e6ade912c0a4");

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
        if ("take-me-to-church-reanimated.mp4".equalsIgnoreCase(normalized)) return CHURCH;
        if ("chandelier-starlight.mp4".equalsIgnoreCase(normalized)
                || "chandelier-reanimated.mp4".equalsIgnoreCase(normalized)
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
