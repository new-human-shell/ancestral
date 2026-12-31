"""Offline invite bridge tests. No real contacts, permissions or message sends."""
import json
from pathlib import Path
import plistlib
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
ANDROID = ROOT / 'app/src/main/java/org/rootenterprise/ancestral'
IOS = ROOT / 'ios/Ancestral'

# Run the Android class on a JVM with deterministic provider, picker and UI events.
HOST = r'''
import java.util.*;
import java.util.concurrent.*;
class Run {
    public static void main(String[] args) throws Exception {
        Activity a = new Activity();
        WebView web = new WebView();
        InviteContacts book = new InviteContacts(a,web);
        try {
            book.start("off","name","","roster");
            book.start("off2","phone","test","search");
            if(a.prompts!=0 || a.reads!=0) throw new AssertionError();
            book.start("no","email","","allow");
            book.permission();
            book.start("pick","email","","pick");
            if(a.picked!=Email.CONTENT_URI) throw new AssertionError();
            book.result(Activity.RESULT_OK,new Intent("",new Uri("contacts")));
            a.next();
            book.start("bad","phone","","pick");
            book.result(Activity.RESULT_OK,new Intent("",new Uri("elsewhere")));
            book.start("cancel","phone","","pick");
            book.result(0,null);
            if(a.prompts!=1 || a.reads!=1) throw new AssertionError();
            book.start("list","name","","allowRoster");
            if(a.prompts!=2) throw new AssertionError();
            a.grant=true;
            book.permission();
            for(int i=0;i<21;i++) a.next();
            book.start("all","phone","","allow"); a.next();
            book.start("phone","phone","(202) 555-01","search"); a.next();
            book.start("name","phone","reneE","search"); a.next();
            book.start("mail","email","EXAMPLE.or","search"); a.next();
            book.start("cn","email","小雨","search"); a.next();
            // Supersede a pending result before the UI receives it.
            book.start("stale","phone","","search");
            Runnable late=a.take();
            book.start("fresh","email","NOMATCH","search");
            late.run(); a.next();
            web.url="remote";
            book.start("remote","name","","allowRoster");
            if(a.prompts!=2 || a.reads!=10) throw new AssertionError(a.reads);
        } finally { book.close(); }
    }
}
class Activity {
    static final int RESULT_OK=-1;
    int prompts,reads;
    boolean grant;
    Uri picked;
    BlockingQueue<Runnable> queue=new LinkedBlockingQueue<>();
    void runOnUiThread(Runnable job){queue.add(job);}
    Runnable take() throws Exception {return Objects.requireNonNull(queue.poll(5, TimeUnit.SECONDS));}
    void next() throws Exception {take().run();}
    boolean isFinishing(){return false;}
    boolean isDestroyed(){return false;}
    int checkSelfPermission(String key){return grant?0:-1;}
    void requestPermissions(String[] keys,int id){prompts++;}
    void startActivityForResult(Intent i,int id){picked=i.uri;}
    Activity getContentResolver(){return this;}
    Cursor query(Uri uri,String[] fields,String where,String[] args,String sort){
        reads++;
        Cursor c=new Cursor();
        if(uri==Contacts.CONTENT_URI) {
            for(int i=1;i<=5203;i++)c.add(new String[]{""+i,"Name "+i});
        } else if(uri!=Data.CONTENT_URI) {
            c.add(new String[]{"Picked","picked@example.org","email"});
        } else if(args.length==2) {
            c.add(new String[]{"2","phone","111","1"});
            c.add(new String[]{"2","phone","222","2"});
            c.add(new String[]{"2","email","two@example.org","1"});
            c.add(new String[]{"5203","email","last@example.org","1"});
        } else if(args[0].equals("phone")) {
            c.add(new String[]{"Renée","+1 (202) 555-0101","phone"});
            c.add(new String[]{"Duplicate","2025550101","phone"});
            for(int i=0;i<10;i++)c.add(new String[]{"Other","212555010"+i,"phone"});
        } else {
            c.add(new String[]{"小雨","Ada@example.org","email"});
            c.add(new String[]{"Alias","ada@example.org","email"});
        }
        return c;
    }
}
class Cursor extends ArrayList<String[]> implements AutoCloseable {
    int index=-1;
    boolean moveToNext(){return ++index<size();}
    String getString(int i){return get(index)[i];}
    long getLong(int i){return Long.parseLong(getString(i));}
    int getInt(int i){return Integer.parseInt(getString(i));}
    public void close(){}
}
class Data {static final Uri CONTENT_URI=new Uri(""); static final String CONTACT_ID="id",MIMETYPE="type",DATA1="data",DATA2="label",DISPLAY_NAME="name",IS_PRIMARY="p",IS_SUPER_PRIMARY="s";}
class Contacts {static final Uri CONTENT_URI=new Uri(""); static final String _ID="id",DISPLAY_NAME="name";}
class Phone {static final Uri CONTENT_URI=new Uri(""); static final int TYPE_MOBILE=2; static final String CONTENT_ITEM_TYPE="phone";}
class Email {static final Uri CONTENT_URI=new Uri(""); static final String CONTENT_ITEM_TYPE="email";}
class Manifest {static class permission{static final String READ_CONTACTS="read";}}
class PackageManager {static final int PERMISSION_GRANTED=0;}
class LocalAssets {static final String HOME="local";}
class ContactsContract {static final String AUTHORITY="contacts";}
class Intent {static final String ACTION_PICK="pick"; Uri uri; Intent(String a,Uri u){uri=u;} Uri getData(){return uri;}}
class Uri {String id; Uri(String s){id=s;} String getScheme(){return "content";} String getAuthority(){return id;} String getLastPathSegment(){return "10";}}
class WebView {String url="local"; String getUrl(){return url;} void evaluateJavascript(String js,Object callback){System.out.println(js);}}
class JSONArray extends ArrayList<JSONObject> {void put(JSONObject item){add(item);} int length(){return size();}}
class JSONObject {
    StringJoiner values=new StringJoiner(",","{","}");
    JSONObject put(String key,String val){values.add(quote(key)+":"+quote(val));return this;}
    static String quote(String val){return "\""+val+"\"";}
    public String toString(){return values.toString();}
}
'''


