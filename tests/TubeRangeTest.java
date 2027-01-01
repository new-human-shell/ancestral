package org.rootenterprise.ancestral;

import java.io.FileInputStream;
import java.io.InputStream;
import java.io.RandomAccessFile;
import java.nio.file.Files;
import java.nio.file.Path;

/** Compile with TubeRange.java on a plain JVM. */
public final class TubeRangeTest {
    private static void expect(Path path, String header, String expected) throws Exception {
        try (FileInputStream data = new FileInputStream(path.toFile());
             TubeRange body = new TubeRange(data, Files.size(path), header)) {
            if (body.length != expected.length() || body.available() != expected.length()
                    || !expected.equals(new String(body.readAllBytes(), "US-ASCII")) || body.read() != -1)
                throw new AssertionError(header);
        }
    }

    // Chromium checks the requested offsets against available(), then calls
    // skip(firstByte) on the intercepted response before reading the body.
    private static void webView(Path path, String header, long skip, String expected) throws Exception {
        try (FileInputStream data = new FileInputStream(path.toFile());
             TubeRange body = new TubeRange(data, Files.size(path), header);
             InputStream stream = body.forWebView()) {
            long size = skip + expected.length();
            if (stream.available() != (size > Integer.MAX_VALUE ? 0 : size)) throw new AssertionError(header);
            // Some streams complete a skip in several calls.
            if (skip > 0 && (stream.skip(1) != 1 || stream.skip(skip-1) != skip-1))
                throw new AssertionError(header);
            if (data.getChannel().position() != body.start || stream.available() != expected.length()
                    || !expected.equals(new String(stream.readAllBytes(), "US-ASCII")) || stream.read() != -1)
                throw new AssertionError(header);
        }
    }

    public static void main(String[] args) throws Exception {
        Path path = Files.createTempFile("tubes", ".mp4");
        try {
            Files.writeString(path, "0123456789");
            expect(path, null, "0123456789");
            expect(path, "bytes=0-1", "01");
            expect(path, "bytes=4-", "456789");
            expect(path, "Bytes=-3", "789");
            expect(path, "bytes=5-100", "56789");
            expect(path, "bytes=-99", "0123456789");
            webView(path, null, 0, "0123456789");
            webView(path, "bytes=0-1", 0, "01");
            webView(path, "bytes=2-", 2, "23456789");
            webView(path, "bytes=8-", 8, "89");
            webView(path, "bytes=7-8", 7, "78");
            webView(path, "bytes=5-100", 5, "56789");
            webView(path, "bytes=-3", 0, "789");
            try (InputStream direct = new TubeRange(new FileInputStream(path.toFile()), 10, "bytes=4-7").forWebView()) {
                if (direct.read() != '4' || direct.skip(2) != 2 || direct.read() != '7' || direct.read() != -1)
                    throw new AssertionError("Direct read without an initial skip");
            }
            try (TubeRange body = new TubeRange(new FileInputStream(path.toFile()), 10, "bytes=2-5")) {
                if (body.read() != '2' || body.skip(100) != 3 || body.read() != -1) throw new AssertionError();
            }
            for (String invalid : new String[]{"bytes=10-", "bytes=-0", "bytes=-", "bytes=0-2,4-5",
                    "bytes=8-2", "bytes=0-99999999999999999999", "x=1-3"}) {
                try (FileInputStream data = new FileInputStream(path.toFile())) {
                    new TubeRange(data, 10, invalid);
                    throw new AssertionError(invalid);
                } catch (IllegalArgumentException ok) {}
            }
            long large = (1L << 31) + 123;
            try (RandomAccessFile sparse = new RandomAccessFile(path.toFile(), "rw")) {
                sparse.seek(large);
                sparse.writeBytes("end");
            }
            webView(path, "bytes=" + large + "-", large, "end");
        } finally { Files.delete(path); }
        System.out.println("PASS Tubes direct and WebView reads, bounded, open-ended, suffix, large and invalid ranges");
    }
}
