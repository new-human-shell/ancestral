"""Exercise the Android invitation validator and check its launcher filters."""
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from xml.etree import ElementTree

MAIN = Path(__file__).resolve().parents[1] / 'app/src/main'
JAVA = MAIN / 'java/org/rootenterprise/ancestral'
A = '{http://schemas.android.com/apk/res/android}'


def manifest():
    app = ElementTree.parse(MAIN / 'AndroidManifest.xml').find('application')
    activity = app.find(f'activity[@{A}name=".MainActivity"]')
    assert activity.get(A+'launchMode') == 'singleTask'
    hosts = set()
    for entry in activity.findall('intent-filter'):
        if entry.get(A+'autoVerify') != 'true':
            continue
        assert entry.find('action').get(A+'name') == 'android.intent.action.VIEW'
        assert {e.get(A+'name') for e in entry.findall('category')} == {
            'android.intent.category.DEFAULT', 'android.intent.category.BROWSABLE'}
        for data in entry.findall('data'):
            assert data.get(A+'scheme') == 'https'
            assert data.get(A+'path') == '/ancestral/invite/'
            hosts.add(data.get(A+'host'))
    assert hosts == {'ld0.org', 'thedynamiclinker.com'}
    source = (JAVA / 'MainActivity.java').read_text()
    assert 'captureInvitation(getIntent())' in source and 'captureInvitation(intent)' in source
    preview = source.split('private void captureInvitation(', 1)[1].split('private void openMailIfReady()', 1)[0]
    assert 'InvitationLink.acceptsView(url)' in preview and 'InvitationLink.acceptsShare(text)' in preview
    assert 'LocalAssets.HOME.equals(web.getUrl())' in preview and 'JSONObject.quote(pendingInvitation)' in preview
    assert 'FarmTrust?.preview(' in preview and 'loadUrl(' not in preview


PROBE = r'''package org.rootenterprise.ancestral;
import static org.rootenterprise.ancestral.InvitationLink.*;

public class Probe {
    public static void main(String[] args) {
        String id="0123456789abcdef0123456789abcdef";
        String porch="#porch="+id+"."+id+id+".jason.";
        String join="#join="+id;
        String path="/ancestral/invite/";
        String url="https://ld0.org"+path;
        for(String host:new String[]{"ld0.org","thedynamiclinker.com"}) {
            for(String fragment:new String[]{"#play="+id+".034561",join,"#approve="+id+"."+id,porch+"ramya",porch+"mei",porch+"luna",
                    "#story=luna","#story=mei","#story=ramya","#story=jason","#code=123456","#code=000123"}) {
                String link="https://"+host+path+fragment;
                assert acceptsView(link) && acceptsShare("Invitation for you.\n"+link+"\n") : link;
                assert !acceptsView(link+"\n") && !acceptsView(link+"?test");
            }
        }
        for(String prefix:new String[]{"http://ld0.org","https://example.org","https://ld0.org.example.org",
                "https://ld0.org:443","https://ld0.org@evil.test","https://person@ld0.org","ancestral-home://return"}) {
            assert !acceptsView(prefix+path+join) && !acceptsShare(prefix+path+join);
            assert !acceptsView(prefix+path+"#code=123456") && !acceptsShare(prefix+path+"#code=123456");
        }
        for(String tail:new String[]{"","?x=1"+join,"x/"+join,"../invite/"+join,"#story=unknown",
                "#story=mei&x=y",porch+"jason",porch+"guest","#approve="+id,join+"a",join.substring(0,35),
                "#play="+id+".12345","#play="+id+"d.123456","#code=12345","#code=1234567","#code=12345a","#code=123456&story=luna"}) {
            assert !acceptsView(url+tail) && !acceptsShare(url+tail) : tail;
        }
        assert !acceptsView("https://ld0.org/ancestral/invite"+join);
        assert !acceptsView(null) && !acceptsShare(null) && !acceptsShare(url+join+"\n"+url+join);
        assert !acceptsShare(url+join+"\n"+url+"#code=123456");
        String old="https://ld0.org/yhwh/ios/ancestral/"+join;
        assert !acceptsView(old) && acceptsShare(old) && acceptsShare(join);
        assert acceptsShare(old.replace("ld0.org", "thedynamiclinker.com"));
        assert acceptsShare("Ancestral Luna v1 +12025550119\n"+url+porch+"luna");
        assert acceptsShare("Ancestral Story v1 ramya") && acceptsShare("Ancestral Luna v1");
        assert !acceptsShare("Ancestral Luna v1\n"+url+porch+"unknown");
    }
}'''


if __name__ == '__main__':
    manifest()
    with TemporaryDirectory() as out:
        probe = Path(out) / 'Probe.java'
        probe.write_text(PROBE)
        run(['java', '-m', 'jdk.compiler/com.sun.tools.javac.Main', '-source', '8', '-target', '8', '-Xlint:-options',
             '-d', out, JAVA / 'InvitationLink.java', probe], check=True)
        run(['java', '-ea', '-cp', out, 'org.rootenterprise.ancestral.Probe'], check=True)
    print('PASS Android App Links, legacy invitations and preview-only handoff')
