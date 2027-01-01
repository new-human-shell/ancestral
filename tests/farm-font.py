"""Offline browser requests served by the APK's actual LocalAssets interceptor.

Compile its Java source against the small Android API surface used by that
class. No duplicate routing patterns, response headers or font policy here.
"""
import base64
import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

MAIN=Path(__file__).resolve().parents[1]/'app/src/main'
SOURCE=MAIN/'java/org/rootenterprise/ancestral/LocalAssets.java'
FONT='fonts/Jersey10-Regular.ttf'
STUBS={
    'android.content.res.AssetManager':'''
        import java.nio.file.*;
        import java.io.*;
        public class AssetManager {
            public static final int ACCESS_STREAMING=2;
            public boolean opened;
            public InputStream open(String path,int mode) throws IOException {
                opened=true;
                Path base=Path.of(System.getProperty("assets"));
                Path file=base.resolve(path).normalize();
                if(!file.startsWith(base)) throw new IOException();
                return Files.newInputStream(file);
            }
        }''',
    'android.net.Uri':'''
        public class Uri {
            final java.net.URI u;
            public Uri(String url){u=java.net.URI.create(url);}
            public String getScheme(){return u.getScheme();}
            public String getEncodedAuthority(){return u.getRawAuthority();}
            public String getEncodedPath(){return u.getRawPath();}
            public String getEncodedQuery(){return u.getRawQuery();}
            public String getEncodedFragment(){return u.getRawFragment();}
            public String toString(){return u.toString();}
        }''',
    'android.graphics.Bitmap':'public class Bitmap {}',
    'android.webkit.WebView':'public class WebView {}',
    'android.webkit.WebResourceRequest':'''
        import android.net.Uri;
        public class WebResourceRequest {
            String[] fields;
            public java.util.Map<String,String> getRequestHeaders(){return java.util.Map.of();}
            public WebResourceRequest(String line){fields=line.split(" ",3);}
            public String getMethod(){return fields[0];}
            public boolean isForMainFrame(){return fields[1].equals("main");}
            public Uri getUrl(){return new Uri(fields[2]);}
        }''',
    'android.webkit.WebResourceResponse':'''
        import java.util.Map;
        import java.io.InputStream;
        public record WebResourceResponse(String type,String encoding,int status,String reason,
                                          Map<String,String> headers,InputStream data) {}''',
    'android.webkit.WebViewClient':'''
        public class WebViewClient {
            public void onPageStarted(WebView v,String url,android.graphics.Bitmap icon){}
            public void onPageFinished(WebView v,String url){}
            public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return false;}
            public boolean shouldOverrideUrlLoading(WebView v,String url){return false;}
            public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){return null;}
        }''',
    'org.yhwh.surface.FeatureSurfaceProvider':'''
        public class FeatureSurfaceProvider {
            public static void navigation(Object v,String url,String home){}
            public static void documentReady(Object v){}
        }''',
    'org.rootenterprise.ancestral.Probe':r'''
        import java.io.*;
        import java.util.Base64;
        import android.content.res.AssetManager;
        import android.webkit.WebResourceRequest;
        public class Probe {
            static void route(LocalAssets client,boolean pass,String method,String url,String... fields) {
                var req=new WebResourceRequest(method+" "+url){
                    public java.util.Map<String,String> getRequestHeaders(){
                        return fields.length==2?java.util.Map.of(fields[0],fields[1]):java.util.Map.of();
                    }
                };
                if((client.shouldInterceptRequest(null,req)==null)!=pass||!client.shouldOverrideUrlLoading(null,req))
                    throw new AssertionError(method+" "+url);
            }
            static void creatorFilms(LocalAssets client){
                for(String film:new String[]{
                    "https://ld0.org/ancestral/tubes/v4/Chandelier-Yahweh.mp4",
                    "https://ld0.org/ancestral/tubes/v5/Chandelier-Yahweh-V2.mp4",
                    "https://ld0.org/ancestral/tubes/v12/Chandelier-Yahweh-V3.mp4",
                    "https://ld0.org/ancestral/tubes/v4/Take-Me-to-Church-Yahweh.mp4",
                    "https://ld0.org/ancestral/tubes/v5/Take-Me-to-Church-Yahweh-V2.mp4",
                    "https://ld0.org/ancestral/tubes/v12/Take-Me-to-Church-Yahweh-V3.mp4",
                    "https://ld0.org/ancestral/tubes/v6/Bound-2-Yahweh.mp4",
                    "https://ld0.org/ancestral/tubes/v7/Milk-and-Honey-Yahweh.mp4",
                    "https://ld0.org/ancestral/tubes/v15/Milk-and-Honey-Yahweh-V2.mp4",
                    "https://ld0.org/ancestral/tubes/v19/Milk-and-Honey-Yahweh-V3.mp4",
                    "https://ld0.org/ancestral/tubes/v20/Milk-and-Honey-Yahweh-V4.mp4",
                    "https://ld0.org/ancestral/tubes/v7/100-Years-Yahweh.mp4",
                    "https://ld0.org/ancestral/tubes/v15/100-Years-Yahweh-V2.mp4",
                    "https://ld0.org/ancestral/tubes/v8/Elastic-Heart-Yahweh.mp4",
                    "https://ld0.org/ancestral/tubes/v11/Elastic-Heart-YHWH-Abraham-V2.mp4",
                    "https://ld0.org/ancestral/tubes/v9/From-Gods-Perspective-YHWH.mp4",
                    "https://ld0.org/ancestral/tubes/v14/My-Eyes.mp4",
                    "https://ld0.org/ancestral/tubes/v18/My-Eyes-V2.mp4",
                    "https://ld0.org/ancestral/tubes/v10/I-Drink-Your-Milkshake-YHWH.mp4",
                    "https://ld0.org/ancestral/tubes/v16/I-Drink-Your-Milkshake-YHWH-V2.mp4"}){
                    route(client,true,"GET sub",film,"Range","bytes=0-1");
                    route(client,true,"HEAD sub",film);
                    route(client,true,"OPTIONS sub",film,"Access-Control-Request-Method","GET");
                    route(client,false,"GET main",film);
                    route(client,false,"POST sub",film);
                    for(String bad:new String[]{film+"?x",film+"#x",film+".html",film.replace("https:","http:"),
                            film.replace("ld0.org","ld0.org.invalid"),film.replace("/tubes/","/other/")})
                        route(client,false,"GET sub",bad);
                }
            }
            static void whatFiles(LocalAssets client){
                String path="https://thedynamiclinker.com/yhwh/ios/ancestral/api/what-files/",url=path+"a".repeat(64);
                String type="application/octet-stream",preflight="Access-Control-Request-Method";
                route(client,true,"GET sub",url,"Range","bytes=0-1");
                route(client,true,"HEAD sub",url);
                route(client,true,"OPTIONS sub",url,preflight,"GET");
                route(client,true,"OPTIONS sub",url+"/639",preflight,"PUT");
                for(int i=0;i<640;++i)route(client,true,"PUT sub",url+"/"+i,"content-type",type);
                for(String bad:new String[]{"","/","/-1","/00","/640","/6400","/0?x","/0#x","%2F1"})
                    route(client,false,"PUT sub",url+bad,"Content-Type",type);
                for(String bad:new String[]{url+"/0",url+"?x",url+"#x",url+"a",url.substring(0,url.length()-1),
                         url.replace("https:","http:"),url.replace(".com/",".com.evil/"),path+"A".repeat(64)})
                    route(client,false,"GET sub",bad);
                route(client,false,"PUT sub",url+"/0","Content-Type","text/html");
                route(client,false,"GET sub",url,"COOKIE","test");
                route(client,false,"GET sub",url,"authorization","test");
                route(client,false,"GET main",url);
                route(client,false,"OPTIONS sub",url,preflight,"PUT");
                route(client,false,"POST sub",url);
            }
            public static void main(String[] args) throws IOException {
                var files=new AssetManager();
                var client=new LocalAssets(files);
                whatFiles(client);
                creatorFilms(client);
                var in=new BufferedReader(new InputStreamReader(System.in));
                System.out.println(LocalAssets.HOME);
                for(String line;(line=in.readLine())!=null;){
                    files.opened=false;
                    var result=client.shouldInterceptRequest(null,new WebResourceRequest(line));
                    try(var body=result.data()){
                        System.out.println(result.status()+" "+result.type()+" "+result.encoding()+" "+files.opened);
                        if(result.headers()!=null)result.headers().forEach((k,v)->System.out.println(k+": "+v));
                        System.out.println();
                        System.out.println(Base64.getEncoder().encodeToString(body.readAllBytes()));
                    }
                }
            }
        }'''
}

