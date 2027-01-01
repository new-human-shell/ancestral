"""Exercise the real What? composer against local upload/stream fixtures."""
from pathlib import Path
import os
import subprocess
import tempfile
from playwright.sync_api import expect, sync_playwright

assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
base='https://thedynamiclinker.com/yhwh/ios/ancestral/api/what-files/'


def run(browser,folder):
    movie=folder/'clip.mp4'
    subprocess.run(['ffmpeg','-loglevel','error','-f','lavfi','-i','testsrc2=size=320x180:rate=8:duration=3',
                    '-c:v','libx264','-threads','1','-movflags','faststart',str(movie)],check=True)
    content=movie.read_bytes()
    selected=folder/'test.mp4'
    with selected.open('wb') as f:
        f.truncate(8*1024**2+73)
    doc=folder/'notes.txt'
    doc.write_text('This is a document.')
    # Exercise the shipped composer, transfer code, styles and CSP in
    # isolation. No player login, real family, or live uploads are needed.
    p=browser.new_page(viewport={'width':360,'height':720},is_mobile=True,has_touch=True)
    errors=[]
    p.on('pageerror',lambda error:errors.append(str(error)))
    origin='https://ancestral.invalid/'
    index=(assets/'index.html').read_text()
    rules=next(line for line in index.splitlines() if 'Content-Security-Policy' in line)
    assert index.index('src="farm-what-files.js"')<index.index('src="farm-what.js"')
    def fixture(route):
        path=route.request.url[len(origin):]
        if path in ['farm-what.css','farm-what-files.js','farm-what.js']:
            route.fulfill(path=assets/path)
        elif not path:
            route.fulfill(content_type='text/html',body=f'''<!doctype html><meta charset="utf-8">{rules}
                <meta name="viewport" content="width=device-width,initial-scale=1">
                <link rel="stylesheet" href="farm-what.css">
                <body class="farm-active"><dialog id="modal" data-kind="life-what"></dialog>
                <script src="farm-what-files.js"></script><script src="farm-what.js"></script>''')
        else:
            route.abort()
    p.route(origin+'**',fixture)
    p.add_init_script("""
        window.FarmLife={names:{}};
        window.FarmGrug={words:x=>x};
        window.FarmTogether={};
        window.FarmNavigation={onBack:()=>{}};
        window.esc=s=>s;
        window.FarmPage={show(title,html){
          modal.innerHTML='<button class="game-return">Back</button>'+html;
          modal.querySelector('button').onclick=()=>modal.close();
          if(!modal.open)modal.showModal();
          return modal;
        }};
    """)
    p.goto(origin)
    p.set_default_timeout(8000)
    ranges=[]

    def stream(route):
        request=route.request
        assert request.url==base+'b'*64 and request.method=='GET'
        headers={'Access-Control-Allow-Origin':'*','Accept-Ranges':'bytes','Content-Type':'video/mp4'}
        r=request.headers.get('range')
        assert 'cookie' not in request.headers
        ranges.append(r)
        if r:
            start,end=r.removeprefix('bytes=').split('-')
            start,end=int(start),int(end) if end else len(content)-1
            headers['Content-Range']=f'bytes {start}-{end}/{len(content)}'
            route.fulfill(status=206,headers=headers,body=content[start:end+1])
        else:
            route.fulfill(status=200,headers=headers,body=content)
    p.route(base+'**',stream)
    ev=p.evaluate
    ev("""([base,bytes])=>{
      window.admin=true;window.opens=[];window.calls=[];window.parts=[];
      window.PorchNative={openWhatLink:url=>opens.push(url)};
      const room='chat',ids=['self','peer'],now=Date.now();
      const messages=['movie','file'].map((media,i)=>({
        id:i+1,media,room,sender:'peer',at:now,seen:true,body:'Look',fileSize:i?9:bytes,
        fileName:i?'sample.txt':'clip.mp4'
      }));
      FarmTogether.familyCacheId=()=>'demo';
      FarmTogether.what=async(op,q={})=>{
        calls.push({op,...q});
        if(op==='what-list')return {self:'self',people:[{id:'peer',name:'Mei',role:'mei'}],pending:[],
          maxAttachmentBytes:admin?5*1024**3:undefined,
          threads:[{id:room,ids,preview:'Look',sender:'peer',unread:0,at:now}]};
        if(op==='what-thread')return {room,ids,typing:[],messages,more:false};
        if(op==='what-upload')return {token:'a'.repeat(64),partSize:8*1024**2,parts:Math.ceil(q.size/(8*1024**2))};
        if(op==='what-cancel')return {cancelled:true};
        if(op==='what-send'){
          if(window.loseReply){window.loseReply=false;throw Error('Lost response.');}
          return {room,id:3};
        }
        if(op==='what-download')return {token:(q.message===1?'b':'c').repeat(64),
          name:q.message===1?'clip.mp4':'sample.txt',size:q.message===1?bytes:9};
        throw Error(op);
      };
      window.by=op=>calls.filter(r=>r.op==='what-'+op);
      const original=window.fetch;
      window.fetch=async(url,o)=>{
        if(typeof url!=='string'||!url.startsWith(base))return original(url,o);
        const part=Number(url.split('/').at(-1));
        if(url!==base+'a'.repeat(64)+'/'+part||!(o.body instanceof Blob)||o.method!=='PUT'||
          o.headers['Content-Type']!=='application/octet-stream'||o.credentials!=='omit'||
          o.referrerPolicy!=='no-referrer'||o.redirect!=='error')throw Error('Invalid upload');
        parts.push([part,o.body.size]);
        if(part===639)window.lastByte=new Uint8Array(await o.body.slice(-1).arrayBuffer())[0];
        if(window.slow)return new Promise((_,reject)=>o.signal.addEventListener('abort',()=>reject(Error('stop'))));
        if(part===1&&window.failPart){window.failPart=false;return new Response(null,{status:503});}
        return Response.json({part});
      };
      FarmWhat.open();
    }""",[base,len(content)])
    p.tap('.wt-open')
    file=p.locator('.wt-compose [type=file]')
    expect(file).to_have_attribute('accept','*/*')
    assert p.locator('#modal[open] #wt .wt-compose input[type=file][accept="*/*"]').count()==1
    assert ev("""()=>{
      const size=5*1024**3;
      if(!FarmWhatFiles.asFile({size,type:'video/mp4'},size))return false;
      try{FarmWhatFiles.asFile({size:size+1,type:'video/mp4'},size);return false;}
      catch(e){return e.message.includes('5 GiB');}
    }""")
    assert ev('by("download").length===0 && by("media").length===0')
    file.set_input_files(selected)
    expect(p.locator('.wt-quote')).to_contain_text('test.mp4')
    assert ev('!parts.length && !by("upload").length')
    p.fill('.wt-compose textarea','Watch this')
    ev("window.failPart=true;window.loseReply=true")
    p.tap('#wt-send')
    expect(p.locator('.wt-warn')).to_contain_text('resume')
    assert ev('!by("send").length && parts.length===2')
    p.tap('#wt-send')
    expect(p.locator('.wt-warn')).to_contain_text('Lost response')
    p.tap('#wt-send')
    expect(p.locator('#wt-send')).to_be_enabled()
    expect(p.locator('.wt-quote')).to_be_hidden()
    assert ev('parts')==[[0,8*1024**2],[1,73],[1,73]]
    assert ev("""by('upload').length===2&&by('send').length===2&&
      new Set([...by('upload'),...by('send')].map(q=>q.nonce)).size===1&&
      by('send').every(q=>!('media' in q)&&q.upload==='a'.repeat(64)&&q.body==='Watch this')""")
    ev("window.slow=true")
    file.set_input_files(doc)
    p.tap('#wt-send')
    expect(p.locator('.wt-transfer span')).to_have_text('0%')
    assert ev('parts.length')==4
    expect(p.locator('.wt-transfer')).to_be_visible()
    p.tap('#wt-cancel-upload')
    expect(p.locator('.wt-warn')).to_contain_text('canceled')
    assert ev('by("cancel").length===1 && by("cancel")[0].upload==="a".repeat(64)&&by("send").length===2')
    ev("window.slow=false")
    p.tap('#wt-send')
    expect(p.locator('#wt-send')).to_be_enabled()
    expect(p.locator('.wt-quote')).to_be_hidden()
    assert ev("by('send').at(-1).body==='notes.txt' && by('upload').at(-1).nonce!==by('upload').at(-2).nonce")
    # Exercise a real File and the + button. A sparse file keeps the test
    # small while the final byte catches truncation at the 32-bit boundary.
    boundary=folder/'large.mp4'
    with boundary.open('wb') as f:
        f.seek(5*1024**3-1)
        f.write(b'Z')
    ev('parts.length=0')
    sends=ev('by("send").length')
    with p.expect_file_chooser() as chooser:
        p.tap('#wt-photo')
    chooser.value.set_files(boundary)
    expect(p.locator('.wt-quote')).to_contain_text('large.mp4 · 5 GiB')
    p.tap('#wt-send')
    expect(p.locator('#wt-send')).to_be_enabled(timeout=15000)
    expect(p.locator('.wt-quote')).to_be_hidden()
    assert ev('parts.length===640 && parts.every(([i,n],j)=>i===j && n===8*1024**2)')
    assert ev('lastByte')==ord('Z') and ev('by("send").length')==sends+1
    p.tap('.game-return')
    ev('window.admin=false;FarmWhat.open()')
    p.tap('.wt-open')
    expect(file).to_have_attribute('accept','image/*,video/mp4,video/webm,video/quicktime')
    assert not ranges
    p.tap('[data-kind=file] button')
    assert ev('opens')==[base+'c'*64]
    p.tap('[data-kind=movie] button')
    player=p.locator('[data-kind=movie] video')
    expect(player).to_have_js_property('readyState',4)
    expect(player).to_have_js_property('paused',False)
    assert any(r and r.startswith('bytes=') for r in ranges)
    assert ev("""()=>{
        window.clip=document.querySelector('[data-kind=movie] video');
        return clip.controls&&clip.crossOrigin==='anonymous'&&by('download').length===2&&!by('media').length;
    }""")
    p.tap('.game-return')
    assert ev("clip.paused&&!clip.getAttribute('src')")
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium')) as browser:
            run(browser,Path(tmp))
    print('PASS What? 5 GiB limit, sliced uploads, retry, cancellation, downloads and video ranges')
