"""A private joke only for Ramya on a modern visit."""
import runpy,os
from playwright.sync_api import sync_playwright
farm=runpy.run_path('tests/farm-day.py')
with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
    p,errors=farm['household'](b)
    for name,year,expected in [('Jason',2026,False),('Ramya',2016,False),('Ramya',2026,True)]:
        p.evaluate("""([name,y])=>{
          FarmGame.refresh({profile:name==='Jason'?state.profile:state.members.find(m=>m.name===name)});
          FarmDay.previewMoment(Date.UTC(y,11,28,10)/60000);FarmGame.visitPlace('hyderabad-home');
        }""",[name,year])
        for k in ('satish','roopa'):
            p.evaluate("k=>FarmAsia.meet(FarmFamilyHistory.people('hyderabad-home',FarmDay.time()).find(p=>p.historyId===k),FarmDay.time())",k)
            assert ('This isn’t a game, Ramya.' in p.locator('#modal').text_content())==expected
            if expected:
                p.locator('[data-choice=stay]').tap()
                assert len(p.locator('.life-speaker p').text_content())>32
            p.evaluate('closeModal()')
    assert not errors,errors
print('PASS Hyderabad conversations differ by parent, year and player')
