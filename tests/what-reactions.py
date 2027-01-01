"""Hold a real touch over a What? bubble. No player data or network required."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=farm['household'](browser,14,0)
    p.context.set_offline(True)
    p.set_viewport_size(dict(width=320,height=568))
    p.set_default_timeout(4000)
    ev=p.evaluate
    ev("""()=>{
      const room='g.test',ids=['self','peer','third'];
      window.writes=[];window.opened=[];
      window.PorchNative={openWhatLink:url=>opened.push(url),copy:text=>window.copied=text};
      window.messages=[
        {id:1,at:Date.now(),sender:'peer',body:'Meet at the park?',seen:true},
        {id:2,at:Date.now(),sender:'self',body:'At five!',status:3}
      ];
      FarmTogether.familyCacheId=()=>'reaction-test';
      FarmTogether.what=async(op,fields)=>{
        if(op==='what-list')return {self:'self',pending:[],people:[{id:'peer',name:'Sam'},{id:'third',name:'Pat'}],
          threads:[{id:room,ids,title:'Friends',preview:'At five!',sender:'self',at:Date.now(),unread:0}]};
        if(op==='what-thread'){
          const page={room,ids,typing:[],messages:structuredClone(messages),more:false};
          if(window.delayPoll)await new Promise(resolve=>window.releasePoll=resolve);
          return page;
        }
        if(op==='what-media')return {content:document.createElement('canvas').toDataURL()};
        if(op==='what-preview')return {title:'The park'};
        if(op==='what-react'){
          writes.push(fields);
          if(window.fail)throw Error('Offline');
          const m=messages.find(m=>m.id===fields.message);
          m.reactions=(m.reactions||[]).filter(r=>r.sender!=='self');
          if(fields.emoji)m.reactions.push({sender:'self',emoji:fields.emoji});
          return {reactions:structuredClone(m.reactions)};
        }
        throw Error(op);
      };
      FarmWhat.open();
    }""")
    picker=p.locator('#wt .wt-picker')
    quote=p.locator('.wt-quote')
    first='article[data-id="1"]'
    chips=p.locator(first+' .wt-reaction')
    touch=p.context.new_cdp_session(p)

    def tap(selector):
        p.locator(selector).tap()
        p.clock.run_for(100)
        assert not errors,errors

    def hold(selector=first+' .wt-body',move=False):
        target=p.locator(selector)
        target.scroll_into_view_if_needed()
        box=target.bounding_box()
        point=dict(x=box['x']+box['width']/2,y=box['y']+box['height']/2)
        touch.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[point]))
        if move:
            point['y']+=40
            touch.send('Input.dispatchTouchEvent',dict(type='touchMove',touchPoints=[point]))
        p.clock.run_for(550)
        touch.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        p.clock.run_for(100)
        assert not errors,errors
        assert picker.is_visible()==(not move)
        assert quote.is_hidden()

    def choose(emoji):
        tap('.wt-picker [data-emoji="'+emoji+'"]')
        assert picker.is_hidden() and quote.is_hidden()

    tap('.wt-open')
    tap(first+' .wt-body')
    assert quote.is_visible() and picker.is_hidden()
    tap('.wt-quote')
    p.fill('#wt textarea','Unsent')
    hold(move=True)
    # A short landscape viewport can be within the auto-scroll threshold
    # even at the top. Make a regular poll finish during the hold.
    p.set_viewport_size(dict(width=640,height=360))
    ev('window.delayPoll=true')
    p.clock.run_for(1800)
    ev('document.querySelector(".wt-log").scrollTop=0')
    p.clock.run_for(150)
    assert ev('''()=>{const el=document.querySelector('.wt-log');
        const left=el.scrollHeight-el.clientHeight;
        return left>0&&left<65;}''')
    ev('setTimeout(()=>{window.delayPoll=false;releasePoll();},150)')
    hold()
    assert ev('document.querySelector(".wt-log").scrollTop===0')
    ev('handleBack()')
    p.set_viewport_size(dict(width=320,height=568))
    p.clock.run_for(200)
    hold()
    ev('handleBack()')
    assert picker.is_hidden() and p.input_value('#wt textarea')=='Unsent'
    assert ev('writes')==[]
    # A poll that started before the save can finish after it.
    ev('window.delayPoll=true')
    p.clock.run_for(1800)
    hold()
    choose('👍')
    ev('window.delayPoll=false; releasePoll()')
    assert chips.count()==1 and '👍' in chips.inner_text()
    hold()
    choose('❤️')
    assert chips.count()==1 and '❤️' in chips.inner_text()
    # A peer joins the same reaction. Tapping ours again clears only our vote.
    ev("messages[0].reactions.push({sender:'third',emoji:'❤️'})")
    p.clock.run_for(1800)
    assert chips.count()==1 and '2' in chips.inner_text()
    hold()
    choose('❤️')
    assert chips.count()==1 and '2' not in chips.inner_text()
    assert ev('writes')==[dict(room='g.test',message=1,emoji=e) for e in ('👍','❤️','')]
    ev("messages[0].reactions=[]")
    p.clock.run_for(1800)
    assert chips.count()==0

    hold('article.mine .wt-body')
    quick=picker.locator('[data-emoji]').count()
    tap('.wt-more-emoji')
    assert picker.locator('[data-emoji]').count()>quick
    assert picker.evaluate("""el=>{
      const r=el.getBoundingClientRect();
      return r.left>=0 && r.top>=0 && r.right<=innerWidth && r.bottom<=innerHeight &&
        el.scrollWidth<=el.clientWidth+1 && modal.scrollWidth<=modal.clientWidth+1;
    }""")
    extra=picker.locator('[data-emoji]').last.get_attribute('data-emoji')
    choose(extra)
    assert ev('writes.at(-1)')==dict(room='g.test',message=2,emoji=extra)
    hold('article.mine .wt-body')
    tap('.wt-more-emoji')
    picker.locator('input').fill('😢😢')
    picker.locator('input').press('Enter')
    assert picker.is_visible() and len(ev('writes'))==4
    custom='👩🏽‍🚀'
    picker.locator('input').fill(custom)
    picker.locator('input').press('Enter')
    assert ev('writes.at(-1)')==dict(room='g.test',message=2,emoji=custom)
    hold()
    tap('.wt-more-emoji')
    tap('.wt-picker [aria-label="Copy message"]')
    assert ev('copied')=='Meet at the park?' and picker.is_hidden()
    ev('window.fail=true')
    hold('article.mine .wt-body')
    choose('👍')
    assert p.locator('.wt-warn').is_visible()
    assert custom in p.locator('article.mine .wt-reaction').inner_text()
    assert p.input_value('#wt textarea')=='Unsent'
    # A release over a link or a photo must not follow the link or open the viewer.
    ev("""messages.push(
        {id:3,sender:'peer',body:'Photo',media:'photo',at:Date.now(),seen:true},
        {id:4,sender:'peer',body:'https://example.org/park',at:Date.now(),seen:true})""")
    p.clock.run_for(1800)
    for selector in ('.wt-thumb img','.wt-link'):
        hold(selector)
        ev('handleBack()')
        assert not ev('opened') and p.locator('.wt-preview').count()==0
    tap('.wt-link')
    assert ev('opened')==['https://example.org/park']
    tap('.wt-thumb img')
    assert p.locator('.wt-preview').is_visible()
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS What? touch reactions, scroll cancellation, Back, polling, failed saves and narrow layout')
