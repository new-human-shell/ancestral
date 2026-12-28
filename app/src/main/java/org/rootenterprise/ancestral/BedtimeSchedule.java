package org.rootenterprise.ancestral;

import java.util.Calendar;

/** One character's next local reminder. Recompute each evening rather than adding 24 hours. */
final class BedtimeSchedule {
    final int day;
    final boolean deliver;
    final long next;

    private static int key(Calendar date) {
        return date.get(Calendar.YEAR)*1000 + date.get(Calendar.DAY_OF_YEAR);
    }

    static int evening(Calendar now) {
        Calendar date = (Calendar) now.clone();
        if (date.get(Calendar.HOUR_OF_DAY)*60 + date.get(Calendar.MINUTE) < 405)
            date.add(Calendar.DATE,-1);
        return key(date);
    }

    BedtimeSchedule(Calendar now, int minute, int lastDay, int quietNight) {
        day = key(now);
        Calendar target = (Calendar) now.clone();
        target.set(Calendar.HOUR_OF_DAY,20);
        target.set(Calendar.MINUTE,minute);
        target.set(Calendar.SECOND,0);
        target.set(Calendar.MILLISECOND,0);
        long elapsed = now.getTimeInMillis() - target.getTimeInMillis();
        // Let delayed phone alarms catch up briefly. A late reboot must not wake the family.
        boolean done = day == lastDay || day == quietNight;
        deliver = !done && elapsed >= 0 && elapsed < 60*60*1000L;
        if (elapsed >= 0 || done) target.add(Calendar.DATE,1);
        next = target.getTimeInMillis();
    }
}
