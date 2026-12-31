"""Invitation-only profiles and family play. Local worker, dummy contacts, no messages sent."""
import os,runpy,json,subprocess,tempfile,hashlib
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
assert os.environ.get('ANCESTRAL_PORCH')
home='https://ld0.org/yhwh/ios/ancestral/'
with tempfile.TemporaryDirectory() as td, sync_playwright() as pw:
    out=Path(td)
    runpy.run_path('ios-web/build.py')['build'](out)
    key='a'*64
    server=subprocess.Popen(['node','tests/porch-test.mjs'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,
      env={**os.environ,'TEST_FAMILY_PIN':hashlib.sha256(key.encode()).hexdigest()})
    errors=[]
    def respond(route):
        r=route.request
        path=urlparse(r.url).path.split('/ancestral/')[-1]
        if r.method=='POST':
            assert path=='api/together'
            server.stdin.write(r.post_data+'\n');server.stdin.flush()
            status,result=json.loads(server.stdout.readline())
            if status not in [200,409,403]:print(status,result,flush=True)
            return route.fulfill(status=status,json=result)
        f=out/(path or 'index.html')
        if f.is_file():return route.fulfill(path=f)
        return route.fulfill(status=404,body='')
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    def new(root=False):
        p=b.new_page(viewport={'width':390,'height':800},has_touch=True,is_mobile=True,service_workers='block')
        p.set_default_timeout(20000)
        p.set_default_navigation_timeout(120000)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.route('**/*',respond)
        if root:p.add_init_script('localStorage.setItem("ancestral.family-device.v1",'+json.dumps(key)+')')
        return p
    def until(p,expr,arg=None,timeout=15000):
        for _ in range(timeout//150):
            if p.evaluate(expr,arg):return
            p.wait_for_timeout(150)
        raise AssertionError(expr)
    def tap(p,id):
        p.locator('[data-choice="'+id+'"]').tap()
        p.wait_for_timeout(140)
        assert not errors,errors
    def menu(p):
        p.evaluate("FarmLife.open('phone')")
        if os.getenv('SNAPS'):p.screenshot(path=os.environ['SNAPS']+'/keysphone.png')
        p.locator('[data-shortcut=invite]').tap()
        tap(p,'invite-manage')
        if p.locator('[data-choice=invite-account]').count():tap(p,'invite-account')
        p.locator('[data-choice=keys-manage]').wait_for()
    def invite(role,phone):
        menu(a)
        tap(a,'keys-invite-person')
        for target in ('mei','ramya','luna','new'):
            a.fill('.invite-picker input',target)
            assert a.locator('[data-choice=invite-'+target+']').count()==1
        if os.getenv('SNAPS'):a.screenshot(path=os.environ['SNAPS']+'/keys-invites.png')
        a.fill('.invite-picker input',role)
        tap(a,'invite-'+role)
        a.fill('[name=phone]',phone)
        a.fill('[name=email]',role+'@example.org')
        tap(a,'keys-prepare')
        a.locator('.invite-state:has-text("Saved")').wait_for()
        a.evaluate('closeModal()')
        return phone
    def redeem(p,contact,role,issuer=None):
        if not issuer:issuer=a
        if p.url=='about:blank':p.goto(home)
        assert not p.evaluate('FarmFamilyKeys.authorized()')
        p.fill('.invite-entry',contact)
        tap(p,'keys-read')
        p.wait_for_selector('[data-choice=identity-check]')
        proof=issuer.evaluate('''async contact=>{
           const {assignments}=await FarmJoin.identity('identity-list');
           return assignments.flatMap(row=>row.requests).find(q=>q.contact===contact)?.url.split('#')[1];
        }''',contact)
        assert proof
        server.stdin.write(json.dumps(dict(op='identity-confirm',key=proof,id='0'*32,family=True))+'\n')
        server.stdin.flush()
        assert json.loads(server.stdout.readline())==[200,{'confirmed':True}]
        p.evaluate('FarmJoin.resume()')
        until(p,"r=>FarmTogether.familyActive()&&FarmLife.role===r",arg=role)
    a,m,r,tablet=new(True),new(),new(),new()
    try:
        a.goto(home+'#family-keys')
        tap(a,'keys-play')
        until(a,'FarmTogether.familyActive()')
        a.evaluate('FarmTogether.menu()')
        assert 'No one else' in a.inner_text('.porch-status')
        assert not a.locator('.porch-pair').count()
        assert a.locator('[data-choice=porch-start]').is_visible()
        a.evaluate('closeModal()')
        mei=invite('mei','+12025550110')
        a.evaluate('FarmCards.book()')
        assert not a.evaluate('FarmTogether.members().length')
        assert not a.locator('[data-choice="player-mei"]').count()
        redeem(m,mei,'mei')
        a.evaluate('FarmTogether.flush()')
        until(a,"!!document.querySelector('[data-choice=player-mei]')")
        assert 'Mei joined' in a.locator('.directory-award').inner_text()
        a.evaluate('closeModal()')
        ramya=invite('ramya','+12025550111')
        a.evaluate('FarmPocket.calls()')
        assert not a.locator('[data-choice=player-ramya]').count()
        redeem(r,ramya,'ramya')
        a.evaluate('FarmTogether.flush()')
        until(a,"!!document.querySelector('[data-choice=player-ramya]')")
        assert a.locator('.directory-entry').evaluate_all('rs=>rs.map(b=>b.dataset.choice)')==['player-mei','player-ramya']
        assert '555' not in a.locator('#modal').inner_text()
        # A real in-game letter goes to the chosen installation. All network
        # traffic in this test is routed through the isolated local worker.
        tap(a,'player-ramya')
        assert 'Ramya' in a.locator('[data-choice=porch-talk]').inner_text()
        tap(a,'porch-talk');tap(a,'porch-note')
        a.locator('[aria-label=Letter]').fill('Meet by the rail at four.')
        tap(a,'porch-send')
        until(a,"document.querySelector('.porch-letters')?.innerText.includes('Meet by the rail')")
        r.evaluate('FarmTogether.flush();FarmPocket.messages()')
        tap(r,'player-jason');tap(r,'porch-letters')
        until(r,"document.querySelector('.porch-letters')?.innerText.includes('Meet by the rail')")
        m.evaluate('FarmPocket.messages()')
        tap(m,'player-jason');tap(m,'porch-letters')
        assert 'Meet by the rail' not in m.locator('#modal').inner_text()
        for p in (a,m,r):p.evaluate('closeModal()')
        for p in (a,m,r):p.evaluate("FarmTowns.walk('wilmington');FarmTogether.flush()")
        for p in (a,m,r):
            until(p,"FarmGame.inspect().actors.filter(q=>q.id.startsWith('porch:')).length===2",timeout=15000)
        # Follow a live family member even when the active mailbox peer is different.
        def command(page,words):
            assert page.evaluate('FarmSpaceTime.open()')
            field=page.locator('#st input[type=search]')
            field.fill(words)
            field.press('Enter')
        def follow(page,role):
            command(page,'FoLLow  '+role)
            until(page,"k=>!modal.open&&FarmFollow.target===k",role)
        def paradox(page,role):
            command(page,'follow '+role)
            page.locator('.st-msg').filter(has_text='Causality paradox').wait_for()
            page.evaluate('closeModal()')
        r.evaluate("FarmLondon.travel('bank'); FarmTogether.flush()")
        until(a,"FarmTogether.pose('ramya')?.place==='london-city'")
        follow(a,'ramya')
        assert a.evaluate("FarmLondon.here()==='bank'&&!!FarmSpaceTime.at()")
        before=a.evaluate("FarmGame.presence().x")
        r.keyboard.down('ArrowLeft');r.wait_for_timeout(730);r.keyboard.up('ArrowLeft')
        until(a,"x=>FarmGame.presence().x<x-5",before)
        a.wait_for_timeout(900)
        x,y=[p.evaluate('FarmGame.presence().x') for p in [a,r]]
        assert 10<=x-y<=26,(x,y)
        paradox(r,'jason')
        follow(m,'jason')
        paradox(r,'mei')
        r.evaluate("FarmGame.visitPlace('london-bank');FarmTogether.flush()")
        for p in [a,m]:until(p,"FarmGame.inspect().area==='london-bank'")
        m.keyboard.press('ArrowUp')
        assert not m.evaluate('FarmFollow.target')
        r.evaluate("FarmDay.previewMoment(Date.UTC(2015,3,22,18,7)/60000);FarmTowns.arrive('beijing');FarmTogether.flush()")
        until(a,"FarmTowns.key==='beijing'&&FarmGame.presence().place==='airport:beijing'&&FarmDay.time().minutes===1087&&FarmDay.time().year===2015")
        # Leave the live player at Panera, away from her character's usual room.
        # Upon disconnect, the follower should find only the local Ramya at home.
        r.evaluate("FarmDay.previewMoment(Date.UTC(2026,11,14,12,10)/60000);FarmGame.visitPlace('panera');FarmTogether.flush()")
        until(a,"FarmGame.presence().place==='panera'&&FarmDay.time().minutes===730")
        # The same name stays on the picker and trail through both transitions.
        a.evaluate("""()=>{
          window.trailNotes=[];
          const note=FarmGame.note;
          FarmGame.note=(text,...args)=>{
            // The return to the house may also trigger ordinary dialogue.
            if(/follow|stepped away|is here|live|zombie|computer-controlled/i.test(text))trailNotes.push(text);
            return note(text,...args);
          };
        }""")
        chip=a.locator('#farm-trail')
        assert chip.inner_text()=='Following Ramya ×'
        assert chip.get_attribute('aria-label')=='Stop following Ramya'
        assert m.evaluate('FarmSpaceTime.open()')
        m.locator('#st input[type=search]').fill('follow Ramya')
        row=m.locator('.st-list [data-follow=ramya]')
        assert row.inner_text()=='Follow Ramya'
        r.evaluate("FarmTogether.background()")
        until(a,"FarmFollow.zombie&&FarmFollow.target==='ramya'&&!FarmTogether.pose('ramya')")
        assert chip.inner_text()=='Following Ramya ×'
        assert not a.evaluate('trailNotes'),a.evaluate('trailNotes')
        assert a.evaluate("FarmGame.presence().place==='rabbit'&&FarmGame.inspect().actors.filter(x=>x.role==='ramya'&&!x.id.startsWith('porch:')).length===1")
        assert row.inner_text()=='Follow Ramya'
        chip.tap()
        follow(a,'ramya')
        assert a.evaluate("FarmFollow.zombie&&!FarmFollow.outgoing()?.role")
        # The existing trail requests a fresh grant from the room. It resumes
        # without another tap and the server still refuses a reciprocal cycle.
        a.evaluate('trailNotes.length=0')
        r.evaluate('FarmTogether.foreground();FarmTogether.flush()')
        until(a,"!!FarmTogether.pose('ramya')&&FarmFollow.target==='ramya'&&!FarmFollow.zombie&&FarmGame.presence().place==='panera'")
        assert row.inner_text()=='Follow Ramya'
        assert not a.evaluate('trailNotes'),a.evaluate('trailNotes')
        m.evaluate('closeModal()')
        assert chip.inner_text()=='Following Ramya ×'
        assert chip.get_attribute('aria-label')=='Stop following Ramya'
        paradox(r,'jason')
        chip.tap()
        assert not a.evaluate('FarmFollow.target')
        for page in (a,r):page.evaluate('FarmDay.localTime()')
        # A locked room would normally put Ramya on the pavement. Never
        # acknowledge that as a successful teleport or repeatedly retry.
        assert r.evaluate("""()=>{
            const here=FarmGame.presence();
            const locked=FarmGame.joinTrail({...here,place:'iv-hive',day:20161215,preview:true,minutes:730});
            const after=FarmGame.presence();
            return !locked&&here.place===after.place&&here.day===after.day;
        }""")
        print('PASS follow, trailing, room and clock changes, cycles, manual cancel, quiet fallback and automatic reconnection')
        # Proving the other channel moves the same role onto a tablet.
        redeem(tablet,'mei@example.org','mei')
        until(m,'!FarmTogether.familyActive()',timeout=15000)
        # An invited character may sponsor another person, without exposing
        # the other issuer's assignments or granting developer privileges.
        guest=new()
        story,notes=a.evaluate("[Homestead.storyKey,FarmLife.keyFor(Homestead.actor('ramya'))]")
        guest.add_init_script("localStorage.setItem("+json.dumps(story)+",'file:ramya');"+
                              "localStorage.setItem("+json.dumps(notes)+",JSON.stringify({'story-note':'my old story'}))")
        guest.goto(home)
        guest.locator('.invite-entry').wait_for()
        assert not guest.evaluate('FarmFamilyKeys.authorized()')
        assert tablet.evaluate("FarmJoin.identity('identity-list').then(r=>r.assignments.length)") == 0
        tablet.evaluate('''FarmInvites.select('',{storyKey:'test-jan',name:'Jan',sex:'Female',
          appearance:{...AvatarMaker.preset(3,'Female'),hair:3}})''')
        email='friend@example.invalid'
        tablet.fill('[name=email]',email)
        tap(tablet,'keys-prepare')
        tablet.locator('.invite-state:has-text("Saved")').wait_for()
        row=tablet.evaluate("FarmJoin.identity('identity-list').then(r=>r.assignments[0])")
        assert row['name']=='Jan' and row['email']==email
        redeem(guest,email,row['role'],tablet)
        assert guest.evaluate("FarmLife.profile.name==='Jan'&&FarmLife.profile.appearance.hair===3")
        assert not guest.evaluate("FarmLife.get('story-note')||FarmAccess.allowed()")
        assert guest.evaluate('''FarmJoin.identity('identity-revoke',{role:'mei'}).then(()=>false,e=>e.code===403)''')
        menu(a);tap(a,'keys-manage');tap(a,'trust-graph')
        a.locator('article').filter(has_text='Mei → Jan').first.wait_for()
        assert 'example.invalid' not in a.locator('#modal').inner_text()
        a.evaluate('closeModal()')
        # Revoking Mei ends both active and remembered access. Jan's access
        # survives and can be managed by the organizer.
        a.evaluate("FarmJoin.identity('identity-revoke',{role:'mei'})")
        until(tablet,'!FarmTogether.familyActive()&&!FarmFamilyKeys.authorized()')
        # The older installation was paused after handing off control.
        m.evaluate('FarmJoin.reconnect()')
        m.wait_for_selector('.invite-entry')
        assert r.evaluate('FarmTogether.familyActive()')
        r.evaluate('FarmTogether.flush();FarmCards.book()')
        until(r,"!document.querySelector('[data-choice=player-mei]')")
        assert r.locator('[data-choice=player-jason]').is_visible()
        assert guest.evaluate('FarmTogether.familyActive()')
        a.evaluate("role=>FarmJoin.identity('identity-revoke',{role})",row['role'])
        until(guest,'!FarmFamilyKeys.authorized()')
        assert a.evaluate('FarmTrust.check().then(t=>t.owner&&t.linked)')
        assert not errors,errors
        print('PASS assigned characters, letters, control handoff, delegated invitations and revocation')
    except:
        print(errors)
        for p in (a,m,r,tablet):
            if p.url.startswith(home):print(p.url,p.evaluate('document.querySelector("#modal")?.innerText')[:220])
        raise
    finally:
        b.close();server.terminate();server.wait()
