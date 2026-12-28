"""Exercise teaching, persistence, account boundaries and real-message separation in the Android UI."""
import json
import os
from playwright.sync_api import expect, sync_playwright
import farm

GUIDANCE = (
    'Calls me Chickpea. Keeps it short, asks about books and remembers the page.\n'
    + 'She points to the margin and asks, “这句话是什么意思？” 📚\n' * 200
    + 'Her last question is always, “Shall we read one more?”'
)
SECOND_NOTE = 'She calls the dog 教授 when he tilts his head.'
ROWAN_NOTE = 'Calls me Button and talks about the peaches.'
LINES = [f'Chickpea, was page {i} the one you wanted to show me?' for i in range(12)]
TEST_BRIDGE = """
window.voiceCalls = [];
window.testSignedIn = false;
window.voiceResponse = null;
window.Plan = {command(type, json) {
  const args=JSON.parse(json); voiceCalls.push({type,args});
  const send=(result,extra={})=>dispatchEvent(new CustomEvent('plan-result',{detail:{
    type, requestId:args.requestId, selected:0,
    accounts:[{email:'synthetic@example.invalid',connected:testSignedIn,signedIn:testSignedIn}],
    result, ...extra
  }}));
  if (type==='voiceAccount') return queueMicrotask(()=>send(''));
  if (type==='voiceLogin') {testSignedIn=true; queueMicrotask(()=>send(''));return}
  if (type==='generateVoice') window.voiceResponse = send;
}};
"""


def pending(page):
    page.wait_for_function("!!window.voiceResponse")


def generate(page):
    page.evaluate("window.voiceResponse=null")
    page.locator('#farm-voice-generate').tap()
    pending(page)


def respond(page, info):
    page.evaluate("info=>voiceResponse(JSON.stringify(info))", info)


def open_room(page):
    page.goto((farm.ASSETS/'index.html').as_uri())
    page.evaluate("""() => {
        AncestralNative.saveAgent=(before,after)=>{
            if(window.failVoiceSave || AncestralNative.load()!==before)return false;
            localStorage.family=after;return true;
        };
    }""")
    expect(page.locator('#farm-settings')).to_be_visible()
    farm.interact(page, 'door', 'home')


def converse(page, ident):
    farm.interact(page, 'person', ident)

def check_history(page, entries):
    history = page.locator('#farm-voice-history')
    if not history.evaluate('element => element.open'):
        history.locator('summary').click()
    notes = history.locator('.farm-voice-note-text')
    assert notes.all_text_contents() == entries


def check_upgrade(page):
    # The afternoon build saved both the original and a cumulative replacement.
    original = [f'Old greeting {i}' for i in range(12)]
    earlier = dict(version=1, guidance='Original', lines=original)
    later = dict(version=1, guidance='Original\n\nAddition', lines=LINES)
    saved = dict(voice=later, voiceNotes=[dict(id='legacy', text='Original'),
                                         dict(id='new', text='Addition')],
                 voiceHistory=[dict(noteIds=['legacy'], lines=original),
                               dict(noteIds=['legacy','new'], lines=LINES)])
    page.evaluate("""data=>{
        const raw=JSON.parse(AncestralNative.load());
        const resident=raw.members.find(p=>p.id==='piper');
        delete resident.voiceMode;
        Object.assign(resident,data);
        AncestralNative.save(JSON.stringify(raw));
    }""", saved)
    open_room(page)
    page.evaluate('delete window.Plan')
    converse(page,'piper')
    assert page.locator('#farm-speech').inner_text() in original
    assert page.evaluate("getPerson('piper').voice")==earlier
    assert page.evaluate("getPerson('piper').voiceHistory.length")==2
    page.click('#farm-teach')
    check_history(page,['Original','Addition'])
    page.locator('[data-voice-version]').tap()
    assert page.locator('#farm-speech').inner_text() in LINES
    open_room(page)
    assert page.evaluate("getPerson('piper').voice")==later
    assert page.evaluate("!voiceCalls.some(c=>c.type==='generateVoice')")

    # Regenerating the same description must not overwrite the other take.
    takes = page.evaluate("""lines=>{
        const history=FarmVoiceHistory;
        const source=getPerson('piper');
        const first=history.generated(source,{version:1,guidance:'Addition',lines});
        const second=history.generated(first,{version:1,guidance:'Addition',lines:lines.map(s=>'Again '+s)});
        return history.normalize(second).voiceHistory;
    }""",original)
    assert [entry['noteIds'] for entry in takes[-2:]]==[['new'],['new']]
    assert takes[-2]['lines']==original and takes[-1]['lines']!=original
    saved['voiceNotes'][0]['deletedAt']='2026-12-25T23:00:00Z'
    assert not page.evaluate("data=>FarmVoiceHistory.normalize(data).voice",saved)
    assert page.evaluate("voice=>FarmVoiceHistory.normalize({voice,voiceHistory:[]}).voice",earlier)==earlier


