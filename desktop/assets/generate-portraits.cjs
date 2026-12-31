// Build-time only. Capture the original mobile renderer's independently selectable layers.
// A symbolic color palette lets the C program recolor every shaded pixel at runtime.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const input = path.join(__dirname, '../../app/src/main/assets/avatar.js');
let source = fs.readFileSync(input, 'utf8');
const stages = {
  legs: 'flat(P(9,60', shoes: 'const footL=', shirt: 'const armL=',
  back: 'if(!tucked&&backHair[a.hair]', face: 'const natural=', cheeks: 'const beaming=', brows: 'const eyebrow=',
  eyes: 'const eye=', nose: 'const ns=', mouth: 'const lip=', lines: 'if(lines>0&&!a.smoothSkin)',
  detail: 'if(a.detail===1)', facial: 'if(a.facial){', front: 'if(a.hair&&foreHair',
  frames: 'frames(a.glasses);', hat: 'if(hatStyle===1)'
};
for (const [name, point] of Object.entries(stages)) {
  if (!source.includes(point)) throw Error('Layer missing: '+name);
  source = source.replace(point, 'markLayer('+JSON.stringify(name)+');'+point);
}
source = source.replace(/function mix\(a,b,t\)\{[^\n]+\}/, 'const mix=symbolicMix;')
  .replace('return {styles,colors,paletteFor,', 'return {renderSprite,styles,colors,paletteFor,');
