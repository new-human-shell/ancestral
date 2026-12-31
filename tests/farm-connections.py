"""Exercise the real release WebView and browser assets without live credentials."""
import json
import os
import runpy
import tempfile
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

ROOT=Path(__file__).resolve().parents[1]
TEST_KEY='github_pat_'+'x'*24
REPO={'full_name':'example/world','private':True,'language':'JavaScript','description':'<b>Plan</b>', 'default_branch':'main'}
FAMILY={'version':1,'profile':{'name':'Jason','id':'self'},'members':[{'id':i,'name':i.title()} for i in ('mei','ramya','luna')],
        'projects':[{'id':'cabin','title':'Cabin','resources':[],'tasks':[],'members':[]}]}
def run():
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        output=Path(tmp)/'web'
        runpy.run_path(str(ROOT/'ios-web/build.py'))['build'](output)
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
        page=browser.new_page(viewport={'width':335,'height':630},is_mobile=True,has_touch=True,service_workers='block')
        page.set_default_timeout(4500)
        page.set_default_navigation_timeout(40000)
        errors=[];requests=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        def respond(route):
            req=route.request
            url=urlparse(req.url)
            if url.netloc=='api.github.com':
                assert req.method=='GET' and req.headers.get('authorization')=='Bearer '+TEST_KEY
                assert req.headers.get('referer') is None and req.headers.get('cookie') is None
                requests.append(url.path)
                assert url.path in ['/user','/user/repos']
                return route.fulfill(headers={'access-control-allow-origin':'*'},json={'login':'tester'} if url.path=='/user'
                                     else [REPO,{'full_name':'bad/../../path'}])
            assert url.netloc=='test.invalid'
            path=output/url.path[1:]
            if path.is_file():return route.fulfill(path=path)
            return route.abort()
        page.route('**/*',respond)
        page.add_init_script("""if(!localStorage.getItem('ancestral.family-device.v1')){
        localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.jason');
      }
      for(const id of ['austin','wilmington'])localStorage.setItem('ancestral.sky.v1.'+id,JSON.stringify({
        id,entries:[],refresh:Date.now()+600000,observation:{at:Date.now(),temp:15,wind:2,station:'TEST',symbol:'fair'}
      }));
      window.SpeechRecognition=class{
          start(){this.onresult({results:[[{transcript:'Add a task'}]]})}
          abort(){}
        }""")
        page.goto('https://test.invalid/index.html')
        page.evaluate('config=>AncestralNative.save(JSON.stringify(config))',FAMILY)
        page.reload()
        page.evaluate('FarmLife.open("phone")')
        page.click('[data-shortcut=notes]')
        page.click('#modal .connections-mic')
        expect(page.locator('#modal textarea')).to_have_value('Add a task')
        page.click('[data-choice=connections]')
        page.click('#links-note')
        expect(page.locator('#ws-ask')).to_have_value('Add a task')
        page.click('#ws-dialog .connections-mic')
        expect(page.locator('#ws-ask')).to_have_value('Add a task Add a task')
        expect(page.locator('#ws-login')).to_be_visible()
        page.click('#ws-back')
        expect(page.locator('#links-note')).to_be_visible()
        page.click('#links-back')
        expect(page.locator('#modal textarea')).to_have_value('Add a task')
        page.evaluate("FarmDesk.open()")
        page.click('.dx-accounts')
        page.click('#links-github')
        assert page.locator('#connections').evaluate('(d)=>d.scrollWidth<=d.clientWidth+1')
        page.fill('#links-secret','do-not-accept-passwords')
        page.click('#links-connect')
        assert requests==[]
        page.click('#links-eye')
        expect(page.locator('#links-secret')).to_have_attribute('type','text')
        page.click('#links-eye')
        expect(page.locator('#links-secret')).to_have_attribute('type','password')
        page.fill('#links-secret',TEST_KEY)
        page.click('#links-connect')
        page.fill('#connections [type=search]','world')
        page.click('.links-list button')
        page.keyboard.press('Escape')
        expect(page.locator('#connections [type=search]')).to_have_value('world')
        page.click('.links-list button')
        expect(page.locator('#connections')).to_contain_text('<b>Plan</b>')
        assert page.locator('#connections b').count()==0
        assert requests==['/user','/user/repos']
        page.click('#links-pin')
        page.click('#links-pin')
        links=page.evaluate('JSON.parse(AncestralNative.load()).projects[0].resources')
        assert len(links)==1 and links[0]['url']=='https://github.com/example/world'
        page.click('#links-draft')
        assert 'Cabin' in page.input_value('#ws-ask') and 'example/world' in page.input_value('#ws-ask')
        assert TEST_KEY not in page.evaluate('JSON.stringify(localStorage)+JSON.stringify(sessionStorage)+document.body.innerHTML')
        page.click('#ws-login')
        page.click('#ws-send')
        assert TEST_KEY not in page.input_value('#handoff-prompt')
        page.evaluate('history.back()')
        expect(page.locator('#ancestral-handoff')).not_to_be_visible()
        expect(page.locator('#ws-dialog')).to_be_visible()
        page.click('#ws-send')
        page.fill('#handoff-reply',json.dumps({'changes':[{'op':'addTask','project':'Cabin','title':'Review the kitchen'}]}))
        page.get_by_role('button',name='Use reply').click()
        expect(page.locator('#ws-preview')).to_contain_text('Review the kitchen')
        assert page.evaluate('JSON.parse(AncestralNative.load()).projects[0].tasks')==[]
        page.click('#ws-install')
        assert page.evaluate('JSON.parse(AncestralNative.load()).projects[0].tasks[0].title')=='Review the kitchen'
        expect(page.locator('#modal')).not_to_be_visible()
        page.click('[data-act=integration-roadmap]')
        page.click('#links-github')
        page.click('#links-disconnect')
        expect(page.locator('#links-github')).to_have_text('Connect GitHub')
        page.click('#links-done')
        page.click('[data-act=integration-roadmap]')
        page.click('#links-github')
        assert page.input_value('#links-secret')==''
        page.evaluate("""() => {
            window.nativeRequests=[];
            AncestralNative.githubRead=(id,page,token)=>{
              nativeRequests.push(page);
              dispatchEvent(new CustomEvent('ancestral-repositories',{detail:{id,status:401,raw:''}}));
            };
        }""")
        page.fill('#links-secret',TEST_KEY)
        page.click('#links-connect')
        expect(page.locator('#connections')).to_contain_text('Expired or invalid token')
        assert page.evaluate("nativeRequests")==[0]
        assert not errors,errors
        browser.close()
        print('Passed. Voice drafts, browser handoff, GitHub pages, token isolation, link persistence and native expiry.')
if __name__=='__main__':run()
