/* A last bell for the baths. Every actual doorway is an edge. Count
   the unpaired ends, borrow a roof walk, and invent a tiny procession. */
'use strict';
window.FarmMeasureBell=(()=>{
  const S=FarmMeasureState,H=FarmMeasureHand,A=FarmMeasureArt,D=FarmMeasureSound,M=FarmMeasureMachines;
  const {page,text,fine,ribbon,slip,speak,date,buttons,grid,status,put}=H;
  const {black,ink,dusk,delft,blue,sea,teal,wave,mint,foam,ice,shine,paper,cream,gold,lemon,peach,orange,red,brick,
    rust,berry,plum,brown,wood,clay,brass,pewter,steel,chalk,mist,violet,rose,grass,sage,leaf,fir,pool,water,slate}=A.palette;
  const link=['Carry the closing bell','measure-bell','bell'];
  const surveyLink=['Count the handles','measure-handles','handles'];
  const name=i=>S.label(S.floor[i]);
  const short=i=>S.houses[S.floor[i]][1];
  const number=k=>S.floor.indexOf(k);
  const basic=[[0,1],[1,2],[3,4],[4,5],[6,7],[7,8],[0,3],[1,4],[2,5],[3,6],[4,7],[5,8]];
  const pairs=[[1,3],[1,5],[3,7],[5,7],[1,7],[3,5]];
  const tunes=[0,4,7,2,9,5,12,14,16];
  const stories=[
    ['jocelyn','breezy','A strand between two windows','Try the bell once more. I want to hear whether it comes back down that wire.',
      'There’s a little extra bit at the end. I think that’s just me forgetting to let go.',
      'On the roof walk a child is walking a bicycle along at exactly the speed of a song.'],
    ['max','tracy','The page in the wheel','Twenty-two pages going up, twenty-two coming back. That’s a respectable chapter.',
      'I’m taking this one home. Nobody ring anything until I get past the corner.',
      'The bicycle has a folded page clipped in the spokes. Very slowly, down the wet roof, it reads itself aloud.'],
    ['nazanin','isha','The high window','If I put the music stand at this end we can get the tower in behind it.',
      'Would you play the long one? It takes nearly a minute for the stars to come out.',
      'All the way across, someone has propped little pictures of the night against the rail.'],
    ['amelie','madeleine','Two sets of rails','It’s a long way down. Do you ever get used to that trip around the top?',
      'Look at the window opposite when it turns. For about a second you’re both on the same train.',
      'Two little carriages glide up side by side. In one of them somebody has brought out the tea.'],
    ['jocelyn','vanessa','The long way over','How about a race? You take the big wheel. I’ll go round on this one.',
      'Come to think of it, you might get there first. I have to let people off.',
      'From the middle of the roof walk you can follow the road all the way to a little square of sky on the far hill.'],
    ['breezy','amelie','Over the middle of the hall','Did you hear that? I can get a note out of practically anything with enough wind.',
      'Could we take my name off the end of it before you play that on the radio?',
      'A sheet of paper flutters all the way across the middle of the building and lands on the music stand.']
  ];
  const end=path=>path[path.length-1];
  const paths=j=>j==null||j===-1?basic:[...basic,pairs[j]];
  const door=(a,b,j)=>paths(j).findIndex(pair=>a!==b&&pair.includes(a)&&pair.includes(b));
  const count=(i,j)=>paths(j).filter(pair=>pair.includes(i)).length;
  const odd=j=>M.list(9).filter(i=>count(i,j)%2);
  const used=(path,j)=>path.slice(1).map((v,i)=>door(path[i],v,j));
  const choices=(i,j)=>paths(j).flatMap(pair=>pair.includes(i)?pair.filter(x=>x!==i):[]);
  function finish(path,j){
    const passed=used(path,j),edges=paths(j);
    if(passed.includes(-1)||new Set(passed).size!==passed.length)return null;
    const taken=new Set(passed),needed=edges.length,at=end(path);
    function route(a){
      if(taken.size===needed)return [];
      for(const b of choices(a,j)){
        const id=door(a,b,j);if(taken.has(id))continue;
        taken.add(id);
        const rest=route(b);if(rest)return [b,...rest];
        taken.delete(id);
      }
      return null;
    }
    return route(at);
  }
  function ready(s){
    if(!s.bell){
      s.bell={live:false,path:[],bridge:-1,checked:[],odd:[],tunes:{}};S.write(s);
    }
    return s.bell;
  }
  function roof(s,k){
    const b=s.bell;
    if(!b||b.bridge<0)return '';
    const i=number(k),pair=pairs[b.bridge];
    return pair.includes(i)?S.floor[pair.find(x=>x!==i)]:'';
  }
  function ring(s,k){
    const b=s.bell,i=number(k);
    if(!b?.live||i===-1||!b.path.length)return;
    const j=b.bridge,here=end(b.path);
    if(i===here)return;
    const key=door(here,i,j);
    // Looking in on a different room from the directory never spoils
    // a walk. The bell waits at the last connected doorway you used.
    if(key===-1||used(b.path,j).includes(key))return;
    b.path.push(i);D.key(2,i);
    if(b.path.length===paths(j).length+1&&j>=0){
      b.live=false;b.won=true;b.tunes[j]=b.path.slice();
      S.note(s,'Every door heard the bell. '+stories[j][2]+'.');
      S.award('roof','You took a bell through every doorway in the old baths, just once.');
      if(Object.keys(b.tunes).length===6)S.award('six-roofs','Every one of the closing songs has a roof of its own.');
    }
    S.write(s);
  }
  const position=i=>[102+(i%3-1)*66,59+(Math.floor(i/3)-1)*46];
  function plan(a,s,b,j=b.bridge,survey=false){
    const {w,h,n,box,line,disk,tag,ring,lantern}=a;
    a.fade(0,h,[dusk,pool,water]);
    box(3,1,w-6,h-3,clay,black,paper);box(7,5,w-14,h-11,ink,brown,brass);
    const done=survey?[]:used(b.path,j),at=end(b.path);
    const xr=position;
    function cable(k,from,to){
      const special=k===12,color=done.includes(k)?gold:special?rose:steel;
      const [x,y]=xr(from),[u,v]=xr(to);
      const d=20;
      const route=k===12&&Math.abs(from-to)===6?[[x,y],[x-d-8,y+15],[x-d-8,v-14],[u,v]]:
        k===12&&from===3&&to===5?[[x,y],[x+20,y-d-2],[u-21,y-d-2],[u,v]]:[[x,y],[u,v]];
      for(let z=1;z<route.length;z++){
        line(...route[z-1],...route[z],black,4);line(...route[z-1],...route[z],color,2);
      }
      if(k!==12&&done.includes(k))disk((x+u)/2,(y+v)/2,2,orange,lemon);
    }
    paths(j).forEach(([x,y],k)=>cable(k,x,y));
    for(let i=0;i<9;i++){
      const [x,y]=xr(i);
      const current=!survey&&i===at,marked=survey&&b.checked.includes(i);
      if(current)a.halo(x,y,23);
      box(x-19,y-6,39,15,current?brick:marked?teal:pool,black,current?lemon:marked?foam:steel);
      a.text(x,y-1,short(i),cream);
      if(survey){
        const m=count(i,j);
        for(let k=0;k<m;k++)disk(x+5*(k-(m-1)/2),y+12,1,gold,ink);
      }else if(current)lantern(x+18,y+4,1);
      if(!survey&&b.surveyed&&count(i,j)%2===1)a.star(x-18,y+3,rose,3);
    }
  }
  function panel(){
    const s=S.read(),b=ready(s),j=b.bridge;
    if(b.won)return reward(j);
    if(!b.live){
      page('The closing bell',
        text('In every arch there’s a little wooden hammer. Carry the bell through the arch and it rings once. The night porter used to walk the whole building before she put it away.')+
        slip('Reader','Through every arch once. Could we do that without doubling back through a single door?')+
        text('There are twelve arches. The little staircase down to the water is on a different round. Try walking, or have a look at the handles.')+
        (b.paused?fine('The bell is waiting at '+name(end(b.path))+'.'):''),
        [
          b.paused&&['Return to the bell',()=>{b.live=true;b.paused=false;S.write(s);travel(end(b.path));},'resume'],
          [b.paused?'Try a new walk':'Take the bell',()=>begin(j),'begin'],surveyLink,
          b.surveyed&&['Borrow a roof walk',bridges,'roofs'],Object.keys(b.tunes).length>0&&['The old rounds',concert,'concert'],
          H.guide,H.map,H.back
        ],{kind:'note',h:125,custom:a=>plan(a,s,b)});
      return;
    }
    const at=end(b.path),ids=used(b.path,j),more=choices(at,j).filter(i=>!ids.includes(door(i,at,j)));
    const path=b.path.map(short).join(' → ');
    const remaining=paths(j).length-ids.length;
    const room=S.present(),near=number(room)===at;
    const solution=j>=0?finish(b.path,j):null;
    const stuck=!more.length;
    page('The closing bell',ribbon(name(at),ids.length+' / '+paths(j).length+' arches')+
      (stuck?slip('A quiet place','Every door here has had its turn. There '+(remaining===1?'is one arch':'are '+remaining+' arches')+' still waiting to ring.'):
        !near?text('The bell stayed where you last rang it. Choose a door from there, or go back for it.'):
        solution||j<0?text('Walk out through a fresh arch or pick the next stop here. Gold lines have already rung.'):
          fine('Somewhere ahead the bell will get stuck. You can pull back a step, or I can find the last good fork.'))+
      fine(path),[
        ...more.map(i=>[name(i),()=>travel(i),'door-'+i,door(i,at,j)===12?'Over the roof':'A fresh arch']),
        j>=0&&[solution?'Show one step':'Back to the fork',()=>{
          if(solution)return travel(solution[0]);
          while(b.path.length>1&&!finish(b.path,j))b.path.pop();
          S.write(s);travel(end(b.path));
        },'hint'],
        ids.length>0&&['Go back a step',()=>{b.path.pop();S.write(s);travel(end(b.path));},'undo'],
        ['Walk there on foot',H.walk(S.floor[at]),'walk','Find the little bell on the floor to return'],
        surveyLink,b.surveyed&&['Choose a roof walk',bridges,'roofs'],
        ['Start over',()=>begin(j),'begin'],
        ['Rest the bell',()=>{b.live=false;b.paused=true;S.write(s);S.refresh();panel();},'pause'],
        H.guide,H.back
      ],{kind:'note',h:125,custom:a=>plan(a,s,b),alt:'Nine rooms with gold lines marking every doorway that has already rung.'});
  }
  function travel(i){
    H.walk(S.floor[i])();panel();
  }
  function begin(j){
    const s=S.read(),b=ready(s),next=odd(j);
    const starts=j<0?M.list(9):next;
    page('Choose a starting place',
      text(j<0?'Begin anywhere. You can put the bell down at any time.':'Two rooms have an odd number of handles. Start in one and finish in the other.')+
      (b.live||b.paused?fine('Choosing a room starts a new walk. Finished walks stay in the music book.'):''),
      [
        ...starts.map(i=>[name(i),()=>{
          Object.assign(b,{bridge:j,live:true,path:[i],won:false,paused:false});S.write(s);D.key(2,i);travel(i);
        },'start-'+i,count(i,j)+' handles']),
        surveyLink,b.surveyed&&['Choose a roof walk',bridges,'roofs'],link,H.guide,H.back
      ],{kind:'note',h:125,custom:a=>plan(a,s,{...b,path:[]},j)});
  }
  function survey(){
    const s=S.read(),b=ready(s);
    let result='';
    const root=page('The handles on this side',
      text('You come in through one door. You go out through another. Pair up the handles in each room, two at a time. Mark the rooms that have one left over.')+
      grid('rooms',3)+status('count')+grid('check'),[
        link,H.guide,H.quit
      ],{kind:'note',h:125,custom:a=>plan(a,s,b,-1,true),alt:'Count the little brass handles under each room.'});
    function draw(){
      root.redraw();
      buttons(root,'rooms',M.list(9).map(i=>[short(i),()=>{
        if(b.checked.includes(i))b.checked=b.checked.filter(v=>v!==i);
        else b.checked.push(i);
        D.key(2,i);S.write(s);result='';draw();
      },'room-'+i,count(i,-1)+' handles',b.checked.includes(i)]));
      put(root,'count',result?slip('Reader',result):fine('Try the old plan before the roof walk was put in.'));
      buttons(root,'check',[
        ['Compare',()=>{
          const wanted=odd(-1),bad=b.checked.find(k=>!wanted.includes(k)),need=wanted.find(k=>!b.checked.includes(k));
          if(bad!=null)result='At '+name(bad)+' all '+count(bad,-1)+' handles make pairs. Tap it to leave it off.';
          else if(need!=null)result='Try '+name(need)+'. How many are left when two handles make a pair?';
          else{
            b.surveyed=true;S.write(s);return why();
          }
          draw();
        },'compare'],
        ['Have a look with me',()=>{
          b.checked=odd(-1);S.write(s);result='A room with three handles is in trouble. One pair, one left. Compare them now.';draw();
        },'hint']
      ]);
    }
    draw();
  }
  function why(){
    page('Two hands too few',
      slip('Reader','Four places where there’s a handle left over. That’s the trouble.')+
      text('Starting somewhere lets you use one door without coming in. Ending somewhere lets you come in and stay. That takes care of two rooms. We’re still two short.')+
      slip('Mathematics','Give two of those rooms another door apiece. Where do you suppose the doors ought to go?')+
      text('The night porter silently hands you two planks and a very long piece of chalk.'),[
        ['Join two rooms',bridges,'roofs'],surveyLink,link,H.guide,H.back
      ],'note');
  }
  function bridges(){
    const s=S.read(),b=ready(s);
    if(!b.surveyed)return survey();
    page('Borrow a stretch of roof',
      text('One new walk makes two new handles. Every way of pairing two odd rooms gives you a different way to ring the baths.')+
      fine('The new door is a little pink staircase on the left side of the back wall in each of the two rooms.'),[
        ...pairs.map(([a,c],j)=>[(b.tunes[j]?'✓ ':'')+short(a)+' → '+short(c),()=>begin(j),'roof-'+j,stories[j][2]]),
        ['About the handles',why,'why'],link,H.guide,H.back
      ],{kind:'note',h:125,custom:a=>plan(a,s,b,-1,true)});
  }
  function play(path,force=false){
    D.play(2,path.map(i=>D.freq(tunes[i])),.22,force);
  }
  function reward(j){
    const s=S.read(),b=ready(s),tune=b.tunes[j];
    if(!tune)return panel();
    const [a,c,title,x,y,end]=stories[j];
    page(title,ribbon('Over the roof',Object.keys(b.tunes).length+' / 6 songs')+
      speak(a,x)+speak(c,y)+text(end)+
      slip('The closing song',tune.map(short).join(' → '))+
      fine('Thirteen doors. Every one of them heard you.'),[
        ['Hear the whole walk',()=>play(tune,true),'play'],['Another stretch of roof',bridges,'roofs'],
        ['All our songs',concert,'concert'],['Listen at the arch',H.walk(S.floor[pairs[j][0]]),'walk'],
        H.guide,H.map,H.back
      ],{kind:'pair',people:[a,c],table:false});
  }
  function concert(){
    const s=S.read(),b=ready(s),ids=Object.keys(b.tunes),all=ids.length===6;
    page('Six ways to put out the lights',
      text('Each room makes a sound of its own. The walks decide what order to play them in.')+
      (all?slip('The night porter','I used to have to go through one door twice. Mind you, it was a very nice door. I shall go through it twice again tomorrow.'):''),[
        ...ids.map(k=>[stories[k][2],()=>reward(+k),'song-'+k]),
        all&&['A duet of doorways',()=>{
          const tune=b.tunes[0].flatMap((i,k)=>[i,b.tunes[5][13-k]]);play(tune,true);
        },'duet','The first walk and the last, coming the other way'],
        ['Over the roof',bridges,'roofs'],link,H.guide,H.back
      ],'evening');
  }
  FarmLife.register({'measure-bell':panel,'measure-handles':survey,'measure-roofs':bridges});
  return {link,basic,pairs,paths,door,count,odd,used,choices,finish,roof,ring,plan,panel,begin,bridges,concert};
})();
