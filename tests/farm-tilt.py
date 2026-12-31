"""An offline Tilt visit, the household pocket, original games and late-night runs."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=farm['household'](browser,17,15)
    p.context.set_offline(True)
    ev=p.evaluate

    def close():
        ev('if(modal.open)closeModal()')
        p.clock.run_for(100)
        assert not errors, errors

    def click(choice):
        farm['click'](p,'[data-choice="'+choice+'"]')
        assert not errors, errors

    def back():
        p.tap('#modal .game-return')
        p.clock.run_for(100)
        assert not errors, errors

    def visit(key):
        ev("FarmGame.visitPlace('food-games')")
        farm['walk'](p,'look',key,'modal',limit=21000)
        assert not errors, errors

    def pocket():
        return ev('[state.farm.coins,state.farm.quarters]')

    ev("""()=>{
      const at=(date,minutes)=>FarmTilt.state({...FarmDay.time(new Date(date+'T12:00:00')),minutes,preview:true});
      if(at('2004-10-04',760).playing||at('2004-10-04',760).working)throw Error('Double booked at Hoggard');
      const people=new Set(),modes=new Set();
      for(let day=1;day<27;day++)for(let m=960;m<1260;m+=30){
        const s=at('2004-10-'+String(day).padStart(2,'0'),m);
        if(s.playing&&s.partner)people.add(s.friend);
        if(s.chatting)people.add('talk-'+s.friend);
        if(s.playing)modes.add(s.doubles);
      }
      if(people.size!==6||modes.size!==2)throw Error([...people]+' '+[...modes]);
      for(const day of ['2004-10-15','2005-01-14','2005-08-14']){
        let wins=0,aa=0,total=0;
        for(let start=1260;start<1320;start+=10){
          for(let j=0;j<10;j++){
            const s=at(day,start+j);
            if(!s.after||s.open||s.staff||s.kid||s.partner)throw Error('After closing');
            if(s.failed&&at(day,start+9).title!==s.title)throw Error('Still dancing after fail');
          }
          const s=at(day,start+9);
          if(s.passed){
            wins++;
            if(s.scores.length!==5||s.title!=='Paranoia Survivor Max Oni')throw Error('Course');
          }else if(!s.failed||s.grade!=='FAILED')throw Error('No ending');
          aa+=s.scores.filter(n=>n.grade==='AA').length;total+=s.scores.length;
        }
        if(wins!==3||aa/total<.7||at(day,1320).after)throw Error('Practice balance');
      }
      if(at('2005-08-15',1275).after||at('2003-10-31',1275).after)throw Error('Wrong year');
    }""")
    farm['preview_date'](p,'2004-10-15')
    # Coming back from a low balance must retain the chart configuration
    # and remove the change machine from the Back path.
    visit('dance')
    click('select')
    p.tap('[data-song="2"]')
    for action in ('down','down','double','launch','return'):
        click(action)
    assert ev("modal.querySelector('[data-song=\"2\"]').ariaPressed==='true'")
    assert ev("modal.querySelector('[data-choice=double]').ariaPressed==='true'")
    assert ev("modal.querySelector('.tilt-meter').textContent")=='ONI'
    back()
    assert ev("!!modal.querySelector('[data-choice=select]')")
    back()
    assert not ev('modal.open')
    visit('change')
    click('one')
    assert pocket()==[999,4]
    click('five')
    assert pocket()==[994,24]
    close()
    visit('dance')
    click('select')
    assert ev("modal.querySelector('.tilt-meter').textContent")=='HEAVY'
    click('down')
    click('down')
    click('double')
    assert ev("modal.querySelector('.tilt-meter').textContent")=='ONI'
    # Use the audio engine’s fallback time to advance the chart with the test clock.
    ev("window.AudioContext=window.webkitAudioContext=undefined")
    click('launch')
    assert ev("modal.querySelectorAll('[data-pad]').length")==8
    assert pocket()==[994,23]
    p.clock.run_for(1718)
    ev("modal.querySelector('[data-pad=\"0\"]').click()")
    assert int(ev("modal.querySelector('.tilt-meter').textContent"))>0
    p.clock.fast_forward(34000)
    assert 'points · Doubles' in ev('modal.innerText')
    back()
    assert ev("modal.querySelector('.tilt-meter').textContent")=='ONI'
    assert 'Best 0' not in ev("modal.querySelector('.tilt-best').textContent")
    back()
    assert '23 quarters' in ev('modal.innerText')
    close()
    for key in ['tekken','metal-slug','hoops']:
        visit(key)
        click('play')
        if key=='hoops':
            for _ in range(5):
                click('shoot')
                p.clock.run_for(1050)
            assert 'baskets out of five' in ev('modal.innerText')
            back()
            assert ev("!!modal.querySelector('[data-choice=play]')")
            assert '20 quarters' in ev('modal.innerText')
            back()
            assert not ev('modal.open')
        else:
            assert ev("!!modal.querySelector('.ta-game canvas')")
            click('pause')
        close()
    assert pocket()==[994,20]
    farm['preview'](p,21*60)
    assert ev('FarmGame.inspect().area')=='food-plaza'
    farm['walk'](p,'look','food-games','modal')
    assert 'Legend Road' in ev('modal.innerText')
    # The first track lasts twenty beats at 150 bpm. Its last frame
    # and the next track should agree with the audio clock even when muted.
    assert ev('FarmHomeMusic.position(modal.querySelector(".little-life"))') >= 0
    p.clock.run_for(7550)
    assert 'MAX Unlimited' not in ev('modal.innerText')
    p.clock.run_for(600)
    assert 'MAX Unlimited' in ev('modal.innerText')
    close()
    ev('''()=>{
      const t=FarmDay.time();
      for(let minutes=1268;minutes<1320;minutes+=10){
        const slot={...t,minutes};
        if(FarmTilt.state({...slot,minutes:minutes+1}).passed){
          FarmTilt.windowView(slot);
          return;
        }
      }
    }''')
    assert 'Paranoia Survivor Max Oni' in ev('modal.innerText')
    p.clock.run_for(8460)
    assert 'Course cleared' in ev('modal.innerText')
    close()
    farm['preview'](p,22*60)
    farm['walk'](p,'look','food-games','modal')
    assert 'Legend Road' not in ev('modal.innerText')
    close()
    farm['preview_date'](p,'2005-08-17')
    farm['preview'](p,18*60)
    ev("FarmGame.visitPlace('food-riverwalk')")
    assert ev("FarmGame.inspect().actors.some(p=>p.id==='past:band-guitar')")
    farm['walk'](p,'person','past:band-guitar','modal',limit=26000)
    assert 'guitar' in ev('modal.innerText')
    close()
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Tilt arcade, change, cabinet controls, Legend Road and Wilmington band')
