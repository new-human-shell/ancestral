"""Build a single-file cartridge with the same game scripts as Ancestral."""
import base64
import json
import re
import sys
from pathlib import Path

assets = Path(__file__).resolve().parents[1] / "app/src/main/assets"
index = (assets / "index.html").read_text()
styles = "\n".join((assets / file).read_text() for file in re.findall(r'href="(farm-six[^"]*\.css)"', index))
scripts = ["farm-age.js", "avatar.js", "farm-sprites.js", "farm-art.js", "farm-places-art.js", "farm-wilmington-students.js",
           "farm-we-notices.js", "farm-jarrod-audio.js"] + re.findall(r'src="(farm-six[^"]*\.js)"', index)
js = "\n;\n".join((assets / file).read_text() for file in scripts)
# Keep the single-file cartridge playable without the app's asset directory.
tracks = {p.stem: 'data:audio/ogg;base64,' + base64.b64encode(p.read_bytes()).decode()
          for p in sorted((assets / 'six-music').glob('*.opus'))}
js = 'const cartridgeTracks=' + json.dumps(tracks) + ';\n' + js.replace(
    "audio.src='six-music/'+track+'.opus';", "audio.src=cartridgeTracks[track];")
font = base64.b64encode((assets / "fonts/Jersey10-Regular.ttf").read_bytes()).decode()
license_text = (assets / "fonts/OFL.txt").read_text()
page = """<!doctype html><html lang="en"><meta charset="utf-8">
<title>Six Feet Apart · Ancestral</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>
@font-face{font-family:"Ancestral Pixel";src:url(data:font/ttf;base64,FONTBASE64)}
:root{--farm-pixel:"Ancestral Pixel",monospace;color-scheme:dark}
body{margin:0;background:#070f1b;color:#ffebc2;font:22px var(--farm-pixel)}
main{display:grid;place-content:center;text-align:center;min-height:100dvh;padding:16px;box-sizing:border-box;
background:radial-gradient(ellipse at center,#193954 0,#0e162e 60%,#070e1c)}
main p{color:#8ed8cd;margin:0;letter-spacing:2px}
main h1{font-size:clamp(44px,11vw,90px);line-height:.96;margin:16px 0 24px;font-weight:400;text-shadow:0 4px #b85848,0 7px #161731}
main button{background:#fddd98;color:#201d30;font:26px var(--farm-pixel);padding:10px 25px;
border:2px solid #fff2c8;border-radius:5px;box-shadow:0 5px #ac6445;cursor:pointer}
main canvas{image-rendering:pixelated;max-width:100%;width:600px;display:block;margin:auto}
main small{margin:24px auto;color:#91adcb;font-size:18px}
dialog{box-sizing:border-box}
#notice{position:fixed;bottom:10px;background:#111827;color:white;z-index:8}
STYLES
</style>
<main><p>ANCESTRAL   /   CARTRIDGE 01</p><h1>Six Feet Apart</h1>
<canvas width="300" height="60" aria-label="The adventurers"></canvas>
<button id="go">Visit Jarrod</button><small>Wilmington, NC   ·   Christmas 2026</small></main>
<dialog id="modal" aria-label="Six Feet Apart"><div class="dialog-inner"></div></dialog>
<script>
const modal=document.getElementById('modal'),go=document.getElementById('go');
const cached=new Map(),FarmLife={keyFor:()=>'cartridge',get(k,v){
  if(cached.has(k))return cached.get(k);
  try{return JSON.parse(localStorage.getItem('cartridge.'+k))??v;}catch{return v;}
},set(k,v){
  cached.set(k,v);
  try{localStorage.setItem('cartridge.'+k,JSON.stringify(v));return true;}catch{return false;}
}};
function showModal(t,k,h){
  modal.dataset.kind=k;modal.firstElementChild.innerHTML=h;
  if(!modal.open)modal.showModal();
}
function closeModal(){modal.close();modal.firstElementChild.replaceChildren();}
function toast(text){const msg=document.createElement('div');msg.id='notice';msg.textContent=text;modal.append(msg);setTimeout(()=>msg.remove(),4000);}
</script>
<script>
SCRIPTS
</script>
<script>
const castScreen=document.querySelector('main canvas').getContext('2d');
function home(){
  go.textContent=FarmLife.get('sixFeetApart',null)?'Continue':'Visit Jarrod';
  castScreen.clearRect(0,0,300,60);
  ['jarrod','ramya','jason','luna','mei','gpt'].forEach((id,i)=>FarmSixArt.draw(castScreen,id,54+i*38,47,0,{pose:'win'}));
}
go.onclick=()=>FarmSixQuest.open();modal.onclose=home;home();
</script></html>"""
Path(sys.argv[1]).write_text(page.replace("FONTBASE64",font).replace("STYLES",styles).replace("SCRIPTS",js)+
                            "\n<!-- "+license_text.replace("--","- -")+" -->\n")
