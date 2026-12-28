"""Real mobile desk. Letters, toy programs and time spent on LD stay in the save."""
from pathlib import Path
import importlib.util
import os
from playwright.sync_api import sync_playwright

spec=importlib.util.spec_from_file_location("farm_day",Path(__file__).with_name("farm-day.py"))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)

def test_desk(browser):
    p,errors=farm.household(browser,14,0)
    p.set_default_timeout(3000)
    outgoing=[]
    p.on('request',lambda r:outgoing.append(r.url) if r.url.startswith(('http:','https:','ws:','wss:')) else None)
    def show(app):
        p.evaluate('id=>FarmDesk.open(id)',app)
        assert not errors,errors
    def screen():
        return p.locator('.dx-view').inner_text()
    def choose(label,selector='.dx button'):
        button=p.locator(selector).filter(has_text=label)
        assert button.count(),(label,screen())
        button.first.evaluate('b=>b.click()')
        assert not errors,errors
    def summary():
        return p.evaluate('FarmDesk.summary()')
    def reload():
        p.reload()
        p.clock.run_for(300)
        assert not errors,errors

    farm.walk(p,'portal','town','town')
    farm.walk(p,'portal','panera','panera')
    farm.walk(p,'work','work','work')
    farm.click(p,'#farm-action')
    farm.click(p,'[data-laptop-desk=desktop]')
    assert p.locator('.dx-icon').count()==12
    farm.click(p,'.dx-back')
    farm.click(p,'[data-laptop-tab=mail]')
    farm.click(p,'[data-laptop-desk=mail]')
    assert p.locator('.dx-mail').count()==20
    n=summary()['letters']
    p.fill('#dx-search','2014')
    assert 0<p.locator('.dx-mail:visible').count()<20
    choose('One more chair')
    assert summary()['letters']==n-1
    choose('Try the seating plan')
    assert 'One conversation.' in screen()
    choose('+ Chair')
    assert 'The other 2' in screen()
    farm.click(p,'.dx details summary')
    choose('The restaurant')
    assert 'Bread & colleagues' in screen()
    choose('Back to the letter')
    p.fill('#dx-reply','The napkin has the last word.')
    choose('Send in game')
    choose('Next letter')
    choose('One more chair')
    assert 'Are you going to tell the bread?' in screen()
    choose('Star')
    choose('Archive')
    choose('Stars')
    choose('One more chair')
    choose('Move to inbox')
    choose('Inbox')
    choose('What does the fourth person think?')
    choose('Run the little model')
    choose('Needs one')
    choose('Next beat')
    assert 'Beat 1' in screen()
    show('mail')
    choose('I thought I’d never need this')
    choose('Draw the old example')
    choose('5')
    assert '3 × 3' in screen()
    show('drafts')
    choose('Next Thursday?')
    assert '2020' in screen()
    draft='The pancakes are <i>still</i> here & so am I.'
    p.fill('#dx-reply',draft)
    reload()
    show('drafts')
    choose('Next Thursday?')
    assert p.input_value('#dx-reply')==draft
    choose('Send in game')
    assert draft in screen() and not p.locator('.dx-letter i').count()
    choose('Next letter')
    choose('Next Thursday?')
    assert 'I just got back.' in screen()
    show('mail')
    choose('Along the coast')
    choose('Two people, one camera')
    assert p.locator('.dx-attachment').count()==1
    choose('Keep a copy')
    choose('coast.pix')
    assert 'Show in Files' in screen()
    for _ in range(3): farm.click(p,'.dx-back')
    p.fill('#dx-reply','Were there two people?')
    choose('Send in game')
    choose('Next letter · +104 weeks')
    choose('Along the coast')
    assert 'where we left it' in screen() and summary()['week']==1

    show('terminal')
    def command(value):
        p.fill('#dx-command',value)
        choose('Run')
    command('open /media/coast.pix')
    assert 'Show in Files' in screen()
    farm.click(p,'.dx-back')
    command('mkdir paper')
    command('cd paper')
    command('echo hello > note')
    command('cat note')
    assert p.locator('#dx-output').inner_text().endswith('hello')
    command('edit note')
    assert p.input_value('#dx-text')=='hello'
    p.fill('#dx-text','new copy')
    choose('Save')
    farm.click(p,'.dx details summary')
    choose('Copy version')
    assert p.input_value('#dx-text')=='hello'
    farm.click(p,'.dx-back')
    for _ in range(6): choose('why')
    for _ in range(5): choose('simplify')
    assert 'Who?' in screen() and 'No such command' in screen()
    command('cat /drafts/actually-final')
    assert 'Do this.' in screen()
    command('make ancestral')
    for depth in (1,2,3):
        assert str(depth)+' / 3' in p.locator('.dx-title').inner_text()
        choose('Ramya')
        choose('Laptop')
        choose('Run Ancestral')
    assert 'Out of tables.' in screen()
    show('browser')
    p.fill('#dx-url','https://example.invalid/')
    choose('Go')
    assert 'Try a bookmark' in screen()
    show('gates')
    for steps in [[(0,0)],[(0,1),(2,2)],[(0,0),(1,1),(2,3)],[(0,1),(0,2),(1,2),(3,4)]]:
        for pair in steps:
            for i,value in enumerate(pair): p.select_option('#dx-wire-'+str(i),str(value))
            choose('NAND','.dx-bar:last-of-type button')
        assert 'Every column matches' in screen()
        choose('Build again' if len(steps)==4 else 'Next circuit')
    choose('Turing')
    choose('Run 64')
    assert 'Halted · 4' in screen()
    choose('Kleene')
    choose('Keep the empty word')
    for word in ['A BA','BA A A','BA BA BA','A A BA A BA']:
        for tile in word.split(): choose(tile,'.dx .dx-bar:last-of-type button')
        choose('Keep this word')

    show('company')
    assert summary()['products']==64 and summary()['available']==4
    choose('Offers')
    choose('Principal AI engineer')
    choose('Offer a smaller job')
    assert summary()['pay']==655 and summary()['available']==2
    def friday():
        show('company')
        choose('Finish this week')
        choose('Next week')
    def ship(project,answer):
        show('projects')
        choose(project,'.dx-row')
        choose('Build a first copy')
        if project=='ix':
            choose('Delete the compiler')
            assert 'second computer' in screen()
        choose(answer)
        choose('Ship it')
    def teach(project):
        show('projects')
        choose(project,'.dx-row')
        choose('Teach two customers')
        choose('Host three more')

    ship('ix','Leave the compiler')
    assert summary()['available']==0 and summary()['sales']==57
    friday()
    teach('ix')
    friday()
    ship('Think','Bind each bird')
    friday()
    assert summary()['contract'] is None and summary()['available']==4
    teach('Think')
    ship('Optimal','Keep the proportions')
    friday()
    teach('Optimal')
    assert summary()['products']==600 and not summary()['freeMorning']
    friday()
    assert summary()['freeMorning'] and 'There isn’t one.' in screen()
    choose('Sit a little longer')
    assert 'Exactly.' in screen()
    show('forge')
    choose('Ask what they use it for')
    choose('ix','.dx-row')
    choose('Fork & inspect')
    choose('Fetch the archive twice')
    assert 'still fails' in screen()
    choose('Check the local source')
    choose('Submit patch in game')
    assert 'Merged' in screen() and summary()['products']==619
    show('company')
    choose('Books')
    choose('Stock · +41')
    assert summary()['booksIn']==105
    reload()
    assert summary()['freeMorning'] and summary()['products']==660
    assert p.evaluate("FarmLife.get('desk').files['/paper/note']")=='new copy'
    assert p.evaluate("FarmLife.get('journal').filter(x=>x.id==='free-morning').length")==1
    show('files')
    assert 'home/' not in screen()
    p.evaluate("FarmLife.set('age',28)")
    p.evaluate("FarmLife.open('laptop')")
    farm.click(p,'[data-laptop-desk=old-home]')
    assert 'What they were doing while I slept' in screen()
    assert p.locator('.dx-relic').count()==5
    choose('Thursday would be great')
    choose('Turn it over')
    assert 'His friend was back in town' in screen() and draft not in screen()
    choose('Put it back')
    choose('A napkin')
    choose('Turn it over')
    assert 'The restaurant' in screen() and 'pancake houses' in screen()
    choose('Put it back')
    choose('The little square at nine')
    choose('Turn it over')
    assert 'Week 6' in screen() and 'ix, Think, Optimal' in screen()
    choose('Put it back')
    choose('Keep this copy')
    assert 'second computer' in screen()
    choose('Put it back')
    choose('Light coming in')
    choose('Turn it over')
    assert 'I see you too' in screen()
    choose('Put it back')
    assert p.locator('.dx-relic').count()==6
    choose('Before anybody got up')
    choose('Turn it over')
    assert 'third step' in screen()
    reload()
    p.evaluate("FarmLife.open('old-home')")
    assert p.locator('.dx-relic').count()==6
    choose('Terminal')
    command('cat work')
    assert 'Week 6' in screen()
    command('echo overwrite > work')
    assert 'read only' in screen()
    command('open work')
    assert 'Lulu can get dressed' in screen()
    show('files')
    choose('home/')
    assert 'What they were doing' in screen()
    for size in [dict(width=320,height=640),dict(width=690,height=340)]:
        p.set_viewport_size(size)
        for name in ['desktop','mail','company','projects','contracts','files','gates','tape','terminal','recursive','morning','old-home']:
            show(name)
            assert p.locator('.dx-view').evaluate('b=>b.scrollWidth<=b.clientWidth+2'),(name,size)
    p.evaluate("FarmLife.start({profile:{id:'ramya',name:'Ramya'}})")
    assert summary()['week']==1 and not summary()['freeMorning']
    show('recursive')
    choose('Jason')
    show('contracts')
    choose('Principal AI engineer')
    assert 'Jason’s counteroffer' in screen()
    assert not outgoing,outgoing
    assert not errors,errors
    p.close()

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    test_desk(browser)
    browser.close()
print('farm desk passed')
