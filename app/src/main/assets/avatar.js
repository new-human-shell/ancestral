/* Original, composable 48×64 pixel characters. No game assets or game sprites.
   Every silhouette is drawn on an integer pixel grid with a small shaded palette. */
'use strict';
window.AvatarMaker=(()=>{
const W=48,H=64;
const skin=[
 ['Porcelain','#f7d4bf'],['Fair peach','#f3c5a6'],['Ivory','#eec69a'],['Warm fair','#efbd84'],
 ['Rose beige','#e4b092'],['Golden beige','#dca874'],['Sand','#d7ad88'],['Olive','#c49e72'],
 ['Warm tan','#cf9667'],['Honey','#bf8c5b'],['Copper','#b97950'],['Bronze','#a97049'],
 ['Caramel','#b77c57'],['Amber brown','#a46a4d'],['Umber','#8c5138'],['Deep bronze','#80513d'],
 ['Chestnut','#714835'],['Mahogany','#603e35'],['Espresso','#4e362e'],['Deep cool','#46343a']
];
const hairColors=[
 ['Ink','#25252f'],['Soft black','#34313e'],['Dark brown','#49352d'],['Chestnut','#694033'],
 ['Chocolate','#85543b'],['Auburn','#964b38'],['Copper','#bd6f3e'],['Straw','#d6a451'],
 ['Honey blonde','#e6c77e'],['Ash blonde','#b9ab8c'],['Silver','#b6b9b8'],['White','#e7e2d5'],
 ['Rose','#bc657b'],['Plum','#856a9f'],['Sea green','#477e75'],['Blue','#557ba2']
];
const eyeColors=[['Dark brown','#543d32'],['Brown','#89613e'],['Hazel','#8c7b44'],['Green','#54866a'],['Blue','#4c82ac'],['Gray','#798e99'],['Violet','#817096'],['Black','#333039']];
const fabric=[
 ['Cream','#e9d5a7'],['White','#ece7dc'],['Charcoal','#434452'],['Denim','#536e9b'],['Sky','#75a9b2'],
 ['Teal','#477e75'],['Forest','#496d4a'],['Moss','#7a9456'],['Olive','#92945d'],['Mustard','#d3aa52'],
 ['Ochre','#af8054'],['Clay','#b76a4f'],['Brick','#af4d45'],['Rose','#bc7187'],['Lavender','#927ba9'],
 ['Plum','#695578'],['Navy','#344d76'],['Chocolate','#69483c'],['Stone','#98938a'],['Black','#2b2c35']
];
const backgrounds=[['Orchard','#a9c790'],['Peach','#ebbe88'],['Pond','#abcecd'],['Parchment','#d8bea5'],['Wheat','#ded399'],['Lavender','#c0b3d2'],['Meadow','#bcce9a'],['Clay','#d4b895']];
const styles={
 ageLook:['Automatic','Baby','Child','Teen','Adult','Older adult'],
 faceShape:['Natural','Round','Oval','Square','Heart-shaped','Slender'],
 eyeShape:['Natural','Round','Almond','Narrow','Hooded','Upturned','Downturned','Deep-set','Bright','Wide almond','Smiling'],
 noseShape:['Natural','Small','Straight','Broad','Rounded','Defined'],
 brows:['Natural','Straight','Arched','Full','Soft','Angled','Tapered','Full arch'],
 hair:['Bald','Short sweep','Cropped','Side part','Spiky','Curly','Coils','Bob','Long straight','Long waves','Ponytail','Top bun','Braids','Locs','Pigtails','Undercut','Swept temples','Side tuck','Silver strands','Center part','Low ponytail','Loose sweep','Tied pigtails','Shaved','Loose part','Sleek ponytail','Swept back','Tousled temples','Receding curls'],
 glasses:['None','Round','Rectangular','Square','Half-rim','Cat-eye','Sunglasses','Monocle','Two-tone','Readers','Fine wire','Round wire'],
 facial:['None','Stubble','Moustache','Goatee','Full beard','Sideburns','Heavy stubble','Short boxed','Neat trimmed','Medium beard','Chin beard','Van Dyke','Rounded beard','Salt and pepper','Tapered beard','Sparse beard'],
 detail:['None','Freckles','Earrings','Rosy cheeks','Beauty mark','Silver hoops'],
 hat:['None','Straw hat','Baseball cap','Beanie','Beret','Wide brim','Bucket hat','Bandana','Flower crown','Ranch hat','Hood','Top hat','Sun visor','Flat cap','Ribbon bow','Wool cap','Garden bonnet','Embroidered cap','Santa hat'],
 shirt:['T-shirt','Collared shirt','Flannel','Sweater','Overalls','Jacket','Blouse','Hoodie','Striped shirt','Vest','Tunic','Cardigan','Floral tank','Strawberries','Zip fleece','Fitted sweater'],
 pants:['Jeans','Chinos','Shorts','Skirt','Work trousers','Wide-leg','Dress trousers','Long skirt','Printed pajamas'],
 shoes:['Boots','Sneakers','Loafers','Sandals','Hiking boots','Bare feet','House socks'],
 expression:['Smile','Grin','Soft smile','Half smile']
};
// The festive cap has its own dyes. Changing back to a regular hat restores its colour.
const santa={
 id:styles.hat.indexOf('Santa hat'),
 colors:{'!':'#531933','+':'#ff7061','*':'#e32432','-':'#a10e2c','#':'#fffdf3','~':'#cac7dc'},
 rows:[
  '.....!!!!!!!.....',
  '...!!++++***!!...',
  '..!++*****--**!..',
  '.!+*****---!-*!..',
  '!!##!##!###!!-!..',
  '!#########~~!!!!.',
  '.!!!!!!!!!!!~###!',
  '............!##~!',
  '.............!!..'
 ]
};
const colors={skin,hairColor:hairColors,eyes:eyeColors,shirtColor:fabric,pantsColor:fabric,hatColor:fabric,glassesColor:fabric,shoeColor:fabric,background:backgrounds};
const paletteFor=(key)=>colors[key];
const rawSkin=['#efbd84','#b97950','#eec69a','#8c5138','#cf9667','#f3c5a6','#b77c57','#d7ad88'];
const rawHair=['#694033','#49352d','#d6a451','#25252f','#964b38','#85543b','#34313e','#b9ab8c'];
const rawShirt=['#477e75','#927ba9','#b76a4f','#536e9b','#7a9456','#af8054','#bc7187','#477e75'];
function legacyPreset(id=0){
 let i=(Number.isInteger(id)&&id>=0&&id<16?id:0),n=i%8;
 const straw=[0,3,6,9,12,15].includes(i);
 return {skin:rawSkin[n],hairColor:rawHair[n],hair:i%4===1?8:i%4===2?3:1,eyes:'#543d32',glasses:i>=8?2:0,glassesColor:'#434452',facial:0,detail:0,hat:straw?1:0,hatColor:'#d3aa52',shirt:straw?4:0,shirtColor:rawShirt[n],pants:0,pantsColor:'#536e9b',shoes:0,shoeColor:'#69483c',background:backgrounds[n][1]};
}
// Demographics tune only the initial styling; every feature remains editable.
function preset(id=0,sex='Female',stage=3){
 const a=legacyPreset(id),i=((id%16)+16)%16;
 if(sex==='Female'){a.hair=[8,7,9,10,12,11,14,8][i%8];a.hat=0;a.shirt=[6,11,0,1][i%4]}
 if(stage===0){a.hair=sex==='Female'?7:2;a.hat=0;a.glasses=0;a.shirt=4;a.pants=2;a.shoes=1}
 if(stage===1){a.hair=sex==='Female'?[14,7,10,12][i%4]:[1,2,5,3][i%4];a.hat=0;a.shirt=0;a.pants=2;a.shoes=1}
 if(stage===4){a.hairColor='#b6b9b8';a.hair=sex==='Female'?[11,7,9,10][i%4]:[2,3,1,0][i%4];a.hat=0;a.shirt=11}
 return {...a,sex,stage,ageLook:0,faceShape:0,eyeShape:0,noseShape:0,brows:0,expression:0};
}
// Named looks expand to the same editable parts as a hand-built character.
// Their order is independent of the original 16 avatar numbers in backups.
const namedPresets=[
 {id:'mark',label:'Mark',look:{
  visualAge:63,skin:'#df9f79',faceShape:3,eyes:'#4a352f',eyeShape:7,noseShape:2,brows:5,expression:3,
  hair:16,hairColor:'#59515a',glasses:9,glassesColor:'#352f36',shirt:0,shirtColor:'#a7a6a4',
  pants:0,pantsColor:'#495a78',shoes:0,shoeColor:'#744533',background:'#95b878'
 }},
 {id:'susie-older',label:'Susie',look:{
  visualAge:51,skin:'#efb18e',faceShape:4,eyes:'#74503b',eyeShape:8,noseShape:1,brows:6,expression:1,
  hair:18,hairColor:'#66423b',detail:2,shirt:12,shirtColor:'#fff2d6',pants:7,pantsColor:'#f8e5c9',
  shoes:3,shoeColor:'#b17851',background:'#98c4c2'
 }},
 {id:'ramya',label:'Ramya',look:{
  visualAge:FarmAge.ramya,skin:'#bf7a59',faceShape:2,eyes:'#382124',eyeShape:9,noseShape:4,brows:7,expression:1,
  hair:25,hairColor:'#211c26',glasses:8,glassesColor:'#211b25',detail:5,shirt:14,shirtColor:'#e0a9a1',
  pants:0,pantsColor:'#34313f',shoes:1,shoeColor:'#eee0d4',background:'#ecb37f'
 }},
 {id:'mei',label:'Mei',look:{
  visualAge:FarmAge.mei,skin:'#eab080',faceShape:4,eyes:'#392627',eyeShape:10,noseShape:1,brows:6,expression:0,
  hair:20,hairColor:'#30242a',glasses:10,glassesColor:'#62443c',shirt:0,shirtColor:'#ea8b3c',
  pants:4,pantsColor:'#5b5147',shoes:1,shoeColor:'#393741',background:'#9cbdab'
 }},
 {id:'luna',label:'Luna',look:{
  visualAge:3,skin:'#f3be98',faceShape:1,eyes:'#34232d',eyeShape:9,noseShape:1,brows:4,expression:0,
  hair:22,hairColor:'#352630',detail:3,shirt:13,shirtColor:'#f295ab',
  pants:0,pantsColor:'#755578',shoes:1,shoeColor:'#df596b',background:'#c4c0e3'
 }},
 {id:'jason',label:'Jason',look:{
  visualAge:40,skin:'#e5aa8c',faceShape:2,eyes:'#495251',eyeShape:7,noseShape:2,brows:5,expression:3,
  hair:23,hairColor:'#684942',facial:13,glasses:9,glassesColor:'#211e26',shirt:0,shirtColor:'#272731',
  pants:0,pantsColor:'#3a455b',shoes:0,shoeColor:'#41343a',background:'#93b9c3'
 }},
 {id:'gage',label:'Gage',look:{
  skin:'#e7a781',faceShape:2,eyes:'#777742',eyeShape:8,noseShape:2,brows:2,expression:1,
  hair:26,hairColor:'#573b30',facial:14,shirt:0,shirtColor:'#f6eedc',
  pants:0,pantsColor:'#39384a',shoes:1,shoeColor:'#896043',background:'#98c6ad'
 }},
 {id:'campbell',label:'Campbell',look:{
  skin:'#efb39e',faceShape:5,eyes:'#68553d',eyeShape:9,noseShape:5,brows:6,expression:3,
  hair:2,hairColor:'#614339',hat:17,hatColor:'#272532',shirt:15,shirtColor:'#898988',
  pants:2,pantsColor:'#802f44',shoes:1,shoeColor:'#f3ebdf',background:'#ecbe78'
 }},
 {id:'nash',label:'Nash',look:{
  stature:'tall',skin:'#ecb38e',faceShape:2,eyes:'#655037',eyeShape:8,noseShape:2,brows:2,expression:1,
  hair:26,hairColor:'#57382a',facial:9,groomed:true,shirt:14,shirtColor:'#888980',
  pants:8,pantsColor:'#a3322c',shoes:6,shoeColor:'#fff5dd',background:'#ded399'
 }},
 {id:'taylor',label:'Taylor',look:{
  stature:'short',skin:'#efbb96',faceShape:2,eyes:'#78543d',eyeShape:10,noseShape:1,brows:2,expression:0,
  hair:20,hairColor:'#6c402f',shirt:11,shirtColor:'#bc7187',
  pants:0,pantsColor:'#536e9b',shoes:6,shoeColor:'#f9dfc4',background:'#abcecd'
 }},
 {id:'hayes',label:'Baby Hayes',look:{
  visualAge:0,skin:'#f3c5a6',faceShape:1,eyes:'#543d32',eyeShape:1,noseShape:1,brows:4,expression:2,
  hair:0,hairColor:'#85543b',detail:3,shirt:4,shirtColor:'#75a9b2',
  pants:2,pantsColor:'#75a9b2',shoes:5,shoeColor:'#e9d5a7',background:'#c0b3d2'
 }},
 // Kite’s earlier teal cardigan remains in the letters and campus years.
 {id:'kite',label:'Yuzheng',look:{
  skin:'#ffcf9c',faceShape:1,eyes:'#30202c',eyeShape:9,noseShape:1,brows:2,expression:1,
  hair:8,hairColor:'#1a1721',shirt:6,shirtColor:'#fff8ec',
  pants:0,pantsColor:'#19445b',shoes:1,shoeColor:'#fff6de',background:'#9dcec7'
 }},
 {id:'scott',label:'Scott',look:{
  visualAge:70,skin:'#e7b38d',faceShape:3,eyes:'#485968',eyeShape:4,noseShape:2,brows:3,expression:3,
  hair:16,hairColor:'#c2b7a5',shirt:1,shirtColor:'#467596',cane:true,
  pants:1,pantsColor:'#bca371',shoes:2,shoeColor:'#603e34',background:'#daab69'
 }},
 {id:'sheila',label:'Sheila',look:{
  visualAge:66,skin:'#eab089',faceShape:1,eyes:'#5c4234',eyeShape:10,noseShape:1,brows:2,expression:1,
  hair:17,hairColor:'#b58866',detail:2,shirt:11,shirtColor:'#a74b60',
  pants:0,pantsColor:'#415875',shoes:2,shoeColor:'#83432d',background:'#84b7ad'
 }}
];
function namedPreset(id,sex='Female',stage=3){
 const entry=namedPresets.find(item=>item.id===id);
 if(!entry)throw Error('Unknown appearance preset.');
 return normalize({hat:0,facial:0,glasses:0,detail:0,...entry.look,sex,stage});
}
const validHex=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
// visualAge is an optional drawing override. No birthday or calculated age is
// stored in the portrait. Existing ageLook stage selections retain their meaning.
const stageYears=[1,8,15,37,70];
function visualAge(a,recordedAge){
 if(Number.isInteger(a.visualAge)&&a.visualAge>=0&&a.visualAge<=130)return a.visualAge;
 if(a.ageLook)return stageYears[a.ageLook-1];
 if(Number.isInteger(recordedAge))return Math.min(130,Math.max(0,recordedAge));
 return stageYears[a.stage]??37;
}
function setVisualAge(a,years){
 const next={...a,ageLook:0};
 if(years==='auto')delete next.visualAge;
 else if(Number.isInteger(years)&&years>=0&&years<=130)next.visualAge=years;
 else throw Error('Use a visual age between 0 and 130, or auto.');
 return next;
}
function normalize(raw,legacy=0){
 const sex=raw?.sex==='Male'?'Male':'Female',stage=Number.isInteger(raw?.stage)&&raw.stage>=0&&raw.stage<=4?raw.stage:3;
 const v=preset(legacy,sex,stage);
 if(raw&&typeof raw==='object'){
  for(const [k,options] of Object.entries(styles))if(Number.isInteger(raw[k])&&raw[k]>=0&&raw[k]<options.length)v[k]=raw[k];
  for(const k of Object.keys(colors))if(validHex(raw[k]))v[k]=raw[k].toLowerCase();
  // Optional story costume cues survive the walk from a scene to the main map.
  if(raw.stature==='short'||raw.stature==='tall')v.stature=raw.stature;
  if(raw.pockets===true)v.pockets=true;
  if(raw.cane===true)v.cane=true;
  if(raw.pear===true)v.pear=true;
  if(raw.bandSuit===true)v.bandSuit=true;
  if(raw.seated===true)v.seated=true;
  if(raw.swaddled===true)v.swaddled=true;
  if(raw.groomed===true)v.groomed=true;
  if(raw.smoothSkin===true)v.smoothSkin=true;
  if(raw.highCrown===true)v.highCrown=true;
  if(raw.roundedCrown===true)v.roundedCrown=true;
  if(raw.silverTemples===true)v.silverTemples=true;
  if(raw.looseLocks===true)v.looseLocks=true;
  if(raw.broadShoulders===true)v.broadShoulders=true;
  if(raw.suspenders===true)v.suspenders=true;
  if(raw.pendant==='chai')v.pendant='chai';
  if(Number.isInteger(raw.visualAge)&&raw.visualAge>=0&&raw.visualAge<=130)return setVisualAge(v,raw.visualAge);
 } return v;
}
function withContext(raw,legacy,sex,stage){return normalize({...raw,sex,stage},legacy)}
function migrate(raw,legacy,sex,stage){
 const base=preset(legacy,sex,stage),old=legacyPreset(legacy);
 if(!raw||typeof raw!=='object')return base;
 if(raw.sex===undefined){
  // Previously generated presets become demographic defaults; preserve deliberate edits.
  for(const k of Object.keys(old))if(raw[k]!==undefined&&raw[k]!==old[k])base[k]=raw[k];
  if(sex==='Female')base.facial=0;
  return withContext(base,legacy,sex,stage);
 }
 return withContext(raw,legacy,sex,stage);
}
function updateContext(a,legacy,sex,stage){
 const former=preset(legacy,a.sex,a.stage),next=preset(legacy,sex,stage),out={...a,sex,stage};
 // A chosen visual age and its outfit should survive entering a birthday later.
 if(a.visualAge==null)for(const k of ['hair','hairColor','hat','shirt','pants','shoes','glasses'])if(a[k]===former[k])out[k]=next[k];
 if(sex!==a.sex&&sex==='Female')out.facial=0;
 if(stage<2&&stage!==a.stage)out.facial=0;
 return normalize(out,legacy);
}
function mix(a,b,t){const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);let hex='#';for(const shift of [16,8,0])hex+=Math.round(((x>>shift)&255)*(1-t)+((y>>shift)&255)*t).toString(16).padStart(2,'0');return hex}
function pal(base){return {o:mix(base,'#34282c',.58),d:mix(base,'#49333a',.27),m:base,l:mix(base,'#ffe5b3',.23),h:mix(base,'#fff1ca',.43)}}
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function renderer(c){
 const d=c.getContext('2d');d.imageSmoothingEnabled=false;
 const pix=(x,y,color)=>{d.fillStyle=color;d.fillRect(x,y,1,1)};
 const rect=(x,y,w,h,color)=>{if(w<=0||h<=0)return;d.fillStyle=color;d.fillRect(x,y,w,h)};
 function maskPoly(points){
  const m=new Uint8Array(W*H);let minX=Math.max(0,Math.floor(Math.min(...points.map(p=>p[0])))),maxX=Math.min(W-1,Math.ceil(Math.max(...points.map(p=>p[0])))),minY=Math.max(0,Math.floor(Math.min(...points.map(p=>p[1])))),maxY=Math.min(H-1,Math.ceil(Math.max(...points.map(p=>p[1]))));
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   let inside=false,X=x+.5,Y=y+.5;
   for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [xi,yi]=points[i],[xj,yj]=points[j];
    if(((yi>Y)!==(yj>Y))&&(X<(xj-xi)*(Y-yi)/(yj-yi)+xi))inside=!inside;
   }if(inside)m[y*W+x]=1;
  }return m;
 }
 function union(polys){const m=new Uint8Array(W*H);for(const p of polys){const q=maskPoly(p);for(let k=0;k<q.length;k++)m[k]|=q[k]}return m}
 function paint(m,p,tone){
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(m[y*W+x]){
   const edge=x===0||y===0||x===W-1||y===H-1||!m[y*W+x-1]||!m[y*W+x+1]||!m[(y-1)*W+x]||!m[(y+1)*W+x];
   pix(x,y,edge?p.o:(tone?tone(x,y,p):p.m));
  }
 }
 function shape(points,p,tone){paint(maskPoly(points),p,tone)}
 function flat(points,color){const m=maskPoly(points);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(m[y*W+x])pix(x,y,color)}
 return {d,rect,pix,maskPoly,union,paint,shape,flat};
}
const P=(...nums)=>Array.from({length:nums.length/2},(_,i)=>[nums[i*2],nums[i*2+1]]);
const scalp=P(13,16,12,12,15,7,20,5,28,5,34,9,36,15,35,24,13,24);
// The tucked cut has two finishes, with identical edges at the ears and jaw.
const tuckBack=P(12,13,14,9,20,5,29,6,36,12,38,18,37,26,39,33,41,37,40,41,37,39,35,42,27,39,19,39,13,43,9,41,7,37,10,30,10,20);
const tuckFront=P(11,22,10,16,11,12,14,8,18,6,23,5,27,4,33,6,37,11,38,18,36,23,33,20,31,16,26,13,21,10,18,13,16,17,15,25,14,34,12,39,9,38,11,30);
const pigtail=P(13,14,9,13,6,15,4,20,4,24,3,29,4,35,3,39,6,37,9,31,8,24,7,22,9,17,13,18);
const napeCurls=P(15,12,12,15,11,19,10,23,11,26,9,29,10,32,9,34,12,37,14,36,17,38,20,33,18,26);
const backHair={
 28:[napeCurls,napeCurls.map(([x,y])=>[48-x,y])],
 26:[P(12,15,17,9,33,9,37,18,37,25,39,28,37,28,36,31,30,32,18,31,13,28,10,26,12,25)],
 24:[P(13,12,18,8,31,7,37,15,39,22,36,28,37,32,31,35,23,36,12,33,10,28,9,20)],
 25:[P(13,22,21,25,15,36,10,40,6,44,7,39,5,40,8,32,11,29),P(14,16,34,16,37,21,35,28,32,31,25,29,14,32,11,27,11,19)],
 20:[P(28,17,36,17,39,23,38,30,42,37,41,44,38,40,37,45,33,41,31,35,29,25),
     P(11,19,14,16,18,24,17,35,13,38,11,34,8,37,10,30)],
 22:[pigtail,pigtail.map(([x,y])=>[48-x,y])],
 17:[tuckBack],18:[tuckBack],
 19:[P(10,16,13,9,19,5,26,4,33,6,37,11,39,19,39,30,41,39,40,46,37,44,35,47,32,44,26,42,16,44,12,46,11,43,8,45,7,40,9,29)],
 6:[P(10,14,9,10,12,7,14,4,19,3,23,2,27,3,32,3,36,7,39,13,39,23,36,30,12,30,9,24)],
 7:[P(11,14,13,9,19,5,29,5,35,10,37,16,38,30,35,34,30,35,18,35,12,32)],
 8:[P(11,14,14,8,20,5,28,5,34,9,37,16,38,35,37,43,34,46,29,43,17,44,12,46,9,42,10,32)],
 9:[P(12,10,16,6,22,4,30,6,36,10,39,17,37,24,40,29,39,34,42,39,38,45,34,43,29,46,17,45,12,46,8,42,9,36,6,31,9,25,9,17)],
 10:[P(32,12,39,11,42,16,41,24,38,31,33,37,30,32,34,25,35,18)],
 11:[P(20,7,17,4,19,0,24,0,29,2,30,6,26,10)],
 12:[P(11,17,17,19,15,31,13,39,10,43,7,40,10,34),P(32,18,36,17,38,28,37,36,40,41,36,44,33,38)],
 13:[P(12,12,16,7,23,5,31,7,37,13,38,38,35,45,32,44,30,39,17,43,13,43,10,39)],
 14:[P(12,12,9,9,5,12,4,20,7,27,8,32,12,35,16,29,13,22),P(35,11,40,9,44,13,44,22,41,28,40,34,35,35,32,27,35,22)]
};
const foreHair={
 // Tousled temples. Keep the short wavy crown of the walking sprite.
 27:[P(13,22,11,16,12,11,14,9,15,7,18,7,21,5,24,6,27,5,31,7,33,7,
       36,11,37,16,35,22,33,20,32,14,29,12,25,11,21,12,18,12,16,14,15,20)],
 26:[P(13,24,9,22,11,19,10,16,13,10,12,6,16,7,19,4,25,4,29,6,33,4,36,6,35,8,
       38,13,38,18,40,20,37,20,38,22,34,24,33,17,31,13,27,11,20,12,17,14,15,18,14,24)],
 24:[P(11,26,8,19,9,13,13,7,19,4,24,4,27,5,31,5,36,8,39,14,39,20,36,25,35,20,32,15,27,10,24,11,20,14,16,16,14,23,13,20),
     P(12,16,15,16,14,21,15,28,13,25),P(34,15,37,19,36,24,33,28,35,23)],
 25:[P(12,22,10,16,10,12,13,7,18,4,23,3,29,4,34,7,37,11,38,17,36,22,33,16,
       30,14,28,12,24,10,19,11,16,14,14,18,14,22)],
 20:[P(11,23,9,17,10,12,13,8,18,5,25,4,30,5,35,7,38,11,39,16,38,21,35,23,
       33,19,31,14,28,11,25,10,21,10,17,13,14,18,14,21)],
 21:[P(12,23,10,15,12,11,11,10,16,6,23,4,28,5,33,7,37,13,36,22,34,23,32,17,29,12,25,13,21,17,20,15,15,19,16,17,14,24)],
 22:[P(12,23,10,16,11,12,14,8,20,5,26,4,32,6,36,10,38,16,36,23,34,21,33,17,31,19,27,19,26,15,25,19,20,19,18,18,17,15,16,19,14,22)],

 16:[P(12,21,11,15,12,10,16,7,21,6,19,5,26,4,31,6,34,6,33,8,36,10,37,15,36,22,34,24,32,16,30,13,27,12,23,14,18,16,19,14,15,17,14,23)],
 17:[tuckFront],18:[tuckFront],
 19:[P(11,16,13,10,17,7,22,5,24,6,28,5,33,7,37,11,39,19,38,27,39,34,41,40,38,45,35,42,33,35,34,23,32,16,28,13,24,10,20,13,17,15,15,20,15,31,14,40,11,45,9,42,11,33,10,23)],
 1:[P(12,15,13,10,17,7,23,5,30,6,35,10,37,16,35,25,32,23,32,15,29,13,24,17,20,18,21,14,16,18,16,24,12,25)],
 2:[P(12,15,13,10,19,7,29,7,35,11,36,16,34,22,31,16,17,15,14,21,12,23)],
 3:[P(12,16,13,9,18,6,24,5,30,6,35,10,37,15,36,24,33,23,33,17,28,14,26,10,22,16,15,20,14,25,12,25)],
 4:[P(12,14,12,9,15,10,16,4,20,7,23,2,27,7,31,3,32,8,37,7,35,12,38,15,35,23,32,17,29,13,24,16,20,14,15,20,13,24)],
 5:[P(12,16,10,12,12,9,13,6,17,7,19,3,23,5,26,3,30,5,34,5,36,9,38,12,37,17,34,23,31,19,30,15,27,17,23,15,20,18,16,17,15,25,12,24)],
 6:[P(11,15,10,10,14,5,20,3,29,3,36,6,40,13,38,22,35,25,34,18,30,15,26,17,22,15,17,17,14,25,11,24)],
 7:[P(11,14,13,9,19,5,29,5,35,10,37,16,35,24,32,22,32,18,28,15,24,13,20,16,16,19,15,25,12,29,11,26)],
 8:[P(11,15,13,9,18,6,25,5,31,7,36,11,38,18,36,26,33,24,32,18,27,15,24,11,21,15,17,19,15,24,13,28,11,25),P(12,27,15,27,15,35,13,40,11,42,10,37)],
 9:[P(12,15,12,10,17,6,24,4,29,6,35,8,38,14,37,21,34,25,32,21,31,15,26,12,21,16,17,20,17,24,14,28,11,24),P(33,26,36,26,38,31,36,36,38,40,34,43,31,42,32,37,31,33)],
 10:[P(12,15,13,10,17,6,23,5,31,6,36,11,37,15,34,24,31,22,32,16,27,12,22,16,16,17,14,24,12,25)],
 11:[P(12,16,14,10,19,6,25,6,31,7,35,12,36,16,33,23,32,16,27,14,24,11,19,17,15,19,14,24,12,24)],
 12:[P(12,15,14,9,19,6,24,5,29,7,34,10,36,15,34,25,31,21,31,16,25,12,21,15,17,18,16,24,12,25),P(11,23,16,24,14,34,12,38,9,37),P(32,23,36,23,37,34,36,38,32,36)],
 13:[P(11,17,12,10,17,6,19,3,25,4,31,5,36,10,38,17,35,24,32,20,28,15,24,13,19,16,17,20,15,25,12,25),P(12,24,15,24,15,30,14,38,11,41,10,36),P(34,25,37,25,37,32,35,39,32,42,31,38,33,30)],
 14:[P(12,15,13,10,18,6,24,5,29,6,35,11,36,16,34,24,31,22,31,16,26,15,23,11,20,16,15,19,14,25,12,25)],
 15:[P(12,16,12,12,16,8,20,6,25,4,29,6,34,6,36,12,36,16,32,18,30,12,26,11,22,15,17,17,14,21,13,24)]
};
// A shorter edge to the swept-back style, with the same part and hairline.
const neatSweep=[P(13,23,11,19,11,15,14,9,14,7,17,7,20,5,25,5,29,6,33,5,35,7,
  35,9,37,13,37,19,36,22,34,23,33,17,31,13,27,11,20,12,17,14,15,18,14,23)];
