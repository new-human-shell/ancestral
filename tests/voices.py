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
        page.fill('[name=guidance]', 'Calls me Button and talks about the peaches.')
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
        page.fill('[name=guidance]',GUIDANCE)
        expect(page.locator('#farm-voice-connect')).to_be_visible()
        page.locator('#farm-voice-back').tap()
        page.locator('#farm-teach').tap()
        expect(page.locator('[name=guidance]')).to_have_value(GUIDANCE)
        page.locator('#farm-voice-connect').tap()
        expect(page.locator('#farm-voice-generate')).to_be_enabled()
        assert not page.evaluate("voiceCalls.some(c=>c.type==='generateVoice')")
        generate(page)
        args=page.evaluate("voiceCalls.at(-1).args")
        ctx=json.loads(args['input'])
        assert ctx == dict(personId='piper',personName='Piper',relationship='Daughter',
                           age=page.evaluate("currentAge(getPerson('piper'))"),likes='',knows='',skills='',
                           listenerName='Avery',guidance=GUIDANCE)
        assert 'PRIVATE-FIXTURE' not in json.dumps(args) and 'personName' in args['instructions']
        valid=dict(version=1,personId='piper',personName='Piper',lines=LINES)
        for bad in [dict(valid,personId='rowan'), dict(valid,personName='Other'),
                    dict(valid,lines=LINES[:7]), dict(valid,lines=[LINES[0]]*8),
                    dict(valid,lines=['x'*281]+LINES[1:]), dict(valid,lines=[LINES[0]+'\nmalformed']+LINES[1:]),
                    dict(valid,op='addPerson')]:
            respond(page,bad)
            expect(page.locator('#farm-voice-status')).to_contain_text('mismatched')
            assert not page.evaluate("getPerson('piper').voice")
            generate(page)
        page.evaluate("window.failVoiceSave=true")
        respond(page,valid)
        expect(page.locator('#farm-voice-status')).to_contain_text('Could not save')
        assert not page.evaluate("getPerson('piper').voice")
        page.evaluate("window.failVoiceSave=false")
        generate(page)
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
        page.evaluate("window.earlier=voiceResponse")
        page.locator('#farm-voice-back').tap()
        page.locator('#farm-teach').tap()
        generate(page)
        page.evaluate("info=>earlier(JSON.stringify(info))",valid)
        assert not page.evaluate("getPerson('piper').voice")
        respond(page,valid)
        expect(page.locator('#farm-speech')).to_be_visible()
        assert page.locator('#farm-speech').inner_text() in LINES
        assert page.evaluate("getPerson('piper').voice")==dict(version=1,guidance=GUIDANCE,lines=LINES)
        assert page.evaluate("getPerson('rowan').voice.lines[0]").startswith('Button,')
        page.click('#modal [data-act=close-modal]')
        open_room(page)
        converse(page,'piper')
        assert page.locator('#farm-speech').inner_text() in LINES
        page.locator('#farm-teach').tap()
        expect(page.locator('[name=guidance]')).to_have_value(GUIDANCE)
        page.click('#modal [data-act=close-modal]')
        page.click('#farm-settings')
        page.click('nav [data-tab=family]')
        page.click('[data-act=open-person][data-id=piper]')
        page.click('[data-act=edit-person][data-id=piper]')
        page.fill('[name=name]','Piper Jane')
        page.click('#editor button[type=submit]')
        assert page.evaluate("getPerson('piper').voice.lines")==LINES
        exported=page.evaluate('JSON.stringify(state)')
        page.evaluate('value=>receiveBackup(value)',exported)
        page.click('#editor button[type=submit]')
        assert page.evaluate("getPerson('piper').voice.guidance")==GUIDANCE
        assert not issues,issues
        browser.close()
    print('PASS connected voice teaching, dialogue playback, defaults, account and member isolation, retry, editing, native save, restart and backup.')


if __name__=='__main__':
    run()
