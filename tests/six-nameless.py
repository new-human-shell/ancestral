"""Cross the tape city, collect the answers and beat the last recording on a phone."""
from pathlib import Path
import runpy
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
      window.seen=new Set();window.cues=[];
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
    for quote in ['Ben Gvir?', 'נתן', 'ben-giver@yahoo','BENJAMIN NETANYAHU','DECEMBER 30, 2026   /   6:00 PM',
                  'How many chairs?', 'PLEASE RETURN BY SATURDAY.', 'Saturday · 3 chairs']:
        assert ' '.join(quote.split()) in ' '.join(heard.split()),quote
    cues=p.evaluate("cues")
    assert cues.index('ben')<cues.index('wing')<cues.index('credits'),cues
    assert not p.evaluate("FarmLife.get('sixFeetApart')") and not errors, errors
    p.evaluate("""()=>{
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
      FarmLife.set('sixFeetApart',{phase:'adventure',map:5,seen:5,ended:true,done:[50,51,52],
        wins:[10],wear:{},items:[],falls:0,nameless:{completed:true,step:5,duet:{day:'Saturday',seats:3}}});
      FarmSixQuest.open(false);tick();reread();
      // The original ending still has its own sticker and photo scene.
      FarmLife.set('sixFeetApart',{...FarmLife.get('sixFeetApart'),nameless:null});
      FarmSixQuest.open(false);tick();press('Read the label again');
      if(!modal.innerText.includes('Look at the picture.'))throw Error('Original label scene missing');
    }""")
    assert not errors, errors
    p.close()
