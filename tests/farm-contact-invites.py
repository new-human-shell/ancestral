"""Offline contact batches. Real local family worker, synthetic SMS and mail apps."""
import hashlib
import json
import os
from pathlib import Path
from identity_fixture import delivered_link
import re
import runpy
import subprocess

from playwright.sync_api import expect, sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
host='a'*64
secret=hashlib.sha256(host.encode()).hexdigest()


def run(browser,server):
    p,errors=farm['household'](browser,12,0)
    p.set_viewport_size({'width':320,'height':568})
    p.set_default_timeout(10000)
    p.context.set_offline(True)
    p.clock.resume()
    requests=[]
    def relay(data):
        requests.append(data)
        server.stdin.write(json.dumps(data)+'\n')
        server.stdin.flush()
        code,body=json.loads(server.stdout.readline())
        return {'code':code,'body':body}
    p.expose_function('localRelay',relay)
    ev=p.evaluate
    ev("""() => {
        localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        FarmTogether.transport=localRelay;
        window.fetch=async (url,opts)=>{
            if(!String(url).endsWith('/api/together'))throw Error('offline');
            const {code,body}=await localRelay(JSON.parse(opts.body));
            return new Response(JSON.stringify(body),{status:code});
        };
        window.changes=[];window.sends=[];window.drafts=[];window.allowed=false;
        Object.assign(AncestralNative,{
            requestSms:k=>{changes.push(k);allowed=true;smsChanged()},
            smsAccess:()=>JSON.stringify({send:allowed}),
            sendSms:(phone,msg)=>{sends.push([phone,msg]);return 'Submitted to Android'}
        });
        window.PorchNative={email:(a,msg)=>drafts.push(['email',a,msg]),draft:(a,msg)=>drafts.push(['sms',a,msg])};
        // Each address must match a genuine character. The phone book cannot
        // introduce a new avatar just by giving an entry a name or ID.
        window.cast=Array.from({length:22},(_,i)=>({
          key:'ally-'+i,name:'Friend '+String.fromCharCode(65+i),year:2019,place:'Town'
        }));
        cast[2]={key:'mei',name:'Mei'};cast[3]={key:'luna',name:'Luna'};cast[4]={key:'gage',name:'Gage'};
        FarmLife.set('kinBook',cast.filter(c=>c.key.startsWith('ally-')).map(c=>({id:c.key,name:c.name,created:true})));
        FarmLife.set('exchanges',cast);
        const book=cast.map((c,i)=>({
          name:c.name,phone:'+120255502'+String(i).padStart(2,'0'),email:''
        }));
        book[2].email='mei@example.invalid';
        book[20].email='sample@example.invalid';book[20].phone='';
        book.push({name:'Not a cast member',phone:'+12025550199'});
        window.AncestralNative.inviteContacts=(token,field,query,action)=>{
          if(field!=='name'||action!=='roster')throw Error('Expected read-only roster');
          queueMicrotask(()=>FarmDirectory.contactResults(token,book,'ok',false));
        };
        FarmCards.book('potential');
    }""")
    ids=ev('cast.map(c=>c.key)')
    expect(p.locator('[data-choice^="potential-"]')).to_have_count(22)
    def select(index):
        p.tap(f'[data-choice="potential-{ids[index]}"]')
    for i in range(20):
        select(i)
    assert not any(row['op']=='identity-assign' for row in requests)
    assert ev('!changes.length&&!sends.length&&!drafts.length')
    p.tap('[data-choice=send-invites]')
    expect(p.locator('.join-offer')).to_contain_text('20 of 20 can sign in')
    assert ev('!changes.length&&!sends.length&&!drafts.length')
    offers=[r for r in requests if r['op']=='identity-assign']
    assert len(offers)==20
    numbers=[row['phone'] for row in offers]
    assert numbers==['+120255502'+str(i).zfill(2) for i in range(20)]
    assert not re.search('Not a cast member|12025550199',json.dumps(offers))
    assert offers[4]['profile']['name']=='Gage'
    assert offers[2]['role']=='mei' and offers[3]['role']=='luna'
    assert offers[2]['email']=='mei@example.invalid'
    assert offers[0]['ref']!=offers[1]['ref']
    def api(op,key=host,**fields):
        reply=relay(dict(key=key,op=op,id='0'*32,family=True,**fields))
        assert reply['code']==200,reply
        return reply['body']
    # Assignment alone creates no session. Simulate a recipient opening
    # the separately addressed verification on each of five installations.
    assert not any(r['active'] for r in api('identity-list')['assignments'])
    for index,contact in enumerate(numbers[:5]):
        key=str(index+1)*64
        assert api('identity-request',key,contact=contact)['waiting']
        assert api('identity-check',key)['waiting']
        row=next(r for r in api('identity-list')['assignments'] if r.get('phone')==contact)
        assert not row.get('requests')
        proof=delivered_link(server,contact)
        assert api('identity-confirm',proof)['confirmed']
        assert api('identity-check',key)['role']==row['role']
    ev("async()=>FarmTogether.familyEnter({...await FarmTrust.api('family-me'),key:FarmTrust.device()})")
    ev('FarmTogether.flush()')
    for _ in range(100):
        if ev('FarmTogether.members().length===5'):break
        p.wait_for_timeout(100)
    assert ev('FarmTogether.members().length===5'),(ev('FarmTogether.members()'),errors)
    assert ev("cast.slice(0,5).every(c=>FarmInvites.joined({character:c.key}))")
    assert ev("!FarmInvites.joined({character:cast[5].key})")
    # Mix phone and email sign-in and check no SMS permission is requested.
    ev("FarmCards.book('potential')")
    expect(p.locator('[data-choice^="potential-"]')).to_have_count(17)
    select(20)
    select(21)
    p.tap('[data-choice=send-invites]')
    expect(p.locator('.join-offer')).to_contain_text('2 of 2 can sign in')
    assert ev('!changes.length&&!sends.length&&!drafts.length')
    assert ev('modal.scrollWidth<=modal.clientWidth+1')
    offers=[r for r in requests if r['op']=='identity-assign']
    assert len(offers)==22
    assert offers[-2]['email']=='sample@example.invalid'
    assert offers[-1]['phone']=='+12025550221'
    # Single saves should need no additional trip through Invite. Target
    # Ramya's existing character, including the phone and email together.
    ev("FarmCards.book('game')")
    p.fill('.directory-search input','Ramya Kottapalli')
    p.tap('[data-choice=add-contact]')
    assert p.input_value('#editor [name=name]')=='Ramya Kottapalli'
    p.fill('#editor [name=phone]','202 555 0135')
    p.fill('#editor [name=email]','ramya@example.invalid')
    expect(p.locator('.contact-grant')).to_contain_text('as Ramya')
    p.tap('[data-choice=contact-save]')
    expect(p.locator('#toast')).to_contain_text('Ramya can sign in')
    def ramya():
        return next(r for r in api('identity-list')['assignments'] if r['role']=='ramya')
    assert ramya()['phone']=='+12025550135' and ramya()['email']=='ramya@example.invalid'
    # Update only one channel on her family card and keep the other.
    ev("personEditor('ramya')")
    p.fill('#editor [name=phone]','202 555 0136')
    p.fill('#editor [name=notes]','never upload this note')
    p.tap('#editor [type=submit]')
    expect(p.locator('#toast')).to_contain_text('Ramya can sign in')
    assert ramya()['phone']=='+12025550136' and ramya()['email']=='ramya@example.invalid'
    assert 'never upload this note' not in json.dumps(requests)
    # Her original Contacts row still contains the old number. Changing
    # just the email must not roll the newer Family number back.
    ev('''window.ramyaRow=JSON.parse(localStorage.getItem(FarmLife.keyFor(FarmLife.profile)+'.private-imports'))[0];
          FarmContactImport.edit(ramyaRow,closeModal)''')
    assert p.input_value('#editor [name=phone]')=='+12025550135'
    p.fill('#editor [name=email]','rk@example.invalid')
    ev("document.querySelector('#toast').textContent=''")
    p.tap('[data-choice=contact-save]')
    expect(p.locator('#toast')).to_contain_text('Ramya can sign in')
    assert ramya()['phone']=='+12025550136' and ramya()['email']=='rk@example.invalid'
    # Sign in on two installations and disconnect just the iOS one.
    for key,dest,platform in [('6'*64,'+12025550136','ios'),('7'*64,'rk@example.invalid','android')]:
        assert api('identity-request',key,contact=dest,platform=platform,version=3)['waiting']
        assert api('identity-confirm',delivered_link(server,dest))['confirmed']
        assert api('identity-check',key,version=3)['role']=='ramya'
    # An existing assignment may still receive a public download link.
    ev("FarmInvites.select('ramya')")
    p.tap('[data-choice=share-phone]')
    assert ev("drafts[0][1]==='+12025550136'&&drafts[0][2].includes('/download')&&!drafts[0][2].includes('/verify/')")
    ev('drafts.length=0')
    ev('FarmInvites.devices()')
    ios=p.locator('.trust-log article').filter(has_text='Ramya · iPhone or iPad')
    ios.locator('[data-choice=identity-device]').tap()
    p.tap('[data-choice=identity-disconnect]')
    expect(p.locator('.trust-log')).to_contain_text('Ramya · Android')
    expect(ios).to_have_count(0)
    assert relay(dict(key='6'*64,op='identity-check',id='0'*32,family=True,version=3))['code']==410
    assert api('identity-check','7'*64,version=3)['role']=='ramya'
    # Revoked sign-in is never recreated by unrelated edits or app boot.
    ev('FarmInvites.requests()')
    record=p.locator('.trust-log article').filter(has_text='Ramya')
    record.locator('[data-choice=identity-manage]').tap()
    p.tap('[data-choice=identity-remove]')
    p.tap('[data-choice=identity-revoke]')
    expect(p.locator('.trust-log')).to_contain_text('Mei')
    expect(record).to_have_count(0)
    grants=sum(r['op']=='identity-assign' for r in requests)
    ev('FarmContactImport.edit(ramyaRow,closeModal)')
    p.fill('#editor [name=name]','Ramya K')
    p.tap('[data-choice=contact-save]')
    ev("personEditor('ramya')")
    p.fill('#editor [name=notes]','private')
    p.tap('#editor [type=submit]')
    ev('FarmInvites.picker()')
    p.wait_for_timeout(300)
    assert sum(r['op']=='identity-assign' for r in requests)==grants
    assert ev('!changes.length&&!sends.length&&!drafts.length')
    p.add_init_script('''window.fetch=async(url,opts)=>{
        if(!String(url).endsWith('/api/together'))throw Error('offline');
        const {code,body}=await localRelay(JSON.parse(opts.body));
        return new Response(JSON.stringify(body),{status:code});
    };''')
    p.reload(timeout=60000)
    p.wait_for_function('FarmFamilyKeys.authorized()')
    assert all(a['role']!='ramya' for a in api('identity-list')['assignments'])
    assert sum(r['op']=='identity-assign' for r in requests)==grants
    # A connection failure during Save used to leave Ramya on the local
    # phone only. Retry on restart, taking just the two explicit fields.
    ev('''window.normal=FarmTogether.transport;
          FarmTogether.transport=q=>{
            if(q.op==='identity-list')throw Error('offline');
            return normal(q);
          };
          personEditor('ramya')''')
    p.fill('#editor [name=phone]','1 (202) 555-0137')
    p.fill('#editor [name=email]','first@example.invalid')
    p.fill('#editor [name=notes]','private offline note')
    p.tap('#editor [type=submit]')
    expect(p.locator('#toast')).to_contain_text('Sign-in will sync')
    ev("personEditor('ramya')")
    p.fill('#editor [name=email]','second@example.invalid')
    p.tap('#editor [type=submit]')
    expect(p.locator('#toast')).to_contain_text('Sign-in will sync')
    assert all(a['role']!='ramya' for a in api('identity-list')['assignments'])
    p.reload(timeout=60000)
    p.wait_for_function('FarmFamilyKeys.authorized()')
    expect(p.locator('#toast')).to_contain_text('Ramya can sign in')
    assert ramya()['phone']=='+12025550137' and ramya()['email']=='second@example.invalid'
    assert 'private offline note' not in json.dumps(requests)
    assert 'first@example.invalid' not in json.dumps(requests)
    assert sum(r['op']=='identity-assign' for r in requests)==grants+1
    # If a second device revokes access before reconnecting, an older
    # offline edit must not resurrect the assignment.
    ev('''window.normal=FarmTogether.transport;
          FarmTogether.transport=q=>{
            if(q.op==='identity-list')throw Error('offline');
            return normal(q);
          };
          personEditor('ramya')''')
    p.fill('#editor [name=phone]','(202) 555-0138')
    p.tap('#editor [type=submit]')
    expect(p.locator('#toast')).to_contain_text('Sign-in will sync')
    api('identity-revoke',role='ramya')
    ev("FarmTogether.transport=normal; dispatchEvent(new Event('online'))")
    expect(p.locator('#toast')).to_contain_text('Review sign-in')
    assert all(a['role']!='ramya' for a in api('identity-list')['assignments'])
    assert sum(r['op']=='identity-assign' for r in requests)==grants+1
    # New household characters retain a single stable assignment when
    # reached through their Family profile and the Invite editor.
    ev('personEditor()')
    p.fill('#editor [name=name]','Aunt Rose')
    p.fill('#editor [name=phone]','202 555 0199')
    p.tap('#editor [type=submit]')
    expect(p.locator('#toast')).to_contain_text('Aunt Rose can sign in')
    ev("FarmInvites.contact(state.members.find(p=>p.name==='Aunt Rose'))")
    p.tap('[data-choice=identity-edit]')
    p.fill('#invite-email','rose@example.invalid')
    p.tap('[data-choice=keys-prepare]')
    expect(p.locator('.invite-state')).to_contain_text('Saved')
    [rose]=[r for r in api('identity-list')['assignments'] if r['name']=='Aunt Rose']
    assert rose['phone']=='+12025550199' and rose['email']=='rose@example.invalid'
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            server=subprocess.Popen(['node','tests/porch-test.mjs'],env={**os.environ,'TEST_IDENTITY_DELIVERY':'mock','TEST_FAMILY_PIN':secret},
                                    stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
            try:run(browser,server)
            finally:server.terminate();server.wait()
    print('PASS 20 explicit contact invitations, address verification, direct saves, optional app link, two channels and device revocation, offline retries and stale edits')
