/* Six pocket-sized attractions. Each board describes only its legal
   moves. A shortest route is found on demand, never by a timer. */
'use strict';
window.FarmLotGames=(()=>{
  const B=FarmLotBuild;
  const titles=['Mind the gap','Last boat','The clockmaker','Counterweights','Clear the line','Six pieces of sky'];
  const rules=[
    'Get the two lines across the bridge. A traveler can step into the gap or jump one person coming the other way. Nobody can turn around.',
    'Each animal eats the next thing on the list. Get everybody to the right bank. The boatman keeps things peaceful on his side. Only safe crossings are shown.',
    'Point every hand straight up. Turning one dial also nudges the next. The last dial is connected to the first.',
    'Put matching letters directly across from each other. Each lever swaps the car at that number with the next one clockwise.',
    'Make every signal green. Switching a lamp also changes the ones linked to it by wire.',
    'Reassemble the star chart. Slide a piece into the empty square. Put the numbers in reading order with the blank at bottom right.'
  ];
  const valid=(n,l)=>Number.isInteger(n)&&n>=0&&n<6&&Number.isInteger(l)&&l>=0&&l<3;
  const animals=[['Cat','Mouse','Cheese'],['Dog','Cat','Mouse','Cheese'],['Bear','Fox','Hen','Moth','Silk']];
  const start=(n,l)=>{
    switch(n){
      case 0:return [...Array(2+l).fill(1),0,...Array(2+l).fill(2)];
      case 1:return Array(4+l).fill(0);
      case 2:return [[3,2,3],[1,3,1,3],[3,0,2,2,1]][l].slice();
      case 3:return [[1,1,2,2,3,3],[1,2,3,3,2,1],[1,1,2,2,3,3,4,4]][l].slice();
      case 4:return [[0,1,0,1,0],[0,0,0,1,1,1],[0,0,1,1,1,0,1]][l].slice();
      case 5:return [[1,0,2,4,5,3],[2,3,5,1,0,4],[5,4,3,2,1,0]][l].slice();
    }
  };
  const won=(n,a)=>{
    switch(n){
      case 0:return a.every((v,i)=>v===start(0,(a.length-5)/2)[a.length-1-i]);
      case 1:case 4:return a.every(v=>v===1);
      case 2:return a.every(v=>v===0);
      case 3:return a.every((v,i)=>v===a[(i+a.length/2)%a.length]);
      case 5:return a.every((v,i)=>v===(i+1)%6);
    }
    return false;
  };
  const wires=l=>[[0,1],[1,2],[2,3],[3,4],...(l>0?[[4,5],[5,1]]:[]),...(l>1?[[0,6],[3,6]]:[])];
  function actions(n,l,a){
    const result=[];
    const add=(u,title,v)=>result.push({u,title,a:v});
    const swap=(i,j,label)=>{
      let b=a.slice();[b[i],b[j]]=[b[j],b[i]];add(i,label,b);
    };
    switch(n){
      case 0:{
        const space=a.indexOf(0);
        for(let d of [-1,1])for(let h of [1,2]){
          const i=space+h*d;
          if(a[i]!== (d===1?2:1))continue;
          if(h===2&&a[space+d]===a[i])continue;
          swap(i,space,(h===2?'Jump ':'Step ')+(i+1));
        }break;
      }
      case 1:{
        const cap=l===0?1:2;
        for(let mask=0;mask<1<<(a.length-1);mask++){
          let b=a.slice(),take=[],bad=false;b[0]^=1;
          for(let i=1;i<a.length;i++)if(mask&(1<<(i-1))){
            if(a[i]!==a[0])bad=true;
            b[i]^=1;take.push(animals[l][i-1]);
          }
          if(take.length>cap||bad)continue;
          for(let i=1;i<b.length-1;i++)if(b[i]!==b[0]&&b[i]===b[i+1])bad=true;
          if(!bad)add(mask,take.length?take.join(' + '):'Empty boat',b);
        }break;
      }
      case 2:case 3:case 4:case 5:
        for(let i=0;i<a.length;i++){
          let b=a.slice(),j=(i+1)%a.length;
          if(n===2){b[i]=(b[i]+1)%4;b[j]=(b[j]+1)%4;add(i,'Dial '+(i+1),b);}
          if(n===3&&a[i]!==a[j])swap(i,j,(i+1)+' ↔ '+(j+1));
          if(n===4){
            b[i]^=1;
            for(let [u,v] of wires(l)){
              if(u===i)b[v]^=1;if(v===i)b[u]^=1;
            }
            add(i,'Lamp '+(i+1),b);
          }
          if(n===5){
            const j=a.indexOf(0);
            if(Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))===1)swap(i,j,'Slide '+a[i]);
          }
        }
    }
    return result;
  }
  const encode=a=>a.join('');
  function route(n,l,initial){
    const queue=[{a:initial,path:[]}],seen=new Set([encode(initial)]);
    for(let i=0;i<queue.length;i++){
      const {a,path}=queue[i];
      if(won(n,a))return path;
      for(let move of actions(n,l,a)){
        const id=encode(move.a);if(seen.has(id))continue;
        seen.add(id);queue.push({a:move.a,path:[...path,move.u]});
      }
    }
    return null;
  }
  const kept=(n,l,q=B.state())=>q.play?.[n*3+l];
  const total=(q=B.state())=>Object.keys(q.play||{}).length;
  function game(n,l,turns=[]){
    if(!valid(n,l))return;
    let a=start(n,l),path=[];
    for(let u of turns.slice(0,200)){
      const m=actions(n,l,a).find(m=>m.u===u);
      if(won(n,a)||!m)break;
      a=m.a;path.push(u);
    }
    return {n,l,a,path,end:won(n,a),moves:actions(n,l,a)};
  }
  function save(g){
    const q=B.state();
    if(!q.started)return false;
    const {n,l,path,end}=g,id=n*3+l,old=kept(n,l,q),fair={...q.fair,[id]:end?[]:path};
    if(!end)return B.save(q,{fair});
    const play={...q.play,[id]:old?Math.min(old,path.length):path.length};
    const ok=B.save(q,{fair,play,coins:q.coins+(old?0:5*(l+1))});
    if(ok&&!old)B.stamp('fair-'+id,titles[n]+' · '+['Morning','Noon','After dark'][l]);
    return ok;
  }
  return {titles,rules,animals,start,won,wires,actions,route,kept,total,game,save,valid};
})();
