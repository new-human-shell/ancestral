"""Render the recovered family looks and the undated affiliation campus."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
src=Path(__file__).resolve().parents[1]/'app/src/main/assets'
with sync_playwright() as w,w.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or os.getenv('CHROMIUM'),args=['--no-sandbox']) as b:
 p=b.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.evaluate('window.FarmAge={ramya:36,mei:31};window.FarmYears={age:()=>3};window.FarmLife={get:()=>null,register:()=>{}};window.FarmDay={time:()=>({year:2026})}; window.FarmDogs={day:()=>20261230};window.FarmGame={isOpen:()=>true};window.FarmSpaceTime={allowed:()=>true}')
 for s in ['farm-art','avatar','farm-sprites','farm-people','farm-places-art','farm-campus-north-art','farm-six-college-art','farm-album-portraits','farm-alumni']:
  p.add_script_tag(path=src/(s+'.js'))
 print(p.evaluate('''()=>{
 const a=FarmAlbumPortraits.appearance('jim'),e=FarmAlbumPortraits.appearance('eileen');
 if(a.hair!==16||e.glasses!==5||e.shirt!==2||!FarmAlbumPortraits.image('eileen').startsWith('data:image/png'))throw Error('Reference portrait');
 if(FarmPeople.profile('jim').study||FarmPeople.profile('jim').school||!FarmPeople.profile('jim').affiliation.includes('Johns Hopkins University'))throw Error('Unverified enrollment');
 const campus=FarmAlumni.make('alumni-hopkins',{year:2026,night:false,month:11});
 const canvas=Object.assign(document.createElement('canvas'),{width:campus.w,height:campus.h});
 campus.paint(canvas.getContext('2d'),null,1);
 document.body.append(canvas);
 return {size:[campus.w,campus.h],stops:campus.targets.map(x=>x.label),profiles:[a.hair,e.glasses],data:canvas.toDataURL().length};
 }'''))
 assert not errors,errors
 print('PASS reference portraits and campus canvas without invented enrollment dates')
