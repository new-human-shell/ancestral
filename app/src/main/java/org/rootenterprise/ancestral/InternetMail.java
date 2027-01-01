package org.rootenterprise.ancestral;

import com.sun.mail.imap.IMAPFolder;
import com.sun.mail.imap.IMAPStore;
import java.io.*;
import java.nio.charset.Charset;
import java.util.*;
import javax.activation.DataHandler;
import javax.mail.*;
import javax.mail.internet.*;
import javax.mail.util.ByteArrayDataSource;
import org.json.JSONArray;
import org.json.JSONObject;

/** One user's provider. Connections are short-lived. No email travels through the game servers. */
final class InternetMail {
    static {
        javax.activation.MailcapCommandMap map=new javax.activation.MailcapCommandMap();
        map.addMailcap("text/plain;; x-java-content-handler=com.sun.mail.handlers.text_plain");
        map.addMailcap("text/html;; x-java-content-handler=com.sun.mail.handlers.text_html");
        map.addMailcap("multipart/*;; x-java-content-handler=com.sun.mail.handlers.multipart_mixed");
        map.addMailcap("message/rfc822;; x-java-content-handler=com.sun.mail.handlers.message_rfc822");
        javax.activation.CommandMap.setDefaultCommandMap(map);
    }
    static final int FILE_LIMIT=12*1024*1024;
    static final class Problem extends IOException {
        Problem(String message){super(message);}
    }
    final Session session;
    final String address, imap, smtp, password;
    private final int port;
    interface Authority { void check() throws Problem; }
    private final Authority authority;

    InternetMail(JSONObject settings) throws Exception {this(settings,()->{});}
    InternetMail(JSONObject settings, Authority authority) throws Exception {
        this.authority=authority;
        address=settings.getString("address").trim();
        if(!address.equals(new InternetAddress(header(address),true).getAddress()) || !address.contains("@"))
            throw new Problem("Enter your full email address.");
        imap=server(settings.getString("imap"));
        smtp=server(settings.getString("smtp"));
        password=settings.optString("password");
        port=settings.getInt("port");
        if(port!=465&&port!=587)throw new Problem("Use SMTP port 465 or 587.");
        Properties props=new Properties();
        for(String prefix:new String[]{"mail.imaps.","mail.smtp."}){
            props.setProperty(prefix+"ssl.checkserveridentity","true");
            props.setProperty(prefix+"connectiontimeout","15000");
            props.setProperty(prefix+"timeout","30000");
            props.setProperty(prefix+"writetimeout","30000");
        }
        props.setProperty("mail.imaps.peek","true");
        props.setProperty("mail.imaps.fetchsize","65536");
        props.setProperty("mail.smtp.auth","true");
        props.setProperty("mail.smtp.localhost","[127.0.0.1]");
        props.setProperty("mail.smtp.quitwait","false");
        if(port==465)props.setProperty("mail.smtp.ssl.enable","true");
        else{
            props.setProperty("mail.smtp.starttls.enable","true");
            props.setProperty("mail.smtp.starttls.required","true");
        }
        session=Session.getInstance(props);
        // Bare APK publication excludes META-INF. Register the jar defaults explicitly.
        session.setProvider(new Provider(Provider.Type.STORE,"imaps","com.sun.mail.imap.IMAPSSLStore",null,null));
        session.setProvider(new Provider(Provider.Type.TRANSPORT,"smtp","com.sun.mail.smtp.SMTPTransport",null,null));
    }
    private static String server(String name) throws Problem {
        if(name.length()>253||!name.matches("(?i)[a-z0-9][a-z0-9.-]*[.][a-z]{2,63}"))
            throw new Problem("Enter mail server names without a URL or port.");
        return name;
    }
    private static String header(String value)throws Problem {
        if(value.length()>4096||value.matches("(?s).*\\p{Cntrl}.*"))throw new Problem("Check the addresses and subject.");
        return value;
    }
    private Transport outgoing() throws Exception {
        Transport t=session.getTransport("smtp");
        t.connect(smtp,port,address,password);
        return t;
    }
    private IMAPStore incoming() throws Exception {
        IMAPStore store=(IMAPStore)session.getStore("imaps");
        store.connect(imap,993,address,password);
        return store;
    }

