from pathlib import Path
import os
from datetime import date
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':393,'height':852},device_scale_factor=1,is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url)
    page.click('#farm-settings')
    page.locator('nav [data-tab=family]').click()
    page.locator('[data-act=add-person]').first.click()
    assert page.locator('[name=sex][value=Female]').is_checked()
    assert not page.locator('#relation-custom').is_visible()
    page.locator('[name=name]').fill('Little cousin')
    page.locator('[name=relation]').select_option('Other')
    assert page.locator('#relation-custom').is_visible()
    page.locator('[name=customRelation]').fill('Little cousin')
    page.locator('[name=age]').fill('6')
    page.locator('.appearance-disclosure summary').click()
    page.locator('.character-preview').scroll_into_view_if_needed()
    page.screenshot(path='/tmp/ancestral-childnew.png')
    child=page.locator('.full-preview img').get_attribute('src')
    page.locator('[name=sex][value=Male]').check()
    assert page.locator('.full-preview img').get_attribute('src')!=child
    page.locator('[name=sex][value=Female]').check()
    page.locator('#editor button[type=submit]').click()
    assert '6 years old' in page.locator('main').inner_text()
    page.locator('[data-act=all-family]').click()
    page.locator('[data-act=add-person]').first.click()
    page.locator('[name=name]').fill('Grandma')
    page.locator('[name=relation]').select_option('Grandma')
    page.locator('[name=birthday]').fill('1945-06-10')
    assert page.locator('[name=age]').is_disabled()
    today=date.today()
    expected=today.year-1945-((today.month,today.day)<(6,10))
    assert page.locator('[name=age]').input_value()==str(expected)
    page.locator('.appearance-disclosure summary').click()
    page.locator('.character-preview').scroll_into_view_if_needed()
    page.screenshot(path='/tmp/ancestral-grandmanew.png')
    page.locator('#editor button[type=submit]').click()
    assert 'Birthday:' in page.locator('main').inner_text()
    page.locator('[data-act=all-family]').click()
    page.locator('[data-act=add-person]').first.click()
    page.locator('[name=name]').fill('Wife')
    page.locator('[name=relation]').select_option('Wife')
    page.locator('[name=age]').fill('31')
    page.locator('.appearance-disclosure summary').click()
    page.locator('.character-preview').scroll_into_view_if_needed()
    page.screenshot(path='/tmp/ancestral-adultnew.png')
    page.locator('#editor button[type=submit]').click()
    state=page.evaluate('JSON.parse(localStorage.getItem("ancestral.v1"))')
    assert state['members'][0]['age']==6 and state['members'][0]['appearance']['stage']==1
    assert state['members'][1]['birthday']=='1945-06-10' and state['members'][1]['age'] is None
    assert state['members'][1]['appearance']['stage']==4
    assert state['members'][2]['sex']=='Female' and state['members'][2]['appearance']['facial']==0 and state['members'][2]['relation']=='Wife'
    page.reload()
    page.click('#farm-settings')
    page.locator('nav [data-tab=family]').click()
    page.screenshot(path='/tmp/ancestral-demographicsfamily.png')
    page.locator('[data-act=open-person]').filter(has_text='Grandma').click()
    page.locator('[data-act=edit-person]').click()
    assert page.locator('[name=birthday]').input_value()=='1945-06-10'
    assert page.locator('[name=age]').input_value()==str(expected)
    page.locator('[name=birthday]').fill('')
    assert not page.locator('[name=age]').is_disabled()
    page.locator('[name=age]').fill('70')
    page.locator('#editor button[type=submit]').click()
    assert '70 years old' in page.locator('main').inner_text()
    # Legacy profiles: no names or relationships are rewritten; absent sex defaults female.
    page.evaluate('''window.receiveBackup(JSON.stringify({version:1,profile:{name:"Restored",avatar:1},members:[{id:"a",name:"A",relation:"Spouse",avatar:0,appearance:{facial:4}},{id:"b",name:"B",relation:"Wife",avatar:2}],projects:[]}))''')
    page.locator('#editor button[type=submit]').click()
    state=page.evaluate('JSON.parse(localStorage.getItem("ancestral.v1"))')
    assert [(x['name'],x['relation'],x['sex'],x['appearance']['facial']) for x in state['members']]==[('A','Spouse','Female',0),('B','Wife','Female',0)]
    assert not errors,errors
    browser.close()
print('PASS: age and birthday (including current calculated age), automatic child and senior appearances, sex selection, no default facial hair, custom relationship, legacy spouse migration, persistence')