def compile_assets(folder):
    files=[SOURCE]
    for cls,implementation in STUBS.items():
        package,name=cls.rsplit('.',1)
        path=folder/(name+'.java')
        path.write_text(f'package {package};\n{implementation}\n')
        files.append(path)
    subprocess.run(['java','-m','jdk.compiler/com.sun.tools.javac.Main','-d',folder,*files],check=True)
    return subprocess.Popen(['java','-cp',folder,'-Dassets='+str(MAIN/'assets'),
                             'org.rootenterprise.ancestral.Probe'],
                            stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)

def test(client,browser):
    home=client.stdout.readline().strip()
    assert home.startswith('https://') and home.endswith('/index.html')
    origin=home.removesuffix('/index.html')
    def asset(url,method='GET',main=False):
        client.stdin.write(f"{method} {'main' if main else 'sub'} {url}\n")
        client.stdin.flush()
        status,mime,encoding,opened=client.stdout.readline().split()
        headers={}
        while line:=client.stdout.readline().strip():
            key,value=line.split(': ',1)
            headers[key]=value
        body=base64.b64decode(client.stdout.readline())
        headers['Content-Type']=mime+('' if encoding=='null' else '; charset='+encoding)
        return int(status),headers,body,opened=='true'

    # Send the encoded paths directly, before Chromium can normalize them.
    font=origin+'/'+FONT
    for path in ('/fonts/../index.html','/fonts/%2e%2e/index.html','/fonts/..%2Findex.html',
                 '/fonts/%2e%2e%2fJersey10-Regular.ttf','/'+FONT+'?query','/'+FONT+'#frag'):
        status,_,_,opened=asset(origin+path)
        assert status==404 and not opened,path
    for url,method,main in [(font,'POST',False),(font,'GET',True),('https://example.invalid/'+FONT,'GET',False)]:
        status,_,_,opened=asset(url,method,main)
        assert status==404 and not opened,(url,method,main)

    page=browser.new_page(is_mobile=True,has_touch=True,viewport={'width':390,'height':844})
    page.add_init_script("""
        localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.jason');
        window.PorchNative={request:id=>queueMicrotask(()=>porchResult(id,503,{}))};
        window.AncestralNative={
            load:()=>JSON.stringify({version:1,profile:{name:'Jason',id:'jason',sex:'Male'},members:[],projects:[]}),
            save:()=>true
        };
    """)
    errors=[]
    fonts=[]
    def intercept(route):
        req=route.request
        status,headers,body,_=asset(req.url,req.method,req.is_navigation_request())
        if status!=200:errors.append((req.url,status))
        if req.resource_type=='font':fonts.append((req.url,headers,body))
        route.fulfill(status=status,headers=headers,body=body)
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('requestfailed',lambda req:errors.append((req.url,req.failure)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.context.route('**/*',intercept)
    page.context.set_offline(True)
    page.goto(home)
    assert page.url==home and not page.evaluate('navigator.onLine')
    assert not errors,errors[:3]
    page.locator('#farm-telephone').tap()
    page.locator('[data-shortcut=contacts]').tap()
    assert page.locator('#modal-title').inner_text()=='Contacts'
    page.evaluate('document.fonts.ready.then(()=>true)')
    assert not errors,errors[:3]
    assert any(url==font and h['Content-Type']=='font/ttf' and h.get('X-Content-Type-Options')=='nosniff'
               and data==(MAIN/'assets'/FONT).read_bytes() for url,h,data in fonts)
    for name in ('Ancestral-Han','Ancestral-Telugu'):
        path='fonts/'+name+'.woff'
        assert any(url==origin+'/'+path and h['Content-Type']=='font/woff'
                   and data==(MAIN/'assets'/path).read_bytes() for url,h,data in fonts)
    # document.fonts.check also succeeds for non-existent family names.
    # Inspect the actual glyph runs instead of trusting the CSS declaration.
    cdp=page.context.new_cdp_session(page)
    cdp.send('DOM.enable')
    cdp.send('CSS.enable')
    doc=cdp.send('DOM.getDocument')['root']['nodeId']
    for selector in ('.farm-era','#modal-title','[data-choice=saved-list]'):
        node=cdp.send('DOM.querySelector',{'nodeId':doc,'selector':selector})['nodeId']
        runs=cdp.send('CSS.getPlatformFontsForNode',{'nodeId':node})['fonts']
        assert any(run['isCustomFont'] and run['glyphCount']>0 and 'Jersey' in run['familyName']
                   for run in runs),(selector,runs)
    for width,height in [(320,568),(844,390)]:
        page.set_viewport_size({'width':width,'height':height})
        assert page.locator('#modal').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        for key in ('saved-list','import'):
            button=page.locator(f'[data-choice={key}]')
            assert button.is_visible() and button.bounding_box()['height']>=40
    assert not errors,errors[:3]
    page.context.close()

if __name__=='__main__':
    with TemporaryDirectory() as work,compile_assets(Path(work)) as client,sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            test(client,browser)
    print('LocalAssets traversal checks, offline font loading and rendered Contacts glyphs passed.')
