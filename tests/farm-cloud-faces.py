"""Focused real-canvas and archive DOM checks without booting the entire town."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

src = Path(__file__).resolve().parents[1] / 'app/src/main/assets'
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or os.getenv('CHROMIUM'),
                         args=['--no-sandbox', '--disable-dev-shm-usage'])
    p = b.new_page(viewport={'width':390,'height':844})
    p.set_content('<div id="archive" style="height:700px;overflow:auto"><nav><button data-faces-back>Back</button></nav><article><div class="faces-banner"><canvas width="174" height="54"></canvas></div></article></div>')
    errors = []
    p.on('pageerror',lambda error:errors.append(str(error)))
    p.evaluate("""()=>{
      window.FarmDay={time:()=>({year:2026,month:11,day:30})};
      window.FarmYears={age:()=>3};
      window.FarmAge={ramya:36,mei:31};
      window.FarmElsewhere={locals:()=>[]};
      window.FarmLife={register:()=>{}};
    }""")
    for stem in ['farm-art','avatar','farm-sprites','farm-people','farm-places-art',
                 'farm-weather','farm-six-deans','farm-six-guests','farm-six-room-cast','farm-six-robot','farm-six-art',
                 'farm-album-portraits','farm-old-portraits','farm-palimpsest',
                 'farm-totality','farm-sunrise','farm-faces']:
        p.add_script_tag(path=str(src/(stem+'.js')))
    # Expose the actual private effect painter only to this test page;
    # the production script keeps its original private API.
    battle=(src/'farm-six-battle.js').read_text()
    # Instrument the painter without pinning the entire public export list.
    api = 'return {start,foe,'
    assert battle.count(api) == 1
    p.add_script_tag(content=battle.replace(api, 'return {qaEffect:effect,start,foe,', 1))
    p.evaluate("""async ()=>{
      const ok=(v,label)=>{if(!v)throw Error(label)};
      const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
      const cloud=(t,still=false)=>{
        const c=canvas(112,40);FarmWeather.drawCloud(c.getContext('2d'),56,20,112,t,still);return c;
      };
      const snapshots=new Set(),colors=new Set();
      for(let k=0;k<48;k++){
        const c=cloud(k/7+.001),px=c.getContext('2d').getImageData(0,0,112,40).data;
        snapshots.add(c.toDataURL());
        for(let i=0;i<px.length;i+=4)if(px[i+3])colors.add([px[i],px[i+1],px[i+2]].join(','));
      }
      ok(snapshots.size>=40,'smoke loop stopped moving');
      ok(colors.size===8,'smoke uses only the eight original, muted tones');
      const p0=canvas(48,48),p1=canvas(48,48),p2=canvas(48,48);
      FarmSixArt.portrait(p0.getContext('2d'),'yhwh',0,0,0,{look:'plain'});
      FarmSixArt.portrait(p1.getContext('2d'),'cloud',0,0,0,{});
      FarmWeather.drawCloud(p2.getContext('2d'),24,24,48,0,true);
      ok(p0.toDataURL()===p1.toDataURL()&&p0.toDataURL()===p2.toDataURL(),'portrait not canonical smoke');
      const cast=FarmSixRoomCast.create(),p3=canvas(48,48);
      cast.portrait(p3.getContext('2d'),'yhwh',0,0,0,{});
      ok(p0.toDataURL()===p3.toDataURL(),'cast portrait bypasses canonical smoke');
      const faces=FarmFaces.portraits();
      const tile=document.createElement('div');
      tile.innerHTML=faces('yhwh');
      const img=tile.querySelector('img');
      await img.decode();
      const ctx=canvas(48,48).getContext('2d');
      ctx.drawImage(img,0,0,48,48);
      const pixels=ctx.getImageData(0,0,48,48).data;
      const original=p0.getContext('2d').getImageData(0,0,48,48).data;
      let area=0,base=0,black=0;
      for(let i=0;i<48*48;i++){
        if(original[4*i+3])base++;
        if(!pixels[4*i+3])continue;
        area++;
        if(pixels[4*i]<20&&pixels[4*i+1]<20&&pixels[4*i+2]<32)black++;
        ok(Math.hypot(i%48-23.5,Math.floor(i/48)-23.5)<22,'smoke brushes the circular edge');
      }
      ok(area>base*1.2&&area<base*1.6&&black>area*.3,'Faces needs a fuller black cloud');
      const gpt=faces('gpt');
      ok(gpt!==faces('yhwh')&&gpt.startsWith('<img'),'missing GPT portrait');
      const still=canvas(100,100),walk=canvas(100,100),walking=canvas(100,100);
      FarmSixArt.draw(still.getContext('2d'),'yhwh',50,90,1,{look:'cloud'});
      FarmSixArt.draw(walk.getContext('2d'),'yhwh',50,90,1,{pose:'walk'});
      FarmSixArt.draw(walking.getContext('2d'),'yhwh',50,90,1.4,{pose:'walk'});
      ok(still.toDataURL()!==walk.toDataURL()&&walking.toDataURL()!==walk.toDataURL(),'embodied gait not animated');

      const target={id:'jason',enemy:false,x:112,y:165};
      const event={a:{id:'cloud',enemy:true,x:265,y:140,color:'#dddddd'},action:'enemy',name:'Thunderhead',tone:'#cbdcec',effects:[{u:target,n:8}]};
      function bolt(progress,reduced=false){
        const c=canvas(352,216),a=FarmPlacesArt.kit(c),line=a.line,strokes=[];
        a.line=(...args)=>{if(args[5]===3&&Math.hypot(args[0]-args[2],args[1]-args[3])>10)strokes.push(args);line(...args)};
        FarmSixBattle.qaEffect(a,event,progress,1.1,reduced);return strokes.length;
      }
      ok(bolt(.42)>0,'attack lightning effect missing entirely');
      for(const phase of [.1,.25,.36,.48,.55,.72,.85])ok(bolt(phase)===0,'long-lasting lightning '+phase);
      ok(bolt(.42,true)===0&&bolt(.64,true)===0,'reduced-motion lightning persists');

      const kite=FarmPeople.profile('kite');
      ok(kite.first==='Yuzheng'&&kite.family==='Sun'&&kite.native==='孙语筝'&&kite.aliases.includes('Kite'),'Yuzheng Sun');
      ok(AvatarMaker.namedPresets.find(p=>p.id==='kite').label===kite.first,'Yuzheng portrait label');
      const tiers=FarmFaces.pages();
      ok(tiers[0].join(',')==='jason,mei,ramya,luna,susie,mark,scott,sheila,helen,cynthia-clegg,beth,gage,campbell,nash,brian,janelle-keller,jeff-keller,jarrod,hudson-cooper,dimitry-fisher,yury-kiselev,homa-karimabadi,robert-young,jason-2017,gpt,yhwh','main page order');
      ok(tiers.flat().length===new Set(tiers.flat()).size,'duplicate profiles');
      ok(tiers.flat().length===FarmPeople.facesIds.filter(id=>!['joseph-ledoux','amy-silvers'].includes(id)).length+1,'missing Face');
      for(const id of ['jim','jerry','abbey','chris','hayes','taylor','satish','roopa','judy','mandi'])ok(tiers[1].includes(id),'page 2 '+id);
      const portraits=['helen','beth','abbey','jim'].map(FarmAlbumPortraits.image);
      ok(portraits.every(v=>v.startsWith('data:image/png;'))&&new Set(portraits).size===4,'individual corrected portraits');
      const shell=document.querySelector('#archive'),article=shell.querySelector('article');
      FarmSunrise.mount(shell,article);
      const posts=[...article.querySelectorAll('.folio-feed > div')],mixed=posts.filter(x=>x.hasAttribute('data-post'));
      ok(posts.length===54&&mixed.length===50,'archive post count');
      FarmPalimpsest.forEach((pair,i)=>{
        ok(mixed[i].querySelector('.faces-script').textContent===pair[0],'relative reverse order '+i);
        mixed[i].querySelector('.folio-translate').click();
        ok(mixed[i].querySelector('.faces-script').textContent===pair[1],'translation '+i);
      });
      ok(posts.slice(0,4).map(p=>p.dataset.august).join(',')==='21,20,18,17','start of archive order');
      ok(posts[0].querySelector('.folio-preview[data-wiki=sun]')&&/eclipse/i.test(posts[0].innerText)&&posts[0].innerText.includes('Sunrise, 0x00 P.A.'),'final eclipse post');
    }""")
    # Inspect the standalone backstage margin source (full traversal is
    # part of the existing quest integration suite).
    backstage=(src/'farm-six-backstage.js').read_text()
    margin=backstage.split('function margins(){',1)[1].split('function ',1)[0]
    assert 'FarmWeather.drawCloud(d,176,y,' in margin
    assert not errors,errors
    print('PASS canonical cloud pixels, Face and cast portraits, moving humanoid, brief/no-reduced-motion lightning, tiers, 54 newest-first posts, eclipse at top')
    b.close()
