"""Run the shared player offline with real media and a stand-in for the two native URL handlers."""
from pathlib import Path
import os
import runpy
import subprocess
import tempfile
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
assets = Path(__file__).resolve().parents[1]/'app/src/main/assets'
origin = 'https://appassets.androidplatform.net'


def run(browser, folder):
    p, errors = farm['household'](browser, 14, 0)
    p.set_default_timeout(6500)
    p.clock.resume()
    seen = []

    def route(r):
        url = r.request.url
        path = urlparse(url).path.lstrip('/')
        if not url.startswith(origin+'/'):
            if 'youtube' in url:
                errors.append(url)
            return r.abort()
        if path.startswith('tube-movies/'):
            seen.append(path)
            if 'badbad' in path:
                return r.fulfill(status=404,body='')
            fmt=Path(path).suffix
            data=(folder/('media'+fmt)).read_bytes()
            mime='video/mp4' if fmt=='.mp4' else 'audio/mpeg'
            headers={'Accept-Ranges':'bytes','Cache-Control':'no-store'}
            span=r.request.headers.get('range')
            if span:
                a,b=span.removeprefix('bytes=').split('-')
                start,end=int(a),int(b) if b else len(data)-1
                headers['Content-Range']=f'bytes {start}-{end}/{len(data)}'
                data=data[start:end+1]
            return r.fulfill(status=206 if span else 200,headers=headers,content_type=mime,body=data)
        file = (assets/path).resolve()
        if assets in file.parents and file.is_file():
            return r.fulfill(path=file)
        r.abort()

    p.route('**/*', route)
    p.goto(origin+'/index.html',timeout=45000)
    p.context.set_offline(True)
    p.evaluate("""()=>{
      window.started=[];window.stops=0;window.released=[];window.played=[];
      window.copies=[];window.late=null;window.hold='';
      window.AncestralGPT={
        playRecord:(...args)=>started.push(args),stopRecord:()=>stops++,recordFrame:()=>{},openRecord:()=>{}
      };
      window.handoffs=[];
      window.TubeFiles={request(raw){
        const {op,id,key,source,url}=JSON.parse(raw);
        if(op.startsWith('soundtrack')){handoffs.push(JSON.parse(raw));return;}
        function reply(data){
          const send=()=>window.dispatchEvent(new CustomEvent('tubes-reply',{detail:{id,...data}}));
          if(hold===op){window.late=send;window.hold='';}
          else queueMicrotask(send);
        }
        if(op==='movies'||op==='inventory')return reply({movies:copies});
        if(op==='play'){
          played.push(key);
          const name=copies.find(f=>f.key===key).name;
          const handle=key==='bad'?'badbad00-0000-4000-8000-000000000000':crypto.randomUUID();
          return reply({url:'/tube-movies/'+handle+name.slice(-4).toLowerCase()});
        }
        if(op==='release'){released.push(url);return reply({released:true});}
        if(op==='removeTubeDownload'){
          const index=copies.findIndex(f=>f.key===key&&f.source===source&&f.removable);
          if(index<0)return reply({error:'Choose a saved file.'});
          copies.splice(index,1);
          return reply({removed:true});
        }
        reply({state:{busy:false}});
      }};
      FarmLife.open('phone');
    }""")
    ev=p.evaluate
    p.tap('[data-app=score]')
    assert not errors,errors
    def select(key='dawkins'):
        p.tap('[data-choice=record-el-'+key+']')
    def snap(name):
        if os.getenv('TUBES_SHOTS'):
            p.screenshot(path=Path(os.environ['TUBES_SHOTS'])/(name+'.png'))
    def playing(kind):
        p.wait_for_function("""kind=>{
          const el=document.querySelector('.mix-stage '+kind);
          return el&&!el.paused&&el.readyState>=2&&el.currentTime>0
        }""",arg=kind)
        assert not p.locator('.mix-stage iframe').count() and not errors,errors

    video=p.locator('.tube-local video')
    def arrows(visible):
        assert p.locator('.mix-playing .tube-save').is_visible()==visible
        assert p.locator('.mix-cue[aria-current=true] + .tube-save').is_visible()==visible
    touch=p.context.new_cdp_session(p)
    def swipes():
        # Stay between the top buttons and the transport when both are visible.
        box=video.bounding_box()
        def swipe(side, start, end):
            x=box['x']+side*box['width']
            for kind,y in [('touchStart',start),('touchMove',(start+end)/2),('touchMove',end)]:
                touch.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[
                    dict(x=x,y=box['y']+y*box['height'])]))
            # Lift at rest. Chromium suppresses the next tap after a fling.
            p.wait_for_timeout(100)
            touch.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        def levels():
            return video.evaluate("""v=>[Number(getComputedStyle(v).filter
                .match(/brightness\\(([.0-9]+)\\)/)?.[1]??1),window.movieGain?.gain.value??v.volume]""")
        for i,side in enumerate((.25,.75)):
            before=levels()
            swipe(side,.35,.6)
            low=levels()
            assert low[i]<before[i] and low[1-i]==before[1-i],(before,low)
            swipe(side,.6,.35)
            assert levels()[i]>low[i] and video.evaluate('v=>v.paused')

    # A download completed while the embed was open. Reselect the same track.
    select()
    p.wait_for_function('()=>started.length===1')
    assert ev('started.pop()')==['tH2w6Oxx0kQ',0]
    arrows(True)
    # Some WebViews publish dimensions after the duration is available.
    ev("""document.addEventListener('loadedmetadata',e=>{
      const video=e.target;
      Object.defineProperty(video,'videoWidth',{configurable:true,value:0});
      window.delayedSize=video instanceof HTMLVideoElement;
      video.addEventListener('loadeddata',()=>delete video.videoWidth,{once:true});
    },{capture:true,once:true})""")
    ev("""window.copies=[{name:'Kansas - Dust in the Wind.MP3',key:'sound'},
                         {name:'kansas-dust-in-the-wind.mp4',key:'video'}]""")
    select()
    playing('video')
    arrows(False)
    assert ev("delayedSize && stops===1&&played.join()==='video'&&!started.length")
    assert not p.locator('.tube-local :is(canvas,[data-movie=pixels])').count()
    snap('before')
    p.tap('[data-movie=toggle]')
    p.locator('.tube-local .movie-strip input').fill('5')
    for key,label,seconds in [('forward','Forward five seconds',10),('rewind','Back five seconds',5)]:
        button=p.locator('[data-movie='+key+']')
        assert button.get_attribute('aria-label')==button.get_attribute('title')==label
        expect(button.locator('svg')).to_be_visible()
        button.tap()
        assert abs(video.evaluate('v=>v.currentTime')-seconds)<.2
    swipes()
    video.evaluate('v=>{window.firstDecoder=v;window.firstURL=v.currentSrc}')
    def layout(w,h,full):
        expect(p.locator('.tube-local .reel-theater')).to_have_count(int(full))
        assert video.evaluate("""v=>v===firstDecoder&&v.currentSrc===firstURL&&v.paused&&
          Math.abs(v.currentTime-5)<.2&&played.length===1&&!released.length"""),(w,h,full)
        assert ev("""full=>{
          const find=s=>document.querySelector(s),box=s=>find(s).getBoundingClientRect();
          const v=box('.tube-local video'),stage=box('.mix-stage');
          const inside=(r,b)=>r.left>=b.left-1&&r.top>=b.top-1&&r.right<=b.right+1&&r.bottom<=b.bottom+1;
          const viewport={top:0,left:0,right:innerWidth,bottom:innerHeight};
          const hit=el=>{
            const r=el.getBoundingClientRect();
            return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
          };
          const strip=find('.movie-strip'),buttons=[...strip.querySelectorAll('button')];
          if(!inside(v,viewport)||!inside(strip.getBoundingClientRect(),v)||
             !hit(strip.querySelector('input'))||!buttons.every(b=>{
               const r=b.getBoundingClientRect();
               return r.width>=32&&r.height>=36&&inside(r,v)&&hit(b);
             }))return false;
          if(full)return inside(viewport,v);
          const list=find('.mix-list'),r=list.getBoundingClientRect();
          const before=list.scrollTop;
          list.scrollTop=before>0?0:list.scrollHeight;
          const moved=list.scrollTop!==before&&box('.mix-stage').top===stage.top;
          list.scrollTop=before;
          return inside(stage,v)&&inside(v,stage)&&moved&&r.height>50&&
            (innerWidth>innerHeight?r.left>=stage.right:r.top>=stage.bottom)&&
            ['.mix-playing h3','.mix-playing p','.mix-playing a','.mix-stop'].every(s=>
              inside(box(s),viewport)&&hit(find(s)))&&modal.scrollWidth<=modal.clientWidth+1;
        }""",full),(w,h,full)
        snap(('full-' if full else 'local-')+str(w))

    # Shrink to browse in landscape, then turn again. Automatic expansion is
    # temporary and must preserve both the decoder and the paused position.
    p.set_viewport_size(dict(width=320,height=568))
    layout(320,568,False)
    p.tap('[data-movie=volume]')
    p.locator('.movie-volume input').fill('40')
    assert video.evaluate('v=>Math.abs(v.volume-.4)<.01')
    p.tap('[data-movie=mute]')
    assert video.evaluate('v=>v.muted')
    p.tap('[data-movie=reset]')
    assert video.evaluate('v=>!v.muted&&v.volume===1')
    p.tap('[data-movie=volume]')
    expect(p.locator('.movie-volume')).to_be_hidden()
    for w,h in [(740,340),(768,354),(915,412)]:
        p.set_viewport_size(dict(width=w,height=h))
        layout(w,h,True)
        p.tap('[data-movie=size]')
        layout(w,h,False)
        p.set_viewport_size(dict(width=390,height=844))
        layout(390,844,False)
    p.set_viewport_size(dict(width=740,height=390))
    layout(740,390,True)
    p.set_viewport_size(dict(width=390,height=844))
    layout(390,844,False)
    p.tap('[data-movie=size]')
    assert p.locator('.reel-theater').is_visible()
    swipes()
    snap('expanded')
    # Simulate a phone whose volume property is read-only. Observe the gain
    # connected to this movie, independent of the game's other audio.
    video.evaluate("""v=>{
      Object.defineProperty(v,'volume',{get:()=>1,set(){}});
      const connect=MediaElementAudioSourceNode.prototype.connect;
      MediaElementAudioSourceNode.prototype.connect=function(node){
        if(this.mediaElement===v)window.movieGain=node;
        return connect.call(this,node);
      };
    }""")
    swipes()
    ev('handleBack()')
    assert not p.locator('.reel-theater').count()
    ev("copies.pop()")
    select()
    playing('audio')
    arrows(False)
    assert ev("movieGain.context.state==='closed'")
    p.wait_for_selector('.tube-art[data-art]')
    assert ev("!started.length&&released.length===1&&played.at(-1)==='sound'")
    snap('audio')
    # Broken MP4 falls through to MP3. Failed audio falls through to the embed.
    ev("copies.push({name:'renamed.mp4',source:'tH2w6Oxx0kQ',key:'bad'})")
    select()
    playing('audio')
    assert ev("!started.length&&played.slice(-2).join()==='bad,sound'")
    ev("copies=[{name:'kansas-dust-in-the-wind.mp3',key:'bad'}]")
    select()
    p.wait_for_function('()=>started.length===1')
    assert ev("released.length===5&&started.pop()[0]==='tH2w6Oxx0kQ'")
    arrows(True)
    # A stale file handle and a late lookup must not replace the next player.
    ev("window.hold='play';copies=[{key:'other',name:'other.mp4',source:'tH2w6Oxx0kQ'}]")
    select()
    p.wait_for_function('()=>!!late')
    select('nietzsche')
    ev("late();window.late=null")
    p.wait_for_function('()=>released.length===6')
    assert ev("started.length===1&&started.pop()[0]==='GXFSK0ogeg4'")
    ev("window.hold='movies'")
    select()
    p.tap('.mix-stop')
    ev('late()')
    assert ev('!started.length&&played.length===6')
    # A second song has a catalog cue point, including on local playback.
    ev("copies=[{name:'My copy.mp4',key:'custom',source:'NieC8KA0EvI'}]")
    select('exodus')
    playing('video')
    p.wait_for_function("()=>document.querySelector('.tube-local video').currentTime>=140")
    p.tap('.mix-stop')
    assert ev('released.length===7&&!started.length&&!document.querySelector(".tube-local")')
    ev("copies=[{name:'Saved copy.mp4',key:'direct',source:'astounding'}]")
    select('spread-sheet-music')
    playing('video')
    arrows(False)
    assert ev("!started.length&&played.at(-1)==='direct'")

    dock=p.locator('#mediaDock')
    def anchored():
        expect(p.locator('#farm-game > .farm-head > .farm-brand + #mediaDock')).to_have_count(1)
        assert not p.locator('dialog #mediaDock,#farm-return #mediaDock').count()
    def control(name):
        p.tap('[data-dock='+name+']')

    # Even a direct video can be minimized once a local copy exists.
    ev('handleBack()')
    expect(dock).to_be_visible()
    # Back still ends streams. Only a playing local copy can become the soundtrack.
    stops=ev('stops')
    select()
    p.wait_for_function('()=>started.length===1')
    ev('handleBack()')
    assert ev('stops')==stops+1 and dock.is_hidden()
    p.tap('[data-choice=score-toggle]')
    p.wait_for_function('()=>FarmScore.inspect().track')
    ev("copies=[{name:'kansas-dust-in-the-wind.mp3',key:'sound'}]")
    select()
    playing('audio')
    ev("""()=>{
      window.song=document.querySelector('.tube-local audio');
      window.handlePath=new URL(song.src).pathname;
      window.atBack=song.currentTime;
    }""")
    ev('handleBack()')
    expect(dock).to_be_visible()
    p.tap('.game-return')
    assert ev("modal.dataset.kind==='life-phone'")
    anchored()
    ev('FarmUpdates.open()')
    assert ev("modal.dataset.kind==='life-updates'")
    anchored()
    p.tap('#modal .close')
    p.wait_for_function('()=>!modal.open && !song.paused && song.currentTime>atBack+.2')
    assert ev('!released.includes(handlePath) && song.isConnected && !FarmScore.inspect().track')
    # Native lifecycle handoff of the same top-bar song. Ignore stale
    # replies and the WebView's auto-pause while the phone owns the audio.
    ev("""()=>{
      window.packet=handoffs.at(-1);
      if(!packet.playing||packet.url!==handlePath)throw Error('Missing local snapshot');
      window.signalTrack=(name,values={})=>dispatchEvent(new CustomEvent('soundtrack-'+name,{detail:{...packet,...values}}));
      signalTrack('pause');
    }""")
    p.wait_for_timeout(160)
    assert ev('song.paused && handoffs.at(-1)===packet')
    ev("signalTrack('state',{token:'old',position:15,playing:true})")
    assert ev('song.paused && song.currentTime<15')
    ev("signalTrack('state',{position:7,playing:false})")
    assert ev('song.paused && Math.abs(song.currentTime-7)<.1')
    control('toggle')
    p.wait_for_function('()=>!song.paused && song.currentTime>7.1 && handoffs.at(-1).playing')
    ev("signalTrack('pause');signalTrack('state',{position:10,playing:true})")
    p.wait_for_function('()=>!song.paused && song.currentTime>10.1')
    control('toggle')
    assert ev('song.paused')
    snap('dock')
    control('expand')
    for w,h in [(320,568),(360,780),(500,320),(540,320),(740,390),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        anchored()
        assert ev('''()=>{
          const rect=s=>document.querySelector(s).getBoundingClientRect();
          return rect('.farm-brand').right<=rect('#mediaDock').left &&
            rect('#mediaDock').right<=rect('#farm-chart').left;
        }'''),(w,h)
        assert p.locator('.farm-head button:visible').evaluate_all("""buttons=>buttons.every(button=>{
          const b=button.getBoundingClientRect();
          return b.left>=0 && b.right<=innerWidth+1 && b.top>=0 && b.bottom<=innerHeight+1 &&
            button.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2));
        })"""),(w,h)
        snap('controls-'+str(w))
    dock.locator('input[type=range]').fill('4')
    control('forward')
    assert ev('song.paused && Math.abs(song.currentTime-9)<.2')
    control('restore')
    assert ev("document.querySelector('#mediaView[open] audio')===song && song.paused")
    ev('handleBack()')
    expect(dock).to_be_visible()
    control('toggle')
    p.wait_for_function('()=>!song.paused && song.currentTime>9.2')
    control('expand')
    control('stop')
    expect(dock).to_be_hidden()
    assert ev("handoffs.at(-1).op==='soundtrackStop' && handoffs.at(-1).url===handlePath")
    assert ev('song.paused && released.filter(url=>url===handlePath).length===1')
    p.wait_for_function('()=>FarmScore.inspect().track')

    # Closing the whole phone directly must keep a downloaded video alive.
    # Its final frame releases the native file even with a different app open.
    p.tap('#farm-telephone')
    p.tap('[data-app=score]')
    ev("copies=[{name:'kansas-dust-in-the-wind.mp4',key:'video'}]")
    select()
    playing('video')
    video.evaluate('v=>{window.movie=v;window.moviePath=new URL(v.src).pathname}')
    p.tap('#modal .close')
    expect(dock).to_be_visible()
    p.tap('#farm-telephone')
    p.tap('[data-app=familyBook]')
    anchored()
    expect(dock).to_be_hidden()
    assert ev('!movie.paused && !released.includes(moviePath)')
    p.tap('#admin-back')
    p.tap('[data-app=videos]')
    assert ev("modal.dataset.kind==='life-videos' && !movie.paused && !released.includes(moviePath)")
    anchored()
    p.tap('#modal .close')
    control('expand')
    control('restore')
    assert ev("document.querySelector('#mediaView[open] video')===movie && !movie.paused")
    p.tap('#mediaView [data-movie=back]')
    anchored()
    expect(dock).to_be_visible()
    p.tap('#farm-telephone')
    p.tap('[data-app=videos]')
    anchored()
    ev('movie.currentTime=movie.duration-.2')
    expect(dock).to_be_hidden()
    assert ev("modal.dataset.kind==='life-videos' && released.filter(url=>url===moviePath).length===1")
    # A new selection replaces the minimized session, even when the
    # earlier copy is paused. Leaving an already paused full player stops it.
    p.tap('.game-return')
    p.tap('[data-app=score]')
    select()
    playing('video')
    video.evaluate('v=>{window.firstMovie=v;window.firstPath=new URL(v.src).pathname}')
    p.tap('.game-return')
    anchored()
    p.tap('#modal .close')
    control('toggle')
    assert ev('firstMovie.paused && !released.includes(firstPath)')
    p.tap('#farm-telephone')
    p.tap('[data-app=score]')
    ev("copies=[{name:'kansas-dust-in-the-wind.mp3',key:'sound'}]")
    select()
    playing('audio')
    assert dock.is_hidden() and ev('!firstMovie.isConnected && released.filter(url=>url===firstPath).length===1')
    ev('window.nextPath=new URL(document.querySelector(".tube-local audio").src).pathname')
    p.tap('[data-movie=toggle]')
    p.tap('.game-return')
    assert dock.is_hidden() and ev('released.filter(url=>url===nextPath).length===1')
    # Removing a playing MP3 releases its decoder and native handle, whether
    # the controls are still in Tubes or have moved to the game header.
    for minimized in (False,True):
        ev("copies=[{name:'Kansas.mp3',source:'tH2w6Oxx0kQ',key:'sound',removable:true}]")
        select()
        playing('audio')
        ev('window.activeSong=document.querySelector(".mix-stage audio");window.songUrl=new URL(activeSong.src).pathname')
        if minimized:
            ev('handleBack()')
            anchored()
        p.locator('[data-choice=record-el-dawkins]').click(delay=650)
        p.tap('.tube-manage .tube-remove')
        p.wait_for_function('()=>!copies.length && !activeSong.isConnected && activeSong.paused')
        assert ev('released.filter(url=>url===songUrl).length===1')
        expect(dock).to_have_count(0)
        expect(p.locator('[data-choice=record-el-dawkins]')).to_be_visible()
    assert seen and not errors, errors
    p.close()


if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        folder=Path(tmp)
        for source,opts,name in [
            ('testsrc2=size=160x90:rate=4:duration=150',['-f','lavfi','-i','sine=frequency=440:duration=150',
                '-c:a','aac','-c:v','libx264','-threads','1','-g','4','-movflags','faststart'],'media.mp4'),
            ('sine=frequency=275:duration=20',['-c:a','libmp3lame'],'media.mp3')]:
            subprocess.run(['ffmpeg','-loglevel','error','-f','lavfi','-i',source,*opts,str(folder/name)],check=True)
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium')) as browser:
            run(browser,folder)
    print('PASS Tubes offline MP4/MP3 playback, restart, cue, seeks, swipes, volume, rotation, split layout, fallback, late replies and mini player')
