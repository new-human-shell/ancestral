"""Exercise cross-app choices made in the first Admin round on a local game."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name("farm-day.py")))
with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv("CHROMIUM")) as browser:
    p,errors=farm['household'](browser,12,0)
    ev=p.evaluate
    def check(script):
        assert ev("()=>{const click=s=>document.querySelector(s).click();"+script+"}"),script
        assert not errors,errors
    check("""
        click('#farm-settings');
        const kind=modal.dataset.kind;
        click('[data-option=size][data-value=small]');
        const small=document.querySelector('.farm-dpad').offsetWidth;
        click('[data-option=size][data-value=large]');
        if(document.querySelector('.farm-dpad').offsetWidth<=small)return false;
        closeModal();FarmLife.open('phone');click('[data-app=system]');
        return kind==='farm-kit'&&modal.dataset.kind===kind&&FarmKit.option('size')==='large';
    """)
    ev("closeModal();FarmLife.open('phone')")
    ev("""()=>{
        const icons=Array.from(modal.querySelectorAll('.pocket-dock [data-app]'));
        const [a,b]=icons;window.ids=[a.dataset.app,b.dataset.app];
        const pt=el=>{const r=el.getBoundingClientRect();return {clientX:r.x+r.width/2,clientY:r.y+r.height/2}};
        window.drop=()=>{
          for(const name of ['pointermove','pointerup'])a.dispatchEvent(new PointerEvent(name,
            {...pt(b),pointerType:'mouse',pointerId:1,isPrimary:true,bubbles:true}));
        };
        // Synthetic events lack native pointer capture.
        a.setPointerCapture=()=>{};
        a.dispatchEvent(new PointerEvent('pointerdown',{...pt(a),pointerType:'mouse',pointerId:1,isPrimary:true,bubbles:true}));
    }""")
    p.clock.run_for(540)
    check("""
        drop();closeModal();FarmLife.open('phone');
        const g=FarmLife.get('phoneFolders')[0];
        if(!ids.every(id=>g.ids.includes(id)))return false;
        click('[data-folder]');click('.pocket-folder-edit button');
        return !FarmLife.get('phoneFolders').length&&ids.every(id=>modal.querySelector('[data-app="'+id+'"]'));
    """)
    ev("closeModal();FarmLife.open('phone');document.querySelector('[data-app=system]').click()")
    ev("modal.querySelector('.game-return').dispatchEvent(new PointerEvent('pointerdown',{isPrimary:true}))")
    p.clock.run_for(570)
    check("""
        const b=modal.querySelector('.game-return');
        b.dispatchEvent(new MouseEvent('click',{detail:1}));
        return modal.dataset.kind==='farm-kit'&&modal.querySelector('.back-hint').textContent.includes('phone');
    """)
    check("""
        closeModal();FarmUpdates.reply('downloading','0.99.0','0.102.0');FarmUpdates.open();
        FarmUpdates.reply('downloading','0.99.0','0.102.0',5000000,20000000);
        if(!modal.textContent.includes('25% · 15.0 MB left'))return false;
        FarmUpdates.reply('ready','0.99.0','0.102.0',0,-1,{version:'0.102.0',summary:'Newest change',
          history:[{version:'0.100.0',summary:'An earlier change'},{version:'0.99.0',summary:'Already installed'}]});
        return modal.textContent.includes('Newest change')&&modal.textContent.includes('An earlier change')&&
          !modal.textContent.includes('Already installed');
    """)
    check("""
        closeModal();
        const picture=document.createElement('canvas').toDataURL('image/jpeg');
        const voice='data:audio/webm;base64,SGVsbG8=';
        FarmLife.open('write-letter','book','Hello Luna',28,{picture,voice});
        click('[data-choice=fold]');click('[data-choice=edit]');click('[data-choice=fold]');click('[data-choice=seal]');
        const l=FarmLife.get('letters').at(-1);
        return l.picture===picture&&l.voice===voice&&l.body==='Hello Luna';
    """)
    check("""
        closeModal();AncestralNative.exportBackup=json=>window.copy=json;
        FarmSave.menu();click('[data-choice=export-both]');
        if(JSON.parse(copy).data.family.profile.name!=='Jason')return false;
        state.profile.name='Changed';save();FarmLife.set('letters',[]);
        receiveBackup(copy);click('[data-choice=confirm-load]');
        return state.profile.name==='Jason'&&FarmLife.get('letters').at(-1).body==='Hello Luna';
    """)
    check("""
        FarmSave.menu();click('[data-choice=undo-load]');click('[data-choice=confirm-undo]');
        return state.profile.name==='Changed'&&FarmLife.get('letters').length===0;
    """)
    print('PASS shared settings, button sizing, folders, Back, release details, letter attachments, combined restore and undo')
    check("""
        const slot=document.createElement('div');
        function openCut(id){
          const m=FarmHomeMovies.create(slot,{failed(){},ready(){}});
          Object.defineProperties(m.video,{duration:{value:120},currentTime:{value:0,writable:true},
              src:{value:'',writable:true}});
          m.video.play=async()=>{};m.video.load=()=>{};
          m.load('Film','blob:temporary',undefined,id);m.video.onloadedmetadata();
          return m;
        }
        let m=openCut('cut-1');m.video.currentTime=35;m.dispose();
        m=openCut('cut-2');if(m.video.currentTime!==0)return false;m.dispose();
        m=openCut('cut-1');
        const reset=m.panel.querySelector('[data-movie=restart]');
        if(m.video.currentTime!==35||reset.hidden)return false;
        reset.click();m.dispose();
        m=openCut('cut-1');const ok=m.video.currentTime===0;m.dispose();return ok;
    """)
    ev("""()=>{
       closeModal();window.TubeFiles={request(){}};window.started=[];window.copies=new Set();
       Object.assign(FarmTubes.creator,{
         inventory:async()=>new Set(copies),state:async()=>window.transfer||{},
         start:async c=>{started.push(c.source);return window.transfer={source:c.source,busy:true}}
       });
       FarmCreator.open();window.tiles=[...modal.querySelectorAll('.creator-premieres .creator-save')];
       window.finish=()=>{copies.add(transfer.source);transfer={busy:false,done:true,source:transfer.source}};
    }""")
    ev("tiles[0].click()")
    check("""
        tiles[1].click();tiles[2].click();tiles[3].click();tiles[3].click();
        return started.length===1&&tiles[1].textContent==='#1'&&tiles[2].textContent==='#2';
    """)
    ev("finish()")
    p.clock.run_for(710)
    check("""
        if(!tiles[0].classList.contains('creator-saved')||started.length!==2)return false;
        closeModal();finish();return true;
    """)
    p.clock.run_for(710)
    assert ev("started")==['pixel-my-eyes-v2','pixel-milkshake-v2','pixel-elastic-heart-v2']
    assert not errors,errors
    print('PASS resume per cut, Start over, download order, cancellation and continuing after exiting Creator')
