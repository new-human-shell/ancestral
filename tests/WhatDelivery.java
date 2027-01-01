package org.rootenterprise.ancestral;

import org.json.JSONArray;
import org.json.JSONObject;

/** Pure receipt contract check, runnable with the Android SDK and org.json. */
public final class WhatDelivery {
    private static final String SELF="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
    private static final String PEER="bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";

    private static JSONObject batch() throws Exception {
        JSONObject item=new JSONObject().put("id",17).put("at",1734576331800L)
                .put("room",SELF+"."+PEER).put("sender",PEER).put("body","Got your message!");
        return new JSONObject().put("self",SELF).put("pending",new JSONArray().put(item));
    }

    private static void rejects(JSONObject page) throws Exception {
        try{WhatAlerts.delivered(page,SELF);}
        catch(java.io.IOException|SecurityException|org.json.JSONException expected){return;}
        throw new AssertionError("Unexpected delivery acknowledgement");
    }

    public static void main(String[] args) throws Exception {
        if(!"[17]".equals(WhatAlerts.delivered(batch(),SELF).toString()))throw new AssertionError();
        rejects(batch().put("self",PEER));
        rejects(batch().put("pending",JSONObject.NULL));
        for(String field:new String[]{"id","sender","room","at","body"}){
            JSONObject incomplete=batch();
            incomplete.getJSONArray("pending").getJSONObject(0).remove(field);
            rejects(incomplete);
        }
        JSONArray chats=new JSONArray()
                .put(new JSONObject().put("sender",PEER).put("latest",17).put("unread",1))
                .put(new JSONObject().put("sender",SELF).put("latest",18).put("unread",2))
                .put(new JSONObject().put("sender",PEER).put("latest",19).put("unread",0));
        JSONObject list=batch().put("threads",chats);
        JSONArray received=WhatAlerts.delivered(list,SELF);
        if(!"[17]".equals(WhatAlerts.incoming(list,SELF,received).toString()))throw new AssertionError();
        list.put("unreadIds",new JSONArray().put(17).put(14).put(17));
        if(!"[14, 17]".equals(WhatAlerts.incoming(list,SELF,received).toString()))throw new AssertionError();
        JSONObject own=batch();
        own.getJSONArray("pending").getJSONObject(0).put("sender",SELF);
        rejects(own);
        JSONObject preview=batch();
        preview.getJSONArray("pending").getJSONObject(0).put("preview","Snippet").put("body",JSONObject.NULL);
        rejects(preview);
        System.out.println("PASS complete What? deliveries only, including wrong account, sender and partial responses");
    }
}
