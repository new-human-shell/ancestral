"""Offline contact batches. Real local family worker, synthetic SMS and mail apps."""
import hashlib
import json
import os
from pathlib import Path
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
        const list=Array.from({length:22},(_,i)=>({
          id:'test'+i, name:i<2?'Alex':'Friend '+String.fromCharCode(65+i), character:'',
          phone:'+120255501'+String(i).padStart(2,'0'),email:'',photo:'private image'
        }));
        list[2].character='mei';list[2].name='Mei';
        list[3].character='luna';list[3].name='Luna';
        list[4].character='gage';list[4].name='Gage';
        list[20].email='sample@example.invalid';list[20].phone='';
        window.FarmContactImport={list:()=>list};
        FarmCards.book('potential');
    }""")
    for i in range(20):
        p.tap('[data-choice=potential-test'+str(i)+']')
    assert not any(row['op']=='identity-assign' for row in requests)
    assert ev('!changes.length&&!sends.length&&!drafts.length')
    p.tap('[data-choice=send-invites]')
    expect(p.locator('.join-offer')).to_contain_text('20 private texts')
    assert ev('changes')==['send']
    assert ev('!drafts.length')
    sent=ev('sends')
    assert len(sent)==20
    download='https://ld0.org/ancestral/download'
    assert len({dest for dest,_ in sent})==20
    assert all(message==download for _,message in sent)
    offers=[r for r in requests if r['op']=='identity-assign']
    assert [row['phone'] for row in offers]==[dest for dest,_ in sent]
    assert not re.search('private image|test[0-9]+', json.dumps(offers))
    assert offers[4]['profile']['name']=='Gage'
    assert offers[2]['role']=='mei' and offers[3]['role']=='luna'
    assert offers[0]['ref']!=offers[1]['ref']
    def api(op,key=host,**fields):
        reply=relay(dict(key=key,op=op,id='0'*32,family=True,**fields))
        assert reply['code']==200,reply
        return reply['body']
    # A public download creates no session. Simulate a recipient opening
    # the separately addressed verification on each of five installations.
    assert not any(r['active'] for r in api('identity-list')['assignments'])
    for index,(contact,_) in enumerate(sent[:5]):
        key=str(index+1)*64
        assert api('identity-request',key,contact=contact)['waiting']
        assert api('identity-check',key)['waiting']
        row=next(r for r in api('identity-list')['assignments'] if r.get('phone')==contact)
        [message]=row['requests']
        assert message['contact']==contact
        proof=message['url'].split('#')[1]
        assert api('identity-confirm',proof)['confirmed']
        assert api('identity-check',key)['role']==row['role']
    ev("async()=>FarmTogether.familyEnter({...await FarmTrust.api('family-me'),key:FarmTrust.device()})")
    ev('FarmTogether.flush()')
    for _ in range(100):
        if ev('FarmTogether.members().length===5'):break
        p.wait_for_timeout(100)
    assert ev('FarmTogether.members().length===5'),(ev('FarmTogether.members()'),errors)
    assert ev("FarmContactImport.list().slice(0,5).every(c=>FarmInvites.joined(c))")
    assert ev("!FarmInvites.joined(FarmContactImport.list()[5])")
    # Denied SMS access and private emails use distinct, reviewed drafts.
    ev("""()=>{
        allowed=false;AncestralNative.requestSms=k=>{changes.push(k);smsChanged()};
        FarmCards.book('potential')
    }""")
    p.tap('[data-choice=potential-test20]')
    p.tap('[data-choice=potential-test21]')
    p.tap('[data-choice=send-invites]')
    expect(p.locator('[data-choice=contact-draft]')).to_be_visible()
    assert ev('!drafts.length&&sends.length===20')
    assert ev('modal.scrollWidth<=modal.clientWidth+1')
    p.tap('[data-choice=contact-draft]')
    p.tap('[data-choice=contact-draft]')
    drafts=ev('drafts')
    assert drafts[0][:2]==['email','sample@example.invalid']
    assert drafts[1][:2]==['sms','+12025550121']
    assert drafts[0][-1]==drafts[1][-1]==download
    assert all('sample@' not in row[-1] and '1202555' not in row[-1] for row in drafts)
    assert ev('sends.length===20&&changes.length===2')
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            server=subprocess.Popen(['node','tests/porch-test.mjs'],env={**os.environ,'TEST_FAMILY_PIN':secret},
                                    stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
            try:run(browser,server)
            finally:server.terminate();server.wait()
    print('PASS 20 explicit contact invitations, address verification, one SMS grant, private drafts, recipient matching')
