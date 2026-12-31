/* 평양. All portals use the normal walking engine, including the bridge.
   The private study and the player's detention are fictional scenes. */
'use strict';
window.FarmPyongyang=(()=>{
  const A=FarmPyongyangArt,L=FarmPyongyangLandmarks,R=FarmPyongyangRooms,P=FarmPyongyangPeople;
  const places={
    'pyongyang-square':'평양 · 김일성광장','pyongyang-mansu':'만수대대기념비',
    'pyongyang-palace':'금수산태양궁전','pyongyang-river':'대동강',
    'pyongyang-yalu':'신의주 · 압록강','pyongyang-dmz':'판문점 · 비무장지대',
    'pyongyang-home':'관저 · 서재','pyongyang-hotel':'양각도국제호텔','pyongyang-cell':'구류장'
  };
  const has=id=>Object.hasOwn(places,id);
  const present=day=>day>=20160102&&day<20170613;
  const paper=day=>'yanggakdo-'+day;
  const pair=day=>day>=20120413;
  const font=document.fonts?.load('11px "Ancestral Pyongyang"','평양').catch(()=>{});
  const blue='#16496a',red='#a9263b',green='#215a4b',gold='#efc480';
  function make(id,t){
    const room=id.slice(10),day=FarmDogs.day(t),since=day>=20111230;
    const [w,h,top,base]=({
      square:[400,278,174,265],mansu:[360,255,150,243],river:[380,275,183,264],
      palace:[360,246,141,235],dmz:[336,256,169,246],yalu:[360,268,46,254],
      home:[300,220,83,205],hotel:[300,220,83,205],cell:[300,220,93,202]
    })[room];
    const a=FarmPlacesArt.kit(Object.assign(document.createElement('canvas'),{width:w,height:h}));
    const targets=[],blocks=[],mid=w/2;
    let spawn={x:mid,y:Math.round((base+top)/2)},motion;
    const block=(key,x,y,w,h)=>blocks.push({key,x,y,w,h});
    function look(id,label,x,y,hit,verb=label){
      const [l,u,w,h]=hit;
      targets.push({id,label,verb,x,y,kind:'look',pyongyang:true,hitbox:{x:l,y:u,w,h}});
    }
    function portal(key,label,to,x,y,dir='down',wide=64,arrival,hit){
      const [l,u,w,h]=hit||[x-wide/2,y-24,wide,32];
      targets.push({id:key,kind:'portal',label,verb:'이동',to,x,y,dir,hitbox:{x:l,y:u,w,h},
        arrival:arrival||{x,y:y+(dir==='up'?24:-26),face:dir==='up'?'down':'up'}});
    }
    function road(key,label,to,x,width,c=blue){
      A.sign(a,x,base-4,label,width,c);
      portal(key,label,to,x,base-4,'down',width);
    }
    const square=()=>road('exit','김일성광장','pyongyang-square',mid,82);
    if(room==='square'){
      A.skyline(a,t,162);A.plaza(a,161);
      if(day>=19870828){
        L.hotel(a,81,161,day);A.sign(a,81,177,'류경호텔',67);
        look('ryugyong','류경호텔',81,183,[9,6,142,178]);
      }else A.beds(a,16,159,112);
      L.square(a,261,161,day);A.sign(a,261,177,'김일성광장',80,red);
      look('portraits',pair(day)?'김일성 · 김정일':'김일성',261,183,[153,44,216,140]);
      for(const x of [151,374])A.banner(a,x,165);
      for(const x of [13,116,166,311])A.beds(a,x,166,x===311?53:31);
      road('yalu','압록강','pyongyang-yalu',37,60,green);
      road('mansu','만수대','pyongyang-mansu',105,61,red);
      road('exit','평양 거리','crossroads',177,70);
      road('hotel','양각도호텔','pyongyang-hotel',257,76);
      road('dmz','판문점','pyongyang-dmz',333,61,green);
      A.sign(a,364,209,'대동강',66);
      portal('river','대동강','pyongyang-river',374,213,'right',60,{x:334,y:211},[329,188,70,34]);
      spawn={x:196,y:212,face:'up'};
    }else if(room==='mansu'){
      A.skyline(a,t,133);A.plaza(a,132);
      if(day>=19720415){
        L.mansu(a,mid,139,day);
        look('bronze','만수대대기념비',mid,157,[76,10,208,148]);
        A.sign(a,mid,153,'만수대대기념비',96,red);
      }
      for(const x of [31,65,295,329])A.banner(a,x,143);
      for(const x of [12,260])A.beds(a,x,145,87);
      const flowers=FarmLife.get('mansuFlowers')===day;
      if(flowers)for(let i=0;i<5;i++)a.flowers(123+i*23,161,5);
      square();
      if(day>=19760000)road('palace',day>=20120216?'금수산태양궁전':'금수산','pyongyang-palace',296,112,red);
      road('street','평양 거리','crossroads',63,82);
    }else if(room==='palace'){
      A.skyline(a,t,123);A.plaza(a,124);A.palace(a,mid,129,day);
      look('palace','금수산',mid,148,[30,14,300,126]);
      for(const x of [21,339])A.banner(a,x,132);
      for(const x of [15,233])A.beds(a,x,136,111);
      road('exit','만수대','pyongyang-mansu',mid,68);
      if(since){
        a.box(273,197,77,35,'#803e40','#332a3b',gold);
        for(let i=278;i<349;i+=7)a.r(i,199,2,31,'#442639');
        a.f([[265,199],[281,190],[340,190],[356,199]],'#24494f');
        A.sign(a,312,223,'관저',48,green);
        portal('study','관저','pyongyang-home',311,227,'down',86,{x:288,y:180},[264,187,91,47]);
      }
    }else if(room==='river'){
      motion=A.river(a,t,day);
      if(day>=19820415)look('juche','주체사상탑',300,196,[235,5,138,184]);
      look('jets','대동강 분수',106,196,[0,47,218,142]);
      square();
    }else if(room==='dmz'){
      A.dmz(a,t);
      look('line','군사분계선',mid,176,[0,38,w,132]);
      for(const x of [40,w-40])P.uniform(FarmArt.brush(a.d),x,169,'down',0);
      square();
    }else if(room==='yalu'){
      motion=A.yalu(a,t);
      // Banks open onto a single unobstructed deck. The far end is the
      // only northbound door, so a tap walks the full length of the bridge.
      block('water-west',0,73,mid-23,127);block('water-east',mid+23,73,mid-23,127);
      portal('north','중국 · 장춘','changchun-city',mid,51,'up',92,{x:mid,y:77,face:'down'},[mid-50,12,100,52]);
      look('north-bank','압록강 철교',mid,78,[mid-24,74,48,22]);
      look('amnok','압록강',80,221,[42,191,78,31]);
      portal('exit','평양','pyongyang-square',mid,245,'down',78,{x:mid,y:213,face:'up'});
      spawn={x:mid,y:213,face:'up'};
    }else if(room==='home'){
      R.home(a,day);
      if(since){
        P.chair(a);
        look('desk','김정은',150,123,[109,55,82,67],'말걸기');
      }
      block('desk',112,83,77,34);block('piano',210,100,61,56);block('vinyl',16,87,32,36);
      look('books','책장',58,88,[22,10,68,69]);
      look('piano','피아노',240,161,[208,94,65,65]);
      look('record','축음기',32,129,[14,73,36,52]);
      portal('exit','금수산','pyongyang-palace',150,201);
    }else if(room==='hotel'){
      const taken=FarmLife.get('pyongyangPoster')===paper(day);
      R.hotel(a,day,taken);
      block('left-cart',14,111,25,33);block('right-cart',261,111,25,33);
      look(taken?'wall':'poster',taken?'빈 벽':'선전물',150,87,[119,8,62,67]);
      look('view','창밖 풍경',69,87,[15,10,96,64]);
      look('island','양각도',230,87,[189,10,96,64]);
      portal('exit','김일성광장','pyongyang-square',150,201);
    }else if(room==='cell'){
      P.cell(a,present(day));
      for(const x of [25,208])block('bed'+x,x,94,67,13);
      if(present(day))look('otto','오토 웜비어',64,114,[23,58,73,55]);
      portal('exit','석방','pyongyang-hotel',150,194);
      spawn={x:150,y:141};
    }
    const outdoors=!['home','hotel','cell'].includes(room);
    if(t.night&&outdoors)a.r(0,0,w,h,'#19274433');
    // On a cold offline first visit, replace any platform fallback glyphs
    // as soon as the bundled face is ready.
    let backdrop=a.d.canvas;
    if(font&&!document.fonts.check('11px "Ancestral Pyongyang"','평양'))
      font.then(()=>{if(document.fonts.check('11px "Ancestral Pyongyang"','평양'))backdrop=make(id,t).background;});
    return {name:places[id],w,h,spawn,blocks,targets,spots:{},seats:[],
      bounds:{x:12,y:top,w:w-24,h:base-top},background:a.d.canvas,
      paint(d,p,clock){d.drawImage(backdrop,0,0);motion?.(p,clock);}};
  }
  function page(title,words,actions=[],art){
    const {show,canvas,text}=FarmPage;
    const root=show(title,(art?canvas(218,164,title):'')+text(words),[...actions,['돌아가기',closeModal,'leave']],'pyongyang');
    if(art){
      const a=FarmPlacesArt.kit(root.querySelector('canvas'));
      a.horizon(150,false);A.plaza(a,150);art(a);
    }
    return root;
  }
  // Match real sign syllables, with an example in sight and no timer.
  function read(word){
    const syllables=[...word];
    let at=0;
    const root=page('글자 맞추기',word,[],null);
    const prompt=root.querySelector('p');
    prompt.className='pyongyang-reading';
    const keys=document.createElement('div');
    keys.className='pyongyang-letters';
    root.querySelector('.life-actions').before(keys);
    const result=document.createElement('p');
    result.setAttribute('aria-live','polite');keys.after(result);
    const refresh=()=>{
      prompt.textContent=syllables.map((c,i)=>i===at?'〔'+c+'〕':c).join(' ');
      result.textContent=at===syllables.length?'잘했습니다!  '+word:'같은 글자를 누르세요.';
      keys.replaceChildren();
      if(at===syllables.length)return;
      const choices=[...new Set([syllables[at],...syllables,'강','평','양'])].slice(0,3);
      const cut=(at+word.length+1)%choices.length;
      for(const ch of [...choices.slice(cut),...choices.slice(0,cut)]){
        const b=document.createElement('button');
        b.type='button';b.className='life-option';b.textContent=ch;
        b.onclick=()=>{
          if(ch===syllables[at]){at++;refresh();}
          else result.textContent='다시 보세요.  〔'+syllables[at]+'〕';
        };
        keys.append(b);
      }
    };
    refresh();
  }
  const learn=word=>['글자 맞추기 · '+word,()=>read(word),'read'];
  function use(o,t){
    const day=FarmDogs.day(t);
    switch(o.id){
      case 'party-guide':{
        const words={
          'pyongyang-cell':'조금만 기다리십시오. 곧 문이 열립니다.',
          'pyongyang-hotel':'복도에 걸린 선전물에는 손대지 마십시오.',
          'pyongyang-dmz':'여기까지만 가실 수 있습니다.',
          'pyongyang-yalu':'다리를 건너시면 중국입니다. 저는 여기까지 동행합니다.',
          'pyongyang-mansu':'꽃다발은 동상 앞에 놓으십시오.',
          'pyongyang-home':'서재에서는 목소리를 낮춰 주십시오.',
          'pyongyang-square':'동쪽으로 가면 대동강이 보입니다. 만수대에 가시려면 붉은 표지판을 따라가십시오.'
        };
        return page('조선로동당 안내원',words[FarmGame.inspect().area]||'평양에 오신 것을 환영합니다. 저와 함께 가시지요.',[learn('평양')]);
      }
      case 'ryugyong':return page('류경호텔','층수는 105층. 입구에 다가가 보니 문은 잠겨 있다. 오늘 묵을 곳은 양각도국제호텔이다.',[learn('류경호텔')],a=>L.hotel(a,109,159,day));
      case 'portraits':return page('김일성광장',pair(day)?'광장 위로 김일성과 김정일의 초상화가 나란히 걸려 있다. 강 건너편에 주체사상탑이 보인다.':'광장 위에 김일성의 초상화가 걸려 있다.',[learn('김일성광장')],a=>L.square(a,109,150,day));
      case 'bronze':return page('만수대대기념비',(pair(day)?'김일성과 김정일의 동상 뒤로':'김일성의 동상 뒤로')+' 백두산의 설경이 펼쳐진다.',[
        FarmLife.get('mansuFlowers')!==day&&['꽃다발 놓기',()=>{
          FarmLife.set('mansuFlowers',day);FarmGame.visitPlace('pyongyang-mansu','bronze');
        },'flowers'],learn('만수대')],a=>L.mansu(a,109,151,day));
      case 'palace':return page(day>=20120216?'금수산태양궁전':'금수산',day>=20120216?'김일성과 김정일의 시신이 안치된 곳이다. 오른쪽 담장 너머로 작은 대문이 보인다.':'뜰을 따라 돌계단이 길게 이어져 있다.',[learn('금수산')]);
      case 'juche':return page('주체사상탑','로동자는 마치, 농민은 낫, 지식인은 붓을 들어 올렸다. 탑 꼭대기의 붉은 불길이 강물에 비친다.',[learn('주체사상탑')],a=>L.juche(a,109,162,day));
      case 'jets':return page('대동강','분수가 솟구칠 때마다 물안개 사이로 건너편 광장이 사라졌다가 다시 나타난다.',[learn('대동강')]);
      case 'line':return page('판문점 · 비무장지대','여기가 군사분계선입니다. 남쪽으로는 갈 수 없습니다.',[learn('판문점')]);
      case 'north-bank':case 'amnok':return page('압록강','다리 북쪽은 중국이다. 장춘으로 가려면 다리 끝의 표지판을 누르자.',[learn('압록강')]);
      case 'desk':return page('김정은','“여기서는 조용히 합시다. 그리고 저기 왼쪽 책꽂이는 그냥 두시오.”');
      case 'books':return day<20130613?page('책장','두꺼운 악보들이 빽빽이 꽂혀 있다.'):
        page('보라색 손콤퓨터','악보 두 권 사이에 숨겨져 있다. 화면에 보라색 집이 뜬다.\n“김정은 님, 오늘도 방탄소년단과 함께!”',[
          ['방탄소년단의 집 열기',()=>{closeModal();ABCHouse.open('btsHouse');},'secret-house']]);
      case 'piano':return page('피아노','악보 한 권이 빠져 있다. 표지와 같은 색의 쪽지가 건반 틈에 끼여 있다. “왼쪽 두번째 칸.”');
      case 'record':return page('축음기','관현악이라고 쓴 봉투 안에 작은 보라색 봉투가 하나 더 들어 있다.');
      case 'view':return page('양각도국제호텔','강물이 섬의 양쪽으로 갈라진다. 멀리 보이는 세모난 건물이 류경호텔이다.',[learn('양각도')]);
      case 'island':return page('양각도','창문을 조금 열어 보니 강바람에 복도의 선전물이 살짝 들린다.');
      case 'poster':return page('더 높이!','선전물 한쪽 귀퉁이가 벽에서 떨어져 있다. 안내원이 이쪽을 보고 있다.',[
        ['선전물 훔치기',()=>{
          if(FarmGame.inspect().area!=='pyongyang-hotel'||FarmDogs.day()!==day)return closeModal();
          FarmLife.set('pyongyangPoster',paper(day));FarmGame.visitPlace('pyongyang-cell');
        },'take-poster']]);
      case 'wall':return page('빈 벽','선전물이 있던 자리만 네모나게 색이 밝다.');
      case 'otto':if(present(day))return page('오토 웜비어','미국에서 온 대학생 오토 웜비어. 2016년 1월 2일에 억류되여 2017년 6월 13일에 석방되였다.');
    }
  }
  return {has,make,use,locals:()=>[]};
})();
