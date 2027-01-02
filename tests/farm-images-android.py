"""Run MediaChooser with Android picker stand-ins and a scoped document tree."""
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from shutil import which

main = Path(__file__).resolve().parents[1] / 'app/src/main'
package = 'org.rootenterprise.ancestral.'
source = main / 'java/org/rootenterprise/ancestral/MediaChooser.java'
stubs = {
'android.content.pm.PackageManager': 'public class PackageManager { public static final int PERMISSION_GRANTED=0; }',
'android.os.Process': 'public class Process { public static int myPid(){return 1;} public static int myUid(){return 2;} }',
'android.webkit.ValueCallback': 'public interface ValueCallback<T> { public void onReceiveValue(T value); }',
'android.webkit.WebView': '''public class WebView {
    public String current="home"; public String getUrl(){return current;}
    public boolean granted;
    public void evaluateJavascript(String js,ValueCallback<String> answer){
        assert js.contains("#modal[open] #wt .wt-compose")&&js.contains("*/*");
        answer.onReceiveValue(Boolean.toString(granted));
    }
}''',
'android.webkit.WebChromeClient': '''import android.net.Uri;
public class WebChromeClient {
    public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> cb,FileChooserParams params){return false;}
    public static class FileChooserParams{
        public static final int MODE_OPEN=0,MODE_OPEN_MULTIPLE=1;
        public String type;
        public FileChooserParams(String mime){type=mime;}
        public String[] getAcceptTypes(){return new String[]{type};}
        public int getMode(){return type.equals("audio/*")?MODE_OPEN:MODE_OPEN_MULTIPLE;}
        public boolean isCaptureEnabled(){return false;}
    }
}''',
'android.net.Uri': '''public class Uri {
    public final String id;
    public Uri(String id){this.id=id;}
    @Override public boolean equals(Object o){return o instanceof Uri && id.equals(((Uri)o).id);}
    @Override public int hashCode(){return id.hashCode();}
    public String getScheme(){return "content";}
    public String getAuthority(){return "device";}
}''',
'android.content.Intent': '''import android.net.Uri;
public class Intent {
    public static final String ACTION_OPEN_DOCUMENT_TREE="tree",ACTION_OPEN_DOCUMENT="file",CATEGORY_OPENABLE="read",
        EXTRA_LOCAL_ONLY="local",EXTRA_ALLOW_MULTIPLE="multiple",EXTRA_MIME_TYPES="types";
    public String[] types;
    public static final int FLAG_GRANT_READ_URI_PERMISSION=1;
    public String action,type; public int flags; public Uri uri; public boolean local,multiple;
    public Intent(String value){action=value;}
    public Intent putExtra(String k,boolean v){
        if(k.equals(EXTRA_LOCAL_ONLY))local=v;if(k.equals(EXTRA_ALLOW_MULTIPLE))multiple=v;return this;
    }
    public Intent putExtra(String k,String[] v){assert k.equals(EXTRA_MIME_TYPES);types=v;return this;}
    public Intent setType(String m){type=m;return this;}
    public Intent addCategory(String c){return this;}
    public Intent addFlags(int f){flags|=f;return this;}
    public ClipData getClipData(){return null;}
    public Uri getData(){return uri;}
    public int getFlags(){return flags;}
}''',
'android.content.ClipData': '''import android.net.Uri;
public class ClipData {
    public int getItemCount(){return 0;}
    public ClipData getItemAt(int i){return null;}
    public Uri getUri(){return null;}
}''',
'android.database.Cursor': '''public class Cursor implements AutoCloseable {
    int row=-1;
    public static int closed;
    static String[][] rows={{"second","image/png","Z.png"},{"movie","video/mp4","clip"},
        {"nested","dir","subfolder"},{"blocked","image/png","Private.png"},{"first","image/jpeg","A.jpg"}};
    public boolean moveToNext(){return ++row<rows.length;}
    public String getString(int i){return rows[row][i];}
    public boolean isNull(int i){return false;}
    public long getLong(int i){return 1500;}
    public void close(){closed++;}
}''',
'android.provider.DocumentsContract': '''import android.net.Uri;
public class DocumentsContract{
    public static class Document{public static final String COLUMN_DOCUMENT_ID="id",COLUMN_MIME_TYPE="mime",COLUMN_DISPLAY_NAME="name",COLUMN_SIZE="size";}
    public static String getTreeDocumentId(Uri root){return root.id;}
    public static Uri buildChildDocumentsUriUsingTree(Uri root,String id){assert root.id.equals(id);return new Uri(id+"/children");}
    public static Uri buildDocumentUriUsingTree(Uri root,String id){return new Uri(root.id+"/"+id);}
}''',
'android.widget.Toast': '''public class Toast{
    public static final int LENGTH_SHORT=0;
    public static Toast makeText(Object a,String t,int d){return new Toast();}
    public void show(){}
}''',
'android.app.Activity': '''import android.database.Cursor;
import android.net.Uri;
import android.content.Intent;
import java.util.concurrent.*;
public class Activity{
    public static final int RESULT_OK=1;
    public int request;public Intent last;
    public boolean isFinishing(){return false;}
    public boolean isDestroyed(){return false;}
    public void startActivityForResult(Intent i,int code){last=i;request=code;}
    public int checkUriPermission(Uri u,int p,int uid,int mode){return u.id.endsWith("blocked")?-1:0;}
    public Activity getContentResolver(){return this;}
    public String getType(Uri u){return u.id.startsWith("audio")?"audio/mpeg":u.id.equals("video")?"video/mp4":
        u.id.startsWith("video/")?u.id:u.id.endsWith(".ics")?"text/calendar":"image/jpeg";}
    public Cursor query(Uri u,String[] cols,Object a,Object b,Object c){
        if(cols[0].equals("size"))return new Cursor(){public long getLong(int i){return u.id.startsWith("large")?5000001:1500;}};
        assert u.id.equals("photos/children")&&cols[1].equals("mime");return new Cursor();
    }
    final BlockingQueue<Runnable> tasks=new LinkedBlockingQueue<>();
    public void runOnUiThread(Runnable r){tasks.add(r);}
    public void finish() throws Exception {tasks.poll(10,TimeUnit.SECONDS).run();}
}''',
package+'LocalAssets': 'public class LocalAssets {static final String HOME="home";}',
package+'Probe': '''import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.app.Activity;
import android.webkit.WebChromeClient.FileChooserParams;
import android.webkit.WebView;
public class Probe {
    static Uri[] result;
    static Activity host=new Activity();
    static WebView web=new WebView();
    static MediaChooser chooser=new MediaChooser(host,web);
    static int movieBatches;
    static void attach(String id,boolean separated) throws Exception{
        String accepted="image/*,video/mp4,video/webm,video/quicktime";
        assert chooser.onShowFileChooser(web,r->result=r,new FileChooserParams(accepted){
            public int getMode(){return MODE_OPEN;}
            public String[] getAcceptTypes(){return separated?type.split(","):new String[]{type};}
        });
        assert host.last.local&&!host.last.multiple&&host.last.type.equals("*/*");
        assert java.util.Arrays.equals(host.last.types,accepted.split(","));
        Intent data=new Intent("picked");data.uri=new Uri(id);
        assert chooser.result(host.request,Activity.RESULT_OK,data);
        host.finish();
        assert movieBatches==1;
    }
    static void document(String id,boolean granted) throws Exception{
        web.granted=granted;
        host.last=null;
        assert chooser.onShowFileChooser(web,r->result=r,new FileChooserParams("*/*"){
            public int getMode(){return MODE_OPEN;}
        });
        if(!granted){assert result==null&&host.last==null;return;}
        assert host.last.type.equals("*/*")&&!host.last.multiple&&host.last.types==null&&!host.last.local;
        assert host.last.action.equals(Intent.ACTION_OPEN_DOCUMENT)&&host.last.flags==Intent.FLAG_GRANT_READ_URI_PERMISSION;
        Intent data=new Intent("picked");
        data.uri=new Uri(id);
        assert chooser.result(host.request,Activity.RESULT_OK,data);
        host.finish();
        assert movieBatches==1;
    }
    static void pick(String mime,String id,boolean grant) throws Exception{
        assert chooser.onShowFileChooser(web,r->result=r,new FileChooserParams(mime));
        assert host.last.action.equals(mime.endsWith("folder")?"tree":"file");
        assert host.last.flags==Intent.FLAG_GRANT_READ_URI_PERMISSION;
        Intent data=new Intent("picked");data.uri=new Uri(id);
        if(grant)data.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        assert chooser.result(host.request,Activity.RESULT_OK,data);
        host.finish();
    }
    public static void main(String[] args) throws Exception{
        String folder="application/vnd.ancestral.photo-folder";
        chooser.videos=files->ready->{movieBatches++;ready.run();};
        pick("image/*","one",true);assert result.length==1&&result[0].id.equals("one")&&Cursor.closed==0;
        pick("video/*","video",true);assert result.length==1&&result[0].id.equals("video");
        assert movieBatches==1;
        document("large.zip",false);
        document("large.zip",true);assert result.length==1&&result[0].id.equals("large.zip");
        document("blocked",true);assert result==null;
        assert !chooser.onShowFileChooser(web,r->result=r,new FileChooserParams("*/*"));
        attach("one",true);assert result.length==1;
        attach("video",true);assert result.length==1;
        attach("video/webm",false);assert result.length==1;
        attach("video/quicktime",true);assert result.length==1;
        attach("video/3gpp",true);assert result==null;
        attach("audio",false);assert result==null;
        attach("blocked",true);assert result==null;
        assert !chooser.onShowFileChooser(web,r->result=r,new FileChooserParams("image/*,video/mp4,video/webm,video/quicktime"));
        pick("audio/*","audio",true);assert result.length==1&&result[0].id.equals("audio");
        assert host.last.type.equals("audio/*")&&host.last.local&&!host.last.multiple;
        pick("audio/*","video",true);assert result==null;
        assert chooser.onShowFileChooser(web,r->result=r,new FileChooserParams("audio/*"){
            public int getMode(){return MODE_OPEN_MULTIPLE;}
        });
        assert host.last.local && host.last.multiple && host.last.type.equals("audio/*");
        Intent songs=new Intent("picked"){
            public android.content.ClipData getClipData(){
                return new android.content.ClipData(){
                    final String[] ids={"audio","video","audio-blocked","audio2"};
                    public int getItemCount(){return ids.length;}
                    public android.content.ClipData getItemAt(int i){
                        return new android.content.ClipData(){public Uri getUri(){return new Uri(ids[i]);}};
                    }
                };
            }
        };
        songs.uri=new Uri("audio");
        assert chooser.result(host.request,Activity.RESULT_OK,songs);
        host.finish();
        assert result.length==2 && result[0].id.equals("audio") && result[1].id.equals("audio2");
        pick(folder,"photos",false);assert result==null&&Cursor.closed==0;
        pick(folder,"blocked",true);assert result==null&&Cursor.closed==0;
        pick(folder,"photos",true);assert result.length==2&&Cursor.closed==1;
        assert result[0].id.equals("photos/first")&&result[1].id.equals("photos/second");
        for(String item:new String[]{"flight.ics","large.ics","one","blocked"}){
            assert chooser.onShowFileChooser(web,r->result=r,new FileChooserParams(".ics,text/calendar"){
                public int getMode(){return MODE_OPEN;}
            });
            assert !host.last.multiple && host.last.type.equals("text/calendar");
            Intent data=new Intent("picked");data.uri=new Uri(item);
            assert chooser.result(host.request,Activity.RESULT_OK,data);
            host.finish();
            assert (result!=null)==item.equals("flight.ics");
        }
        web.current="outside";assert !chooser.onShowFileChooser(web,r->{},new FileChooserParams(folder));
    }
}'''
}

if __name__ == '__main__':
    with TemporaryDirectory() as d:
        paths = [str(source)]
        for key, body in stubs.items():
            pkg, name = key.rsplit('.', 1)
            path = Path(d) / (name+'.java')
            path.write_text('package '+pkg+';\n'+body)
            paths.append(str(path))
        compiler = ['javac'] if which('javac') else ['java', '-m', 'jdk.compiler/com.sun.tools.javac.Main']
        run(compiler+['-d', d, *paths], check=True)
        run(['java', '-ea', '-cp', d, package+'Probe'], check=True)
    print('PASS Android What? document selection, single and multiple local audio, photo folder limits, direct images, URI grants and picker isolation')