// A higher, rounder hairline for a ponytail pulled straight back.
const highSweep=[P(12,22,10,17,11,12,14,8,19,5,24,4,30,5,34,8,37,13,37,18,36,22,
  34,21,33,15,31,11,28,9,24,8,20,9,17,11,15,15,14,21)];
function renderSprite(a,years,rear=false){
 const c=canvas(W,H),r=renderer(c),{rect,shape,flat,pix,paint,union}=r;
 const s=pal(a.skin),h=pal(a.hairColor),shirt=pal(a.shirtColor),pants=pal(a.pantsColor),shoes=pal(a.shoeColor),hat=pal(a.hatColor),glass=pal(a.glassesColor);
 const ink='#463339',white='#f1d9bd',female=a.sex==='Female',stage=years<3?0:years<13?1:years<18?2:years<60?3:4,young=stage<=1;
 // Keep the selected skin and hair colors. Vary the lit planes of the face,
 // cheek fullness and expression lines even within a single age group.
 const maturity=years/130,lines=Math.min(1,Math.max(0,(years-25)/85));
 // Ground shadow, then shoes and legs. Each object has its own darker palette outline.
 flat(P(9,60,16,58,32,58,39,60,37,63,11,63),'#8d866b');
 const shoeTone=(x,y,p)=>y<59&&x<24?p.l:y>=61?p.d:p.m;
 let leg1=P(15,46,24,46,23,60,15,60),leg2=P(24,46,33,46,33,60,25,60);
 if(a.pants===5){leg1=P(13,45,24,45,24,59,12,59);leg2=P(24,45,35,45,36,59,24,59)}
 if(a.pants===2){shape(P(16,51,23,51,22,59,16,59),s,(x,y,p)=>x<19?p.l:p.m);shape(P(25,51,32,51,32,59,26,59),s,(x,y,p)=>x<29?p.m:p.d);leg1=P(15,44,24,44,23,53,15,53);leg2=P(24,44,33,44,33,53,25,53)}
 if(a.pants===3){shape(P(16,50,23,50,22,60,16,60),s);shape(P(25,50,32,50,32,60,26,60),s)}
 const pantTone=(x,y,p)=>x===17||x===27?p.l:y>55||x>30?p.d:p.m;
 if(a.pants===3||a.pants===7){shape(P(15,44,33,44,37,a.pants===7?58:54,11,a.pants===7?58:54),pants,(x,y,p)=>x<16||x>31?p.d:x<20?p.l:p.m)}
 else {shape(leg1,pants,pantTone);shape(leg2,pants,pantTone)}
 if(a.pants===8){
  // Little cream-coloured faces alternate across the two legs.
  for(const [x,y] of [[17,50],[20,54],[27,53],[29,49],[29,56]]){
   rect(x,y,2,2,'#ffe5b0');pix(x+1,y+1,pants.d);pix(x-1,y-1,'#faf0ca');
  }
 }
 if(a.pants===0){rect(18,50,1,5,pants.l);rect(28,51,1,5,pants.l)}
 if(a.pants===1||a.pants===6){rect(19,50,1,8,pants.d);rect(28,49,1,8,pants.d)}
 if(a.pants===4){rect(14,49,5,3,pants.d);rect(29,49,5,3,pants.d);rect(15,49,3,1,pants.l);rect(30,49,3,1,pants.l)}
 const footL=P(15,57,23,57,23,62,12,62,12,59),footR=P(25,57,33,57,36,59,36,62,25,62);
 if(a.shoes===5){shape(footL,s);shape(footR,s)}
 else if(a.shoes===6){
  for(const x of [15,25]){
   const toe=x===15?x-3:x;
   rect(x,57,8,5,shoes.o);rect(toe,59,11,3,shoes.o);
   rect(x+1,57,6,3,shoes.m);rect(toe+1,59,9,2,shoes.m);
   rect(toe+1,60,9,1,shoes.l);rect(x+1,57,6,1,shoes.d);
   for(let i=1;i<7;i+=2)pix(x+i,58,shoes.h);
  }
 }
 else {shape(footL,shoes,shoeTone);shape(footR,shoes,shoeTone);if(a.shoes===1){rect(13,60,9,1,'#e5d7bd');rect(26,60,9,1,'#e5d7bd');rect(17,58,4,1,'#e5d7bd');rect(27,58,4,1,'#e5d7bd')}else if(a.shoes===3){rect(14,59,7,2,s.m);rect(27,59,7,2,s.m);rect(16,58,2,3,shoes.d);rect(29,58,2,3,shoes.d)}else{rect(15,58,6,1,shoes.l);rect(27,58,6,1,shoes.l);if(a.shoes===4){rect(18,57,2,1,'#d2ad78');rect(28,57,2,1,'#d2ad78')}}}
 // Folded cuffs, heel leather and a worn toe catch the left-hand light.
 if(a.shoes!==5){
  for(const x of [16,27]) {
   rect(x,58,3,1,shoes.l);
   if(a.shoes===0||a.shoes===4){rect(x-1,56,6,2,shoes.d);rect(x-1,56,4,1,shoes.l)}
   if(a.shoes===2){rect(x,59,3,1,shoes.d)}
  }
 }
 // Arms with rolled hems and hands; torso contour and collars.
 const armL=a.shirt===15?P(15,34,11,37,10,46,11,50,15,49,16,40):P(13,34,9,37,8,46,10,50,15,49,16,40);
 const armR=a.shirt===15?P(33,34,37,37,38,46,37,50,33,49,32,40):P(35,34,39,37,40,46,38,50,33,49,32,40);
 shape(armL,s,(x,y,p)=>x<12?p.l:y>=46?p.d:p.m);shape(armR,s,(x,y,p)=>x>36?p.d:p.m);
 const fitted=a.shirt===15,long=fitted||[3,5,7,10,11,14].includes(a.shirt);
 const wide=a.broadShoulders?2:0;
 const sleeveL=fitted?P(15,33,12,35,10,39,10,46,15,46,17,36):P(13,33-wide,10-wide,35-wide,8-wide,39,9,long?46:41,15,long?46:42,17,36);
 const sleeveR=fitted?P(33,33,36,35,38,39,38,46,33,46,31,36):P(35,33-wide,38+wide,35-wide,40+wide,39,39,long?46:41,33,long?46:42,31,36);
 if(a.shirt!==12){shape(sleeveL,shirt,(x,y,p)=>x<12?p.d:y===36?p.l:p.m);shape(sleeveR,shirt,(x,y,p)=>x>36?p.d:y===36?p.l:p.m)}
 const torso=a.broadShoulders?P(16,30,32,30,38,35,34,48,32,51,16,51,14,48,10,35):
  a.pear?P(17,32,31,32,34,37,37,47,36,51,12,51,11,47,14,37):
  fitted?P(18,32,30,32,34,36,32,46,33,50,15,50,16,46,14,36):P(17,32,31,32,35,36,34,48,32,51,16,51,14,48,13,36);
 shape(torso,shirt,(x,y,p)=>x<17||x>31||y>=48?p.d:(x<=20&&y<=40?p.l:p.m));
 shape(P(20,29,28,29,29,34,26,37,22,37,19,34),s,(x,y,p)=>y>32?p.d:p.m);
 rect(17,47,14,1,shirt.d);
 if(a.shirt===1||a.shirt===2||a.shirt===6||a.shirt===11){
  flat(P(17,34,20,33,24,37,21,40),shirt.h);flat(P(28,33,31,34,27,40,24,37),shirt.h);rect(23,37,2,12,shirt.d);for(let y=40;y<49;y+=4)pix(24,y,shirt.h)
 } else if(a.shirt===4){const den=pal(a.pantsColor);rect(17,35,3,14,den.o);rect(18,35,1,13,den.l);rect(28,35,3,14,den.o);rect(29,35,1,13,den.l);shape(P(19,40,29,40,31,50,17,50),den,(x,y,p)=>x<21?p.l:y>46?p.d:p.m);rect(21,43,6,5,den.d);rect(22,43,4,1,den.l);pix(18,40,'#f1c86e');pix(29,40,'#f1c86e')}
 else if(a.shirt===5||a.shirt===9){rect(21,37,6,13,'#e3d2ac');flat(P(15,34,20,35,23,40,19,47,15,45),shirt.d);flat(P(28,35,33,34,33,45,29,47,25,40),shirt.d);rect(23,41,1,8,shirt.o);for(let y=41;y<49;y+=4)pix(24,y,shirt.h)}
 else if(a.shirt===7){flat(P(18,34,24,38,30,34,29,40,24,42,19,40),shirt.d);rect(21,39,1,6,shirt.h);rect(27,39,1,6,shirt.h);rect(19,45,10,3,shirt.d);rect(20,45,8,1,shirt.l)}
 else if(fitted){
  flat(P(17,33,19,33,24,37,29,33,31,33,26,39,22,39),shirt.o);
  rect(21,37,3,1,shirt.l);rect(25,37,2,1,shirt.d);
  rect(17,39,1,5,shirt.l);rect(30,39,1,7,shirt.d);
 }
 else if(a.shirt===3){for(let x=17;x<=31;x+=3)rect(x,39,1,8,shirt.d);rect(18,36,12,1,shirt.l);rect(17,48,14,2,shirt.d)}
 else if(a.shirt===8){for(let y=38;y<48;y+=4)rect(16,y,16,2,shirt.l)}
 else if(a.shirt===10){rect(16,47,16,3,shirt.l);rect(18,39,12,1,shirt.h);pix(23,36,shirt.h)}
 else if(a.shirt===14){
  // A striped undershirt between the open folds of a half-zip.
  flat(P(17,33,31,33,25,42,23,42),'#fff4e6');
  rect(19,36,10,1,'#998591');rect(21,39,6,1,'#998591');
  for(const edge of [P(12,36,14,32,18,30,23,40,18,38),P(36,36,34,32,30,30,25,40,30,38)]){
   shape(edge,shirt,(x,y,p)=>x<24?p.l:p.m);
  }
  rect(14,35,4,1,shirt.h);rect(29,36,5,1,shirt.l);
  rect(23,40,2,7,shirt.d);rect(24,40,1,7,'#897683');rect(24,41,1,2,'#fff1df');
  rect(17,44,3,1,shirt.l);rect(28,45,3,1,shirt.d);
 }
 else if(a.shirt===12){
  // A scoop neck with tiny embroidered leaves and blossoms.
  flat(P(18,33,30,33,28,37,25,39,22,39,20,37),s.m);
  for(const [x,y] of [[18,39],[28,40],[24,45],[30,47],[17,46]]){
   rect(x-1,y,3,1,'#df9d88');rect(x,y-1,1,3,'#df9d88');pix(x,y,'#ffda84');
   pix(x+2,y+1,'#718c71');pix(x+1,y+2,'#92a777');
  }
 }
 else {rect(19,35,10,1,shirt.d);rect(20,36,8,1,shirt.l);rect(28,40,3,3,shirt.d)}
 if(a.shirt===13){
  for(const [x,y] of [[12,37],[19,39],[28,38],[35,38],[23,43],[30,46],[17,46]]){
   rect(x-1,y,3,3,'#ce403d');pix(x,y+3,'#a43738');
   pix(x-1,y+1,'#ff9d6a');pix(x+1,y+2,'#ff8664');rect(x-1,y-1,2,1,'#537746');pix(x,y,'#718f46');
  }
 }
 if(a.shirt===2){for(let y=39;y<49;y+=4)rect(16,y,16,1,shirt.d);for(let x=17;x<32;x+=5)rect(x,38,1,11,shirt.l)}
 // The near shoulder, cuff and hem have a few larger connected folds.
 flat(P(14,34,18,33,20,35,16,36,12,38),shirt.l);
 if(a.shirt!==12){rect(fitted?11:10,long?44:40,4,1,shirt.h);rect(fitted?33:34,long?44:40,4,1,shirt.d)}
 flat(P(29,45,33,43,33,45,28,47),shirt.d);
 if(a.shirt!==4){rect(16,48,5,1,shirt.l);rect(29,49,4,1,shirt.o)}
 if(a.suspenders){
  for(const x of [16,29]){
   rect(x,33,3,17,pants.d);rect(x+1,33,2,16,pants.l);
   rect(x,43,3,2,'#865b3c');rect(x+1,43,1,1,'#f3d18b');
  }
  rect(13,49,22,3,pants.d);rect(14,50,20,1,pants.m);
 }
 if(a.bandSuit&&!rear){flat(P(20,34,24,36,28,34,27,42,24,46,21,42),'#efece1');flat(P(23,36,25,36,26,42,24,45,22,42),'#1c1e23')}
 if(a.pendant==='chai'&&!rear){
  const gold='#ffd672';
  for(let i=0;i<3;i++){pix(18+i,34+i,gold);pix(29-i,34+i,gold);}
  // חי on a fine chain. A short yod to the left of the larger het.
  rect(20,36,8,5,'#664d3c');rect(21,37,1,2,gold);
  rect(23,37,4,1,gold);rect(23,38,1,2,gold);rect(26,38,1,2,gold);
 }
 const bodyLayer=canvas(W,H);bodyLayer.getContext('2d').drawImage(c,0,0);r.d.clearRect(0,0,W,H);
 // Long and tied hair is behind the face and falls over the shoulder line.
 // Highlights follow the crown and the fall of the locks. Broad lit planes
 // survive reduction to a walking sprite without turning dark hair into a cap.
 const hairTone=(x,y,p)=>{
  const crown=7+Math.floor(Math.abs(x-21)*.36);
  if(y>=crown&&y<crown+2&&x>=13&&x<30)return p.l;
  if(y>19&&x>=11&&x<=14&&y<36)return p.l;
  if(x>=33||y>=40||y>24&&x>20)return p.d;
  return p.m;
 };
 const tucked=a.groomed&&a.hair===26;
 if(!tucked&&backHair[a.hair]&&!(a.hat===santa.id&&a.hair===11))paint(union(backHair[a.hair]),h,hairTone);
 if(a.hair===25){
  flat(P(13,26,12,31,7,38,9,32),mix(h.m,'#97889f',.33));
  flat(P(11,28,8,30,5,36,7,31),h.d);
  rect(10,33,1,3,h.d);
 }
 if(a.hair===20){
  const sheen=mix(h.m,'#a48da1',.28);
  flat(P(36,24,38,30,40,36,40,39,37,33),sheen);
  flat(P(35,29,37,33,38,41,36,36),h.d);
  rect(11,23,1,7,sheen);rect(10,30,1,3,sheen);
 }
 if(a.hair===22){
  for(const x of [4,40]){
   rect(x+1,18,1,5,h.l);rect(x,26,1,7,h.l);
   rect(x,23,4,2,'#ae3760');rect(x,23,2,1,'#f48396');
  }
  for(const x of [8,37]){rect(x,13,3,4,'#c77a37');rect(x+1,13,1,3,'#ffce66')}
 }
 const backLayer=canvas(W,H);backLayer.getContext('2d').drawImage(c,0,0);r.d.clearRect(0,0,W,H);
 // Head silhouette, ears, richly shaded face, eyes and facial expression.
 // Original face shapes with independent, unlabeled physical features.
 const natural=female||young?1:2,faceKind=a.faceShape||natural;
 // Round the upper corners without moving the top row or the temples.
 const highCrown=a.roundedCrown?[15,12,17,9,21,7,27,7,31,9,33,12]:[17,10,21,7,27,7,31,10];
 const faces=[null,
 P(16,12,22,10,28,10,33,13,35,19,35,26,32,31,28,34,20,34,16,31,13,26,13,19,14,15),
 a.highCrown?P(...highCrown,34,14,35,19,34,27,31,32,27,35,22,35,18,32,14,27,13,19,14,14):
 P(17,11,23,9,29,10,33,14,35,19,34,27,31,32,27,35,22,35,18,32,14,27,13,19,14,15),
 P(16,11,22,9,29,9,34,13,35,19,35,28,32,33,28,34,20,34,16,32,13,28,13,19,14,15),
 P(15,12,21,9,29,9,34,12,36,19,34,26,30,31,26,34,23,35,19,32,14,27,12,19,13,15),
 P(16,12,22,9,29,10,33,15,34,20,34,25,32,29,29,33,27,35,22,35,18,32,15,27,14,21,15,15)];
 const softSkin={...s,o:mix(s.m,'#51403b',.40),d:mix(s.m,s.o,.18+maturity*.42),l:mix(s.m,s.h,.7-maturity*.45)};
 const inset=faceKind===5?1:0;
 shape(P(13+inset,21,15+inset,21,16+inset,26,13+inset,28,11+inset,26,11+inset,23),softSkin,(x,y,p)=>x===12+inset?p.l:p.m);
 shape(P(33-inset,21,35-inset,21,37-inset,23,37-inset,26,35-inset,28,33-inset,26),softSkin,(x,y,p)=>x>=36-inset?p.d:p.m);
 shape(faces[faceKind],softSkin,(x,y,p)=>{
  const farPlane=30+(y<18?0:y<24?2:y<28?1:-1);
  if(x>=farPlane||y>=32)return p.d;
  if((a.hair===25||a.hair===20)&&y<=17){
   const light=x<=17||y===13&&x>=20&&x<=23||y===12&&x>=22&&x<=24;
   return light?mix(p.m,p.l,.48):p.m;
  }
  if(x<=17&&y<=22||y===15&&x<=24)return p.l;
  return p.m;
 });
 // Ear bowl, chin and reflected cheek light break up the large flat areas.
 pix(12+inset,24,softSkin.d);pix(13+inset,23,softSkin.l);rect(21,32,5,1,softSkin.l);
 // A few warm color clusters instead of harsh tiny details.
 const blush=mix(s.m,'#e58a7e',.49-maturity*.40);
 const glow=mix(s.m,'#ffe9c8',.28*(1-maturity));
 rect(17,26,4,1,glow);rect(28,26,4,1,glow);
 rect(17,27,3,1,blush);rect(29,27,3,1,blush);
 const brow=mix(a.hairColor,s.m,female?.38:.28),lid=mix(a.hairColor,'#4d3638',.31);
 // Lift the cheeks with the lower eyelids. Both expressions work with or without frames.
 const beaming=a.eyeShape===9&&a.expression===1;
 const softSmile=a.eyeShape===10&&a.expression===0;
 if(beaming||softSmile){
  const rose=mix(s.m,'#fd757d',beaming?.4:.37);
  for(const x of [16,29]){
   rect(x,25,4,2,blush);rect(x,26,4,1,rose);rect(x+1,27,2,1,rose);
   pix(x+1,26,mix(rose,'#ffe9ce',.52));pix(x+2,26,mix(rose,'#ffcebd',.23));
  }
  rect(22,32,4,1,mix(s.m,s.h,.44));
 }
 const eyebrow=(x,side)=>{
  const dark=mix(a.hairColor,'#38232a',.38);
  if(a.brows>=5){
   const at=i=>side<0?x+i:x+4-i;
   if(a.brows===5){
    rect(x,17,5,1,dark);rect(side<0?x+2:x,18,3,1,dark);pix(at(0)+side,18,brow);
   }else if(a.brows===7){
    rect(x+1,15,3,1,mix(dark,s.m,.17));pix(at(0),16,brow);pix(at(0)+side,17,brow);
    pix(at(2),16,brow);pix(at(3),16,brow);pix(at(4),16,brow);
   }else if(softSmile){
    rect(x+1,15,3,1,brow);pix(at(0),16,brow);pix(at(0)+side,17,mix(brow,s.m,.52));
    pix(at(4),16,mix(brow,s.m,.16));
   }else{
    rect(x+1,17,3,1,dark);pix(at(0),18,dark);pix(at(4),18,dark);
   }
   return;
  }
  if(a.brows===2){rect(x+1,18,3,1,brow);pix(x,19,brow);pix(x+4,19,brow)}
  else if(a.brows===1){rect(x,19,5,1,brow)}
  else if(a.brows===3){rect(x,18,5,2,brow)}
  else if(a.brows===4){rect(x+1,19,3,1,mix(brow,s.m,.35))}
  else {rect(x,19,4,1,brow)}
 };
 eyebrow(17,-1);eyebrow(27,1);
 const eye=(x,right)=>{
  const k=a.eyeShape,color=a.eyes,pupil=mix(color,ink,.45),glint=mix(color,white,.35);
  if(k>=7){
   const outer=right?x+4:x;
   const line=mix(ink,a.hairColor,.6),light='#fff4e1';
   rect(x,21,5,3,light);rect(x+1,21,3,3,color);
   rect(x+1,20,3,1,line);rect(x+1,21,2,2,pupil);
   pix(x+2,21,light);pix(x+2,23,mix(color,'#dc9459',.48));
   if(beaming){
    rect(x,20,5,1,line);pix(outer+(right?1:-1),20,line);
    rect(x+1,21,3,2,mix(color,'#200e21',.58));
    pix(x+1,21,'#fffdfa');pix(x+3,23,mix(color,'#ffcc87',.45));
    pix(x+2,23,mix(color,'#da9054',.48));pix(x+3,22,glint);
    pix(outer,21,line);pix(x,23,s.l);pix(x+4,23,blush);
    rect(x+1,24,3,1,mix(s.m,lid,.21));
   }else if(softSmile){
    // Laughing eyes rise in the middle, with a little flick at the outer corner.
    rect(x,20,5,4,s.m);rect(x+1,21,3,1,line);
    pix(x,22,line);pix(x+4,22,line);pix(outer+(right?1:-1),21,line);
    rect(x+1,22,3,1,mix(s.m,line,.19));rect(x,23,5,1,blush);
   }else if(k===10){
    rect(x,20,5,1,s.m);rect(x+1,21,3,1,line);pix(outer,21,line);
    rect(x,23,5,1,s.m);rect(x+1,23,3,1,color);pix(x+1,22,light);pix(x+2,23,glint);
   }else if(k===7){rect(x,21,5,1,line);pix(x+2,22,glint);rect(x,24,4,1,mix(s.m,ink,.28))}
   else{
    pix(outer,20,line);pix(outer+(right?1:-1),20,line);pix(outer,21,line);
    if(k===8){pix(outer,22,line);rect(x+1,23,3,1,mix(color,ink,.16));pix(x+2,23,glint)}
    else{pix(x+(right?0:4),21,s.m);pix(outer,23,mix(s.m,line,.4))}
   }
  }
  else if(k===1){rect(x+1,20,3,4,white);rect(x,21,5,2,white);rect(x+1,20,3,1,lid);rect(x+2,21,2,3,pupil);pix(x+2,21,glint)}
  else if(k===2){rect(x,22,5,1,white);rect(x+1,21,3,1,lid);rect(x+1,22,3,2,color);pix(x+2,22,pupil);pix(x+4,21,lid)}
  else if(k===3){rect(x,21,5,1,lid);rect(x+1,22,3,1,color);pix(x+2,22,pupil)}
  else if(k===4){rect(x,20,5,1,mix(lid,s.m,.37));rect(x+1,21,3,1,lid);rect(x,22,5,1,white);rect(x+1,22,3,2,pupil)}
  else if(k===5||k===6){const out=right?4:0,inside=right?0:4;pix(x+(k===5?out:inside),20,lid);rect(x+1,21,3,1,lid);pix(x+(k===5?inside:out),22,lid);rect(x+1,22,3,2,pupil);pix(x+2,22,glint)}
  else {rect(x,21,5,2,white);rect(x+1,21,3,3,pupil);rect(x+1,21,1,1,glint);pix(x,21,lid)}
 };
 eye(17,false);eye(27,true);
 const catchlight=mix(a.eyes,'#fff4cd',young?.84:.73);
 for(const x of [17,27]){
  if(a.eyeShape<7&&a.eyeShape!==3&&a.eyeShape!==2)pix(x+2,21,catchlight);
  if(!beaming&&!softSmile)pix(x+4,23,mix(s.m,a.eyes,.28));
 }
 if(female&&!young&&a.eyeShape<7){pix(16,21,lid);pix(32,21,lid)}
 const ns=softSkin.d;
 if(a.noseShape===5){
  // Light along the bridge, a turned tip and a short cast shadow.
  rect(24,21,1,4,softSkin.l);rect(25,22,1,3,ns);
  rect(23,24,2,2,s.l);pix(23,25,s.h);pix(26,25,ns);
  rect(22,26,4,1,ns);pix(22,26,softSkin.o);pix(25,26,softSkin.o);
  rect(23,27,2,1,ns);
 }
 else if(a.noseShape===2){rect(24,23,1,3,s.l);rect(23,26,3,1,ns)}
 else if(a.noseShape===3){rect(23,25,3,1,s.l);rect(22,26,5,1,ns);pix(24,26,s.m)}
 else if(a.noseShape===4){
  pix(24,24,s.l);pix(23,25,s.h);pix(24,25,s.l);pix(26,25,ns);
  rect(23,26,2,1,mix(ns,s.o,.14));
 }
 else if(a.noseShape===1&&softSmile){
  pix(23,25,s.h);pix(24,25,s.l);rect(23,26,2,1,mix(s.d,s.m,.26));pix(25,25,ns);
 }
 else if(a.noseShape===1){pix(24,25,ns)}
 else {pix(24,24,s.l);rect(23,26,2,1,ns)}
 const lip=mix(s.m,'#984c49',.45);
 const mouthLine=mix(s.m,'#681f29',.77);
 if(beaming){
  const rose=mix(s.m,'#ee426b',.77);
  rect(20,28,9,1,mouthLine);pix(20,27,lip);pix(28,27,mouthLine);
  rect(21,28,7,1,'#fff8ea');rect(21,29,7,1,rose);rect(22,29,5,1,'#ffe8de');
  rect(22,30,5,1,rose);rect(23,30,2,1,mix(rose,'#ffdad2',.61));
 }else if(softSmile){
  rect(20,28,9,1,mouthLine);pix(19,27,lip);pix(29,27,lip);
  rect(21,28,7,1,'#fff6e9');rect(21,29,7,1,mouthLine);rect(22,29,5,1,'#ffede1');
  rect(22,30,5,1,mix(mouthLine,'#631d34',.47));
  rect(22,31,5,1,mix(s.m,'#e4596d',.8));rect(23,31,2,1,'#ffb9ac');
 }else if(a.expression===1){
  rect(20,28,9,1,'#fff7dd');rect(21,29,7,1,'#fff4da');
  rect(22,30,5,1,mix(s.m,'#b14540',.68));rect(22,27,5,1,lip);
  pix(20,28,mouthLine);pix(28,28,mouthLine);pix(21,29,lip);pix(27,29,lip);
  pix(19,27,mouthLine);pix(29,27,mouthLine);rect(23,31,3,1,s.l);
 }else if(a.expression===2){
  rect(21,28,6,1,mix(s.m,'#c34163',.62));rect(20,29,8,1,mouthLine);
  pix(19,28,mouthLine);pix(28,28,mouthLine);rect(22,30,5,1,mix(s.m,'#ec657a',.77));rect(23,30,2,1,'#f59791');
 }else if(a.expression===3){
  rect(21,29,6,1,mouthLine);pix(20,28,lip);pix(27,28,mouthLine);pix(28,27,lip);rect(22,30,4,1,s.l);
 }else{
  rect(22,29,4,1,lip);pix(21,28,lip);pix(26,28,lip);
  rect(23,30,2,1,mix(s.m,'#ffd3b3',.42));
 }
 if(lines>0&&!a.smoothSkin){
  const crease=mix(s.m,s.o,.08+lines*.76),soft=mix(s.m,s.o,.04+lines*.49);
  rect(17,25,4,1,soft);rect(28,25,4,1,soft);
  if(years>=35){pix(16,24,crease);pix(32,24,crease)}
  if(years>=45){rect(21,17,6,1,soft);pix(19,29,crease);pix(28,29,crease)}
  if(years>=55){rect(20,16,8,1,crease);pix(18,28,soft);pix(29,28,soft)}
  if(years>=65){rect(16,26,2,1,crease);rect(31,26,2,1,crease);rect(20,30,1,2,soft);rect(27,30,1,2,soft)}
  if(years>=75){rect(22,31,4,1,soft);pix(17,28,soft);pix(30,28,soft)}
 }
 if(a.detail===1){for(const [x,y] of [[16,26],[18,27],[20,26],[23,25],[27,26],[30,27],[32,26]])pix(x,y,mix(s.d,'#a7654c',.37))}
 if(a.detail===2){pix(12,27,'#edc240');pix(36,27,'#edc240');pix(12,28,'#ffe9a0');pix(36,28,'#ffe9a0')}
 if(a.detail===3){rect(16,27,4,2,mix(s.m,'#d47d83',.43));rect(29,27,4,2,mix(s.m,'#d47d83',.43))}
 if(a.detail===4)pix(29,28,s.o);
 if(a.detail===5){
  for(const x of [11,35]){
   pix(x+1,26,'#978c95');rect(x,27,1,2,'#fdf6e6');rect(x+2,27,1,2,'#8e8089');pix(x+1,29,'#cfc7ca');
  }
 }
 if(a.facial){
  const stubble=mix(a.hairColor,s.m,.63),trim={...h,o:mix(h.m,s.m,.2),d:mix(h.m,'#4d393b',.23)};
  const tone=(x,y,p)=>y>=33||x>=30?p.d:x<19?p.l:p.m;
  const moustache=()=>{flat(P(19,27,23,26,24,27,25,26,29,27,30,29,25,28,24,29,23,28,18,29),h.d)};
  if(a.facial===1||a.facial===6){const heavy=a.facial===6;for(let y=26;y<34;y++)for(let x=16;x<33;x++)if(((x<20||x>28)||y>30)&&((x+y)%3===0||heavy&&(x+2*y)%3===1))pix(x,y,heavy?mix(a.hairColor,s.m,.38):stubble);if(heavy)moustache()}
  if([2,3,4,7,8,9,11,12].includes(a.facial))moustache();
  if(a.facial===3||a.facial===11)shape(P(21,31,27,31,28,34,24,a.facial===11?38:36,20,34),trim,tone);
  const beard=[4,7,8,9,12].includes(a.facial);
  if(beard){
   const k=a.facial,top=k===7?26:k===8?27:24,bottom=k===4?38:k===9?36:k===12?37:k===7?34:35;
   shape(P(15,top,18,top+1,19,29,22,31,26,31,29,29,31,top+1,34,top,34,32,30,bottom-2,27,bottom,21,bottom,17,bottom-2,15,31),trim,tone);
   rect(22,29,4,1,lip);rect(22,30,4,1,s.m);
   if(!a.groomed&&a.expression===1){
    rect(20,29,9,1,trim.d);rect(21,29,7,1,'#fff4db');rect(22,30,5,1,'#f9dfbf');
    rect(23,31,3,1,lip);pix(20,28,trim.o);pix(28,28,trim.o);
   }
   if(k===8){rect(20,33,7,1,trim.d)}if(k===12){rect(21,35,6,1,trim.l)}
  }
  if(a.groomed&&a.expression===1&&(a.facial===3||beard)){
   // Keep a trimmed moustache clear of the smile, including on goatees.
   rect(20,28,9,1,mouthLine);rect(21,28,7,1,'#fff9ee');
   rect(21,29,7,1,mouthLine);rect(22,29,5,1,'#f8ecda');
   rect(22,30,5,1,lip);
  }
  if(a.facial===15){
   // Broken whiskers at the cheeks and above the lip, denser at the chin.
   const shade=mix(s.m,h.m,.60);
   flat(P(15,25,17,28,18,29,20,31,22,32,26,32,29,31,32,27,34,25,
     33,29,32,32,28,35,25,36,21,35,17,32,15,29),shade);
   flat(P(16,28,20,32,23,33,27,33,32,30,31,33,27,36,22,36,18,33),h.d);
   rect(20,27,3,1,shade);rect(25,27,3,1,shade);rect(23,31,3,1,shade);
   for(const [x,y] of [[15,27],[16,29],[18,29],[18,31],[17,32],[20,32],
     [23,33],[25,32],[28,33],[30,30],[31,29],[32,30],[33,27],[22,27],[26,27]])pix(x,y,h.m);
   for(const [x,y] of [[17,29],[20,31],[22,32],[24,34],[27,32],[30,32],[32,28],[19,28],[28,28]])pix(x,y,stubble);
  }
  if(a.facial===14){
   // A close cut follows the jaw and leaves the mouth free for any expression.
   const edge=mix(s.m,h.m,.55),shade=mix(s.m,h.m,.78);
   flat(P(14,24,17,27,20,30,23,32,26,32,30,30,33,26,34,24,
          34,29,31,33,27,36,22,36,18,33,15,29),shade);
   flat(P(15,28,21,33,26,34,32,30,30,33,27,36,22,36,18,33),h.d);
   rect(21,27,3,1,edge);rect(25,27,3,1,edge);rect(23,31,3,1,shade);
   for(const [x,y] of [[16,26],[17,28],[19,29],[20,31],[22,33],[28,32],[30,30],[32,27]])pix(x,y,edge);
  }
  if(a.facial===13){
   const shadow=mix(h.m,s.m,.36),silver=mix(h.m,'#ece4dc',.65);
   // Follow the jaw and leave the selected expression visible through the beard.
   shape(P(14,25,17,27,19,30,22,31,26,31,29,30,32,26,34,25,33,30,30,34,27,36,21,36,17,33,15,30),trim,tone);
   rect(21,27,3,1,shadow);rect(25,27,3,1,shadow);
   pix(20,28,shadow);pix(28,28,shadow);rect(23,31,3,1,h.d);
   for(const [x,y] of [[16,28],[17,30],[19,31],[20,33],[23,33],[24,34],[27,32],[29,32],[31,29],[32,27]])pix(x,y,silver);
   for(const [x,y] of [[15,26],[18,28],[19,29],[21,31],[26,32],[29,29],[30,28],[33,26]])pix(x,y,stubble);
  }
  if(a.facial===5){rect(14,21,2,7,h.d);rect(32,21,2,7,h.d)}
  if(a.facial===10){shape(P(17,29,20,31,24,33,28,31,31,29,31,33,27,36,21,36,17,33),trim,tone)}
 }
 // Forelocks. Carefully distinct silhouettes, individual strand accents.
 if(a.hair&&foreHair[a.hair]){
  const swept=a.hair===24||a.hair===25||a.hair===20;
  const hairline=tucked?neatSweep:a.hair===25&&a.highCrown?highSweep:foreHair[a.hair];
  paint(union(hairline),h,swept?(x,y,p)=>x>=32?p.d:p.m:hairTone);
  const strand=mix(h.m,h.l,.62);
  if(swept){
   const sheen=mix(h.m,'#9387a9',.32),rim=mix(h.m,'#bc9ba8',.48);
   if(a.hair===24){
    flat(P(10,17,12,11,18,6,26,6,21,8,15,11),sheen);
    flat(P(29,6,34,8,37,12,38,17,35,12,31,9),sheen);
    rect(18,7,4,1,rim);rect(15,9,2,1,rim);rect(32,9,2,1,rim);
    rect(26,6,1,3,h.o);pix(25,9,h.o);
    rect(10,17,1,5,sheen);rect(13,16,1,4,h.d);rect(36,17,1,5,sheen);
    rect(14,25,1,3,sheen);pix(15,28,h.o);
   }else if(a.hair===25&&a.highCrown){
    rect(19,6,4,1,rim);rect(16,8,3,1,sheen);rect(28,6,2,1,sheen);
    if(a.silverTemples){
     const ash=mix(h.m,'#d4d6db',.48),silver=mix(h.m,'#efece4',.7);
     for(const x of [12,35]){
      const step=x<24?1:-1;
      rect(x,14,1,6,ash);rect(x+step,12,1,4,silver);
      rect(x+2*step,10,1,3,ash);rect(x+3*step,9,1,2,silver);
     }
    }
   }else if(a.hair===25){
    flat(P(11,16,12,10,18,6,24,5,17,9),sheen);
    flat(P(27,5,32,7,36,14,31,9),sheen);
    rect(16,8,3,1,rim);rect(13,11,2,1,rim);rect(30,7,2,1,rim);
    flat(P(14,17,16,12,22,9,17,13),h.d);
    rect(11,15,1,4,sheen);rect(35,14,1,3,sheen);
    rect(13,19,1,4,h.m);rect(34,18,1,4,h.d);
    flat(P(13,14,12,20,10,24,11,19),h.m);
    rect(11,22,1,4,sheen);rect(10,26,1,2,h.m);
    rect(17,10,2,1,sheen);rect(22,6,2,1,rim);
   }
  }
  // A part and a pair of tapered locks give the hair a direction and volume.
  if([1,3,7,8,9,10,11,12,13,14].includes(a.hair)){
   flat(P(14,13,17,9,21,7,24,7,20,9,17,12),h.l);
   rect(18,9,3,1,h.h);
   if(a.hair===3||a.hair===8){pix(25,7,h.d);rect(26,8,2,1,h.d);pix(28,9,h.d)}
  }else if([5,6].includes(a.hair)){
   for(const [x,y] of [[13,10],[18,6],[24,6],[30,8],[34,12]]){
    rect(x,y,3,1,h.l);pix(x-1,y+1,h.l);pix(x+2,y+2,h.d);
   }
  }else if(a.hair===2||a.hair===15){rect(17,10,5,1,strand);rect(21,9,4,1,strand)}
  if(a.hair===8||a.hair===9||a.hair===13){
   rect(12,29,1,6,strand);rect(11,35,1,4,strand);
  }
  if(a.hair===12){for(let y=25;y<36;y+=3){rect(12,y,2,1,h.l);rect(33,y,2,1,h.l)}pix(11,36,'#d6955b');pix(35,36,'#d6955b')}
  if(a.hair===13){for(let y=24;y<39;y+=4){pix(12,y,h.l);pix(34,y,h.l);pix(15,y+1,h.d);pix(32,y+1,h.d)}}
  if(a.hair===9&&a.looseLocks){
   // Two stray waves across the part and a glint along each shoulder.
   flat(P(19,8,22,7,25,10,25,15,23,19,23,13),h.d);
   flat(P(21,7,23,7,26,10,27,15,25,13,24,10),h.l);
   rect(19,8,3,1,h.h);rect(22,9,2,1,h.l);rect(24,11,1,4,h.m);
   rect(13,14,1,7,h.l);rect(12,21,1,5,h.d);rect(10,27,1,6,h.l);
   rect(34,15,1,5,h.l);rect(35,20,1,3,strand);rect(33,28,1,5,h.l);
  }
  if(a.hair===20){
   const sheen=mix(h.m,'#948194',.38),gloss=mix(h.m,'#c6a8a3',.54);
   flat(P(11,16,12,11,16,7,21,6,16,10),sheen);
   flat(P(23,7,27,6,32,7,36,11,37,15,34,12,29,9),sheen);
   flat(P(23,9,26,10,34,14,31,14,26,12),h.d);
   rect(14,9,2,1,gloss);rect(16,8,2,1,gloss);
   rect(26,7,3,1,gloss);rect(30,8,2,1,gloss);
   rect(21,6,1,3,h.d);rect(12,15,1,5,sheen);
   rect(14,17,1,5,h.m);rect(33,17,1,4,h.m);pix(34,21,h.d);
  }
  if(a.hair===27){
   flat(P(13,14,15,10,20,8,18,10,16,11),h.l);
   flat(P(23,8,27,6,31,8,28,8,25,10),strand);
   rect(14,15,1,5,h.d);rect(33,15,1,5,h.d);
  }
  if(a.hair===26){
   flat(P(13,13,17,8,21,6,26,7,28,9,24,8,19,9,16,12),h.l);
   flat(P(14,16,18,11,23,10,18,13,15,19,13,21),h.d);
   flat(P(28,9,32,6,35,6,32,8,36,12,32,10),strand);
   rect(19,7,4,1,h.h);rect(16,9,2,1,h.l);rect(12,16,1,4,strand);
   pix(28,8,h.o);rect(29,9,1,2,h.o);rect(35,14,1,4,strand);
  }
  if(a.hair===21){
   flat(P(13,13,18,8,26,6,23,9,19,10,14,15),h.l);
   rect(17,10,3,1,h.h);rect(21,8,3,1,h.h);rect(30,10,3,1,h.l);
   rect(13,16,1,5,h.l);rect(34,14,1,7,mix(h.m,'#d1c6b8',.35));
   flat(P(18,14,26,9,30,9,25,11,21,14),h.d);
  }
  if(a.hair===22){
   flat(P(12,15,14,10,21,6,28,6,24,7,18,10,14,14),h.l);
   rect(16,10,3,1,h.h);rect(20,8,3,1,h.h);rect(31,9,3,2,h.l);
   for(const x of [19,22,28,31]){rect(x,14,1,4,h.d);rect(x-1,13,1,2,h.l)}
   rect(13,15,1,5,h.l);rect(35,15,1,5,h.l);
  }
  if(a.hair===16){
   const ash=mix(h.m,'#d8d9df',.46),silver=mix(h.m,'#f1eddf',.74);
   flat(P(12,13,15,9,22,7,30,6,27,9,22,10,17,13),ash);
   rect(16,10,4,1,silver);rect(20,9,4,1,silver);rect(24,8,3,1,silver);
   rect(15,14,3,1,ash);rect(18,13,4,1,ash);rect(24,11,3,1,ash);
   rect(29,8,3,1,ash);rect(31,9,2,1,ash);
   for(const x of [12,33]){
    rect(x,14,3,3,ash);rect(x+1,16,1,5,silver);
    rect(x,13,2,1,silver);pix(x+2,18,ash);
   }
  }
  if(a.hair===17||a.hair===18){
   const gloss=mix(h.m,'#f7a567',.46);
   flat(P(21,8,24,7,32,9,36,13,32,11,27,10),h.l);
   rect(23,7,4,1,gloss);rect(28,8,3,1,gloss);rect(31,9,2,1,gloss);
   rect(32,12,3,1,h.d);rect(29,11,3,1,h.d);rect(25,10,4,1,h.d);
   rect(19,7,2,2,h.o);rect(17,9,2,1,h.d);rect(15,10,2,1,gloss);
   rect(13,12,2,2,gloss);rect(12,14,1,5,h.l);rect(12,23,1,9,strand);
   rect(11,32,1,4,h.l);rect(10,36,2,1,h.d);rect(34,16,2,2,h.l);
   if(a.hair===18){
    const pewter=mix(h.m,'#d9d7d1',.66),soft=mix(h.m,'#d9d7d1',.42);
    rect(21,8,4,1,pewter);rect(25,9,4,1,pewter);rect(29,10,3,1,soft);
    rect(32,11,2,1,pewter);rect(34,12,1,3,soft);rect(35,15,1,5,pewter);
    rect(17,10,2,1,soft);rect(15,11,2,1,pewter);rect(14,12,1,4,pewter);
    rect(13,16,1,7,soft);rect(12,25,1,5,pewter);rect(11,30,1,4,soft);
   }
  }
  if(a.hair===19){
   const sheen=mix(h.m,'#857695',.41),rim=mix(h.m,'#bc99a2',.53);
   flat(P(11,19,13,12,17,9,22,7,20,10,16,12,13,21),sheen);
   flat(P(26,7,33,9,36,13,38,21,35,15,32,12),sheen);
   rect(16,10,3,1,rim);rect(19,9,2,1,rim);rect(23,6,1,3,h.o);rect(29,9,3,1,rim);
   rect(12,18,1,11,sheen);rect(11,29,1,10,sheen);rect(36,17,1,13,sheen);rect(37,30,1,7,sheen);
   rect(13,31,1,6,h.o);rect(35,32,1,6,h.o);rect(36,38,1,3,h.o);
  }
  if(a.hair===14){rect(8,18,4,1,'#bc6a58');rect(36,18,4,1,'#bc6a58')}
 }
 // Keep the shaved crown independent of hair color, which still tints the brows and beard.
 function shavedCrown(){
  const outline=mix(s.m,'#51403b',.48),shade=mix(s.m,s.o,.33);
  shape(P(13,17,13,13,15,9,19,6,23,5,27,5,31,7,34,10,36,15,35,17,13,17),{...s,o:outline},
   (x,y)=>x>=32||x>=30&&y<=11?shade:x<18||y<9?s.l:s.m);
  rect(14,15,20,2,s.m);rect(14,15,3,2,s.l);rect(32,15,2,2,shade);
  rect(18,9,4,1,s.h);rect(20,8,4,1,s.h);pix(19,10,s.h);rect(21,8,2,1,mix(s.h,'#fff6e3',.66));
 }
 // A few fine hairs cross the crown. The darker curls turn behind the
 // ears and continue down to the collar in both views.
 function recedingCurls(){
  shavedCrown();
  const strand=mix(h.m,s.m,.22),gloss=mix(h.m,'#d7b397',.31);
  for(const [x,y,w] of [[16,10,3],[18,9,3],[23,7,3],[25,8,3],[26,9,3],[30,11,2]])
   rect(x,y,w,1,strand);
  if(rear){
   shape(P(12,17,15,12,21,16,27,16,34,12,37,20,36,25,38,29,35,34,32,33,
     30,35,27,34,25,36,21,34,17,36,14,32,11,32,12,25),h,hairTone);
   for(const x of [15,20,26,31]){
    rect(x,20+x%3,1,5,gloss);rect(x-1,25+x%3,2,1,gloss);rect(x,30-x%3,1,3,h.d);
   }
  }
  for(const flip of [false,true]){
   const points=P(18,9,14,11,11,15,12,17,10,20,11,24,12,21,14,22,15,25,16,21,15,16);
   shape(flip?points.map(([x,y])=>[48-x,y]):points,h,(_,y)=>y<18?h.m:h.d);
   const x=flip?34:13;
   rect(x,14,1,3,gloss);pix(x+1,18,gloss);
   rect(x,28,1,3,gloss);rect(x-1,31,2,1,gloss);pix(x-1,33,gloss);
  }
 }
 if(a.hair===23)shavedCrown();
 if(a.hair===28&&!rear)recedingCurls();
 // Eyewear is rendered after hair. Lens interiors are transparent except shades.
 const g=mix(a.glassesColor,'#393038',.25),gl=glass.l;
 function frames(style){
  const bar=(x,y,w,hh)=>rect(x,y,w,hh,g);
  const round=(x,y)=>{bar(x+1,y,4,1);bar(x,y+1,1,3);bar(x+5,y+1,1,3);bar(x+1,y+4,4,1)};
  const box=(x,y,w,hh)=>{bar(x,y,w,1);bar(x,y+hh-1,w,1);bar(x,y+1,1,hh-2);bar(x+w-1,y+1,1,hh-2)};
  if(style===1){round(16,20);round(27,20);bar(22,22,5,1)}
  if(style===2){box(16,20,7,5);box(26,20,7,5);bar(23,22,3,1)}
  if(style===3){box(15,19,8,7);box(26,19,8,7);bar(23,22,3,1)}
  if(style===4){bar(16,20,7,1);bar(26,20,7,1);bar(16,21,1,3);bar(32,21,1,3);bar(23,22,3,1)}
  if(style===5){pix(15,19,g);pix(33,19,g);bar(16,20,7,1);bar(26,20,7,1);bar(16,21,1,3);bar(22,21,1,3);bar(26,21,1,3);bar(32,21,1,3);bar(17,24,5,1);bar(27,24,5,1);bar(23,22,3,1)}
  if(style===6){rect(16,20,7,5,g);rect(26,20,7,5,g);rect(17,21,5,3,glass.o);rect(27,21,5,3,glass.o);rect(17,21,2,1,gl);rect(27,21,2,1,gl);bar(23,22,3,1)}
  if(style===7){round(27,20);rect(32,25,1,4,g)}
  if(style===11){
   const wire=mix(g,a.skin,.21),silver=mix(g,'#ffdabc',.48);
   for(const x of [15,26]){
    rect(x+2,19,5,1,wire);rect(x,21,1,4,wire);rect(x+8,21,1,4,wire);
    pix(x+1,20,wire);pix(x+7,20,wire);pix(x+1,25,silver);pix(x+7,25,wire);
    rect(x+2,26,5,1,silver);rect(x+2,19,2,1,silver);pix(x+1,21,'#fff2d7');
    rect(x+2,26,2,1,'#f8d8bd');
   }
   bar(12,21,3,1);bar(35,21,2,1);bar(24,21,2,1);return;
  }
  if(style===10){
   // Fine circular rims, raised bridge and a cool reflection above the eyes.
   const wire=mix(g,s.m,.23),lower=mix(g,s.m,.38),gleam=mix(s.m,'#c5b9fa',.62);
   for(const x of [15,25]){
    rect(x+2,18,5,1,wire);rect(x,20,1,5,wire);rect(x+8,20,1,5,wire);
    pix(x+1,19,wire);pix(x+7,19,wire);pix(x+1,25,lower);pix(x+7,25,lower);
    rect(x+2,26,5,1,lower);rect(x+2,19,3,1,gleam);pix(x+1,20,'#fff0ed');
    rect(x+2,26,2,1,mix(lower,'#ffe8e5',.55));
   }
   rect(12,21,3,1,g);rect(34,21,3,1,g);rect(23,20,3,1,wire);pix(24,19,g);return;
  }
  if(style===8){
   // Narrow upswept temples and transparent lower rims leave a gap above the lashes.
   const edge=mix(g,s.m,.46),clear=mix(s.m,'#ffe1d6',.58);
   for(const side of [-1,1]){
    const dot=(dx,y,color)=>pix(24+side*dx,y,color);
    for(let i=4;i<=10;i++)dot(i,18,mix(g,s.m,.15));
    dot(11,18,'#fff3de');dot(10,19,g);dot(10,20,edge);dot(10,21,edge);
    dot(9,22,edge);dot(9,23,clear);dot(8,24,clear);
    for(let i=3;i<=7;i++)dot(i,25,mix(s.m,clear,.62));
    dot(2,24,clear);dot(1,23,clear);dot(1,22,edge);dot(1,21,edge);dot(1,20,g);dot(2,19,g);
    dot(3,19,g);dot(9,19,'#ffe3c6');
   }
   bar(23,20,3,1);return;
  }
  if(style===9){
   const lower=mix(g,a.skin,.16);
   for(const x of [14,25]){
    bar(x+1,19,8,1);bar(x,20,1,3);bar(x+9,20,1,3);
    rect(x+1,23,1,2,lower);rect(x+8,23,1,2,lower);rect(x+2,25,6,1,lower);
    pix(x+1,20,'#fff1ca');pix(x+2,20,gl);pix(x+7,24,lower);
   }
   bar(23,20,3,1);bar(12,20,3,1);bar(34,20,3,1);
   return;
  }
  if(style&&style!==7){pix(14,21,g);pix(15,21,g);pix(33,21,g);pix(34,21,g)}
 }
 frames(a.glasses);
 if(rear){
  r.d.clearRect(0,0,W,H);
  shape(faces[faceKind],s,(x,y,p)=>x>30||y>29?p.d:x<20?p.l:p.m);
  if(a.hair===23)shavedCrown();
  else if(a.hair===28)recedingCurls();
  else if(a.hair){
   const longHair=[8,9,13,17,18,19].includes(a.hair),tied=[10,11,12,14,20,22,25].includes(a.hair);
   const end=longHair?40:tied?28:a.hair===7?32:27;
   shape(P(12,16,13,11,17,7,22,5,29,5,34,9,37,15,36,end-5,32,end,17,end-1,12,end-5),h,
    (x,y,p)=>x>=30||y>=end-3?p.d:x<19&&y<22?p.l:p.m);
   flat(P(14,12,18,8,25,7,28,8,23,9,18,10,15,14),h.l);
   flat(P(15,18,17,15,17,end-5,15,end-8),mix(h.m,h.l,.58));
   flat(P(28,14,31,17,33,end-4,30,end-3,29,end-8),h.d);
   if(longHair){rect(19,26,1,9,h.l);rect(23,31,1,7,h.d)}
   if(a.hair===16||a.hair===18){
    const ash=mix(h.m,'#dedad7',.6);
    for(const x of [14,33]){rect(x,14,1,9,ash);rect(x+1,17,1,5,ash)}
    if(a.hair===18){rect(15,23,1,10,ash);rect(32,23,1,9,ash)}
   }
   if(a.hair===24){
    shape(P(16,22,31,21,34,27,32,33,27,35,18,33,14,28),h,hairTone);
    rect(17,26,1,4,h.l);rect(22,32,6,1,h.d);
   }
   if(a.hair===20||a.hair===25){
    shape(P(17,21,24,20,29,25,27,36,20,43,18,38,19,32),h,hairTone);
    rect(18,22,10,2,a.hair===25?h.d:'#963e3d');rect(21,25,1,9,h.l);
   }
   if(a.hair===10||a.hair===11){
    const y=a.hair===11?6:21;
    shape(P(19,y,24,y-3,29,y,31,y+6,27,y+10,20,y+9,17,y+5),h,hairTone);
    if(a.hair===10)shape(P(22,28,28,26,30,34,27,39,24,39,24,33),h,hairTone);
   }
   if(a.hair===12||a.hair===14)for(const x of [10,33])for(let y=20;y<37;y+=4)shape(P(x,y,x+4,y-1,x+6,y+2,x+4,y+5,x,y+4),h,hairTone);
  }
 }
 // Hats sit above all head layers. Set distinct crown and brim shapes.
 const ht=(x,y,p)=>y>13||x>32?p.d:x<19||y<6?p.l:p.m;
 const band=mix(a.hatColor,'#6f4136',.63),hatStyle=a.hat;
 if(hatStyle===1){shape(P(15,9,16,5,20,3,28,3,32,5,34,9,34,13,14,13),hat,ht);rect(15,10,19,2,band);shape(P(9,12,38,12,43,14,42,17,35,18,13,18,5,16,6,14),hat,ht);rect(10,13,28,1,hat.l);rect(19,6,9,1,hat.l)}
 if(hatStyle===2){shape(P(12,11,14,6,19,3,28,3,34,6,37,10,37,15,12,15),hat,ht);shape(P(27,13,40,13,43,16,40,18,25,17),hat,ht);rect(24,5,1,7,hat.l);rect(18,9,5,3,hat.h)}
 if(hatStyle===17){
  const seam=mix(hat.m,'#99a3c0',.27),rim=mix(hat.m,'#121327',.68);
  shape(P(11,16,12,11,15,6,21,3,28,3,34,6,37,11,37,17,11,17),hat,
        (x,y,p)=>x>=33?rim:x<17||y<6?seam:p.m);
  rect(22,3,4,1,rim);rect(16,9,1,5,seam);rect(31,7,1,6,seam);
  if(rear){
   rect(20,12,8,4,rim);rect(21,13,6,2,h.d);rect(19,15,10,1,seam);
  }else{
   flat(P(11,16,16,14,32,13,39,15,40,17,35,16,18,17,12,19),rim);
   rect(17,14,12,1,seam);rect(29,13,5,1,seam);
   rect(24,7,4,1,'#44c5e1');rect(23,8,2,1,'#2293ba');pix(26,8,'#76dce3');
   rect(22,9,2,2,'#1675a7');pix(22,11,'#50c5d7');
  }
 }
 if(hatStyle===3){shape(P(12,13,12,9,15,5,20,2,28,2,33,5,36,9,36,17,12,17),hat,ht);rect(13,13,22,3,hat.d);for(let x=15;x<34;x+=4)rect(x,14,1,2,hat.l);rect(20,4,7,1,hat.l)}
 if(hatStyle===4){shape(P(9,10,12,6,20,3,30,3,37,6,40,10,37,13,32,15,14,15,10,13),hat,ht);rect(14,13,20,1,hat.d);rect(24,2,2,2,hat.d)}
 if(hatStyle===5&&a.bandSuit){shape(P(15,3,19,1,24,3,29,1,33,4,34,11,14,11),hat,ht);shape(P(7,11,40,11,42,14,38,17,10,17,5,14),hat,ht);rect(14,10,20,2,hat.o);rect(8,13,31,1,hat.l)}
 else if(hatStyle===5){shape(P(14,3,18,1,29,1,34,5,35,11,13,11),hat,ht);shape(P(5,11,42,11,46,15,44,18,4,18,2,15),hat,ht);rect(14,9,20,2,band);rect(7,13,34,1,hat.l);pix(30,9,'#e8c37e')}
 if(hatStyle===6){shape(P(13,4,35,4,36,10,41,16,38,18,10,18,7,16,12,10),hat,ht);rect(12,11,24,2,hat.d);rect(11,15,26,1,hat.l);for(let x=16;x<33;x+=6)pix(x,7,hat.l)}
 if(hatStyle===7){shape(P(12,11,16,7,22,6,33,7,36,11,37,16,12,17),hat,ht);flat(P(34,13,40,16,42,25,37,22,37,18,33,17),hat.d);for(let x=15;x<34;x+=6){rect(x,11,2,2,hat.h);pix(x+2,12,hat.l)}}
 if(hatStyle===8){flat(P(10,11,15,8,21,9,26,7,32,8,38,11,37,14,30,11,24,12,16,11,12,14),'#577c46');for(const [x,y,col] of [[13,10,'#e7b95b'],[19,9,'#d98b8e'],[25,8,'#ededbb'],[31,9,'#d98b8e'],[36,11,'#e7b95b']]){rect(x,y,3,3,col);pix(x+1,y+1,'#b17d3d')}}
 if(hatStyle===9){shape(P(13,5,19,2,24,5,30,2,35,5,35,13,13,13),hat,ht);shape(P(3,10,8,12,16,12,32,12,40,12,45,10,46,15,40,18,8,18,2,15),hat,ht);rect(15,10,18,2,band);rect(9,15,30,1,hat.l)}
 if(hatStyle===10){shape(P(10,16,11,10,16,4,22,1,29,2,35,7,39,15,38,30,34,35,31,31,34,20,31,13,18,13,14,19,16,31,13,35,10,30),hat,ht);rect(13,15,2,12,hat.l);rect(35,16,2,11,hat.d)}
 if(hatStyle===11){shape(P(14,1,34,1,33,13,15,13),hat,ht);shape(P(7,12,41,12,43,16,39,17,8,17,5,15),hat,ht);rect(15,10,18,2,band);rect(17,3,2,6,hat.l)}
 if(hatStyle===12){shape(P(12,11,36,11,38,15,35,16,13,16,10,13),hat,ht);shape(P(24,14,42,14,44,17,40,19,23,17),hat,ht);rect(14,12,19,1,hat.l)}
 if(hatStyle===13){shape(P(11,10,15,6,24,4,34,6,39,10,36,14,13,14),hat,ht);shape(P(24,13,40,13,43,15,40,17,24,16),hat,ht);rect(15,11,21,1,hat.d)}
 if(hatStyle===14){shape(P(25,8,32,5,35,8,35,11,39,12,39,16,32,14,29,12,24,15,21,13,21,9),hat,ht);rect(29,9,3,4,hat.d);pix(30,9,hat.h)}
 if(hatStyle===15){shape(P(12,13,13,8,16,4,21,2,29,2,34,6,36,10,36,17,12,17),hat,ht);shape(P(21,1,23,0,27,0,29,2,27,4,23,4),hat,ht);rect(13,13,22,3,hat.d);rect(17,14,14,1,hat.l)}
 if(hatStyle===16){shape(P(13,9,16,4,21,2,29,2,34,5,36,10,35,14,13,14),hat,ht);shape(P(10,12,38,12,41,15,38,19,32,17,16,17,9,19,6,16),hat,ht);rect(14,13,20,2,band);rect(11,15,26,1,hat.l);pix(34,14,hat.h)}
 if(hatStyle===santa.id){
  // Fold the tip over one ear. The pom-pom changes sides in the rear view.
  const felt={o:'#5a1734',d:'#a10e2c',m:'#e32432',l:'#ff6352'};
  const fleece={o:'#59415b',d:'#b7b1cd',m:'#e8e6f1',l:'#fffdf3'};
  const cap=(...xy)=>P(...xy.map((v,i)=>rear&&i%2===0?W-v:v));
  shape(cap(10,14,13,8,19,3,25,1,33,1,38,4,41,9,41,15,37,16,34,9,36,14),felt,
   (x,y,p)=>y<4||x+y<24?p.l:y>10||y>6&&x>28?p.d:p.m);
  flat(cap(27,12,33,5,35,6,32,10,33,13),felt.d);
  flat(cap(34,7,37,9,39,14,37,15),felt.m);
  flat(cap(34,7,35,7,37,12,36,12),felt.o);
  flat(cap(14,10,19,6,24,5,20,7,17,10),felt.l);
  shape(cap(9,14,12,11,16,11,19,10,23,11,27,10,31,11,35,11,38,13,38,17,35,18,31,17,27,18,23,17,18,18,15,17,11,18,9,17),
    fleece,(x,y,p)=>y>15||x>34?p.d:y<14||x<17?p.l:p.m);
  for(const x of [13,19,26,32]){rect(x,14,3,2,fleece.l);pix(x-1,15,fleece.m)}
  shape(cap(35,16,37,13,41,13,44,16,43,20,40,22,36,21,34,18),fleece,
    (x,y,p)=>y>18?p.d:y<17||x<38?p.l:p.m);
 }
 // Compose head and body separately for height and age proportions, with no interpolation.
 const head=canvas(W,H);head.getContext('2d').drawImage(c,0,0);
 r.d.clearRect(0,0,W,H);
 const proportions=[[10,30,28,34,6,22],[5,20,38,44,3,13],[2,8,44,56,1,5],[0,0,48,64,0,0],[1,3,46,61,0,2]][stage];
 const [bx,by,bw,bh,hx,hy]=proportions;
 const hem=stage<3?0:a.stature==='short'?4:a.stature==='tall'?-2:0;
 r.d.drawImage(backLayer,0,0,W,H,hx,hy+hem,W-2*hx,H-2*hx);
 r.d.drawImage(bodyLayer,0,0,W,H,bx,by+hem,bw,bh-hem);
 r.d.drawImage(head,0,0,W,H,hx,hy+hem,W-2*hx,H-2*hx);
 return {sprite:c,head,bodyLayer,backLayer};
}
// Share portrait construction with the farm while leaving the standing editor pose intact.
function worldHead(appearance,years,rear){
 const {head,backLayer}=renderSprite(appearance,years,rear);
 return {head,back:backLayer};
}
function worldSprite(raw,legacy=0,recordedAge=null,facing='down'){
 const a=normalize(raw,legacy);
 return renderSprite(a,visualAge(a,recordedAge),facing==='up').sprite;
}
// One blanket, two folds and a tiny fist at walking scale.
function swaddle(a){
 const c=canvas(24,32),d=c.getContext('2d'),s=pal(a.skin),b=pal(a.shirtColor);
 const colors={o:'#412d3b',s:s.m,l:s.l,h:s.h,d:s.d,e:a.eyes,r:mix(a.skin,'#f3646c',.56),
  M:'#fff0d5',L:'#fff9e8',D:'#d8c4b2',w:mix(b.m,'#edfafc',.34),y:'#f7c557'};
 [
  '....oooo....',
  '..oolllloo..',
  '.olhhlllsso.',
  '.olhllllsso.',
  '.olllllssdo.',
  'odlsesssesdo',
  'odlrssssrsdo',
  '.odssddssdo.',
  '.owdssssdwo.',
  'oLLwwddwwLDo',
  'oLMMwwwMsldo',
  'oLMwwMwwddDo',
  '.owMMMMyMDo.',
  '.oLMMMMDDDo.',
  '..oLMMMDDo..',
  '...oooooo...'
 ].forEach((row,y)=>{for(let x=0;x<row.length;x++)if(colors[row[x]]){
  d.fillStyle=colors[row[x]];d.fillRect(x+6,y+15,1,1);
 }});
 if(a.hat===santa.id)santa.rows.forEach((row,y)=>{for(let x=0;x<row.length;x++)if(santa.colors[row[x]]){
  d.fillStyle=santa.colors[row[x]];d.fillRect(x+5,y+12,1,1);
 }});
 return c;
}
// Draw the swaddled close-up on the same 40px grid as the other Faces.
// A high crown and low, wide-set eyes keep the proportions of a young baby.
function infantPortrait(c,a){
 const {shape,flat,rect,pix}=renderer(c),s=pal(a.skin),b=pal(a.shirtColor);
 const cream={o:b.o,m:'#fff0d5',l:'#fff9e8',d:'#d8c4b2'};
 const trim=mix(b.m,'#edfafc',.34),rose=mix(a.skin,'#f3646c',.56);
 shape(P(3,41,4,33,10,26,30,26,36,33,37,41),cream,(x,y,p)=>x>29?p.d:x<14?p.l:p.m);
 flat(P(8,30,13,27,31,37,31,40,24,40),b.m);
 flat(P(31,29,34,32,21,40,13,40),trim);
 flat(P(34,32,35,34,26,40,21,40),b.m);
 for(const x of [4,30]){
  shape(P(x,20,x+2,18,x+4,18,x+6,20,x+6,23,x+4,25,x+2,25,x,23),s);
  rect(x<20?5:34,21,1,2,rose);
 }
 shape(P(6,18,7,12,10,8,15,5,25,5,30,8,33,12,34,18,34,24,32,28,27,31,23,32,17,32,13,31,8,28,6,24),
  s,(x,y,p)=>x>31||y>29||x+y>57?p.d:(x-14)**2+(y-11)**2<12?p.h:(x-16)**2+(y-13)**2<114?p.l:p.m);
 const rim=mix(a.eyes,'#261928',.6);
 for(const x of [11,24]){
  rect(x+1,16,3,1,mix(a.hairColor,s.m,.45));
  rect(x+1,19,3,5,rim);rect(x,20,5,3,rim);
  rect(x+1,22,3,1,a.eyes);pix(x+1,20,'#fffdf6');pix(x+3,22,mix(a.eyes,'#ffcc8a',.55));
  const cheek=x<20?9:25;
  rect(cheek,25,6,2,rose);rect(cheek+1,24,4,4,rose);rect(cheek+1,25,2,1,s.l);
 }
 rect(19,24,2,1,s.h);rect(19,25,2,1,mix(s.m,rose,.7));
 const smile='#7a3942';
 pix(16,26,smile);pix(23,26,smile);rect(17,27,6,1,smile);rect(18,28,4,1,smile);rect(19,29,2,1,'#ed8580');
 if(a.hat===santa.id){
  santa.rows.forEach((row,y)=>{for(let x=0;x<row.length;x++)if(santa.colors[row[x]])rect(x*2+6,y*2,2,2,santa.colors[row[x]])});
 }else{
  const lock=mix(a.hairColor,s.m,.28);
  flat(P(15,7,18,5,18,3,16,2,19,2,21,4,21,6,25,3,24,6,21,8,17,9,20,6),lock);
 }
}
const cache=new Map();
function image(raw,kind='portrait',legacy=0,recordedAge=null){
 const a=normalize(raw,legacy),years=visualAge(a,recordedAge),key=kind+'|'+years+'|'+JSON.stringify(a);
 if(cache.has(key))return cache.get(key);
 const baby=a.swaddled&&years===0;
 const rendered=baby?null:renderSprite(a,years),full=kind==='full',icon=kind==='icon';
 const c=canvas(icon?72:full?48:40,icon?72:full?64:40),d=c.getContext('2d'),bg=pal(a.background);
 d.imageSmoothingEnabled=false;
 // A tiny pasture vignette uses the selected background's own palette.
 // Bands of color, stepped hills and a fence read cleanly at card size.
 const w=c.width,h=c.height,horizon=Math.round(h*.70);
 d.fillStyle=mix(bg.l,bg.h,.4);d.fillRect(0,0,w,h);
 d.fillStyle=bg.l;d.fillRect(0,Math.round(h*.28),w,h);
 d.fillStyle=mix(bg.l,bg.h,.75);d.fillRect(3,6,8,1);d.fillRect(5,5,4,1);
 for(let x=0;x<w;x+=2){
  const crest=horizon-Math.round(4*Math.cos(x*.13));
  d.fillStyle=bg.m;d.fillRect(x,crest,2,h-crest);
  const field=horizon+4-Math.round(3*Math.sin(x*.11));
  d.fillStyle=mix(bg.m,bg.d,.3);d.fillRect(x,field,2,h-field);
 }
 d.fillStyle=mix(bg.m,bg.d,.65);
 d.fillRect(0,h-6,w,1);for(let x=3;x<w;x+=9)d.fillRect(x,h-8,1,6);
 if(baby){
  if(full||icon)d.drawImage(swaddle(a),(w-48)/2,full?0:2,48,64);
  else infantPortrait(c,a);
 }else if(icon){
  // Leave enough room for round launcher masks, even for tall people.
  d.fillStyle=mix(bg.m,bg.d,.68);
  d.fillRect(21,62,30,3);d.fillRect(25,61,22,5);
  d.drawImage(rendered.sprite,12,2);
 }
 else if(full)d.drawImage(rendered.sprite,0,0);
 else{
  const close=kind==='closeup',size=close?38:40,top=close||a.pendant==='chai'?2:0;
  for(const layer of [rendered.backLayer,rendered.bodyLayer,rendered.head])
   d.drawImage(layer,(48-size)/2,top,size,size,0,0,40,40);
 }
 const uri=c.toDataURL('image/png');if(cache.size>500)cache.clear();cache.set(key,uri);return uri;
}
const swatchCache=new Map();
function swatch(color){if(swatchCache.has(color))return swatchCache.get(color);const c=canvas(16,16),d=c.getContext('2d'),p=pal(color);d.fillStyle=p.o;d.fillRect(0,0,16,16);d.fillStyle=p.m;d.fillRect(1,1,14,14);d.fillStyle=p.l;d.fillRect(1,1,14,3);d.fillStyle=p.d;d.fillRect(1,13,14,2);const v=c.toDataURL();swatchCache.set(color,v);return v}
function randomize(sex='Female',stage=3){
 const a=preset(Math.floor(Math.random()*16),sex,stage);for(const [key,list] of Object.entries(styles))if(key!=='ageLook')a[key]=Math.floor(Math.random()*list.length);
 if(sex==='Female'||stage<2)a.facial=0;
 for(const [key,list] of Object.entries(colors))a[key]=list[Math.floor(Math.random()*list.length)][1];return a;
}
return {styles,colors,paletteFor,santa,preset,namedPresets,namedPreset,normalize,visualAge,setVisualAge,withContext,migrate,updateContext,shades:pal,mix,worldHead,worldSprite,swaddle,image,swatch,randomize,validHex};
})();
