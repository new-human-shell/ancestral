package org.rootenterprise.ancestral;

import android.app.Activity;
import android.content.BroadcastReceiver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.provider.Telephony;
import android.telephony.SmsMessage;

public final class SmsReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context, Intent intent) {
        if (!Telephony.Sms.Intents.SMS_DELIVER_ACTION.equals(intent.getAction())) return;
        try {
            SmsMessage[] parts = Telephony.Sms.Intents.getMessagesFromIntent(intent);
            if (parts == null || parts.length == 0 || parts[0] == null) return;
            SmsMessage first = parts[0];
            String address = first.getDisplayOriginatingAddress();
            if (address == null || address.isEmpty()) address = "Unknown";
            StringBuilder body = new StringBuilder();
            for (SmsMessage part : parts) {
                if (part != null && part.getDisplayMessageBody() != null) body.append(part.getDisplayMessageBody());
            }
            long sent = first.getTimestampMillis();
            int subscription = CarrierSms.subscription(intent);
            String text = body.toString();
            try (Cursor seen = context.getContentResolver().query(Telephony.Sms.Inbox.CONTENT_URI,
                    new String[]{"_id"}, "address=? AND body=? AND date_sent=? AND sub_id=?",
                    new String[]{address,text,String.valueOf(sent),String.valueOf(subscription)}, null)) {
                if (seen != null && seen.moveToFirst()) { setResultCode(Activity.RESULT_OK); return; }
            }
            ContentValues values = new ContentValues();
            values.put("address", address);
            values.put("body", text);
            values.put("date", System.currentTimeMillis());
            values.put("date_sent", sent);
            values.put("sub_id", subscription);
            values.put("protocol",first.getProtocolIdentifier());
            values.put("service_center", first.getServiceCenterAddress());
            values.put("read",0);
            values.put("seen",0);
            if (context.getContentResolver().insert(Telephony.Sms.Inbox.CONTENT_URI, values) == null)
                throw new IllegalStateException("SMS insert failed");
            setResultCode(Activity.RESULT_OK);
            try { CarrierSms.notifyIncoming(context,address,text); }
            catch (RuntimeException unavailable) { /* Text is already in the device inbox. */ }
        } catch (RuntimeException error) {
            setResultCode(Telephony.Sms.Intents.RESULT_SMS_GENERIC_ERROR);
        }
    }
}