    static final class InboxCheck {
        final long valid,next,unread;
        InboxCheck(long valid,long next,long unread){this.valid=valid;this.next=next;this.unread=unread;}
    }

    // Background checks never fetch envelopes or bodies. UIDNEXT from a fresh
    // EXAMINE is the first possible future delivery, even in an empty inbox.
    // On first use or UIDVALIDITY rollover, baseline without alerting on history.
    InboxCheck checkInbox(long previousValid,long first) throws Exception {
        authority.check();
        try(IMAPStore store=incoming()){
            authority.check();
            IMAPFolder folder=(IMAPFolder)store.getFolder("INBOX");
            folder.open(Folder.READ_ONLY);
            try {
                long valid=folder.getUIDValidity(),next=folder.getUIDNext(),unread=0;
                if(valid<=0||next<=0)throw new Problem("This mailbox doesn’t support background checks.");
                if(valid==previousValid&&first>0&&first<next){
                    authority.check();
                    Message[] arrivals=folder.getMessagesByUID(first,next-1);
                    if(arrivals.length>0){
                        FetchProfile flags=new FetchProfile();
                        flags.add(FetchProfile.Item.FLAGS);
                        folder.fetch(arrivals,flags);
                        for(Message message:arrivals){
                            if(message.isExpunged()||message.isSet(Flags.Flag.DELETED)||message.isSet(Flags.Flag.SEEN))continue;
                            long uid=folder.getUID(message);
                            if(uid>=first&&uid<next)unread=Math.max(unread,uid);
                        }
                    }
                }
                return new InboxCheck(valid,next,unread);
            }finally{if(folder.isOpen())folder.close(false);}
        }
    }
    static String cleanName(String value) {
        String clean=value==null?"attachment":value.replaceAll("[\\\\/\\p{Cntrl}\\u202a-\\u202e]","_").trim();
        if(clean.isEmpty()||clean.startsWith("."))clean="attachment"+clean;
        return clean.substring(0,Math.min(160,clean.length()));
    }
    static byte[] bytes(InputStream in,int max) throws IOException {
        try(InputStream source=in; ByteArrayOutputStream buffer=new ByteArrayOutputStream()){
            byte[] chunk=new byte[16384];
            for(int n;(n=source.read(chunk))!=-1;){
                if(buffer.size()+n>max)throw new Problem("This file is too large. Choose up to 12 MB.");
                buffer.write(chunk,0,n);
            }
            return buffer.toByteArray();
        }
    }
    private static String addresses(Address[] list) {
        StringBuilder out=new StringBuilder();
        if(list!=null)for(Address a:list)if(a instanceof InternetAddress){
            if(out.length()>0)out.append(", ");
            out.append(((InternetAddress)a).getAddress());
        }
        return out.toString();
    }
    private JSONObject summary(IMAPFolder folder, Message m) throws Exception {
        Address[] from=m.getFrom();
        String sender=from!=null&&from.length>0&&from[0] instanceof InternetAddress?
            ((InternetAddress)from[0]).toUnicodeString():addresses(from);
        Date date=m.getSentDate();
        if(date==null)date=m.getReceivedDate();
        return new JSONObject().put("uid",folder.getUID(m)).put("valid",folder.getUIDValidity())
            .put("from",sender).put("to",addresses(m.getRecipients(Message.RecipientType.TO)))
            .put("subject",m.getSubject()==null?"":m.getSubject()).put("date",date==null?0:date.getTime())
            .put("seen",m.isSet(Flags.Flag.SEEN)).put("star",m.isSet(Flags.Flag.FLAGGED));
    }
    private JSONObject page(IMAPFolder folder,JSONObject input) throws Exception {
        int count=folder.getMessageCount(),last=Math.min(count,input.optInt("end",count)),first=Math.max(1,last-29);
        JSONArray rows=new JSONArray();
        if(last>=first){
            Message[] list=folder.getMessages(first,last);
            FetchProfile profile=new FetchProfile();
            profile.add(FetchProfile.Item.ENVELOPE);
            profile.add(FetchProfile.Item.FLAGS);
            profile.add(UIDFolder.FetchProfileItem.UID);
            folder.fetch(list,profile);
            for(int i=list.length-1;i>=0;i--)if(!list[i].isExpunged()&&!list[i].isSet(Flags.Flag.DELETED))
                rows.put(summary(folder,list[i]));
        }
        return new JSONObject().put("rows",rows).put("count",count).put("end",first-1)
            .put("valid",folder.getUIDValidity()).put("next",folder.getUIDNext());
    }

