package org.rootenterprise.ancestral;

import com.sun.mail.imap.IMAPFolder;
import com.sun.mail.imap.IMAPStore;
import java.io.*;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import java.util.regex.Pattern;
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
    private final String idSuffix;
    private final Pattern ownMessage;
    interface Authority { void check() throws Problem; }
    private final Authority authority;

    InternetMail(JSONObject settings) throws Exception {this(settings,()->{});}
    InternetMail(JSONObject settings, Authority authority) throws Exception {
        this.authority=authority;
        address=settings.getString("address").trim();
        if(!address.equals(new InternetAddress(header(address),true).getAddress()) || !address.contains("@"))
            throw new Problem("Enter your full email address.");
        // Scope the origin marker to this mailbox across devices. It is a
        // filing hint, never a credential or proof of the sender's identity.
        String mailbox=address.toLowerCase(Locale.ROOT);
        byte[] digest=MessageDigest.getInstance("SHA-256").digest(
            ("ancestral.email.v1:"+mailbox).getBytes(StandardCharsets.UTF_8));
        StringBuilder tag=new StringBuilder(".");
        for(int i=0;i<10;i++)tag.append(Integer.toHexString(256|(digest[i]&255)).substring(1));
        String domain=mailbox.substring(mailbox.lastIndexOf('@')+1);
        idSuffix=tag+"@"+(domain.matches("[a-z0-9.-]+")?domain:"mail.invalid")+">";
        ownMessage=Pattern.compile("<[0-9a-f]{32}"+Pattern.quote(idSuffix));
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
    private static String senderAddress(Address[] from){
        return from!=null&&from.length==1&&from[0] instanceof InternetAddress?
            ((InternetAddress)from[0]).getAddress():"";
    }
    private JSONObject summary(IMAPFolder folder, Message m) throws Exception {
        Address[] from=m.getFrom();
        InternetAddress first=from!=null&&from.length>0&&from[0] instanceof InternetAddress?
            (InternetAddress)from[0]:null;
        String sender=first!=null?first.toUnicodeString():addresses(from);
        Date date=m.getSentDate();
        if(date==null)date=m.getReceivedDate();
        return new JSONObject().put("uid",folder.getUID(m)).put("valid",folder.getUIDValidity())
            .put("folder",folder.getFullName()).put("fromAddress",senderAddress(from))
            .put("from",sender).put("fromName",first==null?null:first.getPersonal())
            .put("to",addresses(m.getRecipients(Message.RecipientType.TO)))
            .put("subject",m.getSubject()==null?"":m.getSubject()).put("date",date==null?0:date.getTime())
            .put("seen",m.isSet(Flags.Flag.SEEN)).put("star",m.isSet(Flags.Flag.FLAGGED));
    }
    private boolean newWorld(MimeMessage m,Set<String> people)throws Exception{
        String sender=senderAddress(m.getFrom());
        if(sender==null||sender.isEmpty())return false;
        if(address.equalsIgnoreCase(sender)){
            String id=m.getMessageID();
            return id!=null&&ownMessage.matcher(id.trim()).matches();
        }
        if(people.contains(sender.toLowerCase(Locale.ROOT)))return true;
        for(String name:new String[]{"In-Reply-To","References"}){
            String[] values=m.getHeader(name);
            if(values!=null)for(String value:values)if(ownMessage.matcher(value).find())return true;
        }
        return false;
    }
    private JSONObject page(IMAPFolder folder,JSONObject input,int end) throws Exception {
        int count=folder.getMessageCount(),last=Math.min(count,end);
        boolean focused="new".equals(input.optString("world"));
        Set<String> people=new HashSet<>();
        JSONArray contacts=input.optJSONArray("contacts");
        if(focused&&contacts!=null)for(int i=0;i<contacts.length();i++)
            people.add(contacts.optString(i).trim().toLowerCase(Locale.ROOT));
        JSONArray rows=new JSONArray();
        FetchProfile profile=new FetchProfile();
        profile.add(FetchProfile.Item.ENVELOPE);
        profile.add(FetchProfile.Item.FLAGS);
        profile.add(UIDFolder.FetchProfileItem.UID);
        // Match locally. Never submit the player's contacts as search terms.
        // Read just the threading headers, including for sparse pages.
        if(focused){profile.add("References");profile.add("In-Reply-To");}
        int batches=focused?3:1;
        while(last>0&&batches-->0&&rows.length()==0){
            authority.check();
            int first=Math.max(1,last-(focused?99:29));
            Message[] list=folder.getMessages(first,last);
            folder.fetch(list,profile);
            for(int i=list.length-1;i>=0&&rows.length()<30;i--){
                last--;
                Message m=list[i];
                if(m.isExpunged()||m.isSet(Flags.Flag.DELETED))continue;
                if(!focused||newWorld((MimeMessage)m,people))rows.put(summary(folder,m));
            }
        }
        return new JSONObject().put("rows",rows).put("count",count).put("end",Math.max(0,last))
            .put("folder",folder.getFullName()).put("valid",folder.getUIDValidity()).put("next",folder.getUIDNext());
    }

    // Gmail advertises the localized All Mail folder in LIST. Other servers
    // may expose only individual folders. Keep their UID cursors independent.
    private JSONObject mailbox(IMAPStore store,JSONObject input)throws Exception{
        List<String> names=new ArrayList<>();
        names.add("INBOX");
        for(Folder item:store.getDefaultFolder().list("*")){
            if((item.getType()&Folder.HOLDS_MESSAGES)==0)continue;
            String name=item.getFullName();
            Set<String> flags=new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
            Collections.addAll(flags,((IMAPFolder)item).getAttributes());
            if(flags.contains("\\All")||flags.contains("\\AllMail")||
                    name.matches("(?i)\\[(gmail|google mail)\\]/all mail")){
                names.clear();names.add(name);break;
            }
            if(flags.contains("\\Sent")||flags.contains("\\Archive")||
                    name.matches("(?i)(?:inbox[./])?(sent|sent mail|sent items|archive)"))names.add(name);
        }
        JSONObject cursors=input.optJSONObject("cursors"),next=new JSONObject();
        JSONArray rows=new JSONArray();
        for(String name:names){
            if(cursors!=null&&cursors.optInt(name,0)<=0)continue;
            authority.check();
            IMAPFolder folder=(IMAPFolder)store.getFolder(name);
            folder.open(Folder.READ_ONLY);
            try{
                int end=cursors==null?input.optInt("end",Integer.MAX_VALUE):cursors.getInt(name);
                JSONObject part=page(folder,input,end);
                if(names.size()==1)return part;
                JSONArray batch=part.getJSONArray("rows");
                for(int i=0;i<batch.length();i++)rows.put(batch.get(i));
                if(part.getInt("end")>0)next.put(name,part.getInt("end"));
            }finally{if(folder.isOpen())folder.close(false);}
        }
        return new JSONObject().put("rows",rows).put("cursors",next).put("end",next.length()>0?1:0);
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
            if("list".equals(op)&&input.optString("folder").isEmpty())return mailbox(store,input);
            IMAPFolder folder=(IMAPFolder)store.getFolder(input.getString("folder"));
            boolean change="flag".equals(op)||"move".equals(op);
            folder.open("list".equals(op)||"download".equals(op)?Folder.READ_ONLY:Folder.READ_WRITE);
            try {
                if("list".equals(op))return page(folder,input,input.optInt("end",Integer.MAX_VALUE));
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
        // JavaMail generates a new ID during saveChanges. Replace it after
        // that step so the SMTP copy and future reply headers agree.
        m.setHeader("Message-ID","<"+UUID.randomUUID().toString().replace("-","")+idSuffix);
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
