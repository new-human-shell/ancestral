/* The same three players trade arrangements between Market Street and the
   boardwalk. Short original sets use the instruments from Jarrod's studio. */
'use strict';
window.FarmWilmingtonMusic=(()=>{
  const bands=[
    ['Ferry Street',112,[0,4,7,11,9,7,4,2],'We found the tempo by watching somebody roller-skate past us.'],
    ['Low Water Mark',88,[-2,5,2,0,5,2,10,7],'That squeak in the middle is a gull. It’s been coming to rehearsals.'],
    ['Loose Change',136,[2,2,9,5,7,5,4,0],'Quarter on the amp means you’ve got next. Old habit.']
  ];
  const amber='#ffc346',white='#fff6da',ink='#1e1a2c',cherry='#da454a';
  function showtime(t){
    if(window.FarmJarrod?.christmas2026(t))return null;
    const y=t.year+FarmYears.age()-3;
    if(y<2005||y===2005&&(t.month<7||t.month===7&&t.day<15))return null;
    const dow=new Date(Date.UTC(y,t.month,t.day)).getUTCDay();
    // Monday and Tuesday are rehearsal nights at home.
    if(dow===1||dow===2)return null;
    const river=dow===0||dow===3||dow===5;
    return {id:river?'food-riverwalk':'food-downtown',name:river?'the Riverwalk':'Market Street',
      index:(y+t.month+t.day)%bands.length,live:t.minutes>=1020&&t.minutes<1320};
  }
  function stage(id,t){
    const show=showtime(t);
    if(show?.live&&id===show.id)return show;
  }
  function seats(id,t){
    if(!stage(id,t))return [];
    const x=id==='food-riverwalk'?112:336;
    return [[0,247],[36,242],[-36,242]].map(([dx,y])=>({x:x+dx,y,face:'down',fixed:true}));
  }
  function locals(id,t,local){
    const gig=stage(id,t);
    if(!gig)return [];
    const age=t.year+FarmYears.age()-3-1987;
    return [
      ['Jarrod',2,'Male','guitar',{hair:1,hairColor:'#b54c24',skin:'#f3bd9e',eyes:'#49726c',glasses:t.day%2?2:0,facial:0}],
      ['Lena',5,'Female','bass',{hair:8,skin:'#bc795b'}],
      ['Cal',3,'Male','drums',{hair:6,skin:'#e9ad75'}]
    ].map(([name,style,sex,part,look],i)=>({
      ...local('band-'+part,name,age+i,sex,style,{...look,shirt:0,shirtColor:ink,hat:0,pantsColor:'#415775'}),
      downtown:true,musicBand:part,set:gig.index
    }));
  }
  function instrument({rect:r,ellipse:e,poly:f},part,x,y,n){
    const beat=Math.round(2*Math.sin(n*12));
    r(x-5,y-16,10,8,ink);
    for(const u of [-4,-2,1,3])r(x+u,y-15,1,2,white);
    f([[x,y-16],[x-2,y-12],[x,y-12],[x-1,y-10],[x+2,y-14],[x,y-14]],amber);
    if(part==='drums'){
      for(const side of [-1,1]){
        const u=x+side*8;
        e(u,y-5,5,4,ink);r(u-4,y-5,8,4,cherry);e(u,y-6,5,2,white);
        for(let j=0;j<7;j++)r(x+side*(5+j),y-10-j+side*beat,1,2,amber);
      }
      e(x,y-4,6,6,ink);e(x,y-4,5,5,'#928990');e(x,y-4,4,4,'#393445');return;
    }
    const paint=part==='bass'?'#72cfc6':cherry;
    e(x-4,y-7,6,4,ink);e(x-4,y-7,5,3,paint);e(x,y-8,3,3,paint);
    for(let i=0;i<14;i++){r(x+i,y-9-(i>>1),2,3,ink);r(x+i,y-8-(i>>1),2,1,amber);}
    r(x+12,y-16,4,3,paint);r(x+6,y-12,3,3,'#eba574');r(x-5,y-9+beat,3,3,'#ffc68f');
  }
  function score(i){
    const [name,tempo,notes]=bands[i],m=FarmHomeMusic,q=m.piece(64,15/tempo,name);
    for(let j=0;j<64;j++){
      const root=[-7,-10,-5,-3][j>>4],k=j%16;
      if(j%4===0)m.put(q,j,k%8?-9:-30,'knock',1.8,.47);
      if(j%2===0)m.put(q,j,8,'swish',.6,j%4?.17:.08,.3);
      if([0,6,8,10,14].includes(k))m.put(q,j,root-12+(k===10?7:0),'floor',3,.46);
      if(j%2===0){
        const pitch=notes[k>>1]+root;
        m.put(q,j,pitch,'guitar',3,.38,-.26);
        if(!k||k===6)m.put(q,j+.1,pitch+7,'guitar',3,.26,.25);
      }
    }
    return q;
  }
  function meet(p){
    const [name,,,line]=bands[p.set],q=score(p.set);
    const play=()=>FarmHomeMusic.play(root,q,{external:true});
    const pal=p.musicBand==='guitar'&&FarmLife.role==='jason'&&!FarmYears.future();
    const greeting=pal?FarmPage.turn('jarrod-gig',[
      ['Jason · “Jarrod. Your guitar is doin’ the thing.”','Jarrod · “Bree yow?”','Jason · “Bree YORB. You’ve gotten so much better.”'],
      ['Jarrod · “Buh-dum. Buh-dum. The rest is yours.”','Jason · “Psshht.”','Jarrod · “All those years of binder practice.”'],
      ['Jason · “Great jorb, baby cakes.”','Jarrod · “That was the sound check.”','Jason · “Play the sound check again.”']
    ]).map(FarmPage.text).join(''):FarmPage.text(p.name+' · '+p.musicBand+'  “'+
      (p.musicBand==='guitar'?line:p.musicBand==='bass'?'Listen to the low part. That’s me.':'He used to play that bit on his binder.')+'”');
    const root=FarmPage.show(name,FarmPage.canvas(224,96,'Jarrod on guitar, Lena on bass and Cal on drums in black Music Band shirts')+
      greeting,
      [['Play it again',play,'replay'],['Keep walking',closeModal,'done']]);
    const {r,e,f,text,line:stroke}=FarmPlacesArt.kit(root.querySelector('canvas'));
    FarmPage.animate(root,(_,n)=>{
      r(0,0,224,96,'#312748');r(0,76,224,20,'#1d1d34');
      for(let j=0;j<12;j++)e(j*20,6+Math.round(6*Math.sin(j*.6)),2,2,[amber,cherry,'#88e1cc'][(j+Math.floor(n/4))%3]);
      // Close-up of the graphic tee, guitar strap, strings and moving pick.
      f([[64,90],[72,49],[47,56],[35,32],[79,14],[94,12],[130,12],[169,23],[190,34],[177,56],[151,48],[159,93]],ink);
      e(112,11,16,8,'#9a573e');e(112,10,13,6,'#efad7e');
      stroke(77,16,90,70,'#8c5047',6);stroke(78,16,92,68,'#ffc681',1);
      text(112,24,'MUSIC',white,2);text(112,51,'BAND',white,2);
      f([[111,36],[120,36],[114,40],[119,40],[106,50],[110,43],[105,43]],amber);
      e(81,82,34,17,cherry);e(105,79,23,13,cherry);e(94,78,15,10,white);
      stroke(102,78,222,48,'#6b3d38',10);
      for(let j=0;j<12;j++)stroke(115+9*j,75-j*2.25,115+9*j,84-j*2.25,amber);
      for(let j=0;j<3;j++)stroke(75,86-j*3,223,49-j*3,white);
      const v=75+Math.round(6*Math.sin(n*.94));
      stroke(49,52,72,v-3,'#ce7859',10);e(81,v+1,9,6,'#ffba85');e(176,65,8,7,'#ffba85');
      r(86,v,4,3,ink);
    },80);
    play();return root;
  }
  return {showtime,seats,locals,instrument,meet};
})();
