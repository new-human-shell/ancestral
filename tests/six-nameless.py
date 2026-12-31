"""Cross the phone exchange, collect the answers and beat Modernity on a phone."""
from pathlib import Path
import runpy
import os
from playwright.sync_api import sync_playwright
day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
def run(browser):
    p,errors=day['household'](browser,14,15,vacation=True)
    p.context.set_offline(True)
    for name in ('path','final','nameless'):
        p.evaluate(Path(__file__).with_name('six-'+name+'-driver.js').read_text())
    p.evaluate("""()=>{
      const calls=new Map();let id=1,t=performance.now();
      window.requestAnimationFrame=f=>{calls.set(++id,f);return id;};
      window.cancelAnimationFrame=i=>calls.delete(i);
      window.tick=()=>{t+=50;for(const [i,f] of [...calls])if(calls.delete(i))f(t);};
      window.seen=new Set();window.cues=[];window.laugh=[];
      const fx=FarmSixMusic.effect;
      FarmSixMusic.effect=(id,...a)=>{
        if(id==='scoff'||id==='cackle')laugh.push(id);
        return fx(id,...a);
      };
      const attach=FarmSixMusic.attach;
      FarmSixMusic.attach=root=>{const m=attach(root),cue=m.cue;m.cue=(id,...a)=>{cues.push(id);cue(id,...a);};return m;};
      FarmLife.set('sixMusic','silent');
      const peers=['mei','ramya'],letters=[];
      FarmTogether.members=()=>peers;
      FarmTogether.inbox=()=>letters;
      window.press=label=>{
        const b=[...modal.querySelectorAll('button')].find(b=>b.textContent===label&&b.offsetWidth);
        if(!b)throw Error('Missing '+label+' in '+modal.innerText);
        b.click();
      };
      FarmSixQuest.open('nameless');tick();
      window.nextStep=()=>{
        if(modal.innerText.includes('A good Saturday'))return true;
        if(modal.querySelector('[data-duet=pick]')){
          press('Get a group together');press('Mei');press('Ramya');press('Find a day');
          const number=modal.querySelector('[data-duet=roll]').innerText.match(/[0-9]{6}/)[0];
          peers.forEach((peer,i)=>letters.unshift({id:i+1,peer,who:peer,kind:'note',line:'Saturday '+number}));
          press('Check for replies');press('Saturday works');
        }
        seen.add(modal.innerText);
        sideB();tick();return false;
      };
    }""")
    for i in range(80):
        if p.evaluate('()=>{for(let i=0;i<90;i++)if(nextStep())return true;return false;}'):break
    else:raise AssertionError(p.evaluate("modal.innerText"))
    heard=p.evaluate("[...seen].join(' ')")
    for quote in ['Ben Gvir?', 'Ben.*', 'That’ll get you Ben-Gvir.', 'Ben & Jerry’s.', 'We had the wrong Ben.',
                  'נתן', 'ben-giver@yahoo','BENJAMIN NETANYAHU','DECEMBER 30, 2026   /   6:00 PM',
                  'It’s a title.', 'You killed Jeffrey Epstein.', 'You still think voting matters?', 'How many chairs?', 'PLEASE RETURN BY SATURDAY.', 'Saturday · 3 chairs']:
        assert ' '.join(quote.split()) in ' '.join(heard.split()),quote
    assert p.evaluate("laugh")==['scoff','cackle']
    cues=p.evaluate("cues")
    assert cues.index('ben')<cues.index('wing')<cues.index('credits'),cues
    assert not p.evaluate("FarmLife.get('sixFeetApart')") and not errors, errors
    p.evaluate("""()=>{
      // A fixture is a genuine saved file. This exercises the same
      // chooser, confirmation and optional automatic-checkpoint opt-in as
      // a player, without bypassing the UI or resuming by implication.
      window.saveAction=label=>{
        const layer=modal.querySelector('.six-confirm')||modal.querySelector('.six-progress');
        const b=[...layer?.querySelectorAll('button')||[]].find(n=>!n.disabled&&n.textContent.trim()===label);
        if(!b)throw Error('Missing save action '+label+' in '+modal.innerText);
        b.click();tick();
      };
      window.loadSave=(id=FarmSixProgress.entries()[0]?.id)=>{
        FarmSixQuest.open(false);tick();
        if(!modal.querySelector('.six-progress'))throw Error('Save loaded without consent');
        const card=[...modal.querySelectorAll('[data-save-id]')].find(b=>b.dataset.saveId===id);
        if(!card)throw Error('Missing save card '+id);
        card.click();tick();saveAction('Load selected save');
        if(FarmSixProgress.preference()===null)saveAction('Manual saves only');
        if(modal.querySelector('.six-progress')||modal.querySelector('.six-confirm'))throw Error('Load did not enter story');
      };
      window.loadFixture=state=>{
        const file=FarmSixProgress.write(state,'manual',null);
        if(!file?.id)throw Error('Could not seed fixture');
        loadSave(file.id);
      };
      function reread(){
        press('Read the label again');
        const text=modal.innerText;
        if(!text.includes('PLEASE RETURN BY SATURDAY.')||!text.includes('3 chairs')||text.includes('Wednesday'))
          throw Error('Wrong label '+text);
        press('Back');
        if(!modal.innerText.includes('A good Saturday'))throw Error('Not back at the credits');
      }
      reread();
      // Check the credits entered directly from a real saved cartridge too.
      const complete={phase:'adventure',map:5,seen:5,ended:true,done:[50,51,52],
        wins:[10],wear:{},items:[],falls:0,nameless:{completed:true,step:5,duet:{day:'Saturday',seats:3}}};
      loadFixture(complete);reread();
      // The original ending still has its own sticker and photo scene.
      loadFixture({...complete,nameless:null});press('Read the label again');
      if(!modal.innerText.includes('Look at the picture.'))throw Error('Original label scene missing');
    }""")
    assert not errors, errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS The other Friday, the final battle, original and new ending, explicit save-card reload')
