package org.rootenterprise.ancestral;

import javax.mail.internet.MimeMessage;
import org.json.JSONArray;
import org.json.JSONObject;

/** Invoked by email-roundtrip.py in an isolated test VM. */
public class EmailRoundtrip {
    static void checkWorld(JSONObject page,int... uids)throws Exception{
        JSONArray rows=page.getJSONArray("rows");
        if(!"Archiv".equals(page.getString("folder"))||page.getInt("end")!=0||rows.length()!=uids.length)
            throw new AssertionError("Unexpected mail page: "+page);
        for(int i=0;i<uids.length;i++){
            JSONObject row=rows.getJSONObject(i);
            if(!"Archiv".equals(row.getString("folder"))||row.getInt("valid")!=20||row.getInt("uid")!=uids[i])
                throw new AssertionError("Wrong mailbox or message: "+row);
        }
    }

    public static void main(String[] args)throws Exception{
        JSONObject user=new JSONObject().put("group","home").put("role","mei").put("key","a".repeat(64));
        String first=EmailScope.resolve("mei",user.toString(),null);
        if(first.isEmpty()||first.contains(user.getString("key")))throw new AssertionError("No scoped vault key");
        if(!EmailScope.resolve("ramya",user.toString(),null).isEmpty())throw new AssertionError("Borrowed seat");
        user.put("role","ramya");
        if(first.equals(EmailScope.resolve("ramya",user.toString(),null)))throw new AssertionError("Handoff");
        user.put("role","mei").put("key","b".repeat(64));
        if(first.equals(EmailScope.resolve("mei",user.toString(),null)))throw new AssertionError("New session");
        user.put("as","mei");
        if(!EmailScope.resolve("mei",null,user.toString()).isEmpty())throw new AssertionError("Locked vault");
        if(EmailScope.resolve("mei","",user.toString()).isEmpty())throw new AssertionError("Legacy login");
        JSONObject settings=new JSONObject().put("address","test@example.invalid")
            .put("imap","mail.example.invalid").put("smtp","mail.example.invalid").put("port",465)
            .put("password","fixture-only");
        InternetMail client=new InternetMail(settings);
        JSONObject data=new JSONObject().put("to","person@example.invalid").put("bcc","private@example.invalid")
            .put("subject","Testing café").put("body","你好\nWorld").put("reference","<a@example.invalid>");
        MimeMessage mime=client.build(data,new byte[]{1,2,3},"notes.bin","application/octet-stream");
        if(mime.getMessageID().equals(client.build(data,null,null,null).getMessageID()))
            throw new AssertionError("Reused Message-ID");
        InternetMail.Body body=new InternetMail.Body();
        body.visit(mime,0);
        if(!body.render().contains("你好")||body.files.size()!=1)throw new AssertionError("MIME");
        try{
            client.build(new JSONObject(data.toString()).put("subject","hi\r\nBcc: hidden@example.invalid"),null,null,null);
            throw new AssertionError("Unexpected header accepted");
        }catch(InternetMail.Problem expected){}
        client.read("verify",new JSONObject(),null);
        InternetMail.InboxCheck baseline=client.checkInbox(0,0);
        if(baseline.valid!=10||baseline.next!=43||baseline.unread!=0)throw new AssertionError("Old mail alerted");
        InternetMail.InboxCheck arrival=client.checkInbox(10,42);
        if(arrival.unread!=42)throw new AssertionError("Missing new mail");
        if(client.checkInbox(arrival.valid,arrival.next).unread!=0)throw new AssertionError("Duplicate alert");
        if(client.checkInbox(9,42).unread!=0)throw new AssertionError("Mailbox reset alerted");
        int[] checks={0};
        try{
            new InternetMail(settings,()->{
                if(++checks[0]>1)throw new InternetMail.Problem("Session changed during SMTP login");
            }).send(data,null,null,null);
            throw new AssertionError("Revoked send");
        }catch(InternetMail.Problem expected){if(checks[0]!=2)throw expected;}
        client.send(data,new byte[]{1,2,3},"notes.bin","application/octet-stream");
        JSONObject list=client.read("list",new JSONObject().put("folder","INBOX"),null);
        JSONObject row=list.getJSONArray("rows").getJSONObject(0).put("folder","INBOX");
        if(!row.getString("subject").equals("Testing café"))throw new AssertionError("Subject");
        JSONObject msg=client.read("message",row,null);
        if(!msg.getString("body").contains("你好")||!msg.getBoolean("seen"))throw new AssertionError("Message");

        // Reopen the same account with no in-memory knowledge of the SMTP send.
        InternetMail reopened=new InternetMail(settings);
        JSONObject world=new JSONObject().put("world","new");
        checkWorld(reopened.read("list",world,null),103,102,101);
        world.put("contacts",new JSONArray().put("friend@example.invalid"));
        JSONObject joined=reopened.read("list",world,null);
        checkWorld(joined,104,103,102,101);
        if(!"friend@example.invalid".equalsIgnoreCase(joined.getJSONArray("rows").getJSONObject(0).getString("fromAddress")))
            throw new AssertionError("Missing sender address");
        checkWorld(reopened.read("list",new JSONObject().put("world","old"),null),107,106,105,104,103,102,101);
        InternetMail other=new InternetMail(new JSONObject(settings.toString()).put("address","other@example.invalid"));
        checkWorld(other.read("list",world,null),104);
    }
}
