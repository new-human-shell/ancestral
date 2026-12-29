"""Follow a scheduled character with no connection, no peer and no shared walk."""
from math import hypot
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright
from space_access import linked

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=farm['household'](browser,13,59,day=14)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    ev=p.evaluate
    assert not ev('FarmSpaceTime.allowed()')
    assert not ev("FarmSpaceTime.open()")
    linked(p)
    assert ev("FarmSpaceTime.allowed()&&!FarmTogether.active()&&!FarmTogether.members().length")
    ev("""()=>{
      window.trailNotes=[];
      const note=FarmGame.note;
      FarmGame.note=(text,...args)=>{trailNotes.push(text);return note(text,...args)};
    }""")
    chip=p.locator('#farm-trail')

    def step(ms=180):
        p.clock.run_for(ms)
        assert not errors,errors

    def search(words):
        ev("FarmLife.open('phone')")
        p.locator('[data-shortcut=spacetime]').tap()
        field=p.locator('#st input[type=search]')
        field.fill(words)
        step()
        return field

    def near(role,place):
        assert ev("role=>FarmFollow.zombie&&FarmFollow.target===role&&!modal.open",role),ev(
            "[FarmFollow.target,FarmFollow.zombie,modal.innerText,FarmGame.presence()]")
        assert chip.is_visible() and chip.inner_text()=='Following '+role.title()+' ×',chip.inner_text()
        assert chip.get_attribute('aria-label')=='Stop following '+role.title()
        assert not chip.evaluate("el=>el.classList.contains('zombie')")
        assert not ev("trailNotes.some(text=>/zombie|computer-controlled|live again|following .* live/i.test(text))")
        assert ev("!FarmFollow.outgoing()?.role")
        s=farm['data'](p)
        assert (s['area'] or s['scene'])==place,(s['area'],s['scene'],s['time'])
        matching=[a for a in s['actors'] if a['role']==role]
        assert len(matching)==1 and not matching[0]['id'].startswith('porch:'),matching
        actor,player=matching[0],s['player']
        gap=hypot(player['x']-actor['x'],player['y']-actor['y'])
        assert 1<gap<=42,(place,gap,actor,player)
        return player,actor

    def stopped():
        step()
        assert not ev("FarmFollow.target||FarmFollow.zombie")
        assert not chip.is_visible()

    # Standing in London, find Ramya on her outdoor walk at home in Austin.
    ev("FarmLondon.travel('bank')")
    origin=ev("FarmSpaceTime.at()")
    field=search('follow Jason')
    assert p.locator('.st-list [data-follow=jason]').inner_text()=='Follow Jason · You'
    field.press('Enter')
    assert 'yourself' in p.locator('.st-msg').inner_text() and not ev('FarmFollow.target')
    p.locator('[data-st=back]').tap()
    p.locator('[data-st=follow]').tap()
    assert field.input_value()=='follow'
    assert not p.locator('.st-list [data-follow=jason]').count()
    for role in ('ramya','mei','luna'):
        row=p.locator('.st-list [data-follow='+role+']')
        assert row.inner_text()=='Follow '+role.title()
    p.locator('.st-list [data-follow=ramya]').tap()
    step(300)
    start,first=near('ramya','outside')
    assert ev("FarmSpaceTime.at()")==origin and origin['home']
    step(1900)
    end,last=near('ramya','outside')
    assert hypot(last['x']-first['x'],last['y']-first['y'])>10,(first,last)
    assert hypot(end['x']-start['x'],end['y']-start['y'])>8,(start,end)
    # The real clock rolls over to 2 pm. Ramya is now on Main Street.
    p.clock.fast_forward(60000)
    step(1900)
    near('ramya','town')
    p.locator('#farm-cancel').tap()
    stopped()
    # Enter, walking, the status chip and unfollow must all work offline.
    search('FoLLow  Mei').press('Enter')
    step()
    near('mei','rabbit')
    chip.tap()
    stopped()
    p.clock.fast_forward(58*60000)
    step(1150)
    search('follow Luna').press('Enter')
    step()
    near('luna','school')
    p.clock.fast_forward(2*60000)
    step(1800)
    near('luna','rabbit')
    p.keyboard.press('ArrowRight')
    stopped()
    # A returning position is not permission. Wait for a single server grant,
    # reject a cycle, and disregard a delayed reply after the player cancels.
    search('follow Mei').press('Enter')
    step()
    near('mei','rabbit')
    ev("""()=>{
      window.oldPose=FarmTogether.pose;window.oldFlush=FarmTogether.flush;
      window.flushCount=0;
      FarmTogether.pose=role=>role==='mei'?{...FarmGame.presence(),place:'panera'}:null;
      FarmTogether.flush=()=>{flushCount++};
    }""")
    step(1300)
    assert ev("flushCount===1&&FarmFollow.zombie&&FarmFollow.outgoing().role==='mei'&&FarmGame.presence().place==='rabbit'")
    ev("FarmFollow.confirm(FarmFollow.outgoing(),{following:'',followError:'cycle',cycle:['jason','mei','jason']})")
    stopped()
    assert ev("flushCount===1&&trailNotes.at(-1).includes('Causality paradox')")
    ev("FarmTogether.pose=oldPose")
    search('follow Mei').press('Enter')
    step()
    ev("FarmTogether.pose=()=>({...FarmGame.presence(),place:'panera'})")
    step()
    ev('window.grant=FarmFollow.outgoing()')
    chip.tap()
    ev("FarmFollow.confirm(grant,{following:'mei'});FarmTogether.pose=oldPose;FarmTogether.flush=oldFlush")
    stopped()
    assert ev("FarmGame.presence().place==='rabbit'")
    ev("FarmKin.start('mei')")
    step()
    assert ev("FarmLife.role==='mei'")
    search('follow Jason').press('Enter')
    step()
    near('jason','rabbit')
    search('unfollow').press('Enter')
    stopped()
    ev('closeModal()')
    # Revoking Space Time also ends a local trail.
    search('follow Jason').press('Enter')
    step()
    near('jason','rabbit')
    ev('FarmTogether.familyActive=()=>false')
    stopped()
    assert not ev("FarmTogether.active()")
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS offline Follow, neutral names, movement, schedule transitions, reconnect safety and cancellation')
