/* Desk-sized computers, a working cutaway of Ada’s overhead post and
   one much longer piece of string. All cuts share the very same carriage. */
'use strict';
window.FarmSpoolArt=(()=>{
  const dark='#24203b',blue='#243655',lake='#31516f',ice='#91cfe4',cream='#fff5d3',bone='#eac291',
    koral='#f37054',red='#a83f4c',peach='#ffb370',gold='#ffd162',wood='#a34e32',rust='#713234',
    jade='#28545b',leaf='#4e9b86',mint='#96ebbf',white='#fffaf0';
  const shell=[['#255a64','#39837d','#77c799'],['#904043','#cf513f','#ff9a55'],['#414678','#6669a4','#abade4']];
  const phosphor=[['#254454',mint,gold,'#f6929b'],['#443346','#ffb067',cream,'#87e4ed'],['#263758',ice,'#fa878f',cream]];
  const kit=el=>FarmPlacesArt.kit(el);
  function screw(a,x,y,c=bone){
    a.e(x,y,2,2,dark);a.e(x,y,1,1,c);a.r(x-1,y,3,1,wood);
  }
  function disk(a,x,y,c=jade){
    const {r,box}=a;
    box(x,y,19,20,c,dark,leaf);
    box(x+5,y,10,8,ice,dark,cream);r(x+10,y+2,3,5,blue);
    r(x+3,y+10,14,8,cream);r(x+3,y+10,14,2,koral);r(x+5,y+14,8,1,wood);
  }
  function panel(a,x,y,scale,m,color){
    const p=phosphor[color],{r}=a;
    for(let i=0;i<64;i++){
      const l=x+(i%8)*scale,t=y+(i>>3)*scale,val=+m.bits[i];
      r(l,t,scale-1,scale-1,p[val]||p[0]);
      if(val&&scale>4){
        r(l+1,t+1,scale-3,1,cream);r(l,t+scale-2,scale-1,1,'#2c1e4233');
      }
    }
    if(m.x<0||m.x==null)return;
    const u=x+scale*m.x-1,v=y+scale*m.y-1;
    for(const [dx,dy] of [[0,0],[scale,0],[0,scale],[scale,scale]]){
      const l=u+dx,t=v+dy;
      r(l-(dx?2:0),t,3,2,white);r(l,t-(dy?2:0),2,3,white);
    }
    r(u+Math.floor(scale/2),v+Math.floor(scale/2),2,2,koral);
  }
  function machine(el,b,m,kid,power=true){
    const a=kit(el),{r,e,f,line,text,box}=a;
    const [edge,mid,lit]=shell[b.color];
    a.plank(0,0,180,112,[rust,'#965141','#c76d47']);
    for(let i=0;i<11;i++)r((i*61)%180,(i*47)%112,8+i%4,1,rust);
    // Lacquered case, rubber feet and a dog-eared strip of masking tape.
    e(89,98,81,11,'#3e203a99');box(11,6,158,98,edge,dark,lit);
    r(12,12,156,84,mid);r(13,9,155,7,lit);r(12,15,156,1,cream);
    for(const x of [17,163])for(const y of [11,99])screw(a,x,y);
    box(22,12,87,85,edge,dark,lit);box(25,14,81,79,dark,blue,lake);
    r(29,17,73,73,'#132333');
    if(power)panel(a,30,18,9,m,b.color);
    else text(66,51,'OFF',lake);
    r(28,16,64,1,'#fff4ce38');r(28,17,1,54,'#fff4ce39');
    box(114,17,46,14,cream,edge,white);
    text(137,22,kid.toUpperCase(),dark);r(113,19,7,3,'#6e381d61');r(154,26,7,3,'#6e381d61');
    box(114,35,45,18,edge,dark,lit);r(117,39,39,10,dark);
    text(136,42,m.number==null?'SPOOL':String(m.number),power?gold:lake);
    box(114,57,45,6,dark,edge);r(118,59,33,2,blue);
    e(156,60,1,1,!power?lake:m.error?red:mint);
    disk(a,117,69,blue);disk(a,126,64,edge);
    for(let i=0;i<4;i++)r(150,68+i*4,9,2,edge);
    for(let j=0;j<3;j++)box(117+14*j,89,12,7,b.speed===j?gold:bone,dark,cream);
    r(8,23,3,12,dark);r(8,24,2,9,power?mint:koral);
    if(!power){line(143,102,164,111,blue,2);f([[134,94],[137,94],[137,90]],gold);}
  }
  function board(el,b,kid,loose){
    const a=kit(el),{r,box,text,line}=a;
    const [edge,mid,lit]=shell[b.color];
    a.plank(0,0,180,112,[rust,'#965141','#c76d47']);
    box(9,6,162,99,edge,dark,lit);box(13,10,154,90,jade,dark,leaf);
    // Actual switch positions are visible on all three modules.
    for(let i=0;i<6;i++){
      line(18,17+i*3,34+i*3,17+i*3,gold);line(34+i*3,17+i*3,45+i*3,28+i*3,gold);
      line(45+i*3,28+i*3,132+i*3,28+i*3,gold);line(132+i*3,28+i*3,133+i*3,93,gold);
      for(let y=50;y<=72;y+=8)r(16+i*4,y,2,2,bone);
    }
    for(const [x,y,l] of [[25,26,'CPU'],[75,26,'ROM'],[61,66,'RAM']]){
      for(const v of [y-4,y+16])for(let j=0;j<7;j++)r(x+4+j*4,v,2,7,cream);
      box(x,y,34,20,blue,dark,lake);text(x+17,y+8,l,cream);
    }
    box(110,52,45,34,edge,dark,mid);box(113,55,39,27,mid,dark,lit);
    text(132,59,kid.toUpperCase(),cream);
    for(let i=0;i<3;i++)box(116+i*11,70,10,7,b.speed===i?gold:blue,dark,cream);
    r(20,77,34,15,dark);
    const x=loose?18:22,y=loose?92:79;
    r(x,y,29,11,koral);r(x+2,y+1,22,2,cream);r(x+24,y,6,11,bone);r(x+30,y+3,2,5,white);
    box(110,12,44,14,cream,edge);text(132,16,'SPOOL',dark);
    for(const u of [16,163])for(const v of [14,97])screw(a,u,v);
  }
  function keyboard(el,cables,selected){
    const a=kit(el),{r,e,line,text,box}=a;
    const colors=[mint,koral,ice,gold,'#dc9ed8'];
    a.plank(0,0,180,74,[rust,wood,peach]);box(3,3,174,68,jade,dark,leaf);
    for(let i=0;i<6;i++){
      const x=15+i*29;line(x,23,x+10,35,leaf);line(x+10,35,x+10,45,leaf);
      r(x,32,2,2,gold);r(x+10,42,3,3,gold);
    }
    const pin=i=>26+32*i;
    for(const [i,k] of cables.entries()){
      const x=pin(i),u=k?pin(k-1):x+(i%2?6:-6),y=k?57:34;
      for(const [thick,color] of [[4,dark],[2,colors[i]]]){
        const points=[[x,16],[x,22],[u,Math.min(y,47)],[u,y]];
        for(let j=1;j<points.length;j++){
          const [x0,y0]=points[j-1],[x1,y1]=points[j];
          line(x0-thick/2,y0,x1-thick/2,y1,color,thick);
        }
      }
      if(!k){e(u,y,3,3,dark);e(u,y,2,2,gold);}
    }
    for(const [i,col] of colors.entries()){
      const x=pin(i),on=cables.includes(i+1);
      box(x-8,7,17,13,selected===i?cream:blue,dark,col);
      text(x,11,String(i+1),selected===i?dark:cream);
      box(x-8,54,17,13,on?gold:blue,dark,on?cream:leaf);
      text(x,58,String(i+1),on?dark:ice);
      if(i<4)r(x+16,11,1,4,mint);
    }
    for(const y of [8,65])for(const x of [8,171])screw(a,x,y);
  }
  function bird(a,x,y,q,flap=0){
    const {r,e,f,line}=a,[edge,mid,lit]=shell[q.shape],scarf=q.scarf||[koral,gold,mint];
    if(!q.frame){
      a.box(x-9,y-5,19,12,wood,dark,bone);
      line(x-6,y,x+6,y,rust);r(x-4,y-1,9,2,peach);return;
    }
    f([[x-3,y],[x-16,y-4],[x-10,y+4],[x,y+4]],dark);
    f([[x-2,y+1],[x-13,y-2],[x-10,y+3],[x,y+3]],lit);
    e(x,y,10,7,dark);e(x,y,9,6,mid);e(x+2,y+2,6,4,cream);
    e(x+5,y-5,6,6,dark);e(x+5,y-5,5,5,lit);
    if(q.shape===1){
      f([[x,y-8],[x+1,y-14],[x+4,y-10]],dark);
      f([[x+6,y-10],[x+10,y-14],[x+10,y-7]],dark);
      e(x+3,y-5,2,2,cream);r(x+3,y-5,1,2,dark);
    }else if(q.shape===2){
      f([[x+8,y-9],[x+6,y-15],[x,y-13],[x+4,y-9]],koral);
    }
    f([[x+10,y-7],[x+16,y-5],[x+10,y-3]],gold);
    e(x+7,y-6,2,2,cream);r(x+7,y-6,1,2,dark);
    line(x+1,y-1,x+8,y-2,scarf[0],2);r(x+5,y-2,2,2,scarf[1]);
    const high=y-5-flap;
    f([[x,y+2],[x-9,y+1],[x-14,high],[x,high+2]],edge);
    f([[x-1,y+1],[x-8,y],[x-11,high+2],[x-1,high+3]],lit);
    e(x-2,y,2,2,wood);r(x-3,y-1,2,2,gold);
  }
  function mailbag(a,x,y,c){
    const {r,e,box,line}=a;
    e(x,y-6,4,4,dark);e(x,y-6,3,3,gold);e(x,y-6,2,2,c);
    box(x-8,y-5,17,11,cream,dark,white);line(x-7,y-4,x,y,bone);line(x,y,x+7,y-4,bone);
    r(x-1,y-1,3,3,koral);
  }
  function rail(el,q,w,px=w.at,n=0){
    const a=kit(el),{e,r,f,line,text,box}=a;
    const cut=!!q.frame,X=i=>23+24*i,phase=(px-w.marks[0])*Math.PI/2;
    a.fade(0,84,[blue,lake,'#407492','#76adba','#f2b785','#ffe0a0']);
    for(let i=0;i<38;i++)r(i*89%190,2+i*11%41,i%5?1:2,1,i%4?ice:cream);
    e(151,26,14,14,'#ffd67642');e(151,26,10,10,gold);e(151,26,8,8,cream);
    for(let i=0;i<11;i++){
      const x=i*19,y=47+(i*7)%13;
      f([[x-20,71],[x,y],[x+21,71]],i%3?'#507283':lake);
      r(x-2,y+7,6,4,gold);r(x,y+7,1,4,blue);
    }
    for(const x of [5,177]){
      box(x,3,8,94,wood,dark,peach);r(x+1,7,2,86,peach);
      screw(a,x+3,10);screw(a,x+3,57);
    }
    r(11,13,171,2,dark);r(11,13,171,1,cream);r(11,23,171,2,dark);
    for(const x of [12,178]){
      e(x,19,7,7,dark);e(x,19,6,6,wood);e(x,19,4,4,gold);screw(a,x,19);
    }
    line(7,19,7,100,dark,2);line(8,19,8,100,cream);
    r(0,66,190,53,wood);r(0,67,190,1,peach);
    for(let i=0;i<7;i++){
      const x=X(i),goal=w.goal===i;
      box(x-11,58,23,28,goal?mint:dark,dark,goal?white:gold);
      r(x-9,61,19,11,goal?jade:rust);
      if(goal){f([[x-3,80],[x+4,80],[x,83]],leaf);r(x-7,73,2,5,leaf);}
      text(x,75,String(i),goal?dark:cream);
      if(!w.held&&w.mail===i)mailbag(a,x,66,goal?jade:rust);
      if(goal&&w.delivered){for(let j=0;j<5;j++)r(x-8+j*4,50+(j*7+n)%9,2,2,j%2?mint:gold);}
    }
    const u=X(px);
    if(cut){
      box(u-9,11,19,14,wood,dark,peach);
      for(const dx of [-5,5]){e(u+dx,16,4,4,dark);e(u+dx,16,3,3,gold);r(u+dx-1,15,2,2,rust);}
      line(u,22,u,44,gold,2);
      box(u-5,41,11,7,dark,rust);r(u-4,42,8,3,w.on?koral:ice);
      if(w.on)for(let j=-1;j<=1;j++)r(u+4*j,49+(n+j)%3,1,4,gold);
      if(w.held)mailbag(a,u,56,lake);
    }
    bird(a,u,35,q,Math.floor(2*Math.sin(n*.6)));
    box(1,86,188,31,rust,dark,peach);r(3,90,184,25,blue);
    box(7,95,33,13,jade,dark,leaf);text(23,99,'DC',cream);
    const pol=q.polarity>0;
    for(const j of [0,1]){
      const c=j?koral:ice,v=97+j*9;
      line(39,v,49,v,c,2);line(49,v,58,pol?v:106-j*9,c,2);
    }
    FarmAnnexArt.pinion(a,65,101,8,-phase,koral);
    FarmAnnexArt.pinion(a,83,101,q.spool===2?5:8,phase*q.spool,gold);
    box(96,94,28,15,dark,wood,leaf);text(110,99,'X'+q.spool,cream);
    for(let i=0;i<5;i++)r(131+i*3,97,2,11,w.on?koral:lake);
    line(131,102,147,102,cream);
    box(150,94,32,15,dark,wood,leaf);text(166,99,w.on?'ON':'OFF',w.on?gold:ice);
  }
  function pupil(a,x,y,d,big,shade){
    const {r,e,box,line}=a;
    const face=big?bone:peach,h=big?30:24;
    for(const v of [-4,3])box(x+v,y-10,5,12,dark);
    box(x-7,y-h+6,15,h-10,shade,dark,bone);
    r(x-6,y-h+9,2,h-15,cream);r(x-6,y-9,12,2,gold);
    e(x,y-h+1,8,8,dark);e(x+d*2,y-h+2,6,6,face);
    r(x-5,y-h-6,11,5,dark);r(x+5*d,y-h+1,1,2,dark);
    r(x-2*d,y-h-4,3,7,dark);r(x-3*d,y-h+2,2,3,peach);
    line(x+3*d,y-h+9,x+10*d,y-h+11,shade,4);r(x+11*d,y-h+10,4,4,face);
    if(big){r(x-4,y-h-8,6,2,rust);e(x-d*6,y-h-5,4,4,dark);}
  }
  function room(el,q,n=0){
    const a=kit(el),{box,r,e,line,f}=a;
    a.fade(0,126,['#242043','#42467b','#965b7a','#dd7762','#ffb765','#ffdb83']);
    e(96,46,23,23,'#ffefb04a');e(96,46,16,16,'#fff0a6');
    for(let i=0;i<21;i++){
      const x=i*10,y=45+i*9%19;
      f([[x-13,70],[x,y],[x+19,70]],i%2?'#975575':'#704971');
      box(x,y+9,8,23,blue,rust);r(x+2,y+13,3,3,gold);
    }
    for(let x=10;x<190;x+=16)r(x,x*7%29,1,1,cream);
    for(let x=5;x<191;x+=36)box(x,0,6,72,rust,dark,peach);
    box(0,63,192,10,wood,dark,gold);
    a.plank(0,73,190,53,[rust,'#984539','#ce7146']);
    a.rug(51,93,87,21,[blue,leaf,gold]);
    for(const x of [39,151]){
      a.table(x,99,39);box(x-12,59,24,21,leaf,dark,mint);box(x-9,62,18,15,dark,jade);
      r(x-5,67,5,5,gold);r(x+1,66,3,4,mint);r(x+3,65,3,1,cream);
      a.books(x-18,78,2);
    }
    for(const x of [11,25])box(x,92,5,12,wood,dark,peach);
    box(9,90,22,5,wood,dark,gold);box(8,75,4,17,wood,dark,gold);
    pupil(a,20,89,1,true,koral);pupil(a,168,99,-1,false,leaf);
    for(const i of [0,1]){
      const y=i?13:32;
      line(0,y,190,y,dark,2);line(0,y,190,y,cream);
      const t=.5-.5*Math.cos(n/19),x=27+136*(i?1-t:t);
      e(x,y,4,4,dark);e(x,y,2,2,gold);line(x,y,x,y+14,gold);
      bird(a,x,y+12,i?{...q,shape:(q.shape+1)%3}:q,Math.round(2*Math.cos(n/4)));
      if(!i)mailbag(a,x,y+25,ice);
    }
    for(let i=0;i<50;i++){
      const x=(i*53+n*.16)%189,y=(i*73+n*.3)%116;
      r(x,y,1,1,i%5?'#ffebac79':cream);
    }
  }
  function miniature(a,x,y,story,n){
    const {r,box,line,e}=a;
    const q=story.rig||{shape:0,frame:1};
    const moving=story.sent?.length;
    e(x,y,22,3,'#521c383d');
    box(x-16,y-13,33,14,wood,dark,peach);box(x-18,y-20,37,12,jade,dark,mint);
    for(const dx of [-15,14])r(x+dx,y-43,2,24,wood);
    line(x-15,y-40,x+15,y-40,gold);
    const u=x+(moving?Math.round(10*Math.cos(n*1.7)):0);
    line(u,y-40,u,y-32,cream);e(u,y-30,6,4,dark);e(u,y-30,5,3,shell[q.shape][2]);
    e(u+3,y-33,3,3,shell[q.shape][1]);r(u+4,y-34,1,1,cream);r(u+6,y-32,3,1,gold);
    for(let i=-1;i<=1;i++)r(x-2+i*9,y-17,5,3,i?gold:mint);
    if(moving)r(u-3,y-27,7,4,cream);
  }
  return {machine,board,keyboard,rail,room,miniature};
})();
