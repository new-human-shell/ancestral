"""Two isolated phones and the in-memory Porch Worker. No real invitations."""
import hashlib
import json
import os
from pathlib import Path
import runpy
import subprocess
import tempfile
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright
from legacy_fixture import linked_adult

ROOT=Path(__file__).resolve().parents[1]
HOME='https://ld0.org/yhwh/ios/ancestral/'
KEYS={'jason':'a'*64,'ramya':'b'*64}


def run(browser,server,out):
    errors=[]
    reminders=[]
    linked_adult(server,KEYS['jason'],KEYS['ramya'],'ramya','+12025550117',
                 dict(name='Ramya',sex='Female',appearance=dict(skin='#e8ad92',eyes='#442222',hair=11,hairColor='#201822')))

    def serve(route):
        req=route.request
        if not req.url.startswith(HOME):
            return route.abort()
        if req.method=='POST':
            assert req.url==HOME+'api/together'
            server.stdin.write(req.post_data+'\n')
            server.stdin.flush()
            status,data=json.loads(server.stdout.readline())
            if req.post_data_json['op']=='send':
                assert status in [200,429],(status,data.get('error'))
            if req.post_data_json['op']=='mail-send':
                assert status==200,(status,data.get('error'))
                reminders.append(req.post_data_json['to'])
            return route.fulfill(status=status,json=data)
        file=out/(urlparse(req.url).path.split('/ancestral/')[1] or 'index.html')
        return route.fulfill(path=file) if file.is_file() else route.abort()

    def device(role):
        p=browser.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,
                              timezone_id='America/New_York',service_workers='block').new_page()
        p.set_default_navigation_timeout(120000)
        p.set_default_timeout(25000)
        p.on('pageerror',lambda error:errors.append(str(error)))
        p.route('**/*',serve)
        p.route_web_socket('**/*',lambda ws:ws.close())
        p.add_init_script("if(location.protocol==='https:')localStorage.setItem('ancestral.family-device.v1',"+json.dumps(KEYS[role])+")")
        p.add_init_script("""window.alerts=[];window.AncestralFoosball={enabled:()=>true,
          configure:()=>{},notify:(id,kind)=>alerts.push([id,kind])};""")
        p.goto(HOME+'#family-keys')
        assert not errors,errors
        p.tap('[data-choice=keys-play]')
        p.wait_for_function('role=>FarmTogether.familyActive()&&FarmLife.role===role',arg=role)
        music_clock(p)
        return p

    def music_clock(p):
        # Step only the audio clock. Both phones run the actual chart,
        # pad hit detection, end-of-song logic and network callbacks.
        p.evaluate("""()=>{
            window.beat=0;
            FarmHomeMusic.play=()=>{};
            FarmHomeMusic.playing=root=>!!root?.querySelector?.('.tilt-chart');
            FarmHomeMusic.position=()=>window.beat;
        }""")
        assert not errors,errors

    def invite():
        host.evaluate("FarmGame.visitPlace('food-games','dance'); FarmGame.walkTo({kind:'look',id:'dance'})")
        host.tap('[data-choice=challenge]')
        host.tap('[data-choice=tilt-player-ramya]')
        expect(host.locator('[data-choice=tilt-wait]')).to_be_visible(timeout=20000)
        expect(guest.locator('#tilt-invite')).to_contain_text('Jason',timeout=20000)

    host,guest=device('jason'),device('ramya')
    host.evaluate("FarmDay.previewMoment(Date.UTC(2004,9,15,17,15)/60000)")
    guest.evaluate("FarmGame.visitPlace('food-row')")
    invite()
    stale=guest.evaluate("alerts.find(a=>a[1]==='tilt-invite')?.[0]")
    assert stale and len(stale)==32
    guest.tap('#tilt-invite')
    assert guest.evaluate("FarmGame.presence().place==='food-row'")
    host.tap('[data-choice=tilt-wait]')
    host.evaluate("FarmGame.visitPlace('food-plaza')")
    expect(guest.locator('#tilt-invite')).to_have_count(0,timeout=20000)
    expect(guest.locator('[data-choice=tilt-join]')).not_to_be_visible()
    assert guest.evaluate("FarmGame.presence().place==='food-row' && !modal.querySelector('.tilt-chart')")
    assert guest.evaluate("id=>alerts.some(a=>a[0]===id&&a[1]==='tilt-cancel')",stale)
    guest.wait_for_timeout(3100)  # Porch rate-limits repeated invitations.
    invite()
    # A tap on a cancelled invite cannot accept its replacement.
    guest.evaluate("id=>FarmFoosball.openInvite(id)",stale)
    guest.wait_for_timeout(500)
    assert guest.evaluate("FarmGame.presence().place==='food-row'")
    host.tap('[data-choice=tilt-remind]')
    expect(host.locator('.postbox select')).to_have_value('ramya')
    host.tap('[data-post=review]')
    assert not reminders
    host.tap('[data-post=send]')
    expect(host.locator('.post-letters')).to_be_visible(timeout=20000)
    assert reminders==['ramya']
    # Simulate tapping a mailbox alert with the app closed. The mailbox
    # text cannot authorize travel without a live, matching invitation.
    guest.goto('about:blank')
    guest.goto(HOME+'#mail')
    music_clock(guest)
    guest.tap('[data-post=tilt-offer]')
    expect(guest.locator('[data-choice=tilt-join]')).to_be_visible(timeout=20000)
    assert guest.evaluate("FarmGame.presence().place!=='food-games'")
    guest.tap('[data-choice=tilt-join]')
    for p in (host,guest):
        expect(p.locator('.tilt-chart')).to_be_visible(timeout=20000)
        assert p.evaluate("FarmTowns.key==='wilmington'")
        pos=p.evaluate("FarmGame.presence()")
        assert pos['place']=='food-games' and pos['day']==20041015 and pos['minutes']==1035,pos
        assert abs(pos['x']-170)<32 and abs(pos['y']-151)<32,pos
    assert 'vs Jason' in guest.locator('#modal').inner_text()
    assert 'vs Ramya' in host.locator('#modal').inner_text()
    song=host.locator('#modal h2').inner_text()
    assert song==guest.locator('#modal h2').inner_text()
    index=['Pier Lights','Paint the Sky','Riptide'].index(song)
    notes=host.evaluate("i=>FarmTiltDance.compose(i,false,false).notes",index)
    for p,count in [(guest,1),(host,2)]:
        for note in notes[:count]:
            p.evaluate('at=>window.beat=at',note['at'])
            p.tap('[data-pad="'+str(note['lane'])+'"]')
        assert int(p.locator('.tilt-meter').inner_text())==count*1000
        p.evaluate('window.beat=140')
    for p,result in [(host,'You win!'),(guest,'Jason wins!')]:
        expect(p.locator('#modal')).to_contain_text(result,timeout=20000)
        assert all(str(score) in p.locator('#modal').inner_text() for score in [2000,1000])
        assert p.evaluate("FarmTogether.inbox().filter(e=>e.line.includes(' · Score ')).length") == 2
    for p in (host,guest):
        p.tap('[data-choice=done]')
        music_clock(p)
    guest.evaluate("FarmGame.visitPlace('food-row')")
    guest.wait_for_timeout(3100)
    invite()
    match=guest.evaluate("alerts.filter(a=>a[1]==='tilt-invite').at(-1)[0]")
    assert len(match)==32 and match!=stale
    # Only the live server response can authorize travel from a phone alert.
    guest.goto('about:blank')
    guest.goto(HOME+'#foosball='+match)
    music_clock(guest)
    for p in (host,guest):
        expect(p.locator('.tilt-chart')).to_be_visible(timeout=20000)
        assert p.evaluate("FarmGame.presence().place==='food-games'&&FarmGame.presence().day===20041015")
    assert guest.url==HOME
    assert not errors,errors


if __name__=='__main__':
    env={**os.environ,'TEST_FAMILY_PIN':hashlib.sha256(KEYS['jason'].encode()).hexdigest()}
    env.setdefault('ANCESTRAL_PORCH',str(ROOT.parent/'hub/ancestral/porch.mjs'))
    with tempfile.TemporaryDirectory() as td,sync_playwright() as pw:
        out=Path(td)
        runpy.run_path(str(ROOT/'ios-web/build.py'))['build'](out)
        server=subprocess.Popen(['node',str(ROOT/'tests/porch-test.mjs')],stdin=subprocess.PIPE,
                                stdout=subprocess.PIPE,text=True,env=env)
        try:
            with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
                run(browser,server,out)
        finally:
            server.terminate()
            server.wait()
    print('PASS two Tilt players, walk-away cancellation, stale and cold-start alerts, mailbox travel, shared chart and both scores')