def android(folder):
    source = (ANDROID / 'InviteContacts.java').read_text()
    path = folder / 'Run.java'
    path.write_text(source[source.index('import java.'):source.index('/**')] + HOST + source[source.index('/**'):])
    output = subprocess.check_output(['java', str(path)], text=True)
    rows = []
    replies = {}
    for line in output.splitlines():
        owner, payload = line.split('?.contactResults?.(')
        token, page, status, *flags = json.loads('[' + payload[:-1] + ']')
        if owner == 'window.FarmDirectory':
            assert len(page) <= 250 and flags == [token == 'list' and len(page) == 250]
            rows += page
        else:
            assert owner == 'window.FarmInvites' and not flags and len(page) <= 8
        replies[token] = (status, page)
    assert len(rows) == 5203
    assert rows[0] == dict(name='Name 1', phone='', email='')
    assert rows[1] == dict(name='Name 2', phone='222', email='two@example.org')
    assert rows[-1]['email'] == 'last@example.org'
    assert all(replies[key] == ('permission', []) for key in ['off', 'off2'])
    assert replies['no'] == ('denied', []) and replies['cancel'] == ('cancel', [])
    assert replies['bad'] == ('error', []) and replies['pick'] == ('ok', [dict(name='Picked', value='picked@example.org')])
    assert len(replies['all'][1]) == 8
    assert replies['name'] == replies['phone'] == ('ok', [dict(name='Renée', value='+1 (202) 555-0101')])
    assert replies['cn'] == replies['mail'] == ('ok', [dict(name='小雨', value='Ada@example.org')])
    assert 'stale' not in replies and 'remote' not in replies and replies['fresh'] == ('ok', [])


def ios(folder):
    assert 'email' in plistlib.loads((IOS / 'Info.plist').read_bytes())['NSContactsUsageDescription']
    packets = [['a','phone','(202) 55','search'], ['b','email','','pick'], ['c','name','','allowRoster']]
    script = '''
    global.window={addEventListener(){},webkit:{messageHandlers:{homestead:{postMessage:v=>console.log(JSON.stringify(v))}}}};
    ''' + (IOS/'Bridge.js').read_text() + '''
    for (const args of ''' + json.dumps(packets) + ''')window.AncestralNative.inviteContacts(...args);'''
    actual = subprocess.check_output(['node', '-e', script], text=True).splitlines()
    assert list(map(json.loads, actual)) == [dict(op='inviteContacts', args=args) for args in packets]
    if not shutil.which('swift'):
        print('SKIP Swift matcher execution. Swift is unavailable.')
        return
    source = (IOS / 'HomesteadViewController.swift').read_text()
    path = folder/'Matches.swift'
    path.write_text('import Foundation\n' + source[source.index('private struct InviteMatches'):source.index('@MainActor private final class InviteSelection')] + '''
    for query in ["(202) 555", "renee", ""] {
        var phone = InviteMatches(phone:true, query:query)
        precondition(phone.add(name:"Renée", value:"+1 (202) 555-0101"))
        precondition(!phone.add(name:"Renée", value:"2025550101"))
    }
    for query in ["小雨", "EXAMPLE.or"] {
        var email = InviteMatches(phone:false, query:query)
        precondition(email.add(name:"小雨", value:"Ada@example.org"))
        precondition(!email.add(name:"小雨", value:"ada@example.org"))
    }
    ''')
    subprocess.run(['swift', str(path)], check=True)


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as directory:
        android(Path(directory))
        ios(Path(directory))
    print('PASS Android synthetic contacts, optional permission, single picker, stale replies, paged roster and iOS bridge')
