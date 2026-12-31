"""Play all twelve rooms twice, once from fixed routes and once via the hint button."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
routes = [
    ['RURD', 'DWLULU', 'DRUWRUL', 'LUWDLULDL'],
    ['UDLURWDL', 'URDWRULULD', 'RUDWULULLDLD', 'LULDRURDRWDLDL'],
    ['DLRULURDLWU', 'LUWLURDRWDULUL', 'DULDRURDRDRLULWU', 'DWLUDLRDLRULULULWD']
]


def start(page):
    page.context.set_offline(True)
    page.evaluate("""() => {
      if (modal.open) closeModal();
      showModal('Pass the note','six','<div class="six-game" data-six="jam"><div class="six-display"><canvas width="352" height="216"></canvas></div><div class="six-controls"></div></div>',()=>{});
      const controls=modal.querySelector('.six-controls'),d=modal.querySelector('canvas').getContext('2d');
      const button=(parent,label,action,cls='')=>{
        const b=document.createElement('button');
        b.textContent=label;b.onclick=action;b.className=cls;parent.append(b);return b;
      };
      let t=0;
      window.frame=()=>notes.draw(d,t+=.3,true);
      window.launchNotes=(chapter,level=0)=>{
        window.notes?.stop();window.events=[];
        window.notes=FarmSixNotes.start({chapter,level,d,controls,button,fx:()=>{},
          leave:()=>events.push('leave'),done:()=>events.push('done'),pass:n=>events.push(n)});
        frame();
      };
      launchNotes(1);
    }""")


def run(browser):
    page, errors = farm['household'](browser, vacation=True)
    start(page)
    assert page.evaluate('FarmSixNotes.count') == len(routes[0])
    for width, height in [(280, 568), (320, 568), (390, 844), (844, 390)]:
        page.set_viewport_size({'width': width, 'height': height})
        assert page.evaluate("""()=>[...modal.querySelectorAll('.six-controls button')].every(b=>
           b.clientWidth>=44 && b.clientHeight>=42 && b.scrollWidth<=b.clientWidth &&
           b.getBoundingClientRect().bottom<=innerHeight)"""), width

    page.evaluate("""()=>{
      notes.input('right');modal.querySelector('[data-note-action=undo]').click();
      notes.input('right');modal.querySelector('[data-note-action=reset]').click();
      modal.querySelector('[data-note-action=undo]').click();
      notes.input('up');notes.input('right');notes.input('down');
      if(!modal.querySelector('[data-note-next]'))throw Error('Could not undo a reset');
      notes.input('back');notes.input('ok');notes.input('back');
    }""")
    assert page.evaluate('events') == [1,'leave']
    for guided in [False, True]:
        for chapter, rooms in enumerate(routes, start=1):
            page.evaluate('n=>launchNotes(n)', chapter)
            for level, path in enumerate(rooms):
                moves = page.evaluate("""([guided,path])=>{
                  let n=0;
                  const keys={U:'up',D:'down',L:'left',R:'right',W:'ok'};
                  for (const k of path){
                    if (guided){
                      modal.querySelector('[data-note-action=hint]').click();
                      modal.querySelector('[data-note-move].six-primary').click();
                    }else notes.input(keys[k]);
                    frame();n++;
                    if (modal.querySelector('[data-note-next]'))break;
                  }
                  return n;
                }""", [guided, path])
                assert moves == len(path) and page.evaluate('events') == list(range(1, level+2)), (chapter, level, guided)
                page.evaluate("modal.querySelector('[data-note-next]').click();frame()")
            assert page.evaluate('events') == [1, 2, 3, 4, 'done']
    page.evaluate("launchNotes(2,3);notes.input('back')")
    assert page.evaluate('events') == ['leave']
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS 12 desk routes, 12 assisted solutions, phone controls, undo, reset and exit')