    // Never insert a sender's HTML into the game. Read only bounded, decoded text.
    static final class Body {
        int budget=512*1024,parts;
        String text="",html="";
        final List<Part> files=new ArrayList<>();
        final JSONArray names=new JSONArray();

        void visit(Part part,int depth) throws Exception{
            if(depth>14||++parts>256)return;
            String name=part.getFileName();
            if(name!=null||Part.ATTACHMENT.equalsIgnoreCase(part.getDisposition())){
                files.add(part);
                names.put(cleanName(name));
            }else if(part.isMimeType("multipart/*")){
                Multipart mixed=(Multipart)part.getContent();
                for(int i=0;i<mixed.getCount()&&parts<256;i++)visit(mixed.getBodyPart(i),depth+1);
            }else if(budget>0&&(part.isMimeType("text/plain")||part.isMimeType("text/html"))){
                String encoding=new ContentType(part.getContentType()).getParameter("charset");
                Charset charset;
                try{charset=Charset.forName(MimeUtility.javaCharset(encoding));}
                catch(Exception unsupported){charset=Charset.forName("UTF-8");}
                ByteArrayOutputStream body=new ByteArrayOutputStream();
                try(InputStream stream=part.getInputStream()){
                    byte[] data=new byte[8192];
                    while(budget>0){
                        int n=stream.read(data,0,Math.min(data.length,budget));
                        if(n<0)break;
                        body.write(data,0,n);
                        budget-=n;
                    }
                }
                String decoded=new String(body.toByteArray(),charset);
                if(part.isMimeType("text/plain"))text+=decoded;
                else html+=decoded;
            }
        }
        String render(){
            String content=text.trim().isEmpty()?android.text.Html.fromHtml(html.replaceAll("(?is)<(style|script)\\b[^>]*>.*?</\\1>","")).toString():text;
            return content.trim()+(budget==0?"\n\n[Message clipped]":"");
        }
    }

