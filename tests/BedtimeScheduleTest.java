package org.rootenterprise.ancestral;

import java.util.Calendar;
import java.util.GregorianCalendar;
import java.util.TimeZone;

/** Run with BedtimeSchedule.java on a plain JVM, no phone or Android dependencies. */
public final class BedtimeScheduleTest {
    private static Calendar local(int month, int day, int hour, int minute) {
        Calendar c = new GregorianCalendar(TimeZone.getTimeZone("America/Chicago"));
        c.clear();
        c.set(2026,month-1,day,hour,minute,0);
        return c;
    }
    private static void check(boolean value) {
        if (!value) throw new AssertionError("Unexpected bedtime window");
    }
    public static void main(String[] args) {
        Calendar first = local(12,31,20,30);
        Calendar second = local(12,31,20,40);
        BedtimeSchedule early = new BedtimeSchedule(local(12,31,20,29),30,0,0);
        check(!early.deliver && early.next == first.getTimeInMillis());
        BedtimeSchedule mei = new BedtimeSchedule(first,30,0,0);
        check(mei.deliver && mei.next == first.getTimeInMillis()+24*3600000L);
        BedtimeSchedule later = new BedtimeSchedule(first,40,0,0);
        check(!later.deliver && later.next == second.getTimeInMillis());
        check(new BedtimeSchedule(second,40,0,0).deliver);
        check(!new BedtimeSchedule(second,30,mei.day,0).deliver);
        check(new BedtimeSchedule(local(12,31,20,55),30,0,0).deliver);
        check(!new BedtimeSchedule(local(12,31,21,30),30,0,0).deliver);
        check(!new BedtimeSchedule(local(12,31,1,10),40,0,0).deliver);
        // Preserve the evening wall clock on days with 23 or 25 hours.
        Calendar spring = local(3,7,22,0), fall = local(10,31,23,0);
        check(new BedtimeSchedule(spring,30,0,0).next == local(3,8,20,30).getTimeInMillis());
        check(new BedtimeSchedule(fall,40,0,0).next == local(11,1,20,40).getTimeInMillis());
        int quiet = BedtimeSchedule.evening(local(3,7,20,20));
        check(quiet == BedtimeSchedule.evening(local(3,8,6,44)));
        check(quiet != BedtimeSchedule.evening(local(3,8,6,45)));
        for (int minute : new int[]{30,40}) {
            long tomorrow = local(3,8,20,minute).getTimeInMillis();
            check(new BedtimeSchedule(local(3,7,20,20),minute,0,quiet).next == tomorrow);
            check(!new BedtimeSchedule(local(3,7,20,45),minute,0,quiet).deliver);
            check(new BedtimeSchedule(local(3,8,1,10),minute,0,quiet).next == tomorrow);
            check(new BedtimeSchedule(local(3,8,20,minute),minute,0,quiet).deliver);
        }
        System.out.println("Bedtime alarms passed local timing, catch-up, duplicate, goodnight, year-end and DST checks.");
    }
}
