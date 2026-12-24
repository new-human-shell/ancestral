package org.rootenterprise.ancestral;

import android.app.Service;
import android.content.Intent;
import android.os.IBinder;
import android.telephony.TelephonyManager;

/** Android's permission-protected "respond with text" action from an incoming call. */
public final class QuickReplyService extends Service {
    @Override public IBinder onBind(Intent intent) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int id) {
        try {
            if (intent != null && TelephonyManager.ACTION_RESPOND_VIA_MESSAGE.equals(intent.getAction()) && CarrierSms.held(this)) {
                String[] reply = CarrierSms.draft(intent);
                if (reply != null) CarrierSms.send(this, reply[0], reply[1], CarrierSms.subscription(intent));
            }
        } finally { stopSelf(id); }
        return START_NOT_STICKY;
    }
}
