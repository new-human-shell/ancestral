"""Exercise real voice and video bubbles in a local What? conversation."""
from base64 import b64encode
from pathlib import Path
import os
import runpy
import subprocess
import tempfile
from playwright.sync_api import expect, sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser,folder):
    def generate(filename,source,*options):
        path=folder/filename
        subprocess.run(['ffmpeg','-loglevel','error','-f','lavfi','-i',source,*options,str(path)],check=True)
        return path
    # Live WebM has no duration header, like a note from MediaRecorder.
    note=generate('note.webm','sine=frequency=330:duration=7','-c:a','libopus','-b:a','24k','-live','1')
    movie=generate('clip.mp4','testsrc2=size=320x180:rate=8:duration=5','-c:v','libx264','-threads','1')
    poster=generate('still.jpg','testsrc2=size=320x180','-frames:v','1')
    def data(file,kind):
        return 'data:'+kind+';base64,'+b64encode(file.read_bytes()).decode()
    p,errors=farm['household'](browser,14,0)
    p.context.set_offline(True)
    p.clock.resume()
    p.set_default_timeout(6500)
    ev=p.evaluate
    ev("""([note,poster,movie])=>{
      const list=[{id:1,sender:'peer',media:'voice',body:'Voice note',at:Date.now(),seen:true},
        {id:2,sender:'self',media:'audio',body:'Listen to this',at:Date.now(),status:3},
        {id:3,sender:'peer',media:'video',body:'Video',at:Date.now(),seen:true}];
      const room='chat',ids=['self','peer'];
      window.mediaRequests=[];window.sent=[];
      FarmTogether.familyCacheId=()=>'test';
      FarmTogether.what=async (op,fields)=>{
        if(op==='what-list')return {self:'self',people:[{id:'peer',name:'Mei',role:'mei'}],pending:[],
          threads:[{id:room,ids,preview:'Video',sender:'peer',unread:0,at:Date.now()}]};
        if(op==='what-thread')return {room,ids,typing:[],messages:list,more:false};
        if(op==='what-media'){
          mediaRequests.push(fields);
          return {content:fields.message<=2?note:fields.preview?poster:movie};
        }
        if(op==='what-send'){
          sent.push(fields);
          const id=list.length+1;
          list.push({id,sender:'self',media:fields.media?'video':undefined,body:fields.body,status:1,at:Date.now()});
          return {room,id};
        }
        throw Error(op);
      };
      FarmWhat.open();
    }""",[data(note,'audio/webm'),data(poster,'image/jpeg'),data(movie,'video/mp4')])
    p.tap('.wt-open')
    seek=p.locator('[data-kind=voice] input')
    expect(seek).to_be_enabled()
    expect(p.locator('.wt-poster img')).to_be_visible()
    assert ev('mediaRequests.length===3 && mediaRequests.filter(m=>m.message===3).every(m=>m.preview)')
    assert not p.locator('.wt-media video').count()
    def snap(label):
        if os.getenv('WT_SHOTS'):
            p.screenshot(path=Path(os.environ['WT_SHOTS'])/(label+'.png'))
    for w,h in [(320,568),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        assert p.locator('.wt-log').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        assert seek.bounding_box()['width']>100
        snap('what-'+str(w))
    first=p.locator('[data-kind=voice] audio')
    p.tap('[data-kind=voice] .wt-play')
    p.wait_for_function("()=>document.querySelector('.wt-media audio').currentTime>.1")
    p.tap('[data-kind=voice] .wt-play')
    assert first.evaluate('v=>v.paused && !v.controls')
    r=seek.bounding_box()
    p.mouse.move(r['x']+2,r['y']+r['height']/2)
    p.mouse.down()
    p.mouse.move(r['x']+.7*r['width'],r['y']+r['height']/2,steps=6)
    assert first.evaluate('v=>v.currentTime>4.4 && v.currentTime<5.5')
    snap('what-seek')
    p.mouse.up()
    p.tap('[data-kind=voice] .wt-play')
    p.tap('[data-kind=audio] .wt-play')
    assert first.evaluate('v=>v.paused')
    assert p.locator('.wt-quote').is_hidden()
    p.tap('.wt-poster')
    p.wait_for_function("()=>document.querySelector('.wt-media video')?.currentTime>.2")
    assert ev("mediaRequests.length===4 && [...document.querySelectorAll('.wt-media audio')].every(a=>a.paused)")
    snap('what-playing')
    p.tap('.wt-media video')
    with p.expect_file_chooser() as picker:
        p.tap('#wt-photo')
    picker.value.set_files(movie)
    expect(p.locator('.wt-quote img')).to_be_visible()
    assert ev('sent.length===0')
    p.tap('#wt-send')
    expect(p.locator('.mine video')).to_be_visible()
    assert ev("""sent.length===1 && sent[0].body==='Video' && sent[0].media.startsWith('data:video/mp4;') &&
      sent[0].poster.startsWith('data:image/jpeg;') && sent[0].poster.length<=45000 &&
      !mediaRequests.some(m=>m.message===4)""")
    with p.expect_file_chooser() as picker:
        p.tap('#wt-photo')
    large=folder/'large.mp4'
    with large.open('wb') as f:
        f.truncate(8*1024*1024+1)
    picker.value.set_files(large)
    expect(p.locator('.wt-warn')).to_contain_text('8 MB')
    # Use sparse stand-ins. Only current Tubes downloads can offer a link, and
    # the user must choose it and then tap Send just like a typed message.
    files=p.locator('.wt-compose [type=file]')
    draft=p.locator('.wt-compose textarea')
    action=p.locator('.wt-warn button')
    def select(name,size):
        path=folder/name
        with path.open('wb') as f:
            f.truncate(size)
        files.set_input_files(path)
    for name,size in [('Chandelier-Yahweh.mp4',193535683),('private.mp4',50870485)]:
        select(name,size)
        expect(p.locator('.wt-warn')).to_contain_text('8 MB')
        expect(action).to_have_count(0)
    files.set_input_files(movie)
    expect(p.locator('.wt-quote img')).to_be_visible()
    for i,(song,name,size,selected) in enumerate([
        ('Chandelier','Chandelier-Yahweh.mp4',193535684,'Chandelier-Yahweh (1).mp4'),
        ('Take Me to Church','Take-Me-to-Church-Yahweh.mp4',50870485,'Take-Me-to-Church-Yahweh.mp4')
    ],1):
        caption='Watch this' if i==1 else ''
        draft.fill(caption)
        select(selected,size)
        expect(action).to_have_text('Use the Tubes link for '+song)
        expect(p.locator('.wt-quote')).to_be_hidden()
        expect(draft).to_have_value(caption)
        assert ev('sent.length')==i
        if i==1:
            draft.fill('x'*4096)
            action.tap()
            expect(draft).to_have_value('x'*4096)
            expect(p.locator('.wt-warn')).to_contain_text('Shorten')
            draft.fill(caption)
        action.tap()
        url='https://ld0.org/ancestral/tubes/v4/'+name
        body=(caption+'\n' if caption else '')+url
        expect(draft).to_have_value(body)
        assert ev('sent.length')==i
        p.tap('#wt-send')
        expect(p.locator('.mine .wt-link').last).to_have_attribute('href',url)
        assert ev('sent.length')==i+1 and ev('sent.at(-1).body')==body
        assert ev('!sent.at(-1).media && !sent.at(-1).poster')
    p.tap('.mine [data-kind=video] .wt-play')
    ev("window.lastClip=document.querySelector('.mine video')")
    p.tap('.game-return')
    assert ev("lastClip.paused && !lastClip.getAttribute('src') && sent.length===3")
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium')) as browser:
            run(browser,Path(tmp))
    print('PASS What? voice and audio seeking, video posters, send limit, Tubes links and media cleanup')
