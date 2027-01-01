package org.rootenterprise.ancestral;

/** Run on the JVM with SmsWorld.java. No SIM, phone data or network required. */
public final class SmsWorldTest {
    private static void row(SmsWorld world, long id, int type, boolean ours, long expectedNew, long expectedJoined) {
        world.add(id, type, ours);
        if (world.latest != id || world.latestNew != expectedNew || world.latestJoined != expectedJoined
                || !world.visible("old") || world.visible("new") != (id == expectedNew)
                || world.visible("joined") != (id == expectedJoined)) {
            throw new AssertionError("Unexpected SMS membership at " + id);
        }
    }

    public static void main(String[] args) {
        SmsWorld a = new SmsWorld(), b = new SmsWorld();
        // A default SMS app inserts incoming texts too. Its creator alone is insufficient.
        row(a, 1, 1, true, 0, 1);
        row(a, 2, 2, false, 0, 1);
        row(a, 3, 1, false, 0, 3);
        row(a, 4, 4, true, 4, 4);
        row(a, 5, 5, true, 5, 5);
        row(a, 6, 1, false, 5, 6);
        row(a, 7, 6, true, 7, 7);
        row(a, 8, 1, true, 7, 8);
        row(a, 9, 2, true, 9, 9);
        row(b, 10, 1, true, 0, 10);
        row(a, 11, 1, false, 11, 11);
        row(a, 12, 5, false, 11, 11);
        row(a, 13, 1, true, 13, 13);
        // Another app's successful send ends attribution, even if the next
        // message IDs are out of order after a restored phone backup.
        row(a, 15, 2, false, 13, 13);
        row(a, 14, 1, false, 13, 14);
        for (int id = 16; id < 1000; id++) row(a, id, 2, false, 13, 14);
        row(a, 1000, 2, true, 1000, 1000);
        row(a, 1001, 1, false, 1001, 1001);
        System.out.println("PASS SMS app origin, reply runs, joined contacts, send states and sparse history");
    }
}
