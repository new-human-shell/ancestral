"""UI regression test on an empty installation using an externally supplied definition."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
    page = browser.new_page(viewport={'width':320, 'height':760}, is_mobile=True, has_touch=True)
    page.set_default_timeout(4500)
    page.add_init_script("""window.Plan={command(type) {
      setTimeout(()=>dispatchEvent(new CustomEvent('plan-result',{detail:{
        type, selected:0, accounts:[{connected:true,signedIn:true}]
      }})),15)
    }}""")
    page.goto(url)
    page.click('#farm-settings')
    page.click('#agent-connect')
    fixture = json.loads((Path(__file__).parent/'workshop-fixtures.json').read_text())['Orchard']
    page.evaluate("""tool => {document.getElementById('ws-json').value=JSON.stringify(tool); document.getElementById('ws-check').click()}""", fixture)
    page.click('#ws-install')
    for attempt in range(2):
        if attempt:
            page.reload()
            page.click('#farm-settings')
        page.wait_for_selector('#agent-connect .fc-text')
        assert page.get_attribute('#agent-connect','aria-label') == 'Family guide, Talk to us'
        assert page.inner_text('nav [data-tab=home]') == 'Orchard'
        assert page.evaluate("document.body.scrollWidth <= innerWidth")
    page.evaluate("""dispatchEvent(new CustomEvent('plan-result',
       {detail:{type:'status',selected:0,accounts:[{connected:false}]}}))""")
    assert page.get_attribute('#agent-connect','aria-label') == 'Connect agent'
    page.click('#agent-connect')
    page.click('#ws-undo')
    assert page.text_content('nav [data-tab=home]') == 'Home'
    browser.close()
    print("Control rendering, restart, connection changes and undo passed.")
