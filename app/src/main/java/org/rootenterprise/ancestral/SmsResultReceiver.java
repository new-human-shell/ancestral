package org.rootenterprise.ancestral;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public final class SmsResultReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context, Intent intent) {
        if (CarrierSms.SENT_ACTION.equals(intent.getAction())) {
            try { CarrierSms.sent(context, intent.getData(), getResultCode()); }
            catch (RuntimeException ignored) { /* The role or system message may have been removed. */ }
        }
    }
}
