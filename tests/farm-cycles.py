"""Offline journal, calendar, storage boundaries and game dates. No real health data."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 12, 0, day=28)
    p.context.set_offline(True)
    p.set_default_timeout(3000)
    ev = p.evaluate
    modal = p.locator('#modal')

    def control(key):
        return modal.locator(f'[data-cycle="{key}"]')

    def tap(key, group='cycle'):
        modal.locator(f'[data-{group}="{key}"]').tap()
        p.clock.run_for(50)
        assert not errors, errors
        assert ev("modal.scrollWidth<=modal.clientWidth+1"), (key, modal.inner_text())

    def fill(name, value):
        modal.locator(f'[name={name}]').fill(str(value))

    def journal():
        return ev("JSON.parse(localStorage.getItem(FarmLife.keyFor(FarmLife.profile)+'.device-cycles'))")

    def launch():
        ev('FarmYahweh.open()')
        for key in ['health', 'real', 'cycle']:
            tap(key, 'yh')

    p.set_viewport_size({'width': 320, 'height': 568})
    launch()
    before = ev('FarmLife.copy()')
    assert journal() is None
    assert control('2026-12-29').is_disabled()
    tap('2026-12-04')
    tap('flow-4')
    tap('symptom-cramps')
    fill('notes', 'Private <button>note</button>')
    tap('save')
    tap('2026-12-01')
    tap('flow-2')
    fill('through', '2026-12-05')
    tap('save')
    days = journal()['days']
    assert len(days) == 5
    assert days['2026-12-04']['period'] == 4
    assert days['2026-12-04']['symptoms'] == ['Cramps']
    assert 'Estimated start Dec 29, 2026' in modal.inner_text()
    assert control('2026-12-29').get_attribute('data-mark') == 'estimate'
    tap('log')
    tap('flow-1')
    tap('save')
    assert 'Cycle day 28' in modal.inner_text()  # Spotting is independent.
    tap('history')
    assert modal.locator('.cy-list button').count() == 6
    assert 'Private <button>note</button>' in modal.inner_text()
    tap('2026-12-04')
    tap('flow-0')
    tap('save')
    assert journal()['days']['2026-12-04'] == {
        'symptoms': ['Cramps'], 'notes': 'Private <button>note</button>'}
    tap('2026-12-04')
    tap('flow-3')
    tap('save')
    tap('trends')
    assert modal.locator('.cy-counts>*').all_text_contents() == [
        'Flow', 'This', 'Prior', 'Logged', '6', '0', 'Spotting', '1', '0', 'Light', '4', '0',
        'Medium', '1', '0', 'Heavy', '0', '0']
    modal.locator('.cy-scrub').press('ArrowLeft')
    assert 'Dec 5' in control('detail').inner_text()
    tap('days-7')
    tap('prior-90')
    assert modal.locator('.cy-counts>*').all_text_contents()[3:6] == ['Logged', '1', '5']
    tap('earlier')
    tap('later')
    assert control('later').is_disabled()
    tap('settings')
    fill('cycleLength', 24)
    fill('periodLength', 25)
    tap('save')
    assert modal.locator('[role=alert]').count() and 'cycleLength' not in journal()
    fill('periodLength', 3)
    tap('save')
    assert '3 days past estimate' in modal.inner_text()
    assert 'pregnan' not in modal.inner_text().lower()
    assert ev('FarmLife.copy()') == before
    p.reload()
    p.clock.run_for(300)
    launch()
    assert '3 days past estimate' in modal.inner_text()
    tap('settings')
    tap('estimates')
    tap('save')
    assert not modal.locator('.cy-grid [data-mark=estimate]').count()
    tap('2026-12-28')
    fill('day', '2026-12-29')
    tap('save')
    assert modal.locator('[role=alert]').count()
    fill('day', '2026-12-04')
    tap('save')
    assert 'already has an entry' in modal.inner_text()
    fill('day', '2026-12-27')
    tap('save')
    assert '2026-12-28' not in journal()['days']
    tap('2026-12-27')
    tap('delete')
    tap('keep')
    tap('delete')
    tap('confirm')
    assert '2026-12-27' not in journal()['days']
    tap('settings')
    tap('clear')
    tap('confirm')
    assert not journal()['days']

    # Model game time at the leap-day boundary. A paused story hides forecasts.
    ev("""()=>{
      window.memory={days:{'2024-02-01':{period:2},'2024-02-02':{period:4},
                           '2024-03-10':{period:2,notes:'later'}}};
      window.fakeOpen=(date,paused=false)=>{
        const root=document.querySelector('.yh-tracker');root.replaceChildren();
        FarmCycles.open({root,date,owner:'Test',real:false,
          read:()=>memory,write:value=>{if(window.failWrite)return false;window.memory=value;return true;},
          story:({expected,last,late,today})=>{window.result=[expected,last,late,today];return paused;}});
      };
      fakeOpen('2024-02-29');
    }""")
    assert ev('result') == ['2024-02-29', '2024-02-01', 0, '2024-02-29']
    assert control('2024-02-29').get_attribute('aria-current') == 'date'
    tap('next')
    assert not control('2024-03-10').get_attribute('data-mark')
    tap('today')
    ev("fakeOpen('2024-03-03',true)")
    assert ev('result')[2] == 3
    assert not modal.locator('.cy-grid [data-mark=estimate]').count()
    tap('log')
    tap('flow-4')
    fill('notes', 'not lost')
    ev('window.failWrite=true')
    tap('save')
    assert modal.locator('[name=notes]').input_value() == 'not lost'
    assert not ev("memory.days['2024-03-03']")
    ev('window.failWrite=false')
    tap('save')
    assert ev("memory.days['2024-03-03'].period") == 4
    assert ev('result')[0] == '2024-03-31'
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS cycle logs, history, trends, leap days, estimates, game separation and storage failures')
