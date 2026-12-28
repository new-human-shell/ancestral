/* The two terraces, the chalk wheel, and a square of cloth. */
'use strict';
window.FarmMeasureLanes=(()=>{
  const S=FarmMeasureState,H=FarmMeasureHand,M=FarmMeasureMachines,A=FarmMeasureArt,D=FarmMeasureSound;
  const {black,ink,dusk,delft,blue,sea,teal,wave,mint,foam,ice,shine,paper,cream,gold,lemon,peach,orange,red,brick,
    rust,berry,plum,brown,wood,clay,brass,pewter,steel,chalk,mist,violet,rose,grass,sage,leaf,fir,pool,water,slate,rain}=A.palette;
  const {grid,status,buttons,put,ribbon,fine}=H;
  const body=i=>i===0?grid('moves',2):i===1?grid('roll',3)+grid('dial',2):grid('pad',4)+grid('make',2);
  function controls(X){
    const {i,root,d,q,v,raw,go}=X,ready=!raw;
    if(i===0){
      const pos=v.pos,foot=k=>M.stride(d,q,k);
      const title=raw?ribbon('Walk to the brass line','Together'):ribbon('Meet at '+d.g,
        'Red '+pos[0]+'   ·   Blue '+pos[1]);
      put(root,'line',title+(ready?fine(v.trail):''));
      buttons(root,'moves',[
        ...[0,1].map(k=>[M.label(k)+'   ·   '+(d.back&&k?'←':'→'),()=>go('walk',k),'walk-'+k,
          ready?'Step '+foot(k):'Walk',null,q.n[k]*foot(k)+foot(k)>24]),
        ...[0,1].map(k=>['Back · '+M.label(k),()=>go('back',k),'back-'+k,'',null,!q.n[k]]),
        ...[0,1].map(k=>d.trim&&[M.label(k)+' heel',()=>go('heel',k),'heel-'+k,
          q.heel[k]?'Short':'Full length',!!q.heel[k]])
      ]);
    }else if(i===1){
      put(root,'line',raw?ribbon('Ride to the door',v.done?'A parcel inside':'Watch the stripe'):
        ribbon(v.done?'Delivered':'Next · '+M.show(v.goal),'At '+M.show(v.actual)+' slats')+
        fine(v.trail+' on the dial.'));
      buttons(root,'roll',[
        ['Turn',()=>go('spin',4),'turn',raw?'Whole wheel':'＋ 1',null,v.done||q.u>=32],
        [raw?'Little turn':'＋ ¼',()=>go('spin',1),'small','',null,v.done||q.u>=32],
        [raw?'Back a bit':'− ¼',()=>go('spin',-1),'back-step','',null,!q.u||v.done||q.at>0&&v.actual===d.marks[q.at-1]],
        ['Try chalk',()=>go('roll'),'chalk','One turn'],
        ['Leave it',()=>go('mark'),'mark',raw?'At the door':'Parcel '+Math.min(q.at+1,d.marks.length),null,v.done],
        ['Lift parcel',()=>go('return'),'lift','',null,!q.at]
      ]);
      buttons(root,'dial',raw?[]:[
        ['− Dial',()=>go('gear',-1),'dial-less',q.dial+' per turn',null,q.dial<=3||v.done],
        ['＋ Dial',()=>go('gear',1),'dial-more',q.dial+' per turn',null,q.dial>=14||v.done]
      ]);
    }else{
      const title=raw?ribbon('For every square','One free edge'):
        ribbon(v.n+' / '+d.need+' tables',v.edge+' / '+d.edge+' sides')+fine(v.trail+' free edges');
      put(root,'line',title);
      buttons(root,'pad',['↑','→','↓','←'].map((name,k)=>[name,()=>go('move',k),'move-'+k]));
      buttons(root,'make',[
        [q.p.includes(q.at)?'Lift table':'Put table',()=>go('place',q.at),'place',raw?'At the frame':
          'Column '+(q.at%5+1)+' · Row '+(Math.floor(q.at/5)+1)],
        ['Test the line',()=>go('count'),'count',v.chain?'Joined':'A gap']
      ]);
    }
  }
  const floorAt=(x,y)=>{
    const a=Math.floor((x-6)/24),b=Math.floor((y-10)/24);
    return a<0||a>4||b<0||b>3?-1:b*5+a;
  };
  function tap(X,x,y){
    if(X.i===0){X.go(x<15?'back':'walk',y<61?0:1);return;}
    if(X.i===1){
      if(y>=91)return X.go('roll');
      return X.go('spin',x<51?-1:1);
    }
    const k=floorAt(x,y);if(k!==-1)X.go('place',k);
  }
  function effect(X,cmd,j){
    const {i,q,v,d,last,raw}=X;
    if(i===0){
      if(cmd==='heel')D.key(6,j);else D.key(0,3*j+q.n[j]%2);
      if(cmd==='heel')return 'The new heel changes every footprint along this row.';
      if((v.pos[j]-d.g)*(d.back&&j?-1:1)>0)return 'That took you past the lamp. Try backing up.';
      if(v.pos[j]===d.g)return M.label(j)+' is waiting under the lamp.';
      if(v.wrong)return 'The same number of footsteps, and look where we are.';
    }
    if(i===1){
      if(cmd==='mark'&&q.at===last.pre.at)return v.note;
      if(cmd==='roll'){
        D.play(1,[180,216,270,324,360]);
        return raw?'The stripe lands again at the far edge of the chalk.':
          'One loaded turn covers '+M.roll(d)+' slats. The dial counts '+q.dial+'.';
      }
      D.key(1,q.u);
      if(cmd==='mark')return 'A little square of light goes on inside the house.';
      if(cmd==='spin'&&v.actual===v.goal)return v.note;
      if(cmd==='gear')return 'The counter now adds '+q.dial+' slats for every turn.';
    }
    if(i===2){
      if(cmd==='count'){
        D.play(2,Array.from({length:Math.min(12,v.edge)},(_,i)=>D.freq(i%4*3)),.068);
        return v.note;
      }
      if(cmd==='place'){
        if(j===d.peg)return 'This table is fixed to the floor.';
        if(d.holes.includes(j))return 'A basket hangs in the way.';
        if(last.pre.p.length===q.p.length)return 'Lift a table to move it over here.';
        D.key(2,v.j);
        if(!v.chain)return 'The clip can only reach a shared side.';
        const gain=v.edge-M.edges(last.pre.p);
        if(gain===0)return 'A whole table moved. The length of the line stayed the same.';
      }
    }
    return '';
  }
  function time(X,n,ticks=4){
    return X.quiet||!X.last?1:M.clamp((n-X.last.frame)/ticks,0,1);
  }
  function paths(a,X,n){
    const {s,v,d,q,last,raw}=X,{r,box,e,line,text,disk,star}=a;
    const u=m=>18+7*m;
    A.sky(a,s,32);A.buildings(a,s,31,0,a.w,.59);A.canal(a,s,31,85);
    for(let x=15;x<198;x+=34){
      box(x,35,5,78,clay,ink,brass);r(x+1,36,1,75,peach);
      line(x,100,x+12,88,brown,3);line(x,100,x-12,88,brown,3);
    }
    for(let j=0;j<2;j++){
      const y=45+39*j,dir=j&&d.back?-1:1,g=dir<0?24:0;
      box(5,y-6,194,19,brown,black,peach);
      for(let m=0;m<24;m++){
        const x=u(m);
        box(x,y-4,8,13,j?(m%2?steel:mist):(m%2?brass:peach),wood,j?foam:paper);
        if(!raw&&m%3===0&&j===1)text(x,y+15,String(m),cream);
      }
      box(5,y-6,10,19,ink,black,mist);a.arrow(9,y+4,Math.PI,cream,3);
      const goal=u(d.g);
      r(goal-2,y-6,5,19,brass);r(goal,y-6,1,19,lemon);
      r(goal-1,y-22,2,17,ink);a.lantern(goal,y-15,1,v.pos[j]===d.g);
      if(v.pos[j]===d.g)star(goal+6,y-17);
      const fit=M.stride(d,q,j);
      for(let k=0;k<=q.n[j];k++){
        const x=u(g+dir*k*fit),w=fit*7,yy=y+(k%2?3:0);
        if(k<q.n[j]){
          const from=x+dir*w;
          line(x,y+9,from,y+9,j?sea:brick,2);
          r(x,y+8,1,4,ink);r(from,y+8,1,4,ink);
        }
        e(x,yy,2,1,j?pool:rust);r(x-dir*4,yy,2,2,j?pool:rust);
      }
      const t=last?.n===j?time(X,n):1;
      const from=t<1?M.place(d,last.pre,j):v.pos[j],x=u(from+(v.pos[j]-from)*t);
      const h=Math.floor(4*Math.sin(Math.PI*t));
      e(x,y+1,7,2,'#271f4073');
      a.walker(x,y-h,null,j?blue:red,t<1?Math.floor(4*t):0,dir);
      if(q.heel[j])r(x-3,y-h-2,5,1,lemon);
    }
    if(!raw)text(u(24),99,'24',cream);
  }
  function postroad(a,X,n){
    const {r,w,h,box,e,line,text,disk,bike}=a,{s,q,d,v,raw,last}=X;
    const span=M.roll(d),size=Math.min(11,Math.max(6,60/span)),R=size*span/A.TAU;
    const t=time(X,n,5);
    const turns=last?.cmd==='spin'?last.pre.u+(q.u-last.pre.u)*t:q.u;
    const distance=span*turns/4;
    const x0=Math.floor(69-Math.max(0,distance*size-69));
    const px=x0+distance*size,py=76-R;
    A.sky(a,s,58);A.buildings(a,s,57,-20-x0%17,w+20,.85);
    r(0,57,w,33,grass);r(0,60,w,14,sage);
    for(let i=0;i<d.marks.length;i++){
      const x=x0+d.marks[i]*size;
      if(x<-23||x>w+23)continue;
      box(x-13,33,27,26,clay,brown,peach);r(x-4,43,8,15,ink);
      a.f([[x-16,36],[x,23],[x+17,36]],ink);a.f([[x-14,35],[x,25],[x+14,35]],red);
      box(x+4,39,7,8,i<q.at?lemon:blue,ink,paper);
      r(x-1,59,3,19,i===q.at?gold:brass);
      if(i<q.at)box(x-6,49,12,9,brass,ink,cream);
      if(i===q.at)a.arrow(x,18,Math.PI*.5,lemon,4);
      if(!raw)a.tag(x,4,String(i+1),i<q.at?leaf:ink);
    }
    box(-1,75,w+2,13,wood,ink,gold);
    for(let i=-3;i<Math.ceil(distance)+30;i++){
      const x=x0+i*size;
      if(x>0&&x<w)r(x,77,1,9,i%4?brown:cream);
      if(i>=0&&i*size<=distance*size)r(x,75,Math.min(size,Math.floor(px-x)),1,lemon);
    }
    bike(px-R*1.65,py,R,turns*A.TAU/4,red,!!d.load,true);
    r(px-1,76,3,7,lemon);
    r(0,88,w,h-88,ink);
    if(!raw){
      text(37,93,'DIAL',paper);text(37,102,String(q.dial),gold,2);
      text(168,93,'EMPTY',paper);text(168,102,String(d.rim),cream,2);
    }
    const chalkTurn=last?.cmd==='roll'?time(X,n,8):1;
    const tile=7,u=102-span*tile/2;
    for(let i=0;i<span;i++)box(u+i*tile,102,tile+1,9,i%2?pewter:slate,black,mist);
    const seen=q.tried||raw&&q.u>=4;
    if(seen){
      r(u,99,span*tile*chalkTurn,2,cream);
      for(const x of [u,u+span*tile*chalkTurn])r(x-1,96,2,14,lemon);
      disk(u+span*tile*chalkTurn,95,2,lemon);
    }else{
      text(102,93,'CHALK',cream);r(u,99,1,9,paper);
    }
  }
  const tile=k=>[18+24*(k%5),22+24*(k/5|0)];
  function laundry(a,X,n){
    const {r,box,line,text,disk,e}=a,{d,q,v,raw}=X;
    r(0,0,204,116,brown);
    box(2,6,128,104,clay,black,peach);
    for(let k=0;k<20;k++){
      const [x,y]=tile(k);
      box(x-12,y-12,25,25,k%2?wood:clay,brown,brass);
      r(x-8,y,16,1,'#ffd36835');
      if(d.holes.includes(k)){
        line(x-6,y-9,x-3,y+1,ink,1);line(x+6,y-9,x+3,y+1,ink,1);
        box(x-8,y-3,16,10,brass,brown,paper);
        for(let j=0;j<3;j++)e(x+j*5-5,y-5+j%2,4,3,j===1?rose:foam);
        r(x-7,y+1,14,1,wood);r(x-7,y+3,14,1,wood);
      }
    }
    let count=0;
    for(const k of q.p){
      const [x,y]=tile(k);
      box(x-12,y-12,25,25,paper,ink,cream);
      e(x,y,6,5,d.peg===k?brass:teal);e(x,y,4,3,d.peg===k?lemon:foam);e(x,y,2,1,cream);
      const dirs=M.around(k);
      for(let i=0;i<4;i++){
        const [cx,cy]=[[0,-10],[10,0],[0,10],[-10,0]][i];
        if(q.p.includes(dirs[i])){
          r(x+cx-1,y+cy-1,3,3,ink);r(x+cx,y+cy,1,1,brass);continue;
        }
        const width=i%2?3:14,height=i%2?14:3;
        const dx=x+cx-(width>>1),dy=y+cy-(height>>1),c=count<d.edge?(count%2?red:blue):steel;
        r(dx,dy,width,height,c);
        r(dx+1,dy+1,i%2?1:width-2,i%2?height-2:1,cream);
        count++;
      }
    }
    const [x,y]=tile(q.at),t=n%10<6?lemon:gold;
    for(let i of [-1,1])for(let j of [-1,1]){
      r(x+i*10-(i===1?4:0),y+j*10,6,2,t);r(x+i*10,y+j*10-(j===1?4:0),2,6,t);
    }
    box(135,5,66,106,pool,ink,brass);
    for(let i=0;i<d.need;i++){
      const x=143+(i%4)*14,y=12+Math.floor(i/4)*11;
      box(x,y,11,8,i<v.n?wood:clay,black,i<v.n?brass:paper);
      if(i<v.n)r(x+4,y+2,3,3,mint);
    }
    for(let i=0;i<Math.max(d.edge,v.edge);i++){
      const x=142+i%5*11,y=38+Math.floor(i/5)*11;
      if(y>=101)break;
      const col=i>=v.edge?ink:i<d.edge?i%2?red:blue:pewter;
      box(x,y,9,9,col,black,i<d.edge?cream:brass);
      if(i<d.edge)r(x+2,y+2,5,5,i<v.edge?cream:steel);
    }
    if(!raw)a.tag(167,94,v.n+'-'+v.edge,ink);
  }
  const draw=(a,X,n)=>[paths,postroad,laundry][X.i](a,X,n);
  return {body,controls,effect,tap,floorAt,draw};
})();
