/* Small solid sets for the finale. Positions in these shots are derived from
   the battle clock so a skip, pause or screen rotation never spawns timers. */
'use strict';
window.FarmSixForge=(()=>{
  const {sin,cos,PI,min,max,abs,floor}=Math,tau=2*PI;
  const {camera,glow,disk,path,gradient,label}=FarmSixTableaux;
  const clamp=t=>min(1,max(0,t)),ramp=(t,a,b)=>clamp((t-a)/(b-a));
  function ease(t,a,b){const x=ramp(t,a,b);return x*x*(3-2*x);}
  const ink=0x131328,gold=0xffba55,steel=0xc3d1ee,white='#fff9d5',ice='#80ffdc';
  // Project a printed surface onto the moving face of a solid.
  function print(c,cam,origin,u,v,width,height,draw){
    const [x,y]=cam.proj(origin),[a,b]=cam.proj(u),[d,e]=cam.proj(v);
    c.save();c.transform((a-x)/width,(b-y)/width,(d-x)/height,(e-y)/height,x,y);
    c.textAlign='center';c.textBaseline='middle';draw();c.restore();
  }
  function padlock(c,X,Y,p){
    const close=ease(p,.68,.78),turn=ease(p,.39,.76);
    const cam=camera(c,X,Y,[0,0,0],5.8-1.38*turn,1.64*(1-turn)-.29+.4*ease(p,.78,.96),.38-.49*turn,660);
    const {tube,face,flush,proj}=cam;
    // The bow rises out of its two sockets, then drives down on the beat.
    const y=1.01-.57*close;
    let prev;
    for(let i=0;i<=18;i++){
      const a=PI*i/18,pt=[.693*cos(a),y+.687*sin(a),-.078];
      if(prev)tube(prev,pt,.151,.152,i===6||i===14?0xfff6cf:steel,9,a);
      prev=pt;
    }
    for(const s of [-1,1]){
      tube([s*.694,.091,-.078],[s*.694,y+.032,-.078],.154,.154,steel,12);
      tube([s*.694,.145,-.078],[s*.694,.297,-.078],.23,.215,0xb48552,9);
    }
    const contour=[[-1.12,.15],[-.99,.26],[.99,.26],[1.12,.15],[1.12,-.87],[.97,-1.06],[0,-1.54],[-.97,-1.06],[-1.12,-.87]];
    let last;
    for(const [s,z,tint] of [[.93,-.42,ink],[1,-.33,0x865542],[1,.276,0xa65439],[.94,.387,gold],[.878,.405,0x673038],[.85,.431,0xffcd73]]){
      const pts=contour.map(([x,y])=>[x*s,(y+.5)*s-.5,z]);
      if(last)for(let i=0;i<pts.length;i++){
        const j=(i+1)%pts.length;
        face(tint,[last[i],pts[i],pts[j],last[j]]);
      }
      last=pts;
    }
    face(0x612338,last);flush();
    for(const s of [-1,1])for(const j of [0,-.8])
      tube([s*.835,j,.439],[s*.835,j,.52],.069,.042,gold,7);
    const a=z=>[0,-.495,z];
    tube(a(.43),a(.5),.598,.57,0xc96c2b,28);
    tube(a(.5),a(.589),.57,.52,gold,28);
    tube(a(.59),a(.609),.47,.461,0xfac765,28);flush();
    tube([0,-.363,.614],[0,-.363,.641],.184,.174,ink,20);
    face('#160f22',[[-.082,-.401,.65],[.082,-.401,.65],[.179,-.858,.65],[-.179,-.858,.65]]);
    flush();
    const [x,v]=proj([-.524,y+.49,.063]);glow(c,x,v,62,white,.92);disk(c,x,v,43,white,1.7);
  }
  function journal(c,X,Y,p){
    const enter=ease(p,.19,.53),slam=ease(p,.66,.78);
    const cam=camera(c,X,Y,[0,0,0],6.9-2.1*enter+.24*slam,1.13-1.29*enter+.41*slam,.24*cos(p*7),690);
    const {block,tube,face,flush}=cam;
    block(0,0,-.092,2.21,3.065,.143,0x641e36);
    block(.03,0,0,2.106,2.957,.101,0xeac685);
    tube([-1.025,-1.53,0],[-1.025,1.53,0],.098,.098,0x983f35,8);flush();
    const page=[[-.972,1.464,.057],[.77,1.464,.057],[1.08,1.154,.057],[1.08,-1.46,.057],[-.972,-1.46,.057]];
    face('#fff2cb',page);flush();
    face('#d89046',[page[1],page[2],[.77,1.154,.18]]);flush();
    print(c,cam,[-.941,1.375,.074],[1.037,1.375,.074],[-.941,-1.399,.074],160,222,()=>{
      c.fillStyle='#3c1b28';c.font='bold 15px serif';c.fillText('JOURNAL OF',80,19);
      c.font='bold 17px serif';c.fillText('FREE INQUIRY',80,39,145);
      c.fillRect(8,53,144,2);
      for(let i=0;i<16;i++)for(let j=0;j<2;j++)c.fillRect(9+j*75,65+i*9,i%5===4?36:64,3);
      if(slam===1){
        c.translate(80,125);c.rotate(-.149);c.lineWidth=3;c.strokeStyle=c.fillStyle='#ae172d';
        c.fillRect(-77,-22,154,44);c.fillStyle='#ffeac3';c.fillRect(-74,-19,148,38);
        c.font='900 28px monospace';c.fillStyle='#ae172d';c.fillText('REJECTED',0,2,142);
      }
    });
    if(p<.676){
      const q=ease(p,.33,.66),x=-.62+1.24*q,y=-.45+.036*cos(71*q);
      const point=(s,w)=>[x+.46*s+w,y+.84*s-w*.44,.07+.65*s];
      tube(point(0,0),point(2.2,0),.014,.035,gold);
      for(let i=0;i<16;i++)for(const s of [-1,1]){
        const f=.398+i*.117,w=s*.29*sin((i+1)*PI/17);
        face(i%2?0x35406a:0x182143,[point(f,0),point(f+.29,w),point(f+.43,w*.92),point(f+.13,0)]);
      }
    }else if(p<.84){
      const z=.11+3.6*(1-slam+ease(p,.78,.84));
      block(0,-.185,z,2.11,.693,.14,0xa82332);
      block(0,-.185,z+.12,2.21,.734,.153,0x753327);
      tube([0,-.185,z+.19],[0,-.185,z+.67],.206,.117,0x642d26);
      tube([0,-.185,z+.67],[0,-.185,z+.81],.231,.154,gold,10);
    }
    flush();
  }
  function citations(c,X,Y,p){
    const grow=ease(p,.24,.59),spiral=ease(p,.51,.86);
    const cam=camera(c,X,Y,[0,.04,0],5.9-.49*grow-.5*spiral,-.87+1.14*grow+.72*sin(spiral*6.1),.37-.176*grow,665);
    const {face,tube,flush}=cam;
    for(const s of [-1,1])for(let i=0;i<=6;i++){
      const page=(x,z)=>[s*x*1.79,-1.29+.061*i+x*(.05+.14*i*grow),z];
      face(i?0xffdf96:0x872830,[page(0,-.96),page(1,-.96),page(1,.96),page(0,.96)]);
      tube(page(1,-.96),page(1,.96),.021,.023,gold,4);
    }
    function branch(base,a,l,n){
      const tip=[base[0]+l*cos(a),base[1]+l*(.93-.077*n),base[2]+l*sin(a)];
      tube(base,tip,n*.033,n*.021,n%2?0x5c2826:0x442435,5);
      if(n>1)for(const s of [-1,1])branch(tip,a+s*(.64+.136*n),l*.78,n-1);
      else{
        const b=[tip[0]+.28*cos(a),tip[1]+.379,tip[2]+.28*sin(a)];
        for(const s of [-1,1])face(s===1?0xfff3ce:0xffb244,[tip,b,[tip[0]+.141*cos(a)+s*.112*sin(a),tip[1]+.17,tip[2]+.141*sin(a)-s*.112*cos(a)]]);
      }
    }
    if(grow>.02)branch([0,-.92,0],p,.86*grow,5);
    const cut=ease(p,.62,.78);
    for(let i=0;i<12&&p>.57;i++){
      const a=i*PI/6+p,d=3.47-3.41*cut;
      const tip=(r,v,h)=>[(d+r)*cos(a)-v*sin(a),(d+r)*sin(a)+v*cos(a),.33*sin(3*a)+h+.51+cut*1.57];
      for(const s of [-1,1])face(s===1?0xfff3c1:0xd52b28,[tip(0,0,0),tip(.69,s*.169,0),tip(1.34,0,0),tip(.69,0,.124)]);
    }
    flush();
  }
  function portal(c,X,Y,t){
    const appear=ease(t,.02,.4);
    const {block,tube,flush,proj}=camera(c,X,Y,[0,0,0],5.27,.34*sin(t*4),.295,645);
    for(let i=0;i<32;i++){
      const a=i*PI/16+t*2.1,r=1.55-.32*appear;
      const pt=f=>[r*cos(a+f),-1.213+.093*sin(a*3),r*sin(a+f)];
      tube(pt(0),pt(.2),.035,.039,i%4?0x46a88b:gold,5);
      const b=pt(0);block(b[0],b[1]+.19,b[2],.072,.12+.227*sin(a*4)**2,.069,i%4?0x77dccf:gold,a);
    }
    for(let i=0;i<8;i++){
      const a=i*PI/4+t*.842,pt=[2.49*cos(a),-1.04,2.49*sin(a)-1.6];
      const top=[pt[0],pt[1]+(.42+.18*(i%3))*appear*(2.7+sin(a*8)),pt[2]];
      tube(pt,top,.18,.099,0x533763,7);
      tube(top,[top[0],top[1]+.48,top[2]],.16,0,0x6ffbce,6);
      const [x,y]=proj(top);glow(c,x,y,89,ice,.46);
    }
    flush();
  }
  // The armoured revenants use the same joints in the arena, the summoning
  // shot, and the photograph. Their helmet, gauntlets and cape move separately.
  function harness(c,X,Y,book,t,slam,close,standing){
    const rise=standing?1:ease(t,.233,.568);
    const turn=standing?.14*sin(t*3)+(book?.15:-.15):
      (book?1:-1)*(1.61-1.03*rise-.68*ease(t,.51,.72)+.13*sin(t*9));
    const cam=camera(c,X,Y,[0,.074+.66*close+2.31*(1-rise),0],5.23-2.67*close-.46*slam+1.61*(1-rise),turn,-.13+.11*close,812,0,standing?0:24);
    const {face,tube,lathe,block,flush,proj}=cam;
    const tint=book?'#ffe280':'#36ffdc',trim=book?gold:steel,rim=book?0xbe693a:0x7580b5;
    const plate=book?0x963442:0x394672,dark=book?0x411c38:0x21213f,gloss=book?0xde6543:0x5367ab;
    for(const s of [-1,1]){
      for(let i=0;i<7;i++){
        const w=i*.144,a=.084*sin(t*6+i),h=-1.51+.16*sin(3*i+s);
        const corner=[s*(w+a),h,-.57+a];
        face(i%2?dark:plate,[[0,.8,-.18],[s*.622,.7,-.22],corner,[s*(w-.075),h+.08,-.55]]);
      }
      const x=s*.381,leg=y=>[x-.096*s*(y+1),y,0];
      tube(leg(-.368),leg(-.89),.199,.177,dark,8);
      tube(leg(-.81),leg(-1.366),.206,.117,plate,7);
      tube(leg(-1.27),leg(-1.31),.151,.143,trim,7);
      block(x,-1.40,.072,.332,.182,.48,ink);
      tube([x,-.844,.14],[x,-.82,.229],.194,.08,trim,6);
    }
    lathe(0,0,0,[[-.71,.623],[-.673,.599,trim],[-.356,.409,plate],[-.272,.443,rim],[.14,.407,dark],
      [.519,.658,gloss],[.75,.48,plate],[.805,.386,trim]],10,.718);
    for(const s of [-1,1]){
      for(let i=0;i<5;i++){
        const y=.248-i*.108,w=i<2?.47:.381,z=.431-.03*i;
        const panel=(x,h,d)=>[s*x,y+h,z+d];
        face(i===0?gloss:plate,[panel(0,-.134,0),panel(w,.118,-.155),panel(w+.054,.312,-.167),panel(0,.05,.07)],.04);
        face(i%2?rim:trim,[panel(0,-.131,.01),panel(w,.118,-.143),panel(w,.139,-.137),panel(0,-.098,.007)],.067);
      }
      const elbow=[s*.855,.008,-.08],hand=[s*.779,-.396+.195*slam+.042*sin(t*5+s),.291+.45*slam];
      tube([s*.63,.64,-.02],elbow,.18,.145,dark);
      tube(elbow,hand,.197,.138,plate,8);
      tube(hand,[hand[0],hand[1]-.041,hand[2]],.168,.161,trim,8);
      for(let i=0;i<4;i++){
        const x=hand[0]+s*(i-1.5)*.071;
        tube([x,hand[1]-.03,hand[2]],[x,hand[1]-.163,hand[2]+.063],.049,.043,gloss,6);
        tube([x,hand[1]-.161,hand[2]+.061],[x,hand[1]-.243+.019*i,hand[2]-.005],.046,.015,rim,6);
      }
      for(let i=0;i<3;i++){
        const x=s*(.81-.078*i),y=.193+i*.141-.094*slam;
        lathe(x,y,0,[[0,.338],[.036,.342,trim],[.169,.293,plate],[.244,.14,gloss]],8);
        for(let j=-1;j<=1;j++)
          tube([x+.144*j,y+.114,.244],[x+.144*j,y+.115,.309],.034,.022,trim,6);
      }
      for(let i=0;i<4;i++){
        const x=s*(.536+.136*i),h=.71-.078*i;
        tube([x,h-.086,0],[x+s*(.112+i*.09),h+(book?.531:.379),-.086],.104,.006,trim,5);
      }
      const jewel=[s*.682,.619,.313];
      tube(jewel,[jewel[0],.606,.362],.097,.071,trim,5);
      tube([jewel[0],.606,.356],[jewel[0],.60,.414],.065,.016,tint,5);
    }
    // A separate gorget and a hinged faceplate with two luminous slits.
    const lift=.028*sin(t*5)-.09*slam;
    lathe(0,lift,0,[[.698,.259],[.838,.308,ink],[.946,.343,plate],[1.282,.357,dark],[1.426,.236,rim],[1.515,.02,plate]],10,.955);
    flush();
    for(const s of [-1,1]){
      const q=(x,y,z)=>[x*s,y+lift,z];
      face(ink,[q(0,.97,.36),q(.312,1.048,.173),q(.333,1.243,.203),q(0,1.144,.392)]);
      face(tint,[q(.015,1.026,.402),q(.293,1.162,.246),q(.082,1.113,.39)],.054);
      face(gloss,[q(0,1.14,.395),q(.341,1.24,.181),q(.183,1.39,.243),q(0,1.318,.373)],.041);
      tube(q(0,1.156,.4),q(.34,1.24,.191),.021,.032,trim,5);
      tube(q(.262,1.21,.038),q(.493,1.63,.015),.099,.002,trim,5);
      for(let i=0;i<4;i++){
        const x=.072*i;
        tube(q(x,.794+i*.028,.339-.036*i),q(x,1.028+.023*i,.399-.039*i),.027,.029,i?plate:rim,5);
      }
    }
    tube([0,.26,.395],[0,.26,.489],.173,.156,trim,9);
    tube([0,.26,.49],[0,.26,.539],.13,.117,dark,9);
    if(book){
      flush();
      for(const s of [-1,1])for(let i=0;i<3;i++){
        const y=-.218+i*.039;
        face(i?0xffdc8e:dark,[[0,y,.61],[s*.427,y+.105,.531],[s*.423,y+.378,.527],[0,y+.237,.619]]);
      }
      for(let j=0;j<3;j++)for(const s of [-1,1]){
        const y=-.075+j*.05;
        tube([s*.071,y,.651],[s*.333,y+.093,.589],.009,.009,0x583524,4);
      }
      tube([0,.26,.494],[0,.26,.548],.125,.074,tint,6);
    }else{
      tube([0,.263,.539],[0,.263,.576],.11,.095,tint,6);
    }
    flush();
    if(!book&&rise>.72)for(const s of [-1,1]){
      const a=proj([s*.75,.489,.403]),b=proj([0,-.245,.522]);
      FarmSixTableaux.strand(c,a[0],a[1],b[0],b[1],.57+.43*close,t);
    }
    // Fine inlay stays on the moving plates, including during the
    // visor close-up. Draw only as the front becomes visible.
    for(const s of [-1,1]){
      if(rise>.64){
        const pt=(x,y,z)=>proj([x*s,y+lift,z]);
        const cheek=pt(.304,.975,.202);
        path(c,book?'#ffe993':'#9bcbff',[pt(.026,.804,.347),cheek,pt(.32,1.168,.201)],1.3);
        path(c,'#0d0d26',[pt(.04,1.204,.371),pt(.216,1.285,.279),pt(.036,1.358,.307)]);
        path(c,tint,[pt(.018,1.22,.38),pt(.212,1.282,.298)],1.3);
        for(let i=0;i<4;i++){
          const a=.045+.067*i;
          path(c,'#1b152a',[pt(a,.84+i*.023,.38-a*.35),pt(a,.971+.33*a,.393-a*.33)],2.3);
        }
      }
      const [x,y,,k]=proj([.142*s,1.095+lift,.368]);
      glow(c,x,y,k*.197,tint,.5);disk(c,x,y,k*.084,white,k*.007);
    }
  }
  // The tray, hand-held receiver and extreme close-up share a mesh and LCD.
  function pager(c,cam,x,y,z,k,id,alert){
    const {block,tube,proj,flush}=cam;
    const pt=(u,v,w)=>[x+u*k,y+v*k,z+w*k];
    const shell=(u,v,w,a,b,d,color)=>block(...pt(u,v,w),a*k,b*k,d*k,color);
    shell(0,-.019,-.038,.942,.575,.226,0x080e1b);
    shell(0,0,.016,1,.568,.196,0x374053);
    shell(0,.01,.101,.955,.539,.071,0x202838);
    shell(0,.036,.14,.872,.314,.031,0x101420);
    for(let j=0;j<3;j++)shell(.068+.139*j,-.179,.152,.113,.064,.039,0x8192a3);
    for(let j=0;j<6;j++)shell(-.374+.041*j,-.174,.153,.018,.07,.025,ink);
    tube(pt(.379,.237,.131),pt(.379,.237,.179),.027*k,.019*k,alert?white:id==='A'?'#35fcef':'#ff5f37',7);
    flush();
    print(c,cam,pt(-.399,.16,.168),pt(.399,.16,.168),pt(-.399,-.089,.168),198,62,()=>{
      c.fillStyle=alert?'#dcfd84':'#adbea1';c.fillRect(0,0,198,62);
      c.fillStyle='#1c3028';c.font='bold 28px monospace';
      if(id)c.fillText(id+'  ·  0924',99,31,184);
      else{
        c.font='bold 16px monospace';c.fillText('15:30',99,14);
        c.fillRect(169,8,18,10);c.fillRect(187,11,3,4);
        for(let i=0;i<4;i++)c.fillRect(10+5*i,16-i*3,3,4+i*3);
        c.font='bold 26px monospace';c.fillText(alert?'1 NEW PAGE':'17 SEP 2024',99,41,184);
      }
      path(c,'#ffffff29',[[0,0],[112,0],[76,62],[0,62]]);
    });
    const [u,v,,r]=proj(pt(.379,.237,.18));
    glow(c,u,v,r*k*(alert?.21:.08),id==='A'?'#74ffff':'#ff4a2e',.79);
  }
  function freight(c,X,Y,p){
    const t=ease(p,.251,.359),lift=sin(PI*t);
    const cam=camera(c,X,Y,[0,0,0],6.77, .32-.52*t,.487-.37*t,731);
    const {block,flush}=cam;
    block(0,0,-.625,4.01,3.80,.46,0xc67743);
    for(const s of [-1,1]){
      block(2*s,0,-.277,.098,3.8,.525,0xf1c186);
      block(0,1.814*s,-.277,4,.109,.525,0xcf884f);
    }
    flush();
    print(c,cam,[-1.789,-1.147,-.316],[1.72,-1.147,-.316],[-1.789,-1.67,-.316],360,54,()=>{
      c.fillStyle='#f9dca8';c.fillRect(0,0,360,54);c.fillStyle='#241526';
      c.font='900 35px monospace';c.fillText('PAGERS',83,28);
      for(let i=0;i<41;i++)c.fillRect(181+4*i,6,1+(19*i%3),42);
    });
    for(const s of [-1,1]){
      if((s<0&&t===1)||(s>0&&t===0))continue;
      const x=(s<0?-t:1-t)*(5+X/90),y=.292-s*.24*lift,z=1.31*lift;
      block(x,y,z-.164,3.69,2.528,.23,0x283246);flush();
      for(let i=0;i<9;i++)pager(c,cam,x+(i%3-1)*1.207,y+(1-floor(i/3))*.815,z+.08,1.037,s<0?'A':'B',false);
    }
  }
  function receiver(c,X,Y,p){
    const alert=p>.698;
    const cam=camera(c,X,Y,[0,0,0],2.22-.29*ease(p,.674,.735),.52-.64*ease(p,.674,.745),.219,772,
      alert?3*cos(p*452):0,alert?3*sin(p*512):0);
    pager(c,cam,0,0,0,1,null,alert);
  }
  // Four simultaneous locations. Each adult has a shoulder, elbow and hand,
  // then the device stays on the belt as the empty hand drops away.
  function witness(c,X,Y,i,p){
    const shade=[0xe3a176,0xa26745,0xbf805a,0xe7b483][i];
    const cloth=[0x42759b,0x96563e,0x2b827c,0x634575][i];
    const sky=['#e88749','#2d7392','#6e5774','#25284f'][i];
    c.fillStyle=gradient(c,-Y,Y,sky,'#f9b464','#432138', '#14152a');c.fillRect(-X,-Y,2*X,2*Y);
    disk(c,(i%2?1:-1)*201,-176,78,'#fff2b7a1');
    const clip=ease(p,.391+i*.009,.487+i*.008),release=ease(p,.495+i*.007,.539+i*.004);
    const q=ramp(p,.78,.969),fly=q**.77,fall=3.1*q*q;
    const cam=camera(c,X,Y,[0,.12,.06],4.39+.32*clip+.56*fly,
      (i%2?1:-1)*(.389-.265*clip),.068,768);
    const {tube,block,lathe,proj,flush}=cam;
    for(let j=-3;j<=3;j++){
      const h=.36+((j+4)*(i+7)%4)*.53,x=j*1.44;
      block(x,h-2.71,-4.127,1.31,4.2,1.23,0x564453);
      for(let m=0;m<3;m++)for(let n=0;n<3;n++)
        block(x+(m-1)*.337,h-.958-.516*n,-3.481,.178,.293,.036,(n+m+i)%3?0x85615d:0xffb767);
    }
    block(0,-1.84,-1,16,.11,12,0x8b6051);
    if(i===0){
      block(0,-1,-2,13,1,.2,0x318796);
      for(const s of [-1,1])tube([s*1.77,-1.6,-2],[s*1.77,1.25,-2],.052,.058,ink);
    }else if(i===1){
      for(let j=-6;j<=6;j++)block(j*.454,1.64,-1,.456,.53,1.49,j%2?0xd15839:0xffe3aa);
      block(0,-1,-1.66,8,1.35,1,0x824947);
    }else if(i===2){
      for(const s of [-1,1]){
        tube([s*1.72,-2,-1],[s*1.72,1.61,-1],.264,.271,0xb38e74,10);
        block(s*1.72,1.56,-1,.789,.261,.707,0xeabb87);
      }
    }else{
      for(const s of [-1,1]){
        block(1.44*s,.615,-1.59,.148,3,.236,0x373555);
        block(1.44*s,1.26,-1.51,.399,.548,.376,0xffce87);
      }
      block(0,-.67,-1.887,8,.135,.11,0x2c3153);
    }
    flush();
    // Each struck low-poly piece has an independent ballistic arc.
    const sign=i%2?-1:1;
    const axis=(x,y,z,u,v)=>[x+u*fly,y+v*fly-fall,z+fly*.64];
    const torso=axis(0,0,0,-sign*2.22,2.29);
    lathe(...torso,[[-.32,.388],[-.197,.394,ink],[.011,.381,cloth],[.635,.517,cloth],[.76,.292,cloth],[.78,.122,0xf8edd4]],10,.659);
    const head=axis(.039*sign*clip,.798,.061,sign*2.55,3.69),[x,y,z]=head;
    lathe(x,y,z,[[-.136,.127],[.045,.154,shade],[.096,.182,shade],[.29,.252,shade],[.477,.226,shade],[.58,.164,ink],[.619,.042,ink]],9,.916);
    block(x,y+.469,z+.075,.434,.098,.298,0x251c28);
    block(x,y+.236,z+.215,.052,.099,.081,shade);
    block(x,y+.144,z+.187,.115,.022,.027,ink);
    for(const s of [-1,1]){
      block(x+s*.096,y+.327,z+.213,.071,.033,.025,ink);
      if(i===1||i===3)tube([x+s*.153,y+.142,z+.119],[x,y+.048,z+.169],.071,.043,ink);
      const m=s*sign,raise=m===1;
      const grip=[s*(.468-.172*clip+.235*release),.499-.672*clip-.321*release,.538-.111*clip-.286*release];
      const hand=axis(...(raise?grip:[s*.604,-.387,.252]),s*2.91,2.1);
      const elbow=axis(s*(raise?.781:.653),raise?.146:.037,.088,s*1.94,2.93);
      const shoulder=axis(.42*s,.604,0,s*1.78,2.11);
      tube(shoulder,elbow,.176,.129,cloth,8);
      tube(elbow,hand,.127,.076,shade,8);
      tube(hand,[hand[0],hand[1]-.123,hand[2]],.105,.076,shade,7);
      const hip=axis(.19*s,-.28,0,s*1.559,1.08);
      const ankle=axis(.287*s,-1.674,-.056,s*3.716,2.01);
      tube(hip,ankle,.196,.121,0x333852);
      block(...ankle,.298,.166,.478,ink);
    }
    flush();
    const buzz=p>.701&&p<.78?sin(p*624)*.017:0;
    const pos=[sign*(.282-.112*clip)+buzz,.472-.701*clip,.624-.275*clip];
    if(q===0){
      pager(c,cam,...pos,.486-.095*clip,null,p>.70);
      if(release<.817){
        const [a,b,d]=pos;
        for(let j=0;j<3;j++)tube([a+.209*sign,b-.038+j*.044,d+.094],[a+.134*sign,b-.058+j*.042,d+.108],.026,.021,shade,6);
      }
      flush();
    }else{
      const [u,v]=proj(pos);
      glow(c,u,v,163+382*fly,'#ff731b',1-q);glow(c,u,v,67+341*fly,white,1-ease(q,.01,.37));
      for(let j=0;j<24;j++){
        const a=j*2.399+i,r=(2.6+(j%7)*.54)*fly;
        const pt=[r*cos(a),r*sin(a)-fall,.53+fly*cos(a*3)];
        block(...pt,.11,.066,.143,j%2?ink:gold,a+q*6);
        const [xx,yy]=proj(pt);
        path(c,white,[[xx,yy],[xx-.127*(xx-u),yy-.127*(yy-v)]],2);
      }
      flush();
    }
    const tag=['WATERFRONT','MARKET','STATION','ROOFTOP'][i];
    c.fillStyle=gradient(c,Y-128,Y,'#0c0a2000','#0c0a20');c.fillRect(-X,Y-128,X*2,128);
    label(c,tag,0,Y-54,36,2*X-28,white);
  }
  function split(c,X,Y,p){
    // Reserve the title strip before dividing the available height.
    const title=min(126,.14*min(X,Y)*2),half=Y-title*.5;
    const wide=X>1.91*half,x=wide?X/4:X/2,y=wide?half:half/2,k=min(x,y)/320;
    for(let i=0;i<4;i++){
      c.save();c.translate(wide?(i*2-3)*x:i%2?x:-x,title*.5+(wide?0:i>1?y:-y));
      c.beginPath();c.rect(-x+2,-y+2,x*2-4,y*2-4);c.clip();c.scale(k,k);
      witness(c,x/k,y/k,i,p);c.restore();
    }
  }
  return {padlock,journal,citations,portal,harness,freight,receiver,split};
})();
