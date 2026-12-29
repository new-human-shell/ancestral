"""At the Panera register and at the counter. Only the food travels home."""
import runpy,os
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal
day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
def run(browser):
    page,errors=day['household'](browser,9,30)
    page.set_default_timeout(4500)
    def tap(k):
        b=page.locator(k).first
        reveal(page,b)
        b.tap()
        page.clock.run_for(180)
        assert not errors,errors
    def close():page.evaluate("closeModal()")
    def walk(kind,key):
        day['walk'](page,kind,key,'modal',26000)
        assert not errors,errors
    def click(k):tap('[data-choice="'+k+'"]')
    def words():return page.locator('#modal').inner_text()
    def checkout():
        click('coffee')
        page.locator('[data-choice=seat]').wait_for(state='attached')
        page.clock.run_for(900)
        assert '$0.00' in words()
    page.evaluate("FarmGame.visitPlace('panera')")
    page.clock.run_for(480)
    if os.getenv('TOOL_SHOTS'):page.screenshot(path='/tmp/inside-panera.png')
    assert {'Jasmine','Helen','Angela','Elisa','Dimitri'}<={x['label'] for x in day['data'](page)['actors']}
    expected={'Jo':'Jasmine','Mara':'Hayley','Bea':'Helen','Cal':'Hudson','Tess':'Angela','Sid':'Vince',
              'Window seat':'Randy','Headset':'Rachel','Tuesday regular':'Isha','cafe-bread':'Elisa',
              'cafe-pastry':'Dimitri','Window regular':'Omar','Booth regular':'Karima'}
    assert page.evaluate("""()=> {
        const names={};
        for(const place of ['panera','ihop','bbq'])for(const minutes of [360,560,645,785,1010,1310])
            for(const p of FarmDay.locals(place,{minutes,dayOfWeek:minutes===560?2:1}))
                if(FarmCoffee.contactName(p.id)){
                    if(FarmCoffee.contactName('local:'+p.id)!==p.name)return false;
                    names[p.id.slice(5)]=p.name;
                }
        return names;
    }""")==expected
    walk('look','sip-club')
    field=page.locator('.sip-reader input')
    field.fill('123')
    click('coffee')
    assert field.is_visible()
    field.fill('(555) 010-0001')
    checkout()
    assert 'Mei' not in words()
    close()
    walk('person','walk:Jo')
    assert 'Jasmine' in words()
    click('sip-club')
    number=os.getenv('ANCESTRAL_TEST_CLUB','5550100002')
    if 'ANCESTRAL_TEST_CLUB' not in os.environ:
        page.evaluate("""number=>localStorage.setItem(FarmLife.keyFor(FarmLife.profile)+'.private-cards',
          JSON.stringify([['sip-club',{name:'Mei',phone:number}]]))""",number)
    field.fill(number)
    checkout()
    assert 'Mei' in words() and 'Pastry' in words()
    if os.getenv('TOOL_SHOTS'):page.screenshot(path='/tmp/coffee-check.png')
    close()
    walk('person','walk:cafe-bread')
    assert 'Mei' in words() and 'Elisa' in words()
    close()
    def snacks():
        return page.evaluate("(({coffee,pastry})=>[coffee,pastry])(FarmLife.get('yard').stuff)")
    assert snacks()==[2,1]
    assert number not in page.evaluate("JSON.stringify(FarmLife.copy())")
    page.evaluate('FarmYard.pack()')
    click('drink')
    click('pastry')
    assert snacks()==[1,0]
    # Resolve old display names by stable scene IDs, never by another person's name.
    assert page.evaluate("""()=>{
        FarmLife.set('exchanges',[{key:'local:walk:Cal',name:'That guy',year:2026},
            {key:'local:other',name:'Cal',year:2026}]);
        return FarmCards.people().map(c=>[c.key,c.name]);
    }""")==[['local:walk:Cal','Hudson'],['local:other','Cal']]
    assert not errors,errors
    page.close()
if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:run(b)
    print('PASS Panera counter, staff, club lookup, coffee, free pastry, no number in save')
