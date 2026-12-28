package org.rootenterprise.ancestral;

import android.app.Activity;
import android.app.NotificationManager;
import android.content.Context;
import android.content.pm.PackageManager;
import android.os.Build;
import java.util.LinkedHashMap;
import java.util.Map;
import org.json.JSONObject;

/** The bundled System screen can review one named grant at a time.
 * No location, recording, file or contact lookup is performed here. */
final class DevicePermissions {
    static final int REQUEST = 48648;
    private static final String PREFIX = "android.permission.";
    private static final int SDK = Build.VERSION.SDK_INT;

    private static Map<String,String[]> available() {
        Map<String,String[]> rows = new LinkedHashMap<>();
        rows.put("microphone",new String[]{"RECORD_AUDIO"});
        rows.put("camera",new String[]{"CAMERA"});
        rows.put("contacts",new String[]{"READ_CONTACTS"});
        rows.put("calendar",new String[]{"READ_CALENDAR"});
        rows.put("location",new String[]{"ACCESS_COARSE_LOCATION"});
        // Android requires both in a single prompt, even when upgrading.
        rows.put("precise",new String[]{"ACCESS_FINE_LOCATION","ACCESS_COARSE_LOCATION"});
        if(SDK>=33)rows.put("notifications",new String[]{"POST_NOTIFICATIONS"});
        if(SDK>=29)rows.put("activity",new String[]{"ACTIVITY_RECOGNITION"});
        if(SDK>=31)rows.put("bluetooth",new String[]{"BLUETOOTH_CONNECT"});
        if(SDK>=33){
            rows.put("photos",SDK>=34?new String[]{"READ_MEDIA_IMAGES","READ_MEDIA_VISUAL_USER_SELECTED"}:new String[]{"READ_MEDIA_IMAGES"});
            rows.put("videos",SDK>=34?new String[]{"READ_MEDIA_VIDEO","READ_MEDIA_VISUAL_USER_SELECTED"}:new String[]{"READ_MEDIA_VIDEO"});
            rows.put("music",new String[]{"READ_MEDIA_AUDIO"});
        }else rows.put("media",new String[]{"READ_EXTERNAL_STORAGE"});
        return rows;
    }
    private static boolean granted(Context context,String name) {
        return context.checkSelfPermission(PREFIX+name)==PackageManager.PERMISSION_GRANTED;
    }
    static String read(Context context) {
        JSONObject result=new JSONObject();
        try {
            for(Map.Entry<String,String[]> entry:available().entrySet()){
                String[] names=entry.getValue();
                boolean limited=names.length==2 && names[1].equals("READ_MEDIA_VISUAL_USER_SELECTED") && granted(context,names[1]);
                result.put(entry.getKey(),granted(context,names[0])?"allowed":limited?"limited":"off");
            }
            if(SDK>=24 && (SDK<33 || granted(context,"POST_NOTIFICATIONS"))){
                NotificationManager nm=(NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
                result.put("notifications",nm==null?"unknown":nm.areNotificationsEnabled()?"allowed":"blocked");
            }
            if(SDK>=26)result.put("updates",context.getPackageManager().canRequestPackageInstalls()?"allowed":"blocked");
        } catch(Exception ignored) { /* Leave unknown rows outside the list. */ }
        return result.toString();
    }
    static boolean request(Activity owner,String key){
        String[] names=available().get(key);
        if(names==null || granted(owner,names[0]))return false;
        for(int i=0;i<names.length;i++)names[i]=PREFIX+names[i];
        try{
            owner.requestPermissions(names,REQUEST);
            return true;
        }catch(RuntimeException denied){return false;}
    }
    private DevicePermissions(){}
}
