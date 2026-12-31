from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
origin='https://appassets.androidplatform.net/'
url=origin+'index.html'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':393,'height':852},device_scale_factor=1,is_mobile=True,has_touch=True)
    page.set_default_navigation_timeout(90000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    # Load local fonts and scripts from the same origin as the installed app.
    def intercept(route):
        req=route.request
        if req.url.startswith(origin):
            path=req.url[len(origin):]
            asset=(assets/path).resolve()
            if asset.is_relative_to(assets) and asset.is_file():
                return route.fulfill(path=asset)
        if req.url.startswith('https://thedynamiclinker.com/yhwh/ios/ancestral/api/weather/'):
            return route.fulfill(json={}, headers={'Access-Control-Allow-Origin':'*'})
        errors.append('Unexpected request '+req.url.split('?')[0])
        route.abort()
    page.route('**/*',intercept)
    page.add_init_script("""window.PorchNative={request:(id,raw)=>{
        const op=JSON.parse(raw).op;
        porchResult(id,200,op==='trust-me'?{linked:true,as:'b'.repeat(32),invites:[]}:
          op==='identity-list'?{assignments:[]}:{});
    }}""")
    page.add_init_script("localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32))")
    page.goto(url)
    page.click('#farm-settings')
    page.click('#kit-family')
    page.locator('#main h1').wait_for()
    assert 'Welcome home' in page.locator('#main h1').inner_text()
    page.screenshot(path='/tmp/ancestral-home.png')
    page.locator('[data-tab=family]').first.click()
    page.locator('[data-act=add-person]').first.click()
    page.locator('[name=name]').fill('Aunt Caroline')
    page.locator('[name=relation]').select_option('Aunt');page.locator('[name=phone]').fill('+15550101010')
    page.locator('[name=likes]').fill('gardening, old photos');page.locator('[name=knows]').fill('local history')
    page.locator('[name=skills]').fill('photography, writing')
    assert not page.locator('.appearance-disclosure').evaluate('el=>el.open')
    gap=page.evaluate("document.querySelector('[name=likes]').closest('label').getBoundingClientRect().top-document.querySelector('[data-act=pick-contact]').getBoundingClientRect().bottom")
    assert gap >= 16, gap
    page.locator('.appearance-disclosure summary').click()
    page.locator('[data-avatar-section=presets]').click()
    page.locator('[data-avatar-preset="6"]').click()
    page.locator('[data-avatar-section=face]').click()
    page.locator('[data-color-key=skin]').nth(16).click()
    page.locator('[data-color-key=eyes]').nth(4).click()
    page.locator('[data-style-key=facial][data-style-value="3"]').click()
    page.screenshot(path='/tmp/ancestral-avatar-face.png')
    page.locator('[data-avatar-section=hair]').click()
    page.locator('[data-style-key=hair][data-style-value="9"]').click()
    page.locator('[data-color-key=hairColor]').nth(10).click()
    page.locator('.character-preview').scroll_into_view_if_needed()
    page.screenshot(path='/tmp/ancestral-avatar-hair.png')
    page.locator('[data-avatar-section=hats]').click()
    page.locator('[data-style-key=hat][data-style-value="4"]').click()
    page.locator('[data-color-key=hatColor]').nth(12).click()
    page.locator('[data-avatar-section=glasses]').click()
    page.locator('[data-style-key=glasses][data-style-value="1"]').click()
    page.locator('[data-avatar-section=shirts]').click()
    page.locator('[data-style-key=shirt][data-style-value="4"]').click()
    page.locator('[data-color-key=shirtColor]').nth(7).click()
    page.locator('[data-avatar-section=pants]').click()
    page.locator('[data-style-key=pants][data-style-value="5"]').click()
    page.locator('[data-custom-color=pantsColor]').fill('#665544')
    page.locator('[data-style-key=shoes][data-style-value="4"]').click()
    page.locator('.character-preview').scroll_into_view_if_needed()
    page.screenshot(path='/tmp/ancestral-avatar-clothes.png')
    page.locator('#editor button[type=submit]').click()
    assert page.locator('#main h1').inner_text()=='Aunt Caroline'
    assert 'local history' in page.locator('main').inner_text()
    assert page.locator('.heart-panel .heart-count').inner_text()=='3/8'
    page.locator('[data-act=invite-person]').click()
    assert page.locator('#modal-title').inner_text()=='Invite Aunt Caroline'
    assert page.locator('#modal [name=phone]').input_value()=='+15550101010'
    assert page.locator('#modal [name=email]').is_visible()
    assert page.locator('[data-choice=keys-prepare]').inner_text()=='Create invite'
    assert not page.locator('[data-walk-code],[data-choice=join-copy]').count()
    page.locator('#modal .close').click()
    page.locator('[data-act=add-private-note]').first.click()
    page.locator('[name=kind]').select_option('Idea to explore')
    page.locator('[name=body]').fill('Turn family photographs into a shared archive.')
    page.locator('#editor button[type=submit]').click()
    assert page.locator('.heart-panel .heart-count').inner_text()=='4/8'
    assert 'Turn family photographs' in page.locator('.notebook-entry').inner_text()
    page.locator('[data-act=heart-roadmap]').click()
    assert 'Coming later' in page.locator('#editor').inner_text()
    page.locator('#editor button[type=submit]').click()
    page.screenshot(path='/tmp/ancestral-family.png')
    page.locator('[data-act=add-project-with]').first.click()
    page.locator('[name=title]').fill('Family archive')
    page.locator('[name=description]').fill('Digitize and preserve family photographs')
    page.locator('#editor summary:has-text("Funding")').click()
    page.locator('[name=target]').fill('$2,000')
    assert page.locator('[name=members]:checked').count()==2
    page.locator('#editor button[type=submit]').click()
    assert page.locator('#main h1').inner_text()=='Family archive'
    page.locator('[data-act=add-task]').first.click()
    page.locator('[name=title]').fill('Gather photographs')
    page.locator('[name=assignee]').select_option(label='Aunt Caroline')
    page.locator('#editor button[type=submit]').click()
    page.locator('[data-task]').check()
    assert page.locator('[data-task]').is_checked()
    page.locator('[data-act=add-github]').click()
    page.locator('[name=url]').fill('https://github.com/octocat/Hello-World')
    page.locator('[name=label]').fill('Family archive source')
    page.locator('#editor button[type=submit]').click()
    assert 'Family archive source' in page.locator('.resource-list').inner_text()
    page.locator('[data-act=integration-roadmap]').click()
    assert page.locator('#connections #links-github').is_visible()
    page.locator('#links-done').click()
    page.locator('.resource-panel').scroll_into_view_if_needed()
    page.screenshot(path='/tmp/ancestral-project.png')
    page.locator('nav [data-tab=messages]').click()
    page.locator('[data-act=open-chat]').click()
    page.locator('#sms-body').fill('Could we build a family archive?')
    page.screenshot(path='/tmp/ancestral-chat.png')
    page.reload()
    page.click('#farm-settings')
    page.click('#kit-family')
    page.locator('nav [data-tab=messages]').click();page.locator('[data-act=open-chat]').click()
    assert page.locator('#sms-body').input_value()=='Could we build a family archive?'
    page.locator('nav [data-tab=ideas]').click();page.locator('[data-act=open-project]').click()
    assert page.locator('[data-task]').is_checked()
    page.locator('nav [data-tab=about]').click()
    page.locator('[data-act=revenue-settings]').click()
    page.locator('[name=revenueGoal]').fill('10000')
    page.locator('#editor button[type=submit]').click()
    assert '$10,000' in page.locator('.settings-line').inner_text()
    page.locator('nav [data-tab=family]').click()
    for name in ['Spouse A','Spouse B']:
        page.locator('[data-act=add-person]').first.click()
        page.locator('[name=name]').fill(name)
        page.locator('[name=relation]').select_option('Spouse')
        page.locator('#editor button[type=submit]').click()
        assert page.locator('.heart-panel .heart-count').inner_text()=='0/8'
        page.locator('[data-act=all-family]').click()
    assert page.locator('.click-card').filter(has_text='Spouse').count()==2
    page.reload()
    page.click('#farm-settings')
    page.click('#kit-family')
    page.locator('nav [data-tab=family]').click()
    member=page.locator('.family-card').filter(has_text='Aunt Caroline')
    toggle=member.locator('.family-disclosure')
    assert toggle.get_attribute('aria-expanded')=='false'
    assert not member.locator('.family-tags').is_visible()
    toggle.click()
    assert member.locator('.family-tags').is_visible() and 'gardening' in member.inner_text()
    assert page.locator('main h1').inner_text()=='Family'
    toggle.click()
    assert not member.locator('.family-tags').is_visible()
    page.locator('#profile').click()
    assert page.locator('[data-act=edit-person]').is_visible() and not page.locator('#modal').is_visible()
    page.locator('[data-act=all-family]').click()
    page.locator('[data-act=open-person]').filter(has_text='Aunt Caroline').click()
    assert 'Turn family photographs' in page.locator('.notebook-entry').inner_text()
    assert page.locator('.heart-panel .heart-count').inner_text()=='5/8'
    for i in range(4):
        page.locator('[data-act=add-private-note]').first.click()
        page.locator('[name=body]').fill('A note number '+str(i))
        page.locator('#editor button[type=submit]').click()
    assert page.locator('.heart-panel .heart-count').inner_text()=='8/8'
    assert page.locator('.notebook-entry').count()==5
    page.locator('[data-act=edit-private-note]').first.click()
    page.locator('[name=body]').fill('Something worth remembering')
    page.locator('#editor button[type=submit]').click()
    assert 'Something worth remembering' in page.locator('.notebook-entry').first.inner_text()
    page.locator('nav [data-tab=about]').click()
    page.screenshot(path='/tmp/ancestral-about.png')
    state=page.evaluate('JSON.parse(localStorage.getItem("ancestral.v1"))')
    assert state['members'][0]['avatar']==6
    appearance=state['members'][0]['appearance']
    assert appearance['skin']=='#714835' and appearance['hair']==9 and appearance['hairColor']=='#b6b9b8'
    assert appearance['hat']==4 and appearance['glasses']==1 and appearance['shirt']==4
    assert appearance['pants']==5 and appearance['pantsColor']=='#665544' and appearance['shoes']==4
    assert appearance['facial']==3 and appearance['eyes']=='#4c82ac'
    assert state['projects'][0]['tasks'][0]['done']
    assert len(state['projects'][0]['resources'])==1
    assert state['settings']['revenueGoal']==10000
    assert sum(m['relation']=='Spouse' for m in state['members'])==2
    assert len(state['members'][0]['privateNotes'])==5
    page.evaluate('window.receiveBackup(JSON.stringify({version: 1,profile:{name:"Restored",avatar:1},members:[],projects:[]}))')
    page.locator('#editor button[type=submit]').click()
    assert 'Restored' in page.locator('#main h1').inner_text()
    assert page.evaluate('JSON.parse(localStorage.getItem("ancestral.v1")).profile.appearance.skin')=='#b97950'
    assert page.evaluate('JSON.parse(localStorage.getItem("ancestral.v1")).settings.revenueGoal')==1000
    if errors: raise AssertionError(errors)
    browser.close()
    print('PASS layered avatar choices and persistence, migrated legacy presets, family profiles, multiple spouses, live hearts, cap and extra notes, profile invitations, project groups/tasks, GitHub references, revenue setting, reloads, old backup restore, no browser errors')
