// Run offline with node tests/tube-match.cjs. Use the same names as the download sheet.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const window={};
for(const name of ['farm-records','farm-tubes','farm-creator']){
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../app/src/main/assets/',name+'.js'),'utf8'),{window,TextEncoder});
}
const {filename,matchMovie}=window.FarmTubes;
const tracks=Object.values(window.FarmRecords.catalog).filter(t=>t.source.length===11);
assert.ok(tracks.length>0);
let sequence=0;
const file=(name,source)=>({name,source,key:String(++sequence)});
for(const format of ['mp4','mp3']){
  const other=format==='mp4'?'mp3':'mp4';
  const name=t=>t.where.split(' · ')[0]+' - '+t.title;
  const options=[
    t=>filename(name(t),format,false),
    t=>filename(name(t),format,true),
    t=>filename(name(t),format,true).slice(0,-4)+' (2).'+format.toUpperCase(),
    t=>name(t)+' (Official Music Video) [1080p].'+format,
    t=>'Unrelated title ['+t.source+'].'+format,
    t=>filename('Different name ['+t.source+']',format,true)
  ];
  for(const option of options){
    const folder=tracks.map(t=>file(option(t)));
    for(const [i,t] of tracks.entries()){
      assert.equal(matchMovie(t,folder,format),folder[i],folder[i].name);
      assert.equal(matchMovie(t,folder.filter((_,j)=>j!==i),format),null,'wrong match for '+t.title);
    }
  }
  const track={source:'x7a4_Bd-M09',title:'El Niño & the Moon',where:'Télé · Place'};
  const match=(...files)=>matchMovie(track,files,format);
  const make=s=>file(s+'.'+format);
  const tagged=make('Other ['+track.source+']'),fixed=make('x-x7a4-bd-m09'),exact=make(name(track));
  const saved=file('My edited name.'+format,track.source),fuzzy=make('EL NINO and the MOON — Tele (HD)');
  assert.equal(match(tagged,fixed,exact,saved),saved);
  assert.equal(match(exact,tagged,fuzzy),tagged);
  assert.equal(match(fuzzy,exact),exact);
  assert.equal(match(fuzzy),fuzzy);
  assert.equal(match(fixed),fixed);
  assert.equal(match(make('Tele - El Nino the Moon (Official Audio)'))?.name,'Tele - El Nino the Moon (Official Audio).'+format);
  assert.equal(match(make('Tele - El Nino and the Moon (take A)'),make('Tele - El Nino and the Moon (take B)')),null);
  assert.equal(match(file(name(track)+'.'+format,'aaaaaaaaaaa'),file(name(track)+'.'+other,track.source),
    make(name(track)+' [x7a4_bd-M09]'),make(name(track)+' (x7a4_Bd-M08)'),make(name(track)+' [BBBBBBBBBBB]'),make(name(track)+'.part'),
    make(name(track)+'.f137'),make('.'+name(track)),make('../'+name(track)),make('not this song')),null);
  assert.equal(matchMovie({...track,title:'Sun'},[make('Sun'),make('Television - Sun'),make('Tele - Sunset')],format),null);
}
for(const [id,work] of [['BBAtAM7vtgc','bound-2'],['YHWH_SHORT1','milk-honey'],['YHWH_SHORT2','100-years'],['KWZGAExj-es','elastic-heart'],
                        ['YHWH_PIANO1','gods-perspective'],['YHWH_SHAKE1','milkshake'],['YHWH_EYES01','my-eyes']]){
  assert.equal(tracks.some(t=>t.source===id),false);
  assert.equal(window.FarmCreator.catalog.get(id)[0].source,'pixel-'+work);
}
assert.deepEqual(Array.from(window.FarmCreator.catalog.get('KWZGAExj-es'), cut=>[cut.version,cut.source,cut.name]),[
  [1,'pixel-elastic-heart','Elastic-Heart-Yahweh.mp4'],[2,'pixel-elastic-heart-v2','Elastic-Heart-YHWH-Abraham-V2.mp4']
]);
for(const [id,work,fileName] of [['2vjPBrBU-TM','chandelier','Chandelier'],['PVjiKRfKpPI','church','Take-Me-to-Church']]){
  const base='https://ld0.org/ancestral/tubes/';
  assert.deepEqual(Array.from(window.FarmCreator.catalog.get(id), cut=>[cut.version,cut.source,cut.url]),[
    [1,'pixel-'+work,base+'v4/'+fileName+'-Yahweh.mp4'],
    [2,'pixel-'+work+'-v2',base+'v5/'+fileName+'-Yahweh-V2.mp4'],
    [3,'pixel-'+work+'-v3',base+'v12/'+fileName+'-Yahweh-V3.mp4']
  ]);
}
for(const [id,work,fileName] of [['YHWH_SHORT1','milk-honey','Milk-and-Honey'],['YHWH_SHORT2','100-years','100-Years']]){
  const base='https://ld0.org/ancestral/tubes/';
  assert.deepEqual(Array.from(window.FarmCreator.catalog.get(id), cut=>[cut.version,cut.source,cut.url,cut.poster]),[
    [1,'pixel-'+work,base+'v7/'+fileName+'-Yahweh.mp4','art/creator-'+work+'-1.webp'],
    [2,'pixel-'+work+'-v2',base+'v15/'+fileName+'-Yahweh-V2.mp4','art/creator-'+work+'-2.webp'],
    ...(work==='milk-honey'?[
      [3,'pixel-milk-honey-v3',base+'v19/Milk-and-Honey-Yahweh-V3.mp4','art/creator-milk-honey-3.webp'],
      [4,'pixel-milk-honey-v4',base+'v20/Milk-and-Honey-Yahweh-V4.mp4','art/creator-milk-honey-4.webp']
    ]:[])
  ]);
}
assert.deepEqual(Array.from(window.FarmCreator.catalog.get('YHWH_EYES01'), cut=>[cut.version,cut.source,cut.url,cut.poster]),[
  [1,'pixel-my-eyes','https://ld0.org/ancestral/tubes/v14/My-Eyes.mp4','art/creator-my-eyes-1.webp'],
  [2,'pixel-my-eyes-v2','https://ld0.org/ancestral/tubes/v18/My-Eyes-V2.mp4','art/creator-my-eyes-2.webp']
]);
assert.deepEqual(Array.from(window.FarmCreator.catalog.get('YHWH_SHAKE1'), cut=>[cut.version,cut.source,cut.url,cut.poster]),[
  [1,'pixel-milkshake','https://ld0.org/ancestral/tubes/v10/I-Drink-Your-Milkshake-YHWH.mp4','art/creator-milkshake-1.webp'],
  [2,'pixel-milkshake-v2','https://ld0.org/ancestral/tubes/v16/I-Drink-Your-Milkshake-YHWH-V2.mp4','art/creator-milkshake-2.webp']
]);
for(const [source,cuts] of window.FarmCreator.catalog){
  const track=tracks.find(t=>t.source===source)||window.FarmCreator.tracks.find(t=>t.source===source);
  const original=file('YHWH playlist - '+track.title+'.mp4',source);
  assert.equal(matchMovie(track,[original]),original);
  for(const cut of cuts){
    assert.equal(matchMovie(track,[file(cut.name)]),null);
    assert.equal(matchMovie(track,[file(track.where+' - '+cut.name)]),null);
    assert.equal(matchMovie(track,[file(cut.name,cut.source)]),null);
  }
}
assert.equal(matchMovie(tracks.find(t=>t.source==='PVjiKRfKpPI'),[file('Hozier - Take Me to School.mp4')]),null);
const t=tracks[0],video=file('custom.mp4',t.source);
const song=window.FarmRecords.catalog['el-exodus'];
for(const old of ['Song of the Sea - When You Believe.mp4','song-of-the-sea-when-you-believe.mp3']){
  const copy=file(old);
  assert.equal(matchMovie(song,[copy],old.slice(-3)),copy);
}
const direct=window.FarmRecords.catalog['el-spread-sheet-music'];
assert.equal(matchMovie(direct,[file('yhwh-astounding.mp4')])?.name,'yhwh-astounding.mp4');
assert.equal(matchMovie(direct,[file('other-band-astounding.mp4')]),null);
assert.equal(matchMovie(t,[file('custom.mp3',t.source),video]),video);
assert.equal(matchMovie(t,undefined),null);
console.log('PASS Tubes replay matching, '+tracks.length+' recordings, both formats, duplicate and renamed files, conflicts and ambiguity.');