def run():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
        page, _ = farm.connect(browser)
        page.add_init_script(TEST_BRIDGE)
        page.clock.install()
        issues = []
        page.on('pageerror', lambda e: issues.append(str(e)))
        open_room(page)
        page.evaluate("""() => {
          state.members.find(x=>x.id==='piper').notes='PRIVATE-FIXTURE';
          save();
        }""")
        converse(page,'rowan')
        expect(page.locator('#farm-read')).to_be_visible()
        page.locator('#farm-teach').tap()
        page.fill('[name=guidance]', ROWAN_NOTE)
        page.locator('#farm-voice-connect').tap()
        generate(page)
        args=page.evaluate("voiceCalls.at(-1).args")
        assert farm.LETTER not in json.dumps(args) and farm.ROWAN not in json.dumps(args)
        respond(page,dict(version=1,personId='rowan',personName='Rowan',
                          lines=[f'Button, can we try peach number {i}?' for i in range(12)]))
        expect(page.locator('#farm-read')).to_have_text('Read message')
        expect(page.locator('#farm-teach')).to_be_visible()
        cursor='ancestral.mail.read.' + farm.ME + '.' + farm.ROWAN
        assert not page.evaluate('key=>localStorage.getItem(key)',cursor)
        page.locator('#farm-read').tap()
        expect(page.locator('#farm-speech')).to_have_text(farm.LETTER)
        expect(page.locator('#farm-teach')).to_be_hidden()
        page.click('#modal [data-act=close-modal]')
        page.evaluate('window.testSignedIn=false;window.voiceCalls=[]')
        converse(page,'piper')
        page.locator('#farm-teach').tap()
        expect(page.locator('[name=guidance]')).to_have_value('')
        page.fill('[name=guidance]',GUIDANCE)
        expect(page.locator('#farm-voice-connect')).to_be_visible()
        page.locator('#farm-voice-back').tap()
        page.locator('#farm-teach').tap()
        expect(page.locator('[name=guidance]')).to_have_value('')
        page.locator('#farm-voice-draft').tap()
        expect(page.locator('[name=guidance]')).to_have_value(GUIDANCE)
        page.locator('#farm-voice-add').tap()
        expect(page.locator('[name=guidance]')).to_have_value('')
        check_history(page,[GUIDANCE])
        assert not page.evaluate("voiceCalls.some(c=>c.type==='generateVoice')")
        page.locator('#farm-voice-back').tap()
        page.locator('#farm-teach').tap()
        expect(page.locator('[name=guidance]')).to_have_value('')
        expect(page.locator('#farm-voice-draft')).to_be_hidden()
        page.fill('[name=guidance]',SECOND_NOTE)
        page.locator('#farm-voice-connect').tap()
        expect(page.locator('#farm-voice-generate')).to_be_enabled()
        assert not page.evaluate("voiceCalls.some(c=>c.type==='generateVoice')")
        generate(page)
        args=page.evaluate("voiceCalls.at(-1).args")
        ctx=json.loads(args['input'])
        assert ctx == dict(personId='piper',personName='Piper',relationship='Daughter',
                           age=page.evaluate("currentAge(getPerson('piper'))"),likes='',knows='',skills='',
                           listenerName='Avery',guidance=SECOND_NOTE)
        assert 'PRIVATE-FIXTURE' not in json.dumps(args) and 'personName' in args['instructions']
        valid=dict(version=1,personId='piper',personName='Piper',lines=LINES)
        status=page.locator('#farm-voice-status')
        send=page.locator('#farm-voice-generate')
        # Legacy bridge errors included an unhelpful reference to a connection
        # panel only available in the workshop. Keep the latest note on retry.
        page.evaluate("""voiceResponse('',{message:'Could not finish this step. Try again or use the connection details below.',
                      stage:'Write farm greetings',reason:'Timed out'})""")
        expect(status).to_contain_text('timed out while writing greetings')
        expect(status).to_contain_text('Your note is saved')
        expect(send).to_have_text('Retry greetings')
        generate(page)
        assert page.evaluate("voiceCalls.at(-1).args.input")==args['input']
        assert page.evaluate("getPerson('piper').voiceNotes.length")==2
        page.evaluate("""voiceResponse('',{reason:'HTTP 401',message:'Reconnect this account.'})""")
        expect(page.locator('#farm-voice-connect')).to_have_text('Reconnect ChatGPT')
        page.locator('#farm-voice-connect').tap()
        generate(page)
        # Stop and the deadline both cancel only their own request. A late
        # callback from either must never apply to a new editor or retry.
        for stop in [True,False]:
            request=page.evaluate("voiceCalls.at(-1).args.requestId")
            page.evaluate("() => {window.expired=voiceResponse;}")
            if stop:
                page.locator('#farm-voice-stop').tap()
                expect(status).to_contain_text('Stopped')
            else:
                page.clock.fast_forward(190001)
                expect(status).to_contain_text('did not reply in time')
            assert page.evaluate('voiceCalls.at(-1)')==dict(type='cancelVoice',args=dict(requestId=request))
            expect(page.locator('[name=guidance]')).to_be_editable()
            generate(page)
            page.evaluate('info=>expired(JSON.stringify(info))',valid)
            assert not page.evaluate("getPerson('piper').voice")
        page.evaluate("info=>voiceResponse(JSON.stringify(info)+'\\n'+JSON.stringify(info))",valid)
        expect(status).to_contain_text('mismatched')
        generate(page)
        for bad in [dict(valid,personId='rowan'), dict(valid,personName='Other'),
                    dict(valid,lines=LINES[:7]), dict(valid,lines=[LINES[0]]*8),
                    dict(valid,lines=['x'*281]+LINES[1:]), dict(valid,lines=[LINES[0]+'\nmalformed']+LINES[1:]),
                    dict(valid,op='addPerson')]:
            respond(page,bad)
            expect(page.locator('#farm-voice-status')).to_contain_text('mismatched')
            assert not page.evaluate("getPerson('piper').voice")
            generate(page)
            assert page.evaluate("JSON.parse(voiceCalls.at(-1).args.input).guidance")==SECOND_NOTE
        page.evaluate("voiceResponse('{}',{selected:1,accounts:[{}, {connected:true,email:'different@example.invalid'}]})")
        expect(page.locator('#farm-voice-status')).to_contain_text('account changed')
        page.locator('#farm-voice-back').tap()
        page.locator('#farm-teach').tap()
        generate(page)
        page.evaluate("getPerson('piper').knows='Stones';save()")
        respond(page,valid)
        expect(page.locator('#farm-voice-status')).to_contain_text('profile changed')
        page.locator('#farm-voice-back').tap()
        page.locator('#farm-teach').tap()
        generate(page)
        page.evaluate("() => {window.earlier=voiceResponse;}")
        request=page.evaluate("voiceCalls.at(-1).args.requestId")
        page.locator('#farm-voice-back').tap()
        assert page.evaluate('voiceCalls.at(-1)')==dict(type='cancelVoice',args=dict(requestId=request))
        page.locator('#farm-teach').tap()
        generate(page)
        page.evaluate("info=>earlier(JSON.stringify(info))",valid)
        assert not page.evaluate("getPerson('piper').voice")
        # The native bridge defers delivery while the app is backgrounded.
        # Crossing the foreground deadline must not discard a queued reply.
        page.evaluate("""() => {
            Object.defineProperty(document,'hidden',{value:true,configurable:true});
            document.dispatchEvent(new Event('visibilitychange'));
        }""")
        page.clock.fast_forward(190001)
        page.evaluate("""() => {
            delete document.hidden;
            document.dispatchEvent(new Event('visibilitychange'));
        }""")
        expect(status).to_contain_text('Writing greetings')
        page.evaluate("window.failVoiceSave=true")
        count=page.evaluate("voiceCalls.length")
        page.evaluate("info=>voiceResponse('Here are your greetings.\\n```json\\n'+JSON.stringify(info)+'\\n```')",valid)
        expect(status).to_contain_text('Could not save')
        expect(send).to_have_text('Retry save')
        assert not page.evaluate("getPerson('piper').voice")
        page.evaluate("window.failVoiceSave=false")
        send.tap()
        assert page.evaluate("voiceCalls.length")==count
        expect(page.locator('#farm-speech')).to_be_visible()
        assert page.locator('#farm-speech').inner_text() in LINES
        assert page.evaluate("getPerson('piper').voice")==dict(version=1,guidance=SECOND_NOTE,lines=LINES)
        saved_notes=page.evaluate("getPerson('piper').voiceNotes")
        assert [note['text'] for note in saved_notes]==[GUIDANCE,SECOND_NOTE]
        assert all(note['createdAt'] for note in saved_notes)
        assert page.evaluate("getPerson('rowan').voiceNotes.map(n=>n.text)")==[ROWAN_NOTE]
        assert page.evaluate("getPerson('rowan').voice.lines[0]").startswith('Button,')
        page.click('#modal [data-act=close-modal]')
        open_room(page)
        converse(page,'piper')
        assert page.locator('#farm-speech').inner_text() in LINES
        page.locator('#farm-teach').tap()
        expect(page.locator('[name=guidance]')).to_have_value('')
        check_history(page,[GUIDANCE,SECOND_NOTE])
        page.click('#modal [data-act=close-modal]')
        page.click('#farm-settings')
        page.click('#kit-family')
        page.click('nav [data-tab=family]')
        page.click('[data-act=open-person][data-id=piper]')
        page.click('[data-act=edit-person][data-id=piper]')
        page.fill('[name=name]','Piper Jane')
        page.click('#editor button[type=submit]')
        assert page.evaluate("getPerson('piper').voice.lines")==LINES
        exported=page.evaluate('JSON.parse(JSON.stringify(state))')
        # Rowan's data simulates a backup created before teaching notes had their own field.
        old_rowan=next(p for p in exported['members'] if p['id']=='rowan')
        del old_rowan['voiceNotes']
        old_rowan.pop('voiceHistory',None)
        page.evaluate('value=>receiveBackup(JSON.stringify(value))',exported)
        page.click('#editor button[type=submit]')
        assert page.evaluate("getPerson('piper').voiceNotes")==saved_notes
        open_room(page)
        converse(page,'rowan')
        page.evaluate('delete window.Plan')
        page.locator('#farm-teach').tap()
        expect(page.locator('[name=guidance]')).to_have_value('')
        check_history(page,[ROWAN_NOTE])
        legacy_addition='She makes up a new name for each peach.'
        page.fill('[name=guidance]',legacy_addition)
        page.locator('#farm-voice-add').tap()
        expect(page.locator('[name=guidance]')).to_have_value('')
        check_history(page,[ROWAN_NOTE,legacy_addition])
        migrated=page.evaluate("getPerson('rowan').voiceNotes")
        assert migrated[0]['text']==ROWAN_NOTE and migrated[0]['createdAt'] is None
        assert migrated[1]['text']==legacy_addition and migrated[1]['createdAt']
        check_upgrade(page)
        assert not issues,issues
        browser.close()
    print('PASS connected voice teaching, dialogue playback, defaults, account and member isolation, retry, editing, native save, restart and backup.')


if __name__=='__main__':
    run()
