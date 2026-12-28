"""Audit registered farm menus without activating story choices.

Run with an optional pre-change scanner JSON path to compare original leaves.
Only an isolated copy of the game exposes its route table to this test.
"""
import argparse
from collections import Counter
import importlib.util
import json
import os
from pathlib import Path
from shutil import copytree
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ASSETS = HERE.parent / 'app/src/main/assets'
spec = importlib.util.spec_from_file_location('farm_day', HERE / 'farm-day.py')
day = importlib.util.module_from_spec(spec)
spec.loader.exec_module(day)

SCAN = """() => {
  const results={}, errors=[];
  let count=0, branches=0, maxChoices=0, leaves=0;
  const title=b=>b.firstChild?.textContent?.trim()?.slice(0,55)||b.textContent.trim().slice(0,55);
  const key=b=>b.dataset.choice||b.dataset.app||b.dataset.away||b.id||'';
  const visible=b=>b.getClientRects().length>0;
  const control=b=>b.hasAttribute('data-dismiss')||b.dataset.instrument==='true'||
    /^(back|close|leave|done|exit)$/.test(key(b))||
    modal.dataset.kind==='life-on-three'&&/^(key[0-7]|crank[0-9]|do[a-z0-9]|up|down|brake)$/.test(key(b))||
    modal.dataset.kind==='life-midnight'&&/^lane[0-2]$/.test(key(b));
  function check(condition,why){if(!condition)throw Error(why)}
  function inspect(name){
    const rows=results[name]=[];
    const boxes=new Set(modal.querySelectorAll('.life-actions,.away-actions,.pocket-apps,.clock-ways,.bk-shelf,.fold-leaves'));
    for(const trail of modal.querySelectorAll('.way-trail'))boxes.add(trail.parentElement);
    for(const box of boxes){
      const found=new Set(), walked=new Set();
      function actions(){return [...box.children].filter(b=>b.matches('button')&&visible(b))}
      function visit(){
        const list=actions(), choices=list.filter(b=>!control(b));
        check(choices.length<=4,'too many options '+choices.map(title).join(', '));
        maxChoices=Math.max(maxChoices,choices.length);
        for(const b of list){
          if(!b.matches('.way-choice')){found.add(b);continue;}
          check(!walked.has(b),'cyclic group '+title(b));
          walked.add(b);branches++;b.click();
          const back=box.querySelector(':scope > .way-trail > .way-back');
          check(back&&visible(back)&&!visible(b),'group did not open '+title(b));
          visit();
          back.click();
          const parent=actions();
          check(parent.length===list.length&&parent.every((button,i)=>button===list[i]),'wrong parent '+title(b));
        }
      }
      visit();
      // The source list still has its original button identities even if
      // a visual group accidentally dropped a row during layout.
      function reachable(items){
        for(const b of items){
          if(!b)continue;
          if(b.ways)reachable(b.ways);
          else if(b.matches?.('button')&&!b.hidden)check(found.has(b),'unreachable '+(key(b)||title(b)));
        }
      }
      reachable(FarmWays.previous(box));
      for(const b of found)rows.push([key(b),title(b)]);
      leaves+=found.size;
    }
  }
  function scan(id,open){
    try{
      closeModal();open();
      if(!modal.open)return;
      inspect(id);count++;
    }catch(e){errors.push(id+' — '+e.message)}
  }
  // Boards can optionally take a physical sign or stop. Default to the whole board.
  for(const [id,open] of testDoors){
    if(typeof open==='function'&&(!open.length||['station-row','green-people'].includes(id)))scan(id,open);
  }
  scan('clock',()=>FarmDay.showClock());
  scan('library',()=>FarmBooks.open());
  closeModal();
  return {results,errors,count,branches,maxChoices,leaves};
}"""


def visit_nested(page):
    """Exercise touch, keyboard and the Android back handler on the same two levels."""
    page.evaluate("FarmLife.open('station-row')")
    group = page.locator('.life-actions > .way-choice:visible').first
    back = page.locator('.way-trail .way-back')
    root = group.get_attribute('data-way')
    group.tap()
    sub = group.get_attribute('data-way')
    group.tap()
    back.tap()
    assert group.get_attribute('data-way') == sub
    group.tap()
    page.keyboard.press('Escape')
    assert page.evaluate('modal.open') and group.get_attribute('data-way') == sub
    assert page.evaluate('handleBack()')
    assert page.evaluate('modal.open') and group.get_attribute('data-way') == root
    assert not back.is_visible()
    page.keyboard.press('Escape')
    assert not page.evaluate('modal.open')


def compare(page, results, path):
    """Follow known relocated menus, then compare the original keys including duplicates."""
    from ways import reveal

    def follow(choice):
        button = page.locator(f'[data-choice="{choice}"]')
        reveal(page, button)
        button.tap()

    def keys():
        return page.locator('.life-actions [data-choice]').evaluate_all('buttons=>buttons.map(b=>b.dataset.choice)')

    expected = json.loads(path.read_text())
    missing = {}
    for route, old in expected.items():
        rows = results.get(route, [])
        current = Counter(k or title for k, title in rows)
        if route in ('years', 'her-book') and current['clocks']:
            page.evaluate('k=>FarmLife.open(k)', route)
            follow('clocks')
            follow('marks')
            current.update(keys())
        if route == 'see-you-thursday' and current['tickets']:
            page.evaluate("FarmLife.open('see-you-thursday')")
            follow('tickets')
            current.update(k.replace('age', 'supper') for k in keys() if k.startswith('age'))
        if route == 'phone' and not current['time']:
            # Time travel moved to the farm clock. Verify its actual destination.
            page.evaluate('FarmDay.showClock()')
            time = page.locator('#life-years')
            reveal(page, time)
            time.tap()
            assert 'clocks' in keys()
            current['time'] += 1
        if route == 'map' and current['Campus by the sea']:
            current['campus'] += 1
        lost = Counter(k or title for k, title in old['rows']) - current
        if lost or route not in results:
            missing[route] = list(lost.elements())
    assert not missing, missing
    print('Preserved', sum(len(v['rows']) for v in expected.values()), 'original actions')


def run(baseline):
    with TemporaryDirectory() as temp, sync_playwright() as pw:
        assets = copytree(ASSETS, Path(temp) / 'assets')
        life = assets / 'farm-life.js'
        source = life.read_text()
        assert source.count('const routes=new Map();') == 1
        life.write_text(source.replace('const routes=new Map();', 'const routes=window.testDoors=new Map();'))
        day.URL = (assets / 'index.html').as_uri()
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            p, errors = day.household(browser, 17, 15)
            p.context.set_offline(True)
            p.set_default_timeout(5000)
            visit_nested(p)
            data = p.evaluate(SCAN)
            assert data['count'] >= 250 and data['branches'] >= 100, data['count']
            print('Visited {count} scenes, {branches} branches and {leaves} actions, at most {maxChoices} choices'.format(**data))
            assert not data['errors'], data['errors']
            if baseline:
                compare(p, data['results'], baseline)
            assert not errors, errors
    print('PASS reachable choices, Back and Escape')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('baseline', nargs='?', type=Path)
    run(parser.parse_args().baseline)
