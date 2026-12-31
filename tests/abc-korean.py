"""Check the BTS House trace guides and speech adapters with no external services."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 10, 0)
    page.context.set_offline(True)
    page.evaluate("ABCHouse.open('btsHouse')")
    page.evaluate("document.querySelector('[data-visit=trace]').click()")
    page.clock.run_for(200)
    assert page.locator('#abc-meaning-tab').inner_text() == 'Hangul'
    assert page.locator('#abc-character').inner_text() == 'ㅏ'
    assert page.evaluate("""()=>{
      const {decks,word,prompts,context,example}=ABCKorean;
      for(const age of [3,4]){
        const d=decks(age);
        if(d.map(x=>x[0]).join('/')!=='Vowels/Consonants/Syllables/Blocks/Words')return false;
        const [vowels,cons,names,blocks,words]=d.map(x=>x[1]);
        const glyphs=list=>list.map(row=>row[0]).join('');
        if(!glyphs(vowels).startsWith('ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ')||!glyphs(cons).startsWith('ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'))return false;
        if(context(vowels[0])!=='ㅇ + ㅏ = 아'||example(vowels[0])!=='아')return false;
        if(prompts(cons[0]).map(p=>p[1]).join('/')!=='기역/가')return false;
        if(!glyphs(names).startsWith('알엠진슈가제이홉지민뷔정국'))return false;
        for(const text of '김남준 김석진 민윤기 정호석 박지민 김태형 전정국 방탄소년단 아미 보라해 아미밤'.split(' ')){
          if(!names.some(row=>example(row)===text)||![...text].every(c=>glyphs(names).includes(c)))return false;
        }
        if(!glyphs(blocks).startsWith('아가간')||blocks[2][1]!=='ㄱ+ㅏ+ㄴ')return false;
        if(prompts(blocks[2]).map(p=>p[1]).join('/')!=='기역, 아, 니은/간')return false;
        if(![...blocks,...names].every(row=>example(row).includes(row[0])&&row[1].split('+').length===row[0].normalize('NFD').length))return false;
        if(!d.every(([,rows])=>new Set(glyphs(rows)).size===rows.length))return false;
        if(age===4&&(cons.length!==19||vowels.length!==21||words.length<20||blocks.length<42))return false;
      }
      if(prompts(word('月')).map(p=>p.join(':')).join('/')!=='english:moon/korean:달')return false;
      if(!ABCKorean.cards.every(row=>prompts(row).every(([lang,text])=>
        lang==='korean'?/^[가-힣, ]+$/.test(text):lang==='english'&&ABCCards.some(c=>c[1]===text))))return false;
      return Array.from('一二三四五六七八九十木月兔日鱼狗花猫山鸟牛雨').every(ch=>{
        const [ko,en,reading,spoken]=word(ch);
        return ko===spoken&&/^[가-힣]+$/.test(ko)&&reading&&ABCCards.find(c=>c[0]===ch)[1]===en;
      });
    }""")

    # The first three tabs work directly, with a whole name for context.
    assert page.evaluate("""()=>{
      const tabs=document.querySelectorAll('#abc-hangul button');
      tabs[1].click();
      if(document.querySelector('#abc-character').textContent!=='ㄱ')return false;
      tabs[2].click();
      if(document.querySelector('#abc-example').textContent!=='알엠 · RM')return false;
      const guide=document.querySelector('#abc-guide'),drawings=new Set();
      const n=ABCKorean.decks(3)[2][1].length;
      for(let i=0;i<n;i++){
        drawings.add(guide.toDataURL());
        document.querySelector('#abc-prev').click();
      }
      return drawings.size===n;
    }""")

    # The new scripts room follows this house's Hangul card and saves.
    page.tap('#abc-cards')
    page.tap('#abc-scripts')
    assert not page.locator('[data-script=Hanzi]').count()
    assert page.inner_text('#as-decks button[aria-pressed=true]') == 'Syllables'
    page.tap('#as-name')
    assert page.inner_text('#as-shape') == '알'
    assert 'al' in page.locator('.as-answer').all_text_contents()
    page.tap('#as-draw')
    assert page.inner_text('#abc-example') == '알엠 · RM'
    page.tap('#abc-cards')
    page.tap('#abc-scripts')
    page.tap('#as-script')
    assert 'Hangul' in page.locator('.as-answer').all_text_contents()
    page.tap('#as-close')
    page.tap('#abc-exit')

    # The host OS may have a Korean font. Verify the packaged font actually
    # supplied the ink for every Hangul character, including the listen game.
    count = page.evaluate("""async()=>{
      await document.fonts.load('112px "Ancestral Hangul"');
      const vocab=Array.from('一二三四五六七八九十木月兔日鱼狗花猫山鸟牛雨',ABCKorean.word);
      const display=[...ABCKorean.cards,...vocab].flat().join('')+'한국어';
      const glyphs=[...new Set(display.match(/[ㄱ-ㅎㅏ-ㅣ가-힣]/g))];
      const sample=document.createElement('span');sample.id='ko-font-test';
      sample.style.fontFamily='Ancestral Hangul';sample.textContent=glyphs.join('');
      document.querySelector('#abc-house').append(sample);
      return glyphs.length;
    }""")
    cdp = page.context.new_cdp_session(page)
    cdp.send('DOM.enable')
    cdp.send('CSS.enable')
    root = cdp.send('DOM.getDocument')['root']['nodeId']
    node = cdp.send('DOM.querySelector', dict(nodeId=root, selector='#ko-font-test'))['nodeId']
    runs = cdp.send('CSS.getPlatformFontsForNode', dict(nodeId=node))['fonts']
    assert len(runs) == 1 and runs[0]['glyphCount'] == count, runs
    assert runs[0]['isCustomFont'] and runs[0]['postScriptName'] == 'Ancestral-Hangul', runs

    # A missing Korean voice must never send a child's prompts to a remote
    # engine or read Hangul with an English voice. Stale callbacks are ignored.
    assert page.evaluate(r"""async()=>{
      const k=ABCKorean,calls=[];
      ABCHouse.stop();
      let voices=[{lang:'en-US',localService:true},{lang:'ko-KR',localService:false}];
      window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
      Object.defineProperty(window,'speechSynthesis',{value:{
        getVoices:()=>voices,speak:u=>calls.push(u),cancel:()=>{}
      }});
      if(await k.speak('나무')||calls.length)return false;
      voices.push({lang:'ko-KR',localService:true});
      const one=k.speak('나무'),two=k.speak('비');
      calls[0].onend();calls[1].onend();
      if(await one||!await two||calls[1].lang!=='ko-KR'||calls[1].text!=='비')return false;
      const native=[];
      window.AncestralNative.speakQuest=(request,text)=>native.push([request,text]);
      window.AncestralNative.stopQuestVoice=()=>native.push(['stop']);
      const a=k.speak('눈'),b=k.speak('hand','en-US');
      if(native[1][0]!=='stop'||!/^abc-ko-\d+$/.test(native[0][0])||!/^abc-en-\d+$/.test(native[2][0]))return false;
      k.finish(+native[0][0].slice(7),false);
      k.finish(+native[2][0].slice(7),true);
      return !await a&&await b;
    }""")
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS offline Hangul trace cards, picture words, bundled font, local voice selection and cancellation')
