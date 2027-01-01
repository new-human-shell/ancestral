package org.rootenterprise.ancestral;

import java.io.FileInputStream;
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
        } finally { Files.delete(path); }
        System.out.println("PASS Tubes whole, bounded, open-ended, suffix and invalid ranges");
    }
}
