/* Two games of listening. The gusts can be read from the vanes,
   the three notes from a row of lights. Neither has a time limit. */
'use strict';
window.FarmSkyAir=(()=>{
  const S=FarmSky,L=FarmSkyLoft,A=FarmSkyArt,D=FarmSkyDocksArt;
  const {page,leave,book,now}=S;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  const roofs=[
    {from:2,goal:3,drift:[0,1,0,1,0],wires:[1,3,1,4,0]},
    {from:1,goal:4,drift:[1,1,0,1,-1,-1],wires:[2,4,2,5,1,3]},
    {from:5,goal:1,drift:[1,-1,0,-1,0,-1,1],wires:[5,2,4,3,0,2,6]}
  ];
  const rail=['West','Straight','East'];
  const direction=v=>['west','still','east'][v+1];
  const start=()=>({row:0,path:[],done:false});
  const shift=(row,i,p,d)=>p+row.drift[i]+d;
  const spot=(row,h)=>h.reduce((p,d,i)=>shift(row,i,p,d),row.from);
  const safe=(row,i,p)=>p>=0&&p<7&&p!==row.wires[i];
  function route(row,at,i){
    if(i===row.drift.length)return at===row.goal?[]:null;
    for(let d of [0,-1,1]){
      const p=shift(row,i,at,d);
      if(!safe(row,i,p))continue;
      const path=route(row,p,i+1);
      if(path)return [d,...path];
    }
    return null;
  }
  function lines(a,z,s,hint){
    const {r,e,f,line,box}=a;
    const {path,row:j}=s,q=roofs[j],x=k=>27+26*k,y=k=>97-11*k;
    A.skyline(a,z,j,100);r(0,94,210,19,ink);
    const here=path.length;
    for(let i=0;i<q.drift.length;i++){
      const v=y(i+1);
      r(18,v,175,1,plum);
      for(let k=0;k<7;k++){
        let u=x(k);
        if(k===q.wires[i]){
          box(u-5,v-9,11,11,wine,ink,pink);r(u-7,v-8,15,2,red);
          line(u-2,v-5,u+2,v-1,pearl);line(u+2,v-5,u-2,v-1,pearl);
        }else{
          r(u-2,v-2,5,4,i===here?mint:cream);r(u-1,v-1,3,2,plum);
        }
      }
      const d=q.drift[i];
      box(2,v-9,13,10,d?deep:teal,ink,mint);
      if(d)f([[8+5*d,v-4],[8-3*d,v-7],[8-3*d,v-1]],white);
      else r(6,v-5,5,2,mint);
    }
    const target=x(q.goal),last=y(q.drift.length);
    box(target-11,last-12,23,12,gold,black,cream);a.text(target,last-9,'DRY',ink);
    let p=q.from;
    for(let i=0;i<here;i++){
      const next=shift(q,i,p,path[i]);
      line(x(p),y(i),x(next),y(i+1),ink,3);
      line(x(p)+1,y(i)+1,x(next)+1,y(i+1)+1,gold);
      p=next;
    }
    if(hint!==null&&here<q.drift.length){
      const to=shift(q,here,p,hint);
      e(x(to),y(here+1),6,4,teal);A.sparkle(a,x(to),y(here+1),z);
    }
    for(let k=0;k<7;k++)a.text(x(k),103,String(k+1),cream);
    const u=x(p),v=y(here)-1,b=A.pulse(z,1);
    f([[u-10,v-11],[u+9,v-11],[u+10,v+3],[u-9,v+3]],ink);
    f([[u-9,v-10],[u+8,v-10],[u+8+b,v+1],[u-8+b,v+1]],pearl);
    r(u-7,v-12,3,4,orange);r(u+5,v-12,3,4,orange);
    r(u-6+b,v-2,10,1,sky);
  }
  function wind(bench=1,hint=null,notice=''){
    const s=L.current(0,start()),j=s.row,q=roofs[j],i=s.path.length,p=spot(q,s.path);
    const moved=d=>{
      const n=shift(q,i,p,d);
      if(!safe(q,i,n))return wind(1,null,n<0||n>6?'That gust would take us past the end of the line.':'There’s a red chimney there. Try another peg.');
      L.keep(0,{...s,path:[...s.path,d]});FarmScore.phrase([n%5],true);wind();
    };
    const pic=(a,z)=>lines(a,z,s,hint);
    const restart=()=>{L.keep(0,{...s,path:[]});wind();};
    const undo=i>0&&['One rope back',()=>{L.keep(0,{...s,path:s.path.slice(0,-1)});wind();},'undo'];
    if(i===q.drift.length){
      if(p!==q.goal)return page('The wrong roof','Almost. You made peg '+(p+1)+'. The line ends on peg '+(q.goal+1)+'.',[
        undo,['Try this roof again',restart,'retry'],leave,book
      ],pic);
      if(j<2)return page('Dry on both sides',j?['The second sheet comes home smelling of yeast.','The last line runs past the bakery.']:
        [['debbie','Hold that corner right there. I’ve got two more.']],[
          ['Next roof',()=>{L.keep(0,{row:j+1,path:[]});wind();},'next'],leave,book
        ],pic,{score:'updraft'});
      return L.finish(0,{line:'A good drying wind off the roofs. Visibility, from one end of a sheet to the other.',reply:'When we took the last one down there were a million little shadows. The birds were all going the other way.'},
        [['debbie','A little while ago the other end was just the other end. Now I know who lives over there.']],pic);
    }
    const help=()=>{
      const h=route(q,p,i);
      if(!h)return wind(1,null,'That roof is out of reach from this peg. Go back one rope and try again.');
      wind(1,h[0],rail[1+h[0]]+'. That will put the sheet on peg '+(shift(q,i,p,h[0])+1)+'.');
    };
    const drift=q.drift[i];
    page('Three weather vanes',[
      'Aim for peg '+(q.goal+1)+' on the last rope. Each tug moves the sheet one peg. The wind adds its own tug. Miss the red chimneys.',
      'Peg '+(p+1)+' · Wind '+(drift?'one peg '+direction(drift):'still')+' · Chimney on '+(q.wires[i]+1)+'.',notice
    ],[
      ...rail.map((title,k)=>{
        const n=shift(q,i,p,k-1);
        return [title,()=>moved(k-1),'tug'+k,n<0||n>6?'Off the roof':'Peg '+(n+1)+(q.wires[i]===n?' · Chimney':'')];
      }),
      undo,['Give me a hand',help,'hint'],['Begin this roof again',restart,'retry'],L.seal(0),leave
    ],pic,{score:'updraft',note:'Sheet '+(j+1)+' / 3 · Rope '+(i+1)+' / '+q.wires.length+' · From the '+(bench===0?'west vane':bench===2?'east vane':'roof')});
  }
  const pitches=[4,2,0],bells=['Small','Middle','Great'];
  const signals=[[2,1,0],[0,2,0,1],[1,0,1,2]];
  const rings=row=>row.map(j=>bells[j]).join(' · ');
  const play=row=>FarmScore.phrase(row.map(j=>pitches[j]),true);
  function bellTray(a,i,j,want,got){
    const {r,e,f,box,line,text}=a;
    A.skyline(a,i,1,77);r(0,76,210,37,deep);
    r(0,0,210,15,ink);text(105,5,j===3?'YOUR OWN CALL':'CALL '+(j+1),pearl);
    for(let k=0;k<3;k++){
      const x=44+61*k,z=10+4*k,y=46;
      const on=got.at(-1)===k,b=on?A.pulse(i,3):0;
      if(on)e(x,y,25,27,'#ffff9866');
      line(x,15,x+b,y-2,ink,3);
      e(x+b,y,z,z,black);e(x+b,y,z-2,z-2,on?bright:gold);
      e(x+b,y+14,5,6,plum);r(x-3+b,y+15,6,4,sand);
      f([[x-z+b,y],[x+z+b,y],[x+z+3+b,y+15],[x-z-3+b,y+15]],black);
      f([[x-z+2+b,y],[x+z-2+b,y],[x+z+b,y+13],[x-z+b,y+13]],on?cream:sand);
      r(x-z+b,y+9,2*z+1,2,wood);
      e(x+b-4,y-5,3,5,cream);r(x+b-5,y-7,2,3,white);
      r(x-18,66,37,10,deep);text(x,69,bells[k].toUpperCase(),cream);
    }
    for(let h=0;h<2;h++){
      const row=h?got:want,y=80+h*15;
      text(28,y+3,h?'YOU':'THEM',mint);
      for(let k=0;k<4;k++){
        const x=74+k*33,l=row[k];
        box(x-13,y,26,13,l===undefined?royal:[grape,teal,rust][l],ink,silver);
        if(l!==undefined)text(x,y+4,['S','M','G'][l],white);
      }
    }
  }
  function bell(bench=1){
    const s=L.current(1,{j:0,row:[]}),{j,row}=s;
    const custom=j===3,want=custom?[]:signals[j],full=row.length===(custom?4:want.length);
    const pic=(a,i)=>bellTray(a,i,j,want,row);
    const right=!custom&&full&&row.join()===want.join();
    const write=(j,row)=>{L.keep(1,{j,row});bell();};
    const add=k=>{play([k]);write(j,[...row,k]);};
    const next=()=>{
      if(j<2)play(signals[j+1]);
      write(j+1,[]);
    };
    const send=()=>{
      if(!custom||!full)return;
      L.finish(1,{line:'From Bell Buoy, a new signal for anybody coming down from the hospital in the dark. '+rings(row)+'.',
        reply:'That one’s ours. When you hear it you can go ahead and cross. Everybody will wait for you.',
        cue:row.map(k=>pitches[k])},
        [['sakura','There’s a little light in the driver’s window. He’s trying to write it down on his hand.']],pic,[
          ['Let me hear it',()=>play(row),'play']
        ]);
      play(row);
    };
    page('The bell keeper',[
      custom?'Your turn to call. Choose any four bells. They’ll play on Breezy’s show.':
        'Somebody on the other side of the intersection is ringing a bell. Answer with the same pattern.',
      !custom&&'Their call · '+rings(want),row.length?'Your answer · '+rings(row):'You can use the names or the sound.',
      full&&!custom&&(right?['erin',['They’ve started the bus.','The nurse at the corner just took off one shoe. She’s been up a long time.',
        'See? Three buses and every last one of them stopped.'][j]]:'The driver cups one hand to his ear. Try it again.')
    ],[
      custom&&full&&['Send the new call',send,'send'],right&&[j<2?'Next call':'Make up your own call',next,'next'],
      ...[0,1,2].filter(()=>!full).map(k=>[bells[k],()=>add(k),'note'+k,['High','Middle','Low'][k]]),
      !custom&&['Hear their call',()=>play(want),'hear'],row.length>0&&['Your answer',()=>play(row),'listen'],
      row.length>0&&['Take one back',()=>write(j,row.slice(0,-1)),'undo'],row.length>0&&['Clear',()=>write(j,[]),'clear'],L.seal(1),leave
    ],pic,{score:'teacup',note:custom?'A signal in four notes':'Call '+(j+1)+' / 3 · S, M and G'});
  }
  return {wind,bell,lines,bellTray,roofs,route,spot,signals};
})();
