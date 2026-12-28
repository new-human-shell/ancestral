/* The same tiny machines sit on the floor downstairs, take a turn in
   the afternoon puppet show and throw shadows on the ceiling upstairs. */
'use strict';
window.FarmNocturneCurtain=H=>{
  const {A,S,q,found,track,token}=H;
  const {w,h,pi,wave}=A;
  const {black,ink,dark,deep,blue,water,violet,lilac,pink,rose,wine,red,tomato,peach,amber,gold,
    light,cream,snow,ice,sky,cloud,lily,foam,teal,pine,leaf,mint,wood,bark,oak,green,sand}=A.colors;
  const days=FarmNocturneMorning.settings;
  const display=k=>q().display?.[k]||S.roles.find(role=>found(k,role));
  const sequence=(k,role=display(k))=>q().songs?.[token(k,role)]||track(k,role).keys;
  function toy(a,k,role,x,y,n,scale=1,beat=1,extra=false){
    const {r,e,line,f,box,d}=a,mei=role==='mei',left=beat-1;
    const choice=found(k,role)?.i||0,tone=A.tone(role);
    const lit=extra||n%24<9;
    d.save();d.translate(Math.round(x),Math.round(y));d.scale(scale,scale);
    if(k==='frame'){
      if(mei){
        box(-8,-3,16,10,oak,bark,sand);
        for(const j of [-1,1]){
          const u=j*4,v=-4+(choice?wave(n*.42):0);
          e(u,v,5,5,ink);e(u,v,4,4,peach);
          for(let i=0;i<3;i++){
            const t=pi*2*i/3+n*.15*left;
            e(u+Math.round(2*Math.cos(t)),v+Math.round(2*Math.sin(t)),1,1,bark);
          }
        }
        r(-5,3,11,2,cream);r(wave(n*.31,4),3,2,2,red);
        if(!choice)f([[8,2],[15,-3],[15,4]],'#fff8b67a');
      }else{
        for(const j of [0,1]){
          const u=j?0:-9;
          box(u,-6,10,13,sand,bark,cream);
          for(let i=0;i<3;i++)r(u+2,-4+i*3,6,1,wood);
        }
        const X=wave(n*.13,8);f([[0,-6],[X,-8],[X,3],[0,6]],cream);
        r(choice?-7:4,choice?-6:-6-wave(n*.17,2),4,choice?11:5,red);
        r(choice?-6:5,-3,2,1,light);
      }
    }else if(k==='glass'){
      const u=wave(n*.13,2),v=wave(n*.25);
      if(mei){
        line(0,-12,u,-5,bark);e(u,v,8,7,ink);
        for(let i=0;i<5;i++){
          const c=i===(beat+Math.floor(n/5))%5?cream:[sky,foam,gold,peach,pink][i];
          r(u-6+i*3,v-5+Math.abs(i-2),2,11-Math.abs(i-2)*2,c);
        }
        for(const j of [-2,1])r(u+j,v+7,2,3,choice?gold:foam);
        if(!choice)e(u-2,v,2,2,light);
        if(choice&&lit)A.spark(a,u+6,-7,2,light);
      }else{
        box(-8,-7,16,15,sky,ink,ice);
        e(-3,4,3,1,cream);e(5,-1,3,1,snow);
        const t=choice?n*.1:0,u=choice?wave(t,6):left*2,v=choice?wave(t+pi/2,5):3;
        const up=choice&&v<0?-1:1;
        r(u-3,v-2*up,7,2,bark);line(u-3,v-5*up,u-3,v+2*up,wood,2);line(u+2,v-2*up,u+2,v+2*up,wood,2);
        if(!choice)for(const i of [-1,1])e(u+i*4,v,1,1,peach);
      }
    }else if(k==='scale'){
      const b=wave(n*.25,2)+left;
      r(-1,-3,3,10,wood);r(-6,6,13,2,bark);
      line(-8,b-4,8,-b-4,ink,2);e(0,-4,2,2,amber);
      if(mei&&choice)e(4,1,3,3,red);
      for(const j of [-1,1]){
        const u=j*7,v=-j*b;
        if(mei&&(!choice||j===(b<0?1:-1))){
          line(u,v+4,u-j*2,v-5,blue,2);e(u-j*2,v-4,2,3,ice);
          r(u-j*2,v-6,1,2,snow);
        }else{
          line(u,v-4,u-3,v+2,wood);line(u,v-4,u+3,v+2,wood);
          e(u,v+2,4,1,gold);
          if(!mei&&j<0)box(u-2,v-2,5,5,cream,oak);
        }
      }
      if(!mei&&choice){box(-6,4,13,5,bark,wood);r(-3,4-wave(n*.21,2),6,3,cream);}
    }else if(k==='patch'){
      if(mei){
        const y=choice&&n%27>=18?-Math.abs(wave(n*.4,3)):1;
        A.pumpkin(a,left,y,7,n);
        if(!choice)A.pumpkin(a,10,6,3,n+2);
      }else{
        line(-7,-2,7,4,cream);
        for(const j of [-1,1]){
          const u=j*6,v=j*2+(left===j?-1:0);
          box(u-3,v-4,7,10,j<0?teal:rose,ink,peach);
          r(u-2,v-3,5,3,cream);r(u-1,v+2,3,2,deep);
          if(!choice)line(u,v-1,u+2,-8,peach,2);
          else if(j>0){r(u-2,v-4,5,8,ice);r(u-2,v-2,5,2,snow);r(u-2,v-6,4,2,cream);}
        }
      }
    }else if(k==='road'){
      line(-14,3,-5,-2,ink,4);line(-4,-2,1,2,ink,4);line(1,2,14,-2,ink,4);
      if(mei){
        const u=wave(n*.16,9);
        for(const j of [-1,1]){
          const X=j*u,Y=2*left+j;
          if(choice&&X>3){r(X-4,Y-1,7,3,blue);r(X-2,Y-1,5,1,foam);}
          else{A.bloom(a,X,Y,2,gold);A.spark(a,X,Y,1,light);}
        }
      }else{
        const u=wave(n*.12,8),dir=Math.cos(n*.12)>0?1:-1;
        box(u-6,-3,13,7,teal,ink,pink);r(u-3,-1,7,2,ice);
        for(const j of [-1,1])e(u+j*4,4,1,1,ink);
        if(choice){r(u+dir*3,-1,2,2,pink);e(u+dir*3,-2,1,1,peach);}
        else e(u-dir*9,5,1,1,red);
      }
    }else if(k==='breath'){
      if(mei){
        const c=[tomato,gold,ice];r(-9,-7,19,2,bark);
        for(let i=0;i<3;i++){
          const x=i*6-6;
          line(x,-6,x,-2,ink);
          const drop=i===1&&choice===0&&lit;
          A.sail(a,x,-3,1.42+.4*Math.cos(n*.24+i+left),drop?4:7,c[i]);
        }
        if(choice){e(6,7,4,2,peach);r(4,4,1,2,tomato);r(8,4,1,2,tomato);}
      }else{
        for(const j of [-1,1]){
          const u=j*5;r(u-3,-3,7,6,wood);r(u-3,1,7,2,bark);
          line(u-3,2,u-3,7,bark);line(u+2,2,u+2,7,bark);
          r(u-3,-6+left*j,7,3,j<0?teal:violet);
        }
        if(choice){
          e(0,3,3,2,red);
          for(let i=0;i<3;i++)r(wave(n*.22+i*1.5),-1-i*2,1,2,cream);
        }else box(-3,-3,7,5,cream,oak);
      }
    }
    d.restore();
  }
  function placeArt(a,k,z,player,t){
    const role=display(k);
    if(!role)return;
    const [x,y,u,v]=days[k],steps=sequence(k,role);
    const near=player&&Math.hypot(player.x-u,player.y-v)<29;
    const speed=q().speed?.[k]??1;
    const n=speed*(z+7*S.paths.indexOf(k)),i=Math.floor(n/5)%Math.max(steps.length,1),beat=steps[i]??1;
    const color=A.tone(role);
    const other=q().woven?.[k],child=q().child?.[k];
    if(near||t.late||t.bedtime)A.bloom(a,x,y,6,color);
    if(k==='patch'||k==='road'||k==='scale')a.e(x,y+8,10,2,'#4b2d4151');
    if(other){
      a.r(x-8,y+10,17,1,A.tone(H.other(role)));a.r(x-8,y+11,17,1,color);
    }
    toy(a,k,role,x,y,n,1,beat,near);
    H.between.homeArt(a,k,x,y,n);
    if(child)A.spark(a,x-11,y-3+wave(n*.15,2),1,pink);
    if(near||n%20<5)A.spark(a,x+10,y-7+wave(n*.25,1),near?2:1,light);
  }
  function puppet(a,u,y,young,role,n,beat){
    const {r,e,line,f,box}=a,who=young?1:-1;
    const shirt=young?rose:role==='mei'?teal:violet;
    const second=young?pink:role==='mei'?foam:lilac;
    const face=young?'#f5bf82':role==='mei'?'#f3b37e':'#ca8056';
    const shadow=young?'#d88d5e':role==='mei'?'#da8d5b':'#ae6947';
    const hair=young?bark:role==='mei'?black:ink;
    const v=y+(young?6:0),s=young?10:12,x=u-who*2;
    const moving=young&&beat===2||!young&&beat===0;
    const tilted=moving?2:1;
    // Felt shoulders and jointed arms. Their gaze leads the pointer.
    const hand=u-who*(moving?24:19),h=85+(young?2:0)-(moving?5:0);
    e(u,v+19,13,9,ink);r(u-12,v+18,25,10,ink);e(u,v+19,12,8,shirt);
    r(u-11,v+18,23,10,shirt);r(u+who*7,v+14,1,10,second);
    line(u-4*who,v+17,hand+2*who,h,ink,6);line(u-4*who,v+17,hand+2*who,h,second,4);
    e(hand+2,h+1,3,3,shadow);e(hand+1,h,3,3,face);r(hand-1,h-2,4,1,cream);
    if(!young){
      e(x+4*who,v+5,13,15,hair);r(x-11+4*who,v+6,24,11,hair);
      if(role==='ramya'){
        for(const j of [-1,1])for(let i=0;i<4;i++){
          const X=x+j*(11+wave(.38*i,2)),Y=v-7+i*6;
          e(X,Y,5,5,ink);line(X-1,Y-3,X+2,Y-1,violet);
        }
      }
    }else for(const j of [-1,1]){
      e(x+j*8,v-9,5,5,hair);e(x+j*8,v-9,3,3,wood);
      r(x+j*6-1,v-8,3,2,peach);
    }
    e(x,v,s+1,s+1,hair);e(x,v+2,s,s-1,shadow);e(x-who,v+1,s-1,s-1,face);
    e(x+who*(s-1),v+2,2,3,shadow);
    e(x,v-6,s,Math.round(s*.55),hair);
    f([[x+who*s,v-6],[x+who*(s-2),v+4],[x+who*3,v-5]],hair);
    for(let i=0;i<3;i++)r(x-s+4+i*3,v-5,2,3+(i%2),hair);
    line(x-4,v-s+2,x+4,v-s+1,young?wood:blue);
    const shut=(n+(young?14:0))%41<2;
    for(const j of [-1,1]){
      const X=x+j*4-who*2;
      e(X,v+5,2,1,young?peach:shadow);
      r(X-1,v+tilted,3,shut?1:3,ink);
      if(!shut)r(X,v+tilted,1,1,cream);
      if(!young)r(X-1,v-1,3,1,hair);
    }
    const m=x-1-who*2;
    if(moving){e(m+1,v+6,2,1,bark);r(m,v+6,3,1,litColor(n));}
    else{r(m-1,v+6,4,1,bark);r(m-2,v+5,1,1,bark);}
    r(u-3,v+12,7,2,second);
    for(let j=0;j<2;j++)e(u,v+17+j*4,1,1,gold);
  }
  function litColor(n){return n%8<4?pink:light;}
  function stage(a,k,role,n,seq,press=null){
    const {r,e,line,f,box}=a;
    const i=Math.floor(n/5)%Math.max(seq.length,1),beat=press===null?seq[i]??1:press;
    const tone=A.tone(role),x=w/2+wave(.2*n,2),y=58;
    A.fade(a,0,h,[ink,deep,blue,water,teal,oak]);
    for(let i=0;i<5;i++){
      const v=17+i*38;
      r(v,0,2,96,deep);r(v+2,0,1,96,'#e0f7ff3a');
      if(i%2)A.ivy(a,v+6,0,26);
    }
    box(49,5,110,94,sand,bark,light);box(53,9,102,85,deep,wood,peach);
    A.wire(a,54,12,151,12,7,7,tone);
    for(let i=0;i<19;i++)A.spark(a,58+A.n(i,14)%90,24+A.n(i,50)%56,i%4?0:1,i%2?cloud:sand);
    A.bloom(a,x,y,16,tone);
    r(0,91,w,36,wood);r(0,92,w,4,sand);
    for(let i=0;i<12;i++){
      const u=A.n(48,i)%w;r(u,103+A.n(74,i)%17,14,1,oak);
    }
    const offset=(beat-1)*8;
    e(x+offset,89,36,5,bark);
    toy(a,k,role,x+offset,y+wave(.15*n,2),n,3,beat,true);
    puppet(a,25,66+wave(.24*n-1,2),false,role,n,beat);
    puppet(a,183,66+wave(.24*n+1,2),true,role,n,beat);
    r(0,97,w,4,bark);r(0,97,w,1,sand);
    for(let i=0;i<3;i++){
      const u=38+i*66;
      box(u-22,102,44,13,beat===i?tone:deep,ink,light);
      a.text(u,106,String(i+1),beat===i?ink:cream);
    }
    r(0,119,w,15,ink);
    for(let j=0;j<6;j++){
      const c=seq[j]===undefined?blue:[pink,gold,foam][seq[j]],x=44+24*j;
      e(x,126,4,4,j===i?snow:c);e(x,126,3,3,c);
    }
  }
  return {display,sequence,toy,stage,placeArt};
};
