/* The people in the campus visits share their portraits with their walking
   figures. Ages here set proportions in a scene, never a contact's record. */
'use strict';
window.FarmCEPPeople=(()=>{
  // Look at the beginning of each person's part in the lab story.
  const cast={
    john:['John','Male',60,2011,3],leda:['Leda','Female',52,2011,11],
    joel:['Joel','Male',26,2013,2],daniel:['Daniel','Male',29,2011,3],
    danielle:['Danielle','Female',29,2011,9],max:['Max','Male',28,2011,2],
    baby:['Baby','Female',0,2011,1],sangin:['Sangin','Male',25,2011,8],
    mei:['Mei','Female',FarmAge.mei,2026,0],debbie:['Debbie','Female',FarmAge.debbie,2026,4],
    rachel:['Rachel','Female',25,2016,5],bagel:['Bagel','Female',21,2016,2],
    kara:['Kara','Female',21,2016,5]
  };
  function look(key,year){
    const row=k=>FarmRow.person(k,3).appearance;
    switch(key){
      case 'john':return {...AvatarMaker.preset(3,'Male',3),hair:16,hairColor:'#94827a',facial:0,
        skin:'#e4ae8a',eyes:'#5c493d',brows:1,hat:0,glasses:9,glassesColor:'#745c49',faceShape:1,
        shirt:1,shirtColor:'#fff9ed',pants:1,pantsColor:'#cbae7b',shoes:2,shoeColor:'#784631',
        suspenders:true,pear:true,background:'#aac7b4'};
      case 'leda':return {...row('leda'),pear:year<2015,shirt:year<2015?11:15,
        hair:year<2015?9:20,hairColor:year<2015?'#785549':'#865e53',shirtColor:year<2015?'#a34963':'#853554',
        pants:year<2015?5:0,pantsColor:'#373548',shoes:1,shoeColor:year<2015?'#654636':'#ec875b'};
      case 'daniel':case 'joel':case 'danielle':return FarmNoon.actor(key,{atAge:3}).appearance;
      case 'max':return {...FarmBinderyCast.actor('max',{atAge:3}).appearance,glasses:0};
      case 'baby':return {...AvatarMaker.preset(1,'Female',0),skin:'#eeb889',hair:2,hairColor:'#cf9c65',detail:3,
        shirt:4,shirtColor:'#e7b566',pantsColor:'#75b3b3',shoes:5};
      case 'mei':return {...AvatarMaker.namedPreset('mei'),hair:8,shirtColor:'#b84b57'};
      case 'debbie':return row('debbie');
      case 'bagel':return row('sakura');
      case 'rachel':return FarmLoop.actor('rachel',{atAge:3}).appearance;
      case 'sangin':return {...AvatarMaker.preset(8,'Male',3),skin:'#ebba95',faceShape:2,
        hair:1,hairColor:'#241e2c',eyes:'#453031',expression:1,glasses:0,hat:0,facial:0,
        shirt:11,shirtColor:'#395786',pants:1,pantsColor:'#765443',shoes:1,shoeColor:'#f2e6cb'};
      // The curly hair and round glasses originally drawn for the booth.
      // This is the visitor in Isla Vista, distinct from the tram dancer.
      case 'kara':return {...AvatarMaker.preset(5,'Female',3),hair:5,hairColor:'#512a28',
        skin:'#ffc4a1',shirtColor:'#368578',hat:0,hatColor:'#34526b',glasses:1,facial:0,detail:0};
    }
  }
  function actor(key,year=2016){
    const [name,sex,first,since]=cast[key];
    const age=key==='baby'?0:Math.max(0,first+year-since);
    const appearance={...look(key,year),visualAge:age};
    return {id:'past:cep-'+key,cepKey:key,cepYear:year,name,sex,age,appearance};
  }
  function local(key,year,make){
    const p=actor(key,year);
    if(key==='john'||key==='leda')p.appearance.seated=true;
    return {...make('cep-'+key,p.name,p.age,p.sex,cast[key][4],p.appearance),cepKey:key,cepYear:year};
  }

  const ink='#241934',leather='#703e34',lit='#d38b52',cream='#fff0be';
  const rolling=new WeakMap();
  function suitcase({rect:r,ellipse:e},a,clock){
    const x=Math.round(a.x),y=Math.round(a.y);
    const face=a.person.appearance.seated?'down':a.face;
    const right=face==='right',left=face==='left',up=face==='up',side=left||right;
    const prev=rolling.get(a),sign=left?1:right?-1:prev?.sign||-1;
    // A change of direction pulls the case round behind the hand. Wheel
    // rotation follows distance on the floor rather than the wall clock.
    const u=x+sign*(side?14:10),v=y+(side?0:up?4:-4);
    const dt=clock-(prev?.clock||0),step=prev&&dt>=0&&dt<.25?1-Math.exp(-15*dt):1;
    const at=step===1?{u,v}:{u:prev.u+step*(u-prev.u),v:prev.v+step*(v-prev.v)};
    rolling.set(a,{...at,clock,sign});
    const cx=Math.round(at.u),cy=Math.round(at.v),tilt=a.walking&&side?-sign*2:0;
    const hand=x+sign*(side?3:6),hy=y-10;
    e(cx,cy,6,1,'#341f3866');
    for(let i=0;i<2;i++){
      const wx=cx+(i?3:-3);
      const turn=a.walking?Math.floor(a.stride/2)%2:0;
      e(wx,cy-1,1,1,ink);r(wx,cy-1-turn,1,1,'#bbb3ad');
    }
    for(let j=0;j<6;j++){
      const t=j/5;
      r(Math.round(hand+(cx+tilt-hand)*t),Math.round(hy+(cy-10-hy)*t),2,2,ink);
    }
    r(hand-1,hy-1,3,2,'#deb38f');
    for(let i=0;i<8;i++){
      const sx=cx-5+Math.round(tilt*(7-i)/7),sy=cy-10+i;
      r(sx,sy,10,1,ink);
      if(i===0||i===7)continue;
      r(sx+1,sy,8,1,i===1?lit:leather);r(sx+2,sy,1,1,'#ae6751');r(sx+7,sy,1,1,lit);
    }
    r(cx+tilt,cy-9,2,3,cream);
  }
  function carrier({rect:r,ellipse:e},a){
    const pose=a.walking?Math.floor(a.stride/2.5)%4:0;
    const left=a.face==='left',rear=a.face==='up',side=left||a.face==='right';
    const x=Math.round(a.x)+(left?-5:side?5:-3),y=Math.round(a.y)-12-(pose%2);
    if(rear){r(x-2,y-3,2,6,'#dda466');r(x+7,y-3,2,6,'#dda466');return;}
    e(x,y+3,5,4,ink);e(x,y+3,4,3,'#74b4b4');
    e(x,y-1,4,4,ink);e(x,y-1,3,3,'#f2be91');r(x-2,y-4,4,1,'#c98742');
    for(const dx of [-1,1])r(x+dx,y-1,1,1,ink);
    r(x-1,y+1,2,1,'#bc6753');r(x-3,y+3,5,1,cream);
    r(x-1,y+5,5,1,'#427676');r(x+3,y+3,2,2,'#ffc290');
  }
  function accessories(d,a,clock){
    if(a.person?.cepKey==='john')suitcase(FarmArt.brush(d),a,clock);
    if(a.person?.cepKey==='max'&&a.person.cepYear<=2012)carrier(FarmArt.brush(d),a);
  }
  return {actor,local,accessories};
})();