    JSONObject read(String op,JSONObject input,OutputStream file) throws Exception {
        authority.check();
        try(IMAPStore store=incoming()){
            authority.check();
            if("verify".equals(op)){
                try(Transport ignored=outgoing()){return new JSONObject().put("address",address);}
            }
            if("folders".equals(op)){
                JSONArray names=new JSONArray();
                for(Folder item:store.getDefaultFolder().list("*"))
                    if((item.getType()&Folder.HOLDS_MESSAGES)!=0 && !item.getFullName().equalsIgnoreCase("INBOX"))
                        names.put(item.getFullName());
                return new JSONObject().put("folders",names);
            }
            IMAPFolder folder=(IMAPFolder)store.getFolder(input.getString("folder"));
            boolean change="flag".equals(op)||"move".equals(op);
            folder.open("list".equals(op)||"download".equals(op)?Folder.READ_ONLY:Folder.READ_WRITE);
            try {
                if("list".equals(op))return page(folder,input);
                if(folder.getUIDValidity()!=input.getLong("valid"))throw new Problem("Refresh this folder and try again.");
                Message m=folder.getMessageByUID(input.getLong("uid"));
                if(m==null||m.isExpunged())throw new Problem("This message has moved. Refresh the folder.");
                authority.check();
                if(change){
                    if("flag".equals(op))m.setFlag(input.getBoolean("star")?Flags.Flag.FLAGGED:Flags.Flag.SEEN,input.getBoolean("value"));
                    else{
                        if(!store.hasCapability("MOVE"))throw new Problem("This server doesn’t support moving messages.");
                        folder.moveMessages(new Message[]{m},store.getFolder(input.getString("destination")));
                    }
                    return new JSONObject();
                }
                Body body=new Body();
                body.visit(m,0);
                if("download".equals(op)){
                    byte[] data=bytes(body.files.get(input.getInt("index")).getInputStream(),FILE_LIMIT);
                    authority.check();
                    file.write(data);
                    return new JSONObject();
                }
                if(!"message".equals(op))throw new Problem("Unsupported mail action.");
                JSONObject result=summary(folder,m).put("body",body.render()).put("attachments",body.names)
                    .put("reply",addresses(m.getReplyTo())).put("cc",addresses(m.getRecipients(Message.RecipientType.CC)));
                String[] ids=m.getHeader("Message-ID");
                if(ids!=null&&ids.length>0&&ids[0].matches("<[^<>\\s]+>"))result.put("reference",ids[0]);
                authority.check();
                if(folder.getMode()==Folder.READ_WRITE){m.setFlag(Flags.Flag.SEEN,true);result.put("seen",true);}
                return result;
            }finally{
                // Folder.close() defaults to expunge=true, even for unrelated messages.
                if(folder.isOpen())folder.close(false);
            }
        }
    }
    MimeMessage build(JSONObject data,byte[] file,String name,String mime) throws Exception {
        MimeMessage m=new MimeMessage(session);
        m.setFrom(new InternetAddress(address,true));
        for(Message.RecipientType type:new Message.RecipientType[]{Message.RecipientType.TO,Message.RecipientType.CC,Message.RecipientType.BCC}){
            String input=header(data.optString(type.toString().toLowerCase(Locale.US))).trim();
            if(input.isEmpty())continue;
            InternetAddress[] recipients=InternetAddress.parse(input,true);
            for(InternetAddress a:recipients){
                a.validate();
                if(a.isGroup())throw new Problem("Enter individual email addresses, separated by commas.");
            }
            m.setRecipients(type,recipients);
        }
        if(m.getAllRecipients()==null)throw new Problem("Add a recipient.");
        String ref=data.optString("reference");
        if(ref.matches("<[^<>\\s]+>")){
            m.setHeader("In-Reply-To",header(ref));m.setHeader("References",ref);
        }
        m.setSubject(header(data.optString("subject")),"UTF-8");
        m.setSentDate(new Date());
        String body=data.optString("body");
        if(file==null)m.setText(body,"UTF-8");
        else{
            MimeMultipart multipart=new MimeMultipart();
            MimeBodyPart note=new MimeBodyPart(),attachment=new MimeBodyPart();
            note.setText(body,"UTF-8");
            multipart.addBodyPart(note);
            attachment.setDataHandler(new DataHandler(new ByteArrayDataSource(file,mime)));
            attachment.setFileName(cleanName(name));
            multipart.addBodyPart(attachment);
            m.setContent(multipart);
        }
        m.saveChanges();
        return m;
    }
    void send(JSONObject data,byte[] file,String name,String mime) throws Exception {
        MimeMessage mail=build(data,file,name,mime);
        authority.check();
        Transport t=outgoing();
        try{authority.check();t.sendMessage(mail,mail.getAllRecipients());}
        finally{
            // A failed QUIT after acceptance is not a reason to resend.
            try{t.close();}catch(Exception ignored){}
        }
    }
}
