/* Three little duets. A marked floor, two reflections of a note and a
   pan with an imaginary hinge. All three play just as well on silent. */
'use strict';
window.FarmDayOffSound=H=>{
  const {D,A,table,notes,won,paint,press}=H;
  const {w,h,wave,pi,fit,rnd,mod}=A;
  const {ink,black,navy,denim,blue,lake,sea,cyan,sky,iris,mist,ice,cream,white,lemon,sun,honey,rust,orange,red,
    coral,rose,pink,shell,violet,blush,bark,wood,clay,sand,beige,pine,deep,teal,grass,green,bud,lime}=A.C;
  const abs=Math.abs,round=Math.round;
  function tap(k){
    const [bars,caption,tint]={
      erin:[['LRL','LRRL','RLLB'],'Erin’s left foot arrives exactly as the lights come on.',rose],
      danielle:[['RRB','RLLB','LRBRL'],'The third board below the landing plays a low F.',blue],
      linn:[['BLR','BLBL','RRBLR'],'An answering heel on the other side of the wall.',teal]
    }[k];
    const board=table(k,'Follow three rows of footmarks. Left shoe, right shoe or stamp both.',
      'Tap either shoe, or the gap between them to land on both. Follow the steps at your own speed.');
    const name={L:'Left',R:'Right',B:'Both'},pitch={L:0,R:5,B:12};
    let row=0,i=0,time=0,next=0,step='',extra='',demo=false;
    const current=()=>bars[row]||'';
    const captionLine=()=>current().split('').map(c=>name[c]).join(' · ');
    function sample(){
      notes(current().split('').map(c=>pitch[c]));
      next=0;demo=!A.still();step='';extra='';
      update();
    }
    function beat(c){
      if(row>=bars.length)return;
      demo=false;notes([pitch[c]]);
      step=c;time=0;
      if(current()[i]===c){
        i++;extra='';
        if(i===current().length){
          row++;i=0;if(row<bars.length)extra='Once more, with the next row. ';
        }
      }else extra='Try '+name[current()[i]].toLowerCase()+' next. ';
      update();
    }
    function update(){
      const done=row>=bars.length;
      board.update(done?caption:extra+'Row '+(row+1)+' · '+captionLine()+'. Next · '+name[current()[i]]+'.',
        done?[]:['L','B','R'].map(c=>[name[c],()=>beat(c),'step-'+c]),
        done?[['Take a bow',()=>won(k,caption),'finish'],['Again',()=>{row=0;i=0;sample();},'again']]:
          [['Listen to the steps',sample,'listen'],['A foot to follow',()=>beat(current()[i]),'assist']]);
    }
    update();
    const c=paint(board.root,(a,raw)=>{
      const {r,e,box,f,line,text}=a,n=A.frame(raw);
      if(demo&&!A.still()){
        if(next%4===0){step=current()[next/4];time=0;}
        if(++next>=4*current().length)demo=false;
      }
      time++;
      r(0,0,w,h,bark);
      for(let j=0;j<12;j++){
        const x=j*21-10;
        r(x,0,20,h,j%2?wood:clay);r(x,0,1,h,sand);
        for(let t=0;t<3;t++)r(x+4+j%4,(j*51+t*29)%h,2,22,'#ffeca436');
      }
      box(10,6,212,38,ink,bark,lemon);
      const bar=current()||bars.at(-1);
      for(let j=0;j<bar.length;j++){
        const x=116+40*(j-bar.length/2+.5);
        const color=j<i||!current()?cyan:j===i?lemon:cream;
        if(j===i&&current())box(x-16,9,32,32,navy,lemon,white);
        for(const d of [-1,1])if(bar[j]==='B'||bar[j]===(d<0?'L':'R')){
          const u=x+d*6;
          e(u,20,4,7,color);e(u,31,3,3,color);
        }
      }
      for(let j=0;j<3;j++){e(207,16+j*9,3,3,j<row?sun:denim);}
      for(const b of [-1,1]){
        const lifted=(step==='B'||step===(b===1?'R':'L'))&&!A.still()?Math.max(0,Math.sin(time*.82)*8)*(time<5?1:0):0;
        const x=116+b*46,y=116-lifted;
        A.shadow(a,x,114,31,11);
        e(x,y-10,26,20,black);e(x,y-14,25,19,ink);
        r(x-19,y-35,38,22,ink);r(x-17,y-55,34,33,tint);r(x-17,y-55,34,6,cream);
        r(x-16,y-43,31,12,white);r(x-15,y-39,30,2,sky);
        e(x,y-18,20,13,navy);e(x-8,y-20,10,4,denim);
        for(const j of [0,1]){line(x-10,y-29+j*5,x+9,y-22+j*5,sand,2);line(x+9,y-29+j*5,x-10,y-22+j*5,cream,2);}
        r(x-13,y+4,27,4,mist);r(x-12,y+4,20,1,white);
        if(lifted)A.sparkle(a,x+22,y,4,lemon);
        text(x,130,b<0?'LEFT':'RIGHT',white);
      }
      text(116,130,'BOTH',white);
      if(!current())for(let j=0;j<18;j++)A.sparkle(a,rnd(j,7)%w,(n+j*29)%h,2,lemon);
    },45);
    press(c,x=>beat(x<96?'L':x>136?'R':'B'));
  }

  const offsets=[-5,-3,0,2,4,7,9,12];
  function brass(k){
    const [song,caption,tint]={
      isha:[[0,2,4,3,5],'A note comes back from the newsagent’s side of the street.',coral],
      rae:[[3,4,5,7],'The rumble in the water disappears under the high note.',blue],
      michael:[[2,4,5,2,0],'A little answering G, somewhere beyond the bridge.',teal],
      charles:[[5,3,4,1,2],'Three drops land on the mouth of the horn. Then a lot more.',violet]
    }[k];
    const board=table(k,'Two waves. Make the blue one fit the yellow one to play along.',
      'Slide the brass handle or use the arrows to change pitch. Play together when the two waves lie on top of each other.');
    let slider=1,i=0,last=0;
    const target=()=>song[Math.min(song.length-1,i)];
    const read=()=>i===song.length?caption:'Note '+(i+1)+' · '+(slider===target()?'Hold it there and play.':
      'Move '+Math.abs(slider-target())+' '+(slider<target()?'higher.':'lower.'));
    function slide(v){
      const want=fit(round(v),0,7);
      if(want===slider||i>=song.length)return;
      slider=want;notes([offsets[slider]]);last=6;update();
    }
    function sound(){
      if(i>=song.length)return;
      last=12;notes([offsets[target()],offsets[slider]]);
      if(slider===target())i++;
      update();
    }
    function help(){
      slide(target());sound();
    }
    function update(){
      const done=i>=song.length;
      board.update(read(),done?[]:[
        ['‹ Lower',()=>slide(slider-1),'lower'],['Play',sound,'play-note'],['Higher ›',()=>slide(slider+1),'higher']],
        done?[['Play it through',()=>notes(song.map(v=>offsets[v])),'listen'],['Rest the horn',()=>won(k,caption),'finish']]:
          [['Listen first',()=>notes([offsets[target()]]),'listen'],['Follow one note',help,'assist']]);
    }
    update();
    const c=paint(board.root,(a,raw)=>{
      const {r,e,line,box,f,text}=a,n=A.frame(raw);
      r(0,116,w,30,bark);A.skybox(a,120,w,n*.14);
      A.house(a,4,142,72,87,sand,true);A.tree(a,200,144,1.8,grass,true);
      box(5,6,222,54,ink,black,cream);r(12,33,208,1,denim);
      const trace=(s,c)=>{
        let y=33;
        for(let x=0;x<206;x+=2){
          const v=33+wave((x+2)*pi*(s+2)/103+n*.15,16);
          line(x+13,y,x+15,v,c,2);y=v;
        }
      };
      trace(target(),lemon);trace(slider,slider===target()?white:cyan);
      const x=slider*22+38;
      const shake=last&&n?wave(last*1.4,1):0;if(last)last--;
      for(let j=0;j<8;j++)box(28+j*22,119,20,16,j===target()?lemon:j===slider?sky:wood,ink,cream);
      const shade=slider===target()?honey:clay;
      box(23,79,x-13,25,shade,bark,cream);
      box(29,84,x-25,15,denim,ink,lemon);r(x-1,76,8,32,sun);
      r(x-2,73,10,35,ink);r(x-1,74,8,33,lemon);
      f([[31,82],[13,70+shake],[13,116+shake],[31,101]],sun);
      e(13,92+shake,6,23,lemon);e(12,92+shake,4,21,bark);
      box(x-8,107,17,13,tint,ink,cream);
      e(x,122,9,6,shell);r(x-4,127,9,21,tint);
      for(let j=0;j<song.length;j++)e(196+j*6,66,2,2,j<i?deep:ice);
      if(last&&slider===target())A.sparkle(a,x,79,2+wave(n*.22),white);
      if(k==='charles'&&i===song.length){
        for(let j=0;j<28;j++)r(rnd(j,18)%w,(j*27+n*5)%h,1,4,sky);
      }
    },60);
    press(c,(x,y)=>slide((x-38)/22),true);
  }

  function pan(k){
    const [mixes,caption,tint]={
      emily:[[[3,5],[5,3]],'Both pancakes have perfectly respectable edges.',sand],
      janelle:[[[5,4],[3,7],[4,5]],'A cake with three layers and two seams of jam.',coral],
      eva:[[[6,5],[5,6],[4,7]],'Three squares of scallion pancake with crackling corners.',green]
    }[k];
    const board=table(k,'A pan and a pancake. Choose the strength of the toss and the turn of the wrist.',
      'The two numbers make a product. Get it close to the number on the recipe. The pancake turns halfway around in the air.');
    let i=0,lift=2,spin=4,air=0,playing=false,miss='';
    const wanted=()=>mixes[Math.min(i,mixes.length-1)];
    const turn=()=>lift*spin/(wanted()[0]*wanted()[1]);
    function aim(u,v){
      if(playing||i>=mixes.length)return;
      lift=fit(round(u),2,7);spin=fit(round(v),2,7);air=0;miss='';update();
    }
    function end(){
      playing=false;
      const ratio=turn();
      if(abs(ratio-1)<=.15){i++;air=0;miss='';notes([4,7,12]);}
      else{miss=ratio<1?'Still pale. A little more turn. ':'Too much. Try a gentler flick. ';notes([7,2]);}
      update();
    }
    function send(){
      if(i>=mixes.length)return;
      if(playing||A.still())return end();
      playing=true;air=0;notes([4]);update();
    }
    function update(){
      const done=i===mixes.length;
      board.update(done?caption:playing?'Up it goes… Press again to land.':miss+'Lift '+lift+' × turn '+spin+' = '+(lift*spin)+'. Aim for '+(wanted()[0]*wanted()[1])+'.',
        done||playing?[]:[
          ['Lift −',()=>aim(lift-1,spin),'lift-down'],['Lift +',()=>aim(lift+1,spin),'lift-up'],
          ['Turn −',()=>aim(lift,spin-1),'spin-down'],['Turn +',()=>aim(lift,spin+1),'spin-up']],
        done?[['Take a plate',()=>won(k,caption),'finish']]:
          [[playing?'Land':'Flip',send,'send'],!playing&&['Guide my hand',()=>aim(...wanted()),'assist']],2);
    }
    update();
    const c=paint(board.root,(a,raw)=>{
      const {r,e,box,line,f,text}=a,n=A.frame(raw);
      if(playing){air+=1/(12+lift*3);if(air>=1)end();}
      const t=playing?air:0,z=wave(n*.15);
      r(0,0,w,h,beige);
      for(let j=0;j<8;j++)for(let q=0;q<4;q++)box(30*j-3,29*q-4,30,29,(j+q)%2?mist:ice,cream,white);
      box(164,8,55,46,ink,bark,sand);text(192,16,'RECIPE',white);
      text(192,31,String(wanted()[0]*wanted()[1]),lemon,2);
      r(0,105,w,42,bark);r(0,109,w,35,wood);
      e(172,116,45,13,denim);e(172,112,44,10,cream);e(172,111,40,8,ice);
      function cake(x,y,u,v,top){
        const color=top?honey:beige;
        if(k==='eva'){
          box(x-u,y-v,2*u,2*v+3,color,rust,cream);
        }else{
          e(x,y+2,u,v+1,rust);e(x,y,u,v,color);
        }
        if(v>2)for(let j=0;j<12;j++){
          const dx=wave(j*5+.2,u*.7),dy=wave(j*11,v*.6);
          r(x+dx,y+dy,3,1+v/8,k==='eva'?pine:top?clay:cream);
        }
      }
      for(let j=0;j<i;j++){
        if(k==='janelle'&&j)e(172,109-10*j,32,7,tint);
        cake(172,104-j*10,32,6,true);
      }
      for(let j=0;j<10;j++){
        const x=40+j*8;
        e(x,121,5,7+wave(n*.15+j,2),blue);e(x,120,3,4,sky);
      }
      const v=105-wave(pi*t,5);
      r(0,v-4,50,9,ink);r(0,v-4,45,3,denim);
      e(80,v+3,49,13,black);e(80,v,50,13,ink);e(80,v-3,47,11,denim);
      if(i<mixes.length){
        const y=v-6-(33+lift*7)*4*t*(1-t),angle=t*pi*turn();
        cake(80+wave(t*2*pi,7),y,36,round(abs(8*Math.cos(angle))),Math.cos(angle)<0);
      }else A.sparkle(a,195,73,4+z,lemon);
      for(let j=0;j<6;j++){
        box(9,95-j*14,12,12,j+2===lift?lemon:honey,ink,cream);
        box(31+j*18,133,15,10,j+2===spin?cyan:teal,ink,cream);
      }
      if(k==='eva')for(let j=0;j<3;j++)line(185+j*5,131,218+j*3,117,green,3);
    },35);
    press(c,(x,y)=>{
      if(x<28)aim(2+(101-y)/14,spin);
      else if(y>128)aim(lift,2+(x-38)/18);
      else send();
    });
  }
  return {tap,brass,pan};
};
