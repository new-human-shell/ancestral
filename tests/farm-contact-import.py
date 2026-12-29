"""Manual, CSV, Apple vCard and Android contacts with offline, local-only fixtures."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def run(browser):
    p, errors = day['household'](browser, 12, 0)
    p.set_viewport_size({"width": 320, "height": 568})
    p.context.set_offline(True)
    p.set_default_timeout(2800)
    ev = p.evaluate
    def choice(key):
        p.locator('[data-choice="contact-'+key+'"]').tap()
        p.clock.run_for(60)
        assert not errors, errors
    def begin():
        ev("FarmContactImport.open(closeModal)")
        assert ev("modal.scrollWidth <= modal.clientWidth+1")
    def file(name,data):
        begin()
        with p.expect_file_chooser() as chooser:
            choice('file')
        chooser.value.set_files({"name":name, "mimeType":'text/plain', "buffer":data.encode()})
        choice('import')
    begin()
    choice('type')
    p.locator('[name=name]').last.fill('Ada')
    p.locator('[name=email]').last.fill('ada@example.org')
    choice('save')
    assert not ev('modal.open')
    file('apple.vcf', 'BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Test Kid\r\nitem1.TEL;TYPE=CELL:2025550148\r\nEND:VCARD\r\n'
           'BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Test Parent\r\nTEL;TYPE=HOME:2025550148\r\nEND:VCARD\r\n')
    file('google.csv','First Name,Last Name,E-mail 1 - Value,Phone 1 - Value\r\nAda,,ada@example.org,\r\n'
         '"Jun, Jr.",Park,jun@example.org,+12025550146\n小,雨,little@example.org,\n')
    entries = ev('FarmContactImport.list()')
    assert sum(c['name']=='Ada' for c in entries)==1
    assert sum(c['phone']=='+12025550148' for c in entries)==2
    assert any(c['name']=='Jun, Jr. Park' for c in entries)
    assert any(c['name']=='小 雨' for c in entries)
    # Browser multi-select, including a contact with no number.
    ev("""Object.defineProperty(navigator,'contacts',{configurable:true,value:{select:async (fields,opts)=>
      opts.multiple?[{name:['Web contact'],email:['web@example.org']}]:[]}})""")
    begin()
    choice('phone')
    choice('cancel')
    assert ev('FarmContactImport.list()')==entries
    begin()
    choice('phone')
    choice('import')
    assert ev("FarmContactImport.list().some(c=>c.email==='web@example.org')")
    ev("FarmContactImport.edit(FarmContactImport.list().find(c=>c.email==='web@example.org'),closeModal)")
    choice('remove')
    choice('delete')
    assert ev('FarmContactImport.list()')==entries
    assert 'jun@example.org' not in ev("JSON.stringify(FarmLife.copy())")
    # An import callback that arrives after leaving the dialog is ignored.
    ev("FarmContactImport.receive('expired',[{name:'Late',email:'late@example.org'}])")
    assert not ev('modal.open')
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b: run(b)
    print('PASS manual, phone selection, local vCard, Google CSV, editing, family sharing and cancel')
