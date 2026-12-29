"""In-game GPT. Synthetic account, microphone and copy target. No external calls."""
import os,runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name("farm-day.py")))
def run(browser):
    p,errors=farm['household'](browser,11,0)
    p.context.set_offline(True)
    ev=p.evaluate
    ev("""()=>{
        window.requests=[];window.clipboardTests=[];window.drafts=[];
        window.AncestralGPT={
            start(id){window.sid=id;},
            stop(id,cancel){if(!cancel)window.speechTest('done','')},
            compose(...args){drafts.push(args)},
            copy(text,launch){clipboardTests.push([text,launch])}
        };
        window.speechTest=(event,text)=>window.dispatchEvent(new CustomEvent('gpt-speech',{detail:{id:sid,event,text}}));
        window.Plan={command(type,raw){
            const q=JSON.parse(raw);
            requests.push({type,...q});
            if(type==='cancelVoice')return;
            const result=q.input?.includes('Hang')?'held':q.instructions?.startsWith('Clean')?'Cleaned up.':'A <button>text</button> answer';
            if(result==='held')return;
            const detail={type,result,accounts:[{email:'test@example.com',connected:true}],selected:0,
                textModels:[{slug:'test',display:'Test'}],requestId:q.requestId};
            queueMicrotask(()=>window.dispatchEvent(new CustomEvent('plan-result',{detail})));
        }};
        FarmGPT.open();
    }""")
    p.set_default_timeout(5000)
    def press(name):
        p.locator('#gpt-'+name).click()
        p.clock.run_for(40)
        assert not errors, errors
    ask=p.locator('#gpt-ask')
    assert p.locator('#gpt-modes button').all_text_contents()==['Chat','Edit records','Change game']
    assert p.locator('#gpt-chat[aria-pressed=true]').count()==1 and p.locator('#gpt-dot').is_hidden()
    assert p.locator('#gpt-account').text_content()=='Account · Model'
    press('mic')
    ev("speechTest('partial','I meant')")
    assert ask.input_value()=='I meant'
    ev("speechTest('segment','A long');speechTest('segment','dictation.')")
    press('mic')
    assert ask.input_value()=='A long dictation.'
    assert ev("requests.map(q=>q.type)")==['voiceAccount']
    press('polish')
    assert ask.input_value()=='Cleaned up.'
    press('undo')
    assert ask.input_value()=='A long dictation.'
    press('send')
    assert p.locator('.gpt-reply .gpt-words').text_content()=='A <button>text</button> answer'
    assert not p.locator('.gpt-words button').count()
    assert 'Ancestral Pixel' in p.locator('.gpt-reply .gpt-words').evaluate('el=>getComputedStyle(el).fontFamily')
    press('release-1')
    assert 'A <button>text</button> answer' in p.locator('#gpt-release-text').input_value()
    assert 'A long dictation.' not in p.locator('#gpt-release-text').input_value()
    press('chats')
    press('chat')
    ask.fill("Keep going")
    press('send')
    assert 'A long dictation.' in ev("requests.at(-1).input")
    ask.fill('Hang')
    press('send')
    press('cancel')
    assert ask.input_value()=='Hang'
    press('new')
    ask.fill('Paint a gate.')
    press('release')
    assert p.locator('#gpt-release[aria-pressed=true]').count()==1 and p.locator('#gpt-dot').is_visible()
    press('send')
    assert 'github.com/new-human-shell/ancestral' in p.locator('#gpt-release-text').input_value()
    assert ev("clipboardTests.length")==0
    press('edit-dot')
    press('open-dots')
    assert ev('drafts.pop()')==['dots','','']
    addr=p.locator('#gpt-address')
    for bad in ['.bad@dotmail.com','non@dotmail.com.test','a..b@dotmail.com','mail@-bad.dotmail.com','x@y.com','x@a.dotmail.com?cc=a@b.com']:
        addr.fill(bad)
        press('save-dot')
        assert addr.is_visible()
    addr.fill('name@space-1234.dotmail.com')
    press('save-dot')
    prompt=p.locator('#gpt-release-text')
    assert 'Paint a gate.' in prompt.input_value()
    prompt.fill('Paint a gate. ? & # 👒')
    press('publish')
    assert ev('drafts.pop()')==['work',prompt.input_value(),'']
    press('email-dot')
    assert ev('drafts.pop()')==['email',prompt.input_value(),'name@space-1234.dotmail.com']
    prompt.fill('門'*1000)
    assert p.locator('#gpt-publish').is_disabled()
    press('share')
    assert ev('drafts.pop()')==['share','門'*1000,'']
    assert not ev('clipboardTests.length')
    assert not any('Paint a gate' in q.get('input','') for q in ev('requests'))
    ev("closeModal(); FarmGPT.open()")
    press('chats')
    assert p.locator('.gpt-row').count()==2
    p.locator('.gpt-row button').first.click()
    ask.fill('Add a person')
    press('app-edit')
    assert p.locator('#gpt-app-edit[aria-pressed=true]').count()==1
    press('send')
    assert p.locator('#ws-ask').input_value()=='Add a person'
    assert not any(q['type']=='extend' for q in ev('requests'))
    ev('Workshop.back()')
    p.clock.run_for(120)
    assert ask.input_value()=='Add a person'
    # A browser transcript is cumulative. Interim words must be replaced,
    # never appended twice. A late result must not edit another draft.
    ev('''()=>{
        delete window.AncestralGPT;
        window.SpeechRecognition=class{
            start(){window.browserMic=this;}
            stop(){this.onend();}
            abort(){}
        };
        window.spoken=(str,final)=>Object.assign([{transcript:str}],{isFinal:final});
    }''')
    press('new')
    press('mic')
    ev("browserMic.onresult({results:[spoken('one',false)]})")
    ev("browserMic.onresult({results:[spoken('one',true),spoken('two',false)]})")
    assert ask.input_value()=='one two'
    press('mic')
    ev("browserMic.onresult({results:[spoken('late',true)]})")
    assert ask.input_value()=='one two'
    ev('()=>{window.links=[];window.open=(...args)=>links.push(args)}')
    press('release')
    press('send')
    p.locator('#gpt-release-text').fill('Try & inspect #1 + 2 🎄')
    press('publish')
    assert ev('links.length')==1
    assert ev("new URL(links[0][0]).origin")=='https://chatgpt.com'
    assert ev("new URL(links[0][0]).searchParams.get('prompt')")=='Try & inspect #1 + 2 🎄'
    assert ev("new URL(links[0][0]).searchParams.get('surface')")=='work'
    assert ev("links[0][2]")=='noopener,noreferrer'
    assert not errors,errors
    p.close()
if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:run(b)
    print('PASS GPT dictated drafts, requests, local chat, Workshop and release handoff')