const keys = ['skin','hairColor','eyes','shirtColor','pantsColor','hatColor','glassesColor','shoeColor','background'];
const colors=[], colorIds=new Map();
function id(desc) {
  const key=JSON.stringify(desc);
  if (!colorIds.has(key)) {colorIds.set(key,colors.length);colors.push(desc);}
  return colorIds.get(key);
}
function color(v) {
  if(typeof v==='number')return v;
  const key=keys.indexOf(v);
  if(key>=0)return id([0,key]);
  if(!/^#[a-f0-9]{6}$/i.test(v))throw Error('Unexpected color '+v);
  return id([1,parseInt(v.slice(1),16)]);
}
keys.forEach(color);
let selected,active;
let grid=new Int32Array(48*64);
const ctx={
  fillRect(x,y,w,h) {
    if(selected!==active)return;
    const value=color(this.fillStyle);
    for(let j=Math.max(0,y);j<Math.min(y+h,64);j++)
      grid.fill(value,48*j+Math.max(0,x),48*j+Math.min(48,x+w));
  },
  clearRect(){},drawImage(){}
};
const sandbox={document:{createElement:()=>({getContext:()=>ctx})},
  markLayer:k=>{active=k},symbolicMix:(a,b,t)=>id([2,color(a),color(b),t])};
sandbox.window=sandbox;
vm.runInNewContext(fs.readFileSync(path.join(path.dirname(input),'farm-age.js'),'utf8'),sandbox);
vm.runInNewContext(source,sandbox);
const avatar=sandbox.window.AvatarMaker,base=avatar.preset(0,'Male',3);
const styles=Object.keys(avatar.styles);
for(const k of keys)base[k]=k;
const data=[], tables=[];
function draw(layer,opts,years) {
  selected=layer;active='';grid.fill(-1);
  avatar.renderSprite({...base,...opts},years);
}
function capture(layer,opts={},years=37,reference=null) {
  draw(layer,opts,years);
  if(reference)for(let i=0;i<grid.length;i++)if(grid[i]===reference[i])grid[i]=-1;
  const start=data.length;
  for(let y=0;y<64;y++) {
    let x=0;
    while(x<48) {
      const c=grid[y*48+x],beg=x++;
      while(x<48&&grid[y*48+x]===c)x++;
      if(c!==-1)data.push([beg,y,x-beg,c]);
    }
  }
  return '{'+start+','+(data.length-start)+'}';
}
const table=(name,values)=>tables.push('static const Slice '+name+'[] = {'+values.join(',')+'};');
function variants(name,field) {table(name,avatar.styles[field].map((v,i)=>capture(name,{[field]:i})));}
variants('legs','pants');variants('shoes','shoes');variants('shirt','shirt');variants('back','hair');
const ages=[1,8,15,24,34,44,54,64,74,94,120];
// "Natural" resolves at render time to an explicit face shape.
table('face',ages.flatMap(age=>avatar.styles.faceShape.slice(1).map((_,i)=>capture('face',{faceShape:i+1},age))));
table('brows',['Male','Female'].flatMap(sex=>avatar.styles.brows.map((_,i)=>capture('brows',{brows:i,sex}))));
variants('eyes','eyeShape');
table('nose',ages.flatMap(age=>avatar.styles.noseShape.map((_,i)=>capture('nose',{noseShape:i},age))));
variants('mouth','expression');
table('lines',ages.map(a=>capture('lines',{},a)));variants('detail','detail');variants('facial','facial');
variants('front','hair');variants('frames','glasses');variants('hat','hat');
// Only a few layers depend on two choices. Keep their combinations separate
// from the indexed menus so old saves and independently edited parts still work.
table('wide_grin',['cheeks','eyes','mouth'].map(layer=>capture(layer,{eyeShape:9,expression:1})));
const smiling={eyeShape:10,expression:0};
table('soft_smile',['cheeks','eyes','mouth'].map(layer=>capture(layer,smiling)));
table('smile_brows',['Male','Female'].map(sex=>capture('brows',{...smiling,brows:6,sex})));
table('smile_nose',ages.map(age=>capture('nose',{...smiling,noseShape:1},age)));
table('swept_light',ages.map(age=>{
  draw('face',{faceShape:2},age);
  return capture('face',{faceShape:2,hair:25},age,grid.slice());
}));
table('neat_front',[capture('front',{hair:26,groomed:true})]);
table('neat_beard',avatar.styles.facial.map((_,facial)=>capture('facial',{facial,groomed:true,expression:1})));
function presetData(a) {
  const options=styles.map(k=>a[k]);
  if(!options.every(Number.isInteger))throw Error('Missing style in preset.');
  return '{{'+options.join(',')+'},{'+keys.map(k=>'0x'+a[k].slice(1)).join(',')+'}}';
}
const stylesInC=styles.map(k=>'STYLE_'+k).join(', ');
const chunks=['/* Generated from the Android sprite renderer by assets/generate-portraits.cjs. */',
  'enum { '+stylesInC+', STYLE_COUNT };',
  'static const char *const style_keys[] = {'+styles.map(k=>JSON.stringify(k)).join(',')+'};',
  'static const unsigned char style_counts[] = {'+styles.map(k=>avatar.styles[k].length).join(',')+'};',
  'static const char *const color_keys[] = {'+keys.map(k=>JSON.stringify(k)).join(',')+'};',
  'typedef struct {unsigned char styles[STYLE_COUNT]; uint32_t colors['+keys.length+'];} PortraitPreset;',
  'static const PortraitPreset presets[2][5][16] = {'];
for(const s of ['Male','Female']) {
  chunks.push('{');
  for(let stage=0;stage<5;stage++) {
    chunks.push('{');
    for(let i=0;i<16;i++) {
      const a=avatar.preset(i,s,stage);
      chunks.push(presetData(a)+',');
    }
    chunks.push('},');
  }
  chunks.push('},');
}
// Keep costume attributes from mobile even when there is no special
// animation for them yet. Profile context stays local.
const standard = new Set([...styles,...keys,'sex','stage']);
const named = avatar.namedPresets.map(({id,label})=>({label,a:avatar.namedPreset(id)}));
const extra = [...new Set(named.flatMap(({a})=>Object.keys(a).filter(k=>!standard.has(k))))];
chunks.push('};',
  'static const char *const preset_traits[] = {'+extra.map(k=>JSON.stringify(k)).join(',')+'};',
  'static const struct {const char *label; const char *traits['+extra.length+']; PortraitPreset look;} named_presets[] = {');
for(const {label,a} of named) {
  const traits=extra.map(k=>Object.hasOwn(a,k)?JSON.stringify(JSON.stringify(a[k])):'NULL');
  chunks.push('{'+JSON.stringify(label)+',{'+traits.join(',')+'},'+presetData(a)+'},');
}
chunks.push('};','static const Recipe recipes[] = {');
for(const [t,a,b,f] of colors) chunks.push(t===2?`{2,${a},${b},${f.toFixed(6)}},`:`{${t},${a},0,0},`);
chunks.push('};','static const Run portrait_runs[] = {');
for(let i=0;i<data.length;i+=10) chunks.push(data.slice(i,i+10).map(row=>'{'+row.join(',')+'},').join(''));
chunks.push('};',...tables,'');
const out = path.join(__dirname,'../build');
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'portrait-layers.h'),chunks.join('\n'));
const labels=['/* Mobile appearance style indices, in save-file order. */'];
for(const key of styles) {
  const options=avatar.styles[key].map(label=>JSON.stringify(label));
  labels.push('static const char *const styles_'+key+'[] = {'+options.join(',')+',NULL};');
}
fs.writeFileSync(path.join(out,'styles.h'),labels.join('\n')+'\n');
