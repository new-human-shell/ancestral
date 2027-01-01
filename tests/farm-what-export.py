"""What? exports independent of visible pages, receipts or other rooms."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 12, 0)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    p.evaluate(r"""()=>{
      const people=[{id:'peer',name:'Mei'},{id:'other',name:'Sam'}];
      const direct=['peer','self'],group=[...direct,'other'];
      const threads=[{id:'dm',ids:direct},{id:'g.test',title:'Trip',ids:group}].map(t=>({
        ...t,sender:'peer',at:3000,preview:'Hello',latest:3,unread:0
      }));
      window.parts=[];window.reads=[];
      FarmTogether.familyCacheId=()=>'test';
      FarmTogether.what=async(op,x)=>{
        if(op==='what-list')return {self:'self',people,threads,pending:[],receipts:true};
        if(op==='what-ack'){reads.push(...x.ids);return {ok:true};}
        if(op!=='what-thread')throw Error(op);
        const room=x.room,ids=threads.find(t=>t.id===room).ids;
        const messages=x.before===3
          ? [{id:1,sender:ids.at(-1),at:1000,body:'家\t🏠\n\\',media:'photo'},
             {id:2,sender:'peer',at:2000,body:'=2+2',media:'voice'}]
          : [{id:3,sender:'peer',at:3000,body:'Hello',quote:1,author:ids.at(-1),excerpt:'家',seen:1}];
        return {room,ids,typing:[],messages,more:!x.before};
      };
    }""")

    def tap(selector):
        p.locator(selector).first.tap()
        p.clock.run_for(160)
        assert not errors, errors

    tap('#farm-telephone')
    tap('[data-app=what]')
    tap('.wt-row')
    tap('#wt-menu')
    with p.expect_download() as download:
        tap('#wt-export')
    assert download.value.suggested_filename.endswith('.tsv')
    lines = download.value.path().read_text(encoding='utf-8').splitlines()
    assert lines == [
        'time\tsender\tmessage\tattachment\tid\treply_to\tchat',
        '1970-01-01T00:00:01.000Z\tYou\t家\\t🏠\\n\\\\\tphoto\t1\t\tMei',
        '1970-01-01T00:00:02.000Z\tMei\t\\=2+2\tvoice\t2\t\tMei',
        '1970-01-01T00:00:03.000Z\tMei\tHello\t\t3\t1\tMei'
    ], lines
    assert p.locator('#wt article').count() == 1
    p.evaluate("""()=>{
      AncestralNative.clipPart=(ext,offset,size,raw)=>{parts.push({ext,offset,size,raw});return true;};
      FarmWhat.open();
    }""")
    p.clock.run_for(160)
    tap('.wt-row:has-text("Trip")')
    tap('#wt-menu')
    tap('#wt-export')
    p.wait_for_function('parts.length>0', polling=50)
    part = p.evaluate('parts[0]')
    from base64 import b64decode
    content = b64decode(part['raw'])
    assert (part['ext'], part['offset'], part['size']) == ('tsv', 0, len(content))
    assert content.decode().splitlines() == [
        row.replace('\tYou\t', '\tSam\t').removesuffix('\tMei') + ('\tTrip' if i else '')
        for i, row in enumerate(lines)
    ]
    assert p.evaluate('reads') == []
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            run(b)
    print('PASS What? direct and group exports, older pages, UTF-8, reply IDs and native handoff')
