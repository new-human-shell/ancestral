/* Window side on the left. Choices are about six particular
   seats. No real children's details or household records are used. */
'use strict';
window.FarmSkySchool=(()=>{
  const S=FarmSky,A=FarmSkyArt,D=FarmSkyDocksArt,L=FarmSkyLoft,F=FarmSkyFilm;
  const {page,leave,book}=S;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  const names=['Ash','Ben','Cleo','Dee','Ed','Flo'];
  const seat=i=>(i<3?'Front':'Back')+' · '+['Window','Middle','Door'][i%3];
  const lines=[
    ['I’m in charge of the window. It sticks in warm weather.',p=>p[0]%3===0],
    ['I sit right behind Ash. When the latch is stuck we pull together.',p=>p[1]===p[0]+3],
    ['I get to turn the light out when we watch a picture. I’m by the door.',p=>p[2]%3===2],
    ['I sit just to the left of Cleo in the same row. I get the other end of the eraser.',p=>p[3]===p[2]-1&&p[3]%3!==2],
    ['I’m in the middle of the front row. Sir’s going to let me write the date.',p=>p[4]===1],
    ['I’m right in front of Cleo. She does the best voices when it’s reading time.',p=>p[5]+3===p[2]]
  ];
  const checks=row=>lines.map(([line,yes])=>yes(names.map((_,k)=>row.indexOf(k))));
  const fresh=()=>({order:[3,1,2,5,0,4],previous:[]});
  function room(a,i,s,chosen=-1){
    const {r,e,box,line,text}=a;
    r(0,0,210,113,plum);r(0,0,210,36,wood);
    box(36,3,137,30,sand,ink,cream);box(39,6,131,24,pine,plum,green);
    text(105,11,'FRIDAY',pearl);
    const ok=checks(s.order);
    for(let j=0;j<6;j++)r(80+9*j,21,6,4,ok[j]?mint:wood);
    for(let j=0;j<8;j++)r(0,37+j*10,210,9,j%2?sand:wood);
    for(let j=0;j<2;j++)D.windowBox(a,14,63+j*33);
    box(184,33,23,69,plum,ink,cream);box(187,39,17,28,pool,ink,mint);e(190,73,2,2,gold);
    for(let j=0;j<6;j++){
      const k=s.order[j],x=54+j%3*49,y=j>2?81:45,c=[red,blue,orange,teal,royal,grape][k];
      e(x,y+24,20,4,plum);r(x-15,y+17,4,10,ink);r(x+11,y+17,4,10,ink);
      e(x,y-3,8,7,ink);e(x,y,6,4,sand);r(x-5,y-2,9,2,ink);
      box(x-19,y,39,19,c,ink,chosen===j?bright:cream);text(x,y+7,names[k].toUpperCase(),white);
      if(chosen===j){r(x-19,y-1,39,2,bright);r(x-19,y+18,39,2,bright);A.sparkle(a,x+11,y-5,i);}
      if(ok[k])r(x-1,y+14,3,2,mint);
    }
    text(13,14,'LEFT',cream);text(192,14,'RIGHT',cream);
  }
  function desks(bench=1,chosen=-1,note=''){
    const s=L.current(4,fresh()),row=s.order,ok=checks(row);
    const picture=(a,i)=>room(a,i,s,chosen);
    const sit=k=>{
      if(chosen<0)return desks(1,k);
      if(chosen===k)return desks(1);
      const next=[...row];[next[k],next[chosen]]=[row[chosen],row[k]];
      L.keep(4,{order:next,previous:[...s.previous.slice(-31),row]});
      FarmScore.phrase([k%5],true);desks(1);
    };
    const answer=[0,4,5,1,3,2];
    const advice=()=>{
      const i=row.findIndex((k,j)=>answer[j]!==k);
      const to=row.indexOf(answer[i]);
      if(i<0)return desks();
      desks(1,i,'Try switching '+names[row[i]]+' and '+names[row[to]]+'.');
    };
    const rules=lines.map(([line],i)=>(ok[i]?'✓ ':'')+names[i]+' · '+line);
    if(bench===2)return page('What they said',rules,[['Move the desks',()=>desks(1),'play'],L.seal(4),leave],picture);
    const finish=()=>{
      L.finish(4,{line:'Recess over the Treetop School at eleven. Tomorrow, the gentleman ringing the bell will have the entire day off.',
        reply:'He came back at ten past three. He said it was the only way to see how fast we could get down those stairs.'},[
        'The schoolmaster starts the roll from the left, as he did on the first day.',
        'There’s a lot of paper moving about. Right at the end somebody has added a name.',
        'He calls it once. Then he answers himself.',
        '“Here.”'
      ],picture);
    };
    page('Six desks',[
      ok.every(Boolean)?'All six are where they wanted to be.':
        'Copy the seating plan from before the class floated away. Pick two desks to swap. The board is at the front.',note,
      chosen>=0?names[row[chosen]]+' · '+lines[row[chosen]][0]:null,
      ...rules.filter((_,k)=>!ok[k]&&row[chosen]!==k)
    ],[
      ok.every(Boolean)&&['Call the roll',finish,'done'],
      ...row.map((k,i)=>[names[k]+(chosen===i?' · Cancel':ok[k]?' ✓':''),()=>sit(i),'desk'+i,seat(i)]),
      ['Ask for one swap',advice,'hint'],['Read every clue',()=>desks(2),'rules'],
      s.previous.length>0&&['Undo',()=>{L.keep(4,{order:s.previous.at(-1),previous:s.previous.slice(0,-1)});desks();},'undo'],
      L.seal(4),leave
    ],picture,{note:ok.filter(Boolean).length+' of 6 clues fit · Facing the board'});
  }
  // The two folds are along the spars. One snip opens into four holes,
  // and the wind reads the cuts in the order you made them.
  const papers=[['Tiger',red,orange],['Night',violet,iris],['Butterfly',teal,mint],['Peach',pink,cream]];
  const points=[[7,6],[16,6],[26,6],[7,16],[16,16],[7,26]];
  const colors=['Star','Moon','Feather'];
  const paper=()=>({color:0,cuts:[],shape:0});
  function kiteArt(a,t,s,flying){
    const {r,e,f,line,box,text}=a;
    const [name,c,d]=papers[s.color];
    if(flying){
      A.skyline(a,t,5,110);F.lineOfRoofs(a,t,123);
    }else{
      r(0,0,210,113,plum);
      for(let j=0;j<11;j++)r(0,11*j,210,10,j%2?wood:sand);
      box(123,10,80,90,deep,ink,cream);
      text(163,18,'ONE FOLD',cream);
      f([[132,30],[195,30],[132,93]],ink);
      f([[134,32],[190,32],[134,89]],c);
      points.forEach(([u,v],i)=>{
        const x=134+u*1.36,y=32+v*1.36;
        const index=s.cuts.findIndex(z=>z[0]===i);
        e(x,y,5,5,index<0?plum:gold);
        text(x,y-2,String(i+1),index<0?pearl:ink);
      });
    }
    const x=flying?94+A.pulse(t,35,.043):58,y=flying?47+A.pulse(t+3,7,.13):51;
    if(flying){
      line(x,y,x+30,109,cream);
      for(let j=0;j<4;j++){
        const u=x+3+j*4+A.pulse(t+j,2),v=y+36+j*6;
        f([[u-5,v-3],[u+6,v+3],[u+6,v-3],[u-5,v+3]],j%2?d:c);
      }
    }
    f([[x-44,y],[x,y-44],[x+44,y],[x,y+44]],ink);
    for(let h of [-1,1])for(let v of [-1,1]){
      f([[x-1,y-1],[x+40*h,y],[x,y+40*v]],h===v?c:d);
      for(let [p,shape] of s.cuts){
        const [u,b]=points[p],X=x+h*u,Y=y+v*b,cut=flying?cream:ink;
        if(shape===0){
          f([[X-4,Y],[X,Y-4],[X+4,Y],[X,Y+4]],cut);
          r(X-1,Y-1,3,3,hot(h,v));
        }else if(shape===1){
          e(X,Y,4,4,cut);e(X+h*2,Y-1,3,3,h===v?c:d);
        }else{
          line(X-3*h,Y+2*v,X+3*h,Y-3*v,cut,2);line(X,Y,X-1,Y-4*v,cut);
        }
      }
    }
    r(x-40,y,81,1,cream);r(x,y-40,1,81,cream);e(x,y,3,3,ink);e(x,y,2,2,gold);
    if(flying){
      const k=S.crew()[0];S.person(a,k,x+30,111,'up',0,1.13);
      for(let j=0;j<s.cuts.length;j++)A.sparkle(a,154+7*j,22+9*j+A.pulse(t+j),t+j);
    }else{
      box(9,96,96,13,ink,black,gold);
      text(57,100,colors[s.shape].toUpperCase()+' CUT',cream);
    }
    function hot(h,v){return h===v?gold:pink;}
  }
  function kite(i=1){
    const s=L.current(5,paper());
    const edit=(patch,at=1)=>{L.keep(5,{...s,...patch});kite(at);};
    const picture=(a,z)=>kiteArt(a,z,s,false);
    const play=s.cuts.map(([k,j])=>(k+j)%5);
    const listen=()=>FarmScore.phrase(play,true);
    const cut=k=>{
      const taken=s.cuts.some(([j])=>j===k);
      const cuts=s.cuts.filter(([j])=>j!==k);
      if(!taken)cuts.push([k,s.shape]);
      edit({cuts});FarmScore.phrase([(k+s.shape)%5],false);
    };
    if(i===0)return page('The paper counter','Hold each color up to the sun. You can still change it after the first cut.',[
      ...papers.map(([name],k)=>[name+(s.color===k?' ✓':''),()=>edit({color:k},0),'paper'+k]),
      ['Go to the folding table',()=>kite(1),'next'],leave
    ],picture);
    if(i===2&&play.length>0){
      const name=papers[s.color][0];
      const save=()=>{
        L.finish(5,{line:'Today’s '+name+' has cleared the school. Keep the wires over the library free until the string comes down.',
          reply:'It sings when you pull back. You can tell somebody’s got hold of the other end.',cue:play,paper:s},
          [['chris','Put your ear against the string. I had no idea it would sound like that.'],['jaimie','Wait. Do that again. I can feel it in my teeth.']],
          (a,z)=>kiteArt(a,z,s,true),[['Pull back',listen,'pull']]);
        listen();
      };
      return page(name+' in flight','The string begins to hum. Each cut has a different note. Hear them in the order you made them.',[
        ['Pull the string',listen,'listen'],['Let it fly over town',save,'fly'],['Back to the table',()=>kite(1),'back'],leave
      ],(a,z)=>kiteArt(a,z,s,true),{score:'updraft',note:play.map(k=>['Do','Mi','Sol','La','Do↑'][k]).join(' · ')});
    }
    page('The folding table',[
      'Make one to four cuts in the folded paper. Open it up and each cut will sing the same note from four corners.',
      'Choose a shape, then a number. Touch the number again to undo that cut.'
    ],[
      play.length>0&&['Take it outside',()=>kite(2),'launch'],
      ['Paper · '+papers[s.color][0],()=>kite(0),'counter'],
      ...colors.map((name,j)=>[name+(s.shape===j?' ✓':''),()=>edit({shape:j}),'shape'+j]),
      ...points.map((_,k)=>{
        const old=s.cuts.find(([j])=>j===k);
        return (old||play.length<4)&&[(old?'Seal ':'Cut ')+(k+1),()=>cut(k),'snip'+k,old?colors[old[1]]:colors[s.shape]];
      }),
      L.seal(5),leave
    ],picture,{note:s.cuts.map(([j,k])=>colors[k]+' '+(j+1)).join(' · ')||'A square, folded twice'});
  }
  return {desks,kite,checks,room,kiteArt};
})();
