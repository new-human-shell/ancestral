package org.rootenterprise.ancestral;

import android.accounts.AccountManager;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.text.InputType;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.EditText;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.mail.AuthenticationFailedException;
import javax.mail.internet.AddressException;
import org.json.JSONObject;

/** Device-only credentials, drafts and picker grants. Only native code sees the app password. */
final class EmailClient {
    private static final int ACCOUNT=3710, ATTACH=3711, SAVE=3712;
    private static final String STORE="ancestral.internet-mail.v1";
    private final Activity host;
    private final WebView web;
    private final PorchNative porch;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private final SharedPreferences prefs;
    private Request picker;
    private Request alertRequest;
    private Upload upload;
    private volatile boolean closed;

    EmailClient(Activity host,WebView web,PorchNative porch){
        this.host=host;this.web=web;this.porch=porch;
        prefs=host.getSharedPreferences(STORE,Context.MODE_PRIVATE);
    }

    private boolean local(){
        return !closed&&!host.isFinishing()&&!host.isDestroyed()&&LocalAssets.HOME.equals(web.getUrl());
    }
    private static synchronized SecretKey key() throws Exception{
        KeyStore store=KeyStore.getInstance("AndroidKeyStore");
        store.load(null);
        if(store.containsAlias(STORE))return (SecretKey)store.getKey(STORE,null);
        KeyGenerator generator=KeyGenerator.getInstance("AES","AndroidKeyStore");
        generator.init(new KeyGenParameterSpec.Builder(STORE,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256).build());
        return generator.generateKey();
    }
    private JSONObject load(String slot) throws Exception{
        return loadAccount(host,slot);
    }
    static JSONObject loadAccount(Context context,String slot) throws Exception{
        SharedPreferences prefs=context.getSharedPreferences(STORE,Context.MODE_PRIVATE);
        String value=prefs.getString(slot,null);
        if(value==null)return null;
        String[] pieces=value.split("[.]");
        Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.DECRYPT_MODE,key(),new GCMParameterSpec(128,Base64.decode(pieces[0],Base64.NO_WRAP)));
        cipher.updateAAD(slot.getBytes(StandardCharsets.UTF_8));
        return new JSONObject(new String(cipher.doFinal(Base64.decode(pieces[1],Base64.NO_WRAP)),StandardCharsets.UTF_8));
    }
    private void save(String slot,JSONObject data) throws Exception{
        Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.ENCRYPT_MODE,key());
        cipher.updateAAD(slot.getBytes(StandardCharsets.UTF_8));
        String stored=Base64.encodeToString(cipher.getIV(),Base64.NO_WRAP)+"."+
            Base64.encodeToString(cipher.doFinal(data.toString().getBytes(StandardCharsets.UTF_8)),Base64.NO_WRAP);
        if(!prefs.edit().putString(slot,stored).commit())throw new InternetMail.Problem("Check available storage and try again.");
    }
    private String scope(String role){
        try{
            String session=porch.playerRead("session");
            return EmailScope.resolve(role,session,"".equals(session)?porch.playerRead("legacy"):null);
        }catch(Exception unavailable){return "";}
    }

    private static final class Upload {
        final Uri uri;
        final String name,mime,owner,id=UUID.randomUUID().toString();
        Upload(String owner,Uri uri,String name,String mime){
            this.owner=owner;this.uri=uri;this.name=InternetMail.cleanName(name);
            this.mime=mime!=null&&mime.matches("[A-Za-z0-9.+_-]+/[A-Za-z0-9.+_-]+")?mime:"application/octet-stream";
        }
    }
    private Upload attachment(String owner,Uri uri) throws Exception {
        if(!"content".equals(uri.getScheme())||host.checkUriPermission(uri,android.os.Process.myPid(),
            android.os.Process.myUid(),Intent.FLAG_GRANT_READ_URI_PERMISSION)!=android.content.pm.PackageManager.PERMISSION_GRANTED)
            throw new InternetMail.Problem("Select a file this device can read.");
        String name="attachment";
        try(Cursor row=host.getContentResolver().query(uri,new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE},null,null,null)){
            if(row!=null&&row.moveToFirst()){
                name=row.getString(0);
                if(row.getLong(1)>InternetMail.FILE_LIMIT)throw new InternetMail.Problem("Choose a file up to 12 MB.");
            }
        }
        return new Upload(owner,uri,name,host.getContentResolver().getType(uri));
    }

    private final class Request {
        final String id,role,owner,op;
        final JSONObject data;
        Request(String id,String role,String op,JSONObject data){
            this.id=id;this.role=role;this.owner=scope(role);this.op=op;this.data=data;
        }
        void verifyOwner() throws InternetMail.Problem{
            if(closed||owner.isEmpty()||!owner.equals(scope(role)))throw new InternetMail.Problem("Sign in again to open Email.");
        }
        void answer(JSONObject result,String error){
            if(closed)return;
            String payload=JSONObject.quote(result==null?"{}":result.toString()).replace("\u2028","\\u2028").replace("\u2029","\\u2029");
            host.runOnUiThread(()->{
                if(local())web.evaluateJavascript("window.FarmEmail?.receive("+JSONObject.quote(id)+","+JSONObject.quote(error)+",JSON.parse("+payload+"))",null);
            });
        }
        void cancel(){answer(null,"Canceled");}
        void launch(Intent intent,int code){
            if(picker!=null){answer(null,"Finish choosing the previous file first.");return;}
            try{picker=this;host.startActivityForResult(intent,code);}
            catch(RuntimeException unavailable){picker=null;answer(null,"That picker isn’t available on this phone.");}
        }
        // Without an in-game mailbox, pass a draft only to a mail handler.
        // Long messages travel as plain text extras, never inside a URL.
        void compose(){
            web.evaluateJavascript("navigator.userActivation && navigator.userActivation.isActive",active->{
                if(!local()||!web.hasWindowFocus()||!"true".equals(active)){cancel();return;}
                String address=data.optString("to"),subject=data.optString("subject"),body=data.optString("body");
                if(address.length()>254||!android.util.Patterns.EMAIL_ADDRESS.matcher(address).matches()||
                    subject.length()>2048||subject.indexOf('\r')>=0||subject.indexOf('\n')>=0||body.length()>120000){
                    answer(null,"Check your email address and message length.");return;
                }
                Intent draft=new Intent(Intent.ACTION_SEND).setType("text/plain")
                    .putExtra(Intent.EXTRA_EMAIL,new String[]{address})
                    .putExtra(Intent.EXTRA_SUBJECT,subject).putExtra(Intent.EXTRA_TEXT,body);
                draft.setSelector(new Intent(Intent.ACTION_SENDTO,Uri.parse("mailto:")));
                try{
                    verifyOwner();
                    host.startActivity(draft);
                    answer(null,"");
                }catch(InternetMail.Problem e){answer(null,e.getMessage());}
                catch(RuntimeException unavailable){answer(null,"Couldn’t open a mail app. Use Copy message.");}
            });
        }
        void start(){
            if(!local())return;
            if(owner.isEmpty()){answer(null,"Sign in to Ancestral first.");return;}
            switch(op){
                case "compose":compose();break;
                case "alerts":
                    if(data.optBoolean("enabled")){
                        EmailAlerts.channel(host);
                        if(android.os.Build.VERSION.SDK_INT>=33&&host.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)
                                !=android.content.pm.PackageManager.PERMISSION_GRANTED){
                            if(alertRequest!=null){cancel();return;}
                            alertRequest=this;
                            try{host.requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},EmailAlerts.PERMISSION);}
                            catch(RuntimeException unavailable){alertRequest=null;answer(null,"Allow Email notifications in Android settings.");}
                            return;
                        }
                    }
                    execute(null,null);
                    break;
                case "google":
                    launch(AccountManager.newChooseAccountIntent(null,null,new String[]{"com.google"},null,null,null,null),ACCOUNT);
                    break;
                case "help":
                    try{
                        host.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://myaccount.google.com/apppasswords")));
                        answer(null,"");
                    }catch(RuntimeException unavailable){answer(null,"Open myaccount.google.com/apppasswords in your browser.");}
                    break;
                case "attach":
                    launch(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION),ATTACH);
                    break;
                case "download":
                    launch(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/octet-stream").putExtra(Intent.EXTRA_TITLE,InternetMail.cleanName(data.optString("name"))),SAVE);
                    break;
                case "connect":
                    try{new InternetMail(data);}
                    catch(Exception invalid){answer(null,"Check the address and server names.");return;}
                    EditText secret=new EditText(host);
                    secret.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_PASSWORD);
                    secret.setHint("App password");
                    secret.setSaveEnabled(false);
                    if(android.os.Build.VERSION.SDK_INT>=26)secret.setImportantForAutofill(android.view.View.IMPORTANT_FOR_AUTOFILL_NO);
                    new AlertDialog.Builder(host).setTitle(data.optString("address"))
                        .setMessage("Use an app password for "+data.optString("imap")+" and "+data.optString("smtp")+".")
                        .setView(secret).setNegativeButton("Cancel",(dialog,button)->cancel()).setOnCancelListener(dialog->cancel())
                        .setPositiveButton("Connect",(dialog,button)->{
                            String value=secret.getText().toString();
                            secret.setText("");
                            if(value.trim().isEmpty()){answer(null,"Enter an app password.");return;}
                            execute(null,"imap.gmail.com".equals(data.optString("imap"))?value.replace(" ",""):value);
                        }).show();
                    break;
                default:execute(null,null);
            }
        }
        void execute(Uri uri,String password){
            if(closed)return;
            worker.execute(()->{
                try{
                    verifyOwner();
                    JSONObject result=process(uri,password);
                    verifyOwner();
                    answer(result,"");
                }catch(InternetMail.Problem e){answer(null,e.getMessage());}
                catch(AuthenticationFailedException e){answer(null,"Sign-in failed. Check your address and app password.");}
                catch(AddressException e){answer(null,"Check every recipient address.");}
                catch(Exception e){
                    answer(null,op.equals("send")?"Delivery uncertain. Check Sent before retrying.":"Couldn’t reach your mailbox. Check the connection or reconnect in Account.");
                }
            });
        }
        JSONObject process(Uri uri,String password) throws Exception {
            String draft=owner+".draft";
            if("disconnect".equals(op)){
                EmailAlerts.disable(host);
                if(!prefs.edit().remove(owner).remove(draft).commit())throw new InternetMail.Problem("Couldn't remove account. Try again.");
                upload=null;
                return new JSONObject();
            }
            if("connect".equals(op)){
                JSONObject settings=new JSONObject().put("address",data.getString("address")).put("imap",data.getString("imap"))
                    .put("smtp",data.getString("smtp")).put("port",data.getInt("port")).put("password",password);
                InternetMail client=new InternetMail(settings,this::verifyOwner);
                JSONObject result=client.read("verify",data,null);
                verifyOwner();
                EmailAlerts.disable(host);
                save(owner,settings);
                return result.put("alerts",false);
            }
            JSONObject account=load(owner);
            if("status".equals(op))return new JSONObject().put("address",account==null?"":account.getString("address"))
                .put("draft",prefs.contains(draft)).put("alerts",account!=null&&EmailAlerts.enabled(host,owner));
            if(account==null)throw new InternetMail.Problem("Connect your email first.");
            if("draft".equals(op))return load(draft);
            if("save".equals(op)){save(draft,data);return new JSONObject();}
            if("discard".equals(op)){prefs.edit().remove(draft).apply();return new JSONObject();}
            if("attach".equals(op)){
                upload=attachment(owner,uri);
                return new JSONObject().put("id",upload.id).put("name",upload.name);
            }
            InternetMail client=new InternetMail(account,this::verifyOwner);
            if("alerts".equals(op)){
                boolean enable=data.optBoolean("enabled");
                if(enable){
                    InternetMail.InboxCheck baseline=client.checkInbox(0,0);
                    verifyOwner();
                    EmailAlerts.enable(host,owner,baseline);
                }else EmailAlerts.disable(host);
                return new JSONObject().put("alerts",enable);
            }
            if("send".equals(op)){
                Upload selected=null;
                byte[] content=null;
                if(!data.optString("file").isEmpty()){
                    selected=upload;
                    if(selected==null||!selected.owner.equals(owner)||!selected.id.equals(data.getString("file")))
                        throw new InternetMail.Problem("Please select the attachment again.");
                    content=InternetMail.bytes(host.getContentResolver().openInputStream(selected.uri),InternetMail.FILE_LIMIT);
                }
                verifyOwner();
                client.send(data,content,selected==null?null:selected.name,selected==null?null:selected.mime);
                upload=null;
                if(data.optBoolean("saved"))prefs.edit().remove(draft).apply();
                return new JSONObject();
            }
            if("download".equals(op)){
                if(!"content".equals(uri.getScheme())||host.checkUriPermission(uri,android.os.Process.myPid(),
                    android.os.Process.myUid(),Intent.FLAG_GRANT_WRITE_URI_PERMISSION)!=android.content.pm.PackageManager.PERMISSION_GRANTED)
                    throw new InternetMail.Problem("Choose a writable destination.");
                try(OutputStream out=host.getContentResolver().openOutputStream(uri,"w")){return client.read(op,data,out);}
            }
            JSONObject result=client.read(op,data,null);
            if("list".equals(op)&&"INBOX".equals(data.optString("folder"))&&!data.has("end")){
                verifyOwner();
                EmailAlerts.opened(host,owner,result);
            }
            return result;
        }
    }

    @JavascriptInterface public void request(String id,String owner,String op,String json){
        if(closed||id==null||!id.matches("[0-9-]{1,40}")||owner==null||!owner.matches("[a-z0-9]{1,64}")||
            op==null||json==null||json.length()>600000)return;
        try{
            Request request=new Request(id,owner,op,new JSONObject(json));
            host.runOnUiThread(request::start);
        }catch(Exception ignored){}
    }
    boolean result(int request,int result,Intent data){
        if(request!=ACCOUNT&&request!=ATTACH&&request!=SAVE)return false;
        Request task=picker;
        picker=null;
        if(task==null||!local())return true;
        if(result!=Activity.RESULT_OK||data==null){task.cancel();return true;}
        if(request==ACCOUNT){
            try{task.verifyOwner();task.answer(new JSONObject().put("address",data.getStringExtra(AccountManager.KEY_ACCOUNT_NAME)),"");}
            catch(Exception e){task.cancel();}
        }else if(data.getData()!=null)task.execute(data.getData(),null);
        else task.cancel();
        return true;
    }
    void alertPermission(){
        Request request=alertRequest;
        alertRequest=null;
        if(request==null||!local())return;
        if(host.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)==android.content.pm.PackageManager.PERMISSION_GRANTED)
            request.execute(null,null);
        else request.answer(null,"Allow notifications for Ancestral in Android settings.");
    }
    void close(){closed=true;picker=null;alertRequest=null;worker.shutdownNow();}
}
