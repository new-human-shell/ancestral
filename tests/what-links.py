"""Only What? asks for visible link metadata. The original URL always wins."""
from pathlib import Path
import os, runpy
from playwright.sync_api import expect, sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser,14,0)
    p.context.set_offline(True)
    p.clock.resume()
    p.set_default_timeout(6000)
    p.evaluate("""()=>{
      const list=['Look at this https://example.org/news.','https://example.com/cats',
        'file:///private https://127.0.0.1/ https://a:b@example.org javascript:alert(1)',
        'www.example.net/photos'].map((body,i)=>({id:i+1,body,at:Date.now(),seen:true,sender:i===1?'self':'peer'}));
      const room='chat',ids=['self','peer'];
      window.requests=[];window.opened=[];
      window.PorchNative={openWhatLink:url=>opened.push(url)};
      FarmTogether.familyCacheId=()=>'test';
      FarmTogether.what=async (op,fields)=>{
        if(op==='what-list')return {self:'self',people:[{id:'peer',name:'Mei',role:'mei'}],pending:[],
          threads:[{id:room,ids,preview:'News',sender:'peer',unread:0,at:Date.now()}]};
        if(op==='what-thread')return {room,ids,typing:[],messages:list,more:false};
        if(op==='what-preview'){
          requests.push(fields);
          if(fields.message===4)throw Error('Offline');
          const canvas=document.createElement('canvas');
          canvas.width=160;canvas.height=90;
          FarmRecords.art(canvas,{title:'Dust in the Wind',source:'dawkins'});
          return {title:fields.message===1?'The day in pictures':'Cats & dogs <b>are friends</b>',
            site:'The News',image:canvas.toDataURL('image/jpeg',.8)};
        }
        throw Error(op);
      };
      FarmWhat.open();
    }""")
    p.tap('.wt-open')
    expect(p.locator('.wt-link')).to_have_count(3)
    expect(p.locator('.wt-link img')).to_have_count(2)
    assert not p.locator('.wt-link b').count()
    assert sorted(p.evaluate('requests'),key=lambda r:r['message'])==[dict(message=i,room='chat') for i in (1,2,4)]
    assert p.locator('[data-id="3"] a').count()==0
    assert p.locator('[data-id="1"] .wt-body').text_content().startswith('Look at this https://example.org/news.')
    assert p.locator('.wt-link small').first.text_content().startswith('example.org')
    for w,h in [(320,568),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        assert p.locator('.wt-log').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        if os.getenv('WT_SHOTS'):
            p.screenshot(path=Path(os.environ['WT_SHOTS'])/('links-'+str(w)+'.png'))
    p.tap('.mine .wt-link')
    p.tap('[data-id="4"] .wt-link')
    assert p.evaluate('opened')==['https://example.com/cats','https://www.example.net/photos']
    assert p.locator('.wt-quote').is_hidden()
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium')) as browser:
            run(browser)
    print('PASS What? link previews, offline fallback, safe opening and narrow screens')
