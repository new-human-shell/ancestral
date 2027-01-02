"""Admin travel decisions exercised on the actual phone and walking maps."""
import os, runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,10,0)
    p.context.set_offline(True)
    p.set_default_timeout(10000)
    ev=p.evaluate
    def click(selector):
        ev('selector=>document.querySelector(selector).click()',selector)
        assert not errors,errors

    ev('FarmTowns.arrive("seoul");FarmDay.showClock()')
    clocks=ev('modal.innerText')
    assert 'Seoul' in clocks and '7:00 PM' in clocks and 'Pflugerville' in clocks and '4:00 AM' in clocks,clocks
    ev('closeModal();FarmSpaceTime.open()')
    click('[data-st=bookmarks]')
    p.locator('.st-names input').fill('Korea')
    click('.st-names button')
    ev('closeModal();FarmTowns.walk("austin");FarmSpaceTime.setAt("Home");FarmSpaceTime.open()')
    click('[data-st=bookmarks]')
    assert p.locator('.st-saved .st-names').count()==2
    click('.st-saved .st-names:last-child button')
    assert ev('FarmTowns.key==="seoul"&&FarmGame.inspect().area==="airport"')

    ev('FarmFlights.calendar()')
    p.locator('input[type=file][accept*=ics]').last.set_input_files({
        'name':'test.ics','mimeType':'text/calendar',
        'buffer':b'BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nSUMMARY:Flight from ILM to CLT\r\nDTSTART:20270103T020000Z\r\nEND:VEVENT\r\nEND:VCALENDAR'})
    p.locator('[data-choice=choose-flight-0]').wait_for(state='attached')
    click('[data-choice=choose-flight-0]')
    assert ev('Array.from(document.querySelectorAll(".flight-plan select,.flight-plan input"),n=>n.value)')==['wilmington','charlotte','2027-01-02']
    click('[data-choice=save-plan]')
    assert ev("FarmLife.get('flightPlans')")==[dict(calendar=True,date='2027-01-02',**{'from':'wilmington','to':'charlotte'})]
    ev('''closeModal();window.NativeCapabilities={request(token,json){
      if(JSON.parse(json).op!=='query')throw Error('Expected read-only query');
      const rows=[['Lunch','Home',Date.now()],['AA 1123 CLT to AUS','CLT',Date.now()]];
      dispatchEvent(new CustomEvent('native-capability',{detail:{token,ok:true,value:{rows}}}));
    }};FarmFlights.calendar()''')
    click('[data-choice=phone-calendar]')
    assert 'Lunch' not in ev('modal.innerText')
    click('[data-choice=choose-flight-0]')
    assert ev('Array.from(document.querySelectorAll(".flight-plan select"),n=>n.value)')==['charlotte','austin']
    click('[data-choice=cancel]')
    assert ev('FarmLife.get("flightPlans").length')==1

    ev('closeModal();FarmGame.visitPlace("cep-court");FarmCep.use({id:"door"},FarmDay.time())')
    click('[data-choice=lab-wednesday]')
    assert ev('FarmGame.inspect().area==="cep-room"&&FarmCep.meeting()')
    ev('FarmGame.visitPlace("seoul-concert");FarmOverworld.open()')
    p.locator('.ow-tools input').fill('Telepathy')
    click('[data-place=seoul-concert]')
    ev('FarmTowns.guide("seoul","seoul-concert","Concert","booth")')
    assert ev('FarmTowns.waypoint(FarmGame.inspect().targets,"seoul-concert")?.id')=='booth'
    ev('FarmTowns.walk("wilmington");FarmOverworld.open()')
    p.locator('.ow-tools input').fill('Stroke')
    click('[data-place=nhrmc-head]')
    click('[data-choice=directions]')
    for area,goal in [('crossroads','nhrmc'),('nhrmc','nhrmc-elevator'),('nhrmc-head','nhrmc-stroke')]:
        ev("id=>FarmGame.visitPlace(id)",area)
        assert ev("id=>FarmTowns.waypoint(FarmGame.inspect().targets,id)?.id",area)==goal,(area,goal)
    p.emulate_media(reduced_motion='reduce')
    ev('FarmGlobe.cars()')
    click('[data-choice=ride]')
    click('[data-choice=keep-route]')
    assert ev('!modal.open&&FarmTowns.guiding==="wilmington"')
    ev('FarmGlobe.cars()')
    click('[data-choice=ride]')
    click('[data-choice=stop-route]')
    assert ev('!modal.open&&!FarmTowns.guiding')

    assert not ev('FarmGeography.discovered("ualberta-legislature")')
    ev('FarmGeography.use({geography:"ualberta-legislature"});closeModal()')
    assert ev('FarmGeography.discovered("loop-market").dest')=='ualberta-legislature'
    assert ev('FarmOverworld.world().byId.get("ualberta-legislature")?.discovery')
    ev('''FarmDay.previewMoment(Date.UTC(2027,6,3,12)/60000);FarmGame.visitParents();
        FarmDay.showClock();FarmWilmingtonVisit.toggle();FarmDay.previewMoment(Date.UTC(2027,6,6,12)/60000)''')
    assert ev('FarmDay.time().wilmingtonStay')
    ev('FarmTowns.walk("charlotte")')
    assert not ev('FarmDay.time().wilmingtonStay')
    ev('''()=>{const q=FarmYard.read();FarmForage.record(q,'Stone','Limestone',1,'austin','rocks');
       FarmLife.set('yard',q);FarmFieldGuides.open()}''')
    click('[data-app=rocks]')
    p.select_option('#field-place','austin')
    assert p.locator('.field-specimen[data-found=true]').count()==1
    p.select_option('#field-place','london')
    assert p.locator('.field-specimen[data-found=true]').count()==0
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS calendar choices, clocks, named trips, local and indoor routes, stays and Nature')
