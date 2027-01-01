/* Cutie Sort. An independent room so that returning to the alphabet, Twins or
   Build restores the exact activity that was open before the first tap. */
'use strict';
window.ABCCats=(()=>{
  const E=ABCCatEngine,A=ABCCatArt;
  const icons={
    back:'M14 5 7 12l7 7M7 12h14',
    album:'M6 4h14v16H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM4 17h16M9 8l3 2 3-2v4q-3 4-6 0Z',
    settings:'M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.2 2.2m8.4 8.4 2.2 2.2M5.6 18.4l2.2-2.2m8.4-8.4 2.2-2.2M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0M12 12h.1',
    undo:'M9 5 3 11l6 6M4 11h11a6 6 0 0 1 6 6v2',
    hint:'M9 17c0-3-4-3-4-8a7 7 0 0 1 14 0c0 5-4 5-4 8zM10 21h4M12 17v-6l-2-2m2 2 2-2',
    extra:'M2 17h20v3H2zM12 3v10M7 8h10',
    restart:'M4 4v6h6M4 10a8.5 8.5 0 1 1 .8 6',
    close:'M5 5l14 14M19 5 5 19',
    next:'M5 12h14m-7-7 7 7-7 7'
  };
  const svg=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
  const paw='<svg class="cs-paw" viewBox="0 0 57 75" aria-hidden="true"><path fill="#fffae1" stroke="#743d29" stroke-width="3" d="M11 35C-2 22 6 11 14 13Q21-5 30 11Q47 2 46 22Q53 49 49 65Q35 72 17 68Z"/><path fill="#ffaf6e" d="M15 48Q33 51 17 64ZM46 29Q30 32 48 44Z"/></svg>';
  // A single soft chirp on the last basket. Decode only after a touch.
  let active,audio,chirp;
  const sprites=new WeakMap();
  function kittenImage(pixel,k,blink,dressed){
    const art=A.sprite(pixel,k,blink,dressed);
    if(!sprites.has(art))sprites.set(art,art.toDataURL());
    return sprites.get(art);
  }
  function purr(){
    return audio.decodeAudioData(Uint8Array.from(atob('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'),c=>c.charCodeAt(0)).buffer).catch(()=>null);
  }
  function note(kind,k=0){
    try{
      audio??=new AudioContext();
      if(audio.state!=='running')audio.resume().catch(()=>{});
      chirp??=purr();
      if(kind==='win')chirp.then(buffer=>{
        if(!active||!buffer)return;
        const src=audio.createBufferSource(),gain=audio.createGain();
        gain.gain.value=.29;src.buffer=buffer;src.connect(gain);gain.connect(audio.destination);
        src.start(audio.currentTime+.32);
      }).catch(()=>{});
      const tones=kind==='home'?[523,659,784,1046]:kind==='win'?[523,659,784,1046,1318]:kind==='pick'?[480]:[610+20*k,840+20*k];
      for(const [i,f] of tones.entries()){
        const n=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.066;
        n.frequency.setValueAtTime(f*.85,t);n.frequency.exponentialRampToValueAtTime(f,t+.044);
        g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.055,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.23);
        n.connect(g);g.connect(audio.destination);n.start(t);n.stop(t+.24);
      }
    }catch{/* A muted WebView can still play. */}
  }
  // One clock for the perches and the baskets. All distances are measured in
  // visible cat widths, including in landscape where rows limit sprite size.
  const liftTime=135,liftGap=48,hopGap=100,hopTime=710;
  const rowLift=600,homeLaunch=1430,homeGap=200,homeTime=630;
  const unit=x=>Math.min(1,Math.max(0,x));
  const ease=x=>1-(1-unit(x))**2;
  const smooth=x=>{const t=unit(x);return t*t*(3-2*t);};
  const mix=(a,b,t)=>a+(b-a)*t;
  function painter(canvas,prefs,dressed){
    const c=canvas.getContext('2d');
    function resize(){
      const scale=Math.min(prefs.pixel?devicePixelRatio:2,2,2048/Math.max(canvas.clientWidth,canvas.clientHeight));
      canvas.width=Math.round(canvas.clientWidth*scale);canvas.height=Math.round(canvas.clientHeight*scale);
      c.scale(scale,scale);c.imageSmoothingEnabled=!prefs.pixel;
      if(!prefs.pixel)c.imageSmoothingQuality='medium';
    }
    function clear(){
      c.save();c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);c.restore();
    }
    function star(x,y,size,angle,bright=false){
      c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
      c.fillStyle=bright?'#fffcdd':'#fff56b';
      c.beginPath();c.moveTo(0,-1);
      for(let i=0;i<4;i++){c.quadraticCurveTo(.22,-.22,1,0);c.rotate(Math.PI/2);}
      c.closePath();c.fill();c.restore();
    }
    function burst({x,y,w},age,seed){
      if(age<0||age>820)return;
      for(let j=0;j<4;j++){
        const t=unit((age-j*57)/640),q=seed*9+j*2.4;
        const r=Math.sin(Math.PI*t);
        if(r>0)star(x+Math.cos(q)*w*(.2+t*.5),y+w*(.49+t*(1.5+.35*Math.sin(q))),
          w*(.105+.09*Math.cos(q)**2)*r,q+t*1.4,j===2);
      }
    }
    function draw(k,x,y,w,{air=0,pose=0,dir=1,angle=0,blink=false,outline=false,squash=0}={}){
      const h=prefs.pixel?26/24:27/24;
      c.save();c.translate(x,y+w*.46);c.rotate(angle);c.scale(w,w);c.translate(0,-.46);
      if(air>0){
        c.save();c.scale(dir,1);
        const sprite=A.airborne(prefs.pixel,k,blink,pose,outline,dressed());
        // The body unfolds under a full-size head, even on a quick tap.
        const cut=Math.round(sprite.height*22/52);
        if(air===1)c.drawImage(sprite,-.75,-1/12,1.5,52/24);
        else{
          c.drawImage(sprite,0,0,sprite.width,cut,-.75,-1/12,1.5,22/24);
          c.drawImage(sprite,0,cut,sprite.width,sprite.height-cut,-.75,21/24,1.5,mix(.32,30/24,air));
        }
        c.restore();
      }else{
        c.drawImage(A.sprite(prefs.pixel,k,blink,dressed()),-.5-squash*.28,h*squash,1+squash*.56,h*(1-squash));
      }
      c.restore();
      if(prefs.marks){
        const r=w*.22;
        c.fillStyle='#452933';c.fillRect(x-r,y+w*(h+air*.42)-2*r,2*r,2*r);
        c.fillStyle='#fff9cd';c.textAlign='center';c.font='bold '+(r*1.7)+'px system-ui';
        c.fillText(A.labels[k],x,y+w*(h+air*.42)-r*.4);
      }
    }
    function hover(k,seat,age,index){
      const {x,y,w}=seat;
      if(age<=0){draw(k,x,y,w);return;}
      const rise=ease(age/liftTime),phase=age*.006+index*.7;
      const height=(1.48+.065*Math.sin(phase))*rise*seat.room;
      draw(k,x,y-w*height,w,{air:rise,outline:true,angle:.035*Math.sin(phase),blink:(age+index*367)%2700>2540});
    }
    function hop(k,from,to,t){
      const side=Math.sign(to.x-from.x)||1;
      // Cover most of the gap early. The paws swing out at the crest,
      // then come down over the seat before the little landing bounce.
      const u=ease(t/430),w=mix(from.w,to.w,u),x=mix(from.x,to.x,u);
      if(t<580){
        const v=t<105?ease(t/105):1-((t-105)/475)**1.46;
        const h=1.48*(1-smooth((t-130)/450))+.69*v;
        const fall=smooth(t/580);
        const y=mix(from.y-h*from.w*from.room,to.y-h*to.w*to.room,fall);
        draw(k,x,y,w,{air:1-smooth((t-447)/135),dir:-side,pose:t<48||t>430?0:t<99||t>348?1:2,
          angle:side*.16*Math.sin(t*Math.PI/490),blink:t>232&&t<340});
      }else{
        const u=unit((t-580)/130);
        draw(k,to.x,to.y,to.w,{squash:.34*Math.sin(u*Math.PI*2)*(1-u),blink:u<.5});
      }
    }
    function home(k,seat,goal,t){
      const u=unit(t/homeTime),side=Math.sign(goal.x-seat.x)||1;
      const sway=Math.sin(u*Math.PI);
      const x=mix(seat.x,goal.x,ease(u)) + side*seat.w*.55*sway;
      const y=mix(seat.y-1.48*seat.w*seat.room,Math.max(5,goal.y-seat.w*.48),smooth(u));
      draw(k,x,y,seat.w*(1-.3*smooth((u-.91)/.09)),{
        air:1,dir:-side,pose:u<.42?1:0,angle:side*.23*Math.sin(2*Math.PI*u),blink:u>.28&&u<.65
      });
    }
    function glint(goal,t){
      if(t<0||t>510)return;
      const u=t/510,{x,y,w}=goal;
      const glow=c.createRadialGradient(x,y,0,x,y,w*.95);
      glow.addColorStop(0,'#fffbd9bf');glow.addColorStop(1,'#ffbb2800');
      c.save();c.globalAlpha=1-u;c.fillStyle=glow;c.fillRect(x-w,y-w,w*2,w*2);c.restore();
      for(let i=0;i<9;i++){
        const angle=i*2*Math.PI/9+.38*u;
        const r=w*(.19+ease(u)*(.46+.12*Math.sin(i*6.7)));
        star(x+r*Math.cos(angle),y+r*Math.sin(angle),w*.13*Math.sin(Math.PI*u),angle,i%2===0);
      }
    }
    return {resize,clear,draw,hover,hop,burst,home,glint};
  }
  // The level is authoritative, including for boards saved before the album.
  // The first three friends arrive together. From #15 on, one every five levels.
  const regular=[
    'Mocha','Cheese','Blueberry','Cherry','Purple Potato','Matcha','Red Bean','Icecream','Truffle','Persimmon','Mint','Peach',
    'Purr','Lemon','Garfield','Lilith','Taro','Toast','Sakura','Teddy','Doc','Flora','Eggshell','Mary','Navy','Cocoa','Eggplant',
    'Honey','Lavender','Mojito','Mochi','Basil','Caramel','Pebble','Saffron','Peanut','Comet','Ginger',
    'Biscuit','Poppy','Mooncake','Plum','Lime','Nutmeg','Skipper','Dumpling','Buttercup','Sage',
    'Cashew','Boba','Toffee','Juniper','Jasmine','Coconut','Sorbet','Waffle','Pumpkin','Pudding',
    'Pomelo','Noodle','Sprout','Cinnamon','Marble','Oreo','Velvet','Snowball','Silk','Cricket',
    'Fig','Chestnut','Milky','Bamboo','Dewdrop','Nimbus','Sesame','Hazel','Chai','Papaya',
    'Pickle','Clementine','Fudge','Olive','Tangerine','Lotus','Pepper','Miso','Cloverleaf','Apricot',
    'Beanie','Mango','Wonton','Caper','Kiwi','Taffy','Pistachio','Grape','Kumquat','Udon',
    'Yuzu','Fennel','Parfait','Lychee','Crumble','Jelly','Pancake','Pesto','Bonbon','Snowpea',
    'Dandelion','Pearl','Echo','Domino','Pinecone','Robin','Opal','Button','Puff','Sprinkle',
    'Doodle','Tulip','Socks','Mittens','Gumdrop','Blossom','Starfruit','Marmalade','Acorn','Ripple',
    'Cloudlet','Pétale','Raisin','Coco Puff','Meringue','Wisp','Spark','Shimmer','Tinsel','Stardust',
    'Saturn','Vega','Polaris','Solstice','Eclipse','Orion','Aurora','Moonbeam'
  ];
  const limited=['Flurry','Cupid','Clover','Drizzle','Daisy','Berry','Sunny','Sunflower','Apple','Hex','Maple','Jingle'];
  const arrives=i=>i<=14?Math.max(1,i-2):16+(i-15)*5;
  const shadow='<svg class="cs-silhouette" viewBox="0 0 100 100" aria-hidden="true">'+
    '<path d="M23 33Q18 3 29 11L40 18Q50 15 60 18L71 11Q82 3 77 33Q91 52 68 59Q95 105 50 92Q5 105 32 59Q9 52 23 33"/></svg>';
  const picture=(id,paths)=>'<svg aria-hidden="true" class="cs-icon cs-'+id+'" viewBox="0 0 64 64"><g stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">'+paths+'</g></svg>';
  const charms={
    fish:'<path fill="#ffbe18" stroke="#b7670f" d="M5 33Q18 6 44 24Q61 7 57 29L55 34Q63 57 44 43Q18 61 5 33Z"/><path d="M24 21Q35 32 24 45M35 26Q41 32 35 38" fill="none" stroke="#e68b12"/><circle cx="16" cy="30" r="3" fill="#904527"/><path stroke="#fff796" d="M17 23Q22 20 26 20"/>',
    undo:'<path fill="#ff9c16" stroke="#76331e" d="M7 24L23 8V17C65 9 67 62 26 55Q19 51 25 45C50 48 52 24 23 30V39Z"/><path stroke="#ffdc68" fill="none" d="M13 24L20 17M28 20Q42 17 49 26"/>',
    shuffle:'<path fill="#90d93d" d="M8 39Q4 14 35 14V6L55 21L35 34V26Q17 24 8 39Z" stroke="#244618"/><path fill="#ffdc36" d="M56 25Q60 50 29 50V58L9 43L29 30V38Q47 40 56 25Z" stroke="#7b4313"/>',
    extra:'<g stroke="#632693"><ellipse fill="#9c37f4" cx="26" cy="49" rx="20" ry="7"/><path fill="#fff2d8" d="M11 15H41V47Q26 54 11 47Z"/><path stroke="#dda1b7" fill="none" d="M14 24Q26 29 38 24M14 31Q26 36 38 31M14 38Q26 43 38 38"/><ellipse fill="#d571fa" cx="26" cy="14" rx="20" ry="8"/><ellipse fill="#842bc2" cx="26" cy="14" rx="8" ry="3"/></g><path d="M46 31H54V40H62V48H54V57H46V48H38V40H46Z" fill="#ffcc2a" stroke="#872d23"/>',
    hint:'<path d="M24 45C24 36 13 35 13 22C13 -1 51 -1 51 22C51 35 40 36 40 45Z" fill="#fff46c" stroke="#ac620a"/><path d="M32 44V30L25 23M32 30L39 23" stroke="#ff9f12" fill="none"/><path d="M24 46H40V54L36 58H28L24 54Z" fill="#91d9f7" stroke="#426694"/>'
  };
  const medal=name=>picture(name,charms[name]);
  const chair='<svg class="cs-seat" viewBox="0 0 90 80" aria-hidden="true"><g stroke-linejoin="round" stroke-width="2">'+
    '<path fill="#ecab53" stroke="#995029" d="M12 58H78L74 75H68L63 64H27L22 75H16Z"/>'+
    '<path fill="#225386" stroke="#9c5222" d="M15 51L7 22Q8 17 21 14Q45 -8 69 14Q82 17 83 22L75 51Z"/>'+
    '<path fill="#18396a" stroke="#ffcd71" stroke-width="4" d="M16 50L10 23L24 17Q45 -4 66 17L80 23L74 50Z"/>'+
    '<path d="M22 22Q45 4 68 22L63 48H27Z" fill="#234b82" stroke="#214572"/>'+
    '<ellipse cx="45" cy="52" rx="35" ry="13" fill="#3673af" stroke="#9ac4ed"/>'+
    '<path fill="#f9be5a" stroke="#a5642c" d="M5 44Q-1 37 11 35L23 41Q25 44 19 47L20 54Q45 63 70 54L71 47Q65 44 67 41L79 35Q91 37 85 44L81 61Q45 77 9 61Z"/>'+
    '<path fill="#173761" stroke="#ffe398" d="M8 45L15 47L17 57Q45 67 73 57L75 47L82 45L79 60Q45 73 11 60Z"/></g></svg>';
  const rules='Tap a group, then a match or an empty perch. A chair takes just one cat. Six matching cats fall asleep and keep their perch. Uncover gifts from the end.';
  const earning='Win 50 fish, plus 10 each time a crowned color falls asleep. You can finish any color first. Boosts last for this level.';
  const offers={
    extra:['Add Perch','Add a full row of six empty slots.',1000,E.add],
    unlock:['Unlock perch','Open this empty perch for six cats.',250,E.unlock],
    seat:['Unlock chair','Make room for one more cat.',150,E.seat],
    undo:['Undo','Take back your last move.',25,E.undo],
    shuffle:['Shuffle','Mix the awake cats. Sleeping cats stay put.',100,E.shuffle]
  };

  const languages={
    'Music':'音乐','Haptics':'触感','Home':'主页','Fish':'小鱼','Chair':'座椅','Sleeping':'睡着了','Unlock':'解锁',
    'Unlock perch':'解锁猫架','Unlock chair':'解锁座椅','Shuffle':'打乱','Add Perch':'增加猫架',
    'Add a full row of six empty slots.':'增加一排六个空位。','Open this empty perch for six cats.':'解锁可坐六只猫的空架子。',
    'Make room for one more cat.':'让另一只小猫坐下。','Take back your last move.':'撤回上一步。','Mix the awake cats. Sleeping cats stay put.':'只打乱醒着的小猫。',
    'Win levels to earn more fish.':'过关可以获得更多小鱼。','Try Undo or Shuffle':'试试撤回或打乱','Try another move':'再试一次',
    'Move the group or seat one cat':'移动整组，或让一只小猫坐下','Six nap here. A chair holds one cat.':'六只同色小猫在架上睡觉。座椅能坐一只。',
    'Some colors fill two rows':'有的颜色能排满两行',
    [rules]:'点一组猫，再点同色或空猫架。座椅只能坐一只。六只同色小猫会留在猫架上睡觉。移走前排小猫就能打开礼物。',
    [earning]:'过关得50条小鱼。每次集齐一排戴皇冠的颜色再得10条。顺序不限。道具仅限本关使用。',
    'Album':'相册','Regular':'常规','Limited':'限定','Progress':'进度','Unlock at':'解锁关卡','Collected!':'已收集！','Win a level this month':'本月过一关即可获得',
    'Back':'返回','Cutie Sort':'小猫分类','Back to ABC House':'返回 ABC 小屋','Settings':'设置','Pixel':'像素','Soft':'柔和',
    'Show style switch':'显示画风开关','Sound':'音效','Color labels':'颜色标记','English':'中文','Close':'关闭',
    'Level':'第','moves':'步','Move':'移动','Undo':'撤回','Hint':'提示','Perch':'加一层','Restart':'重来',
    'Tap a cat perch':'请选择一个猫架','Now tap the other red cats':'再点另一排红猫','Make a row of six':'六只同色小猫排成一排',
    'Tap the marked perch':'点击标记的猫架','Choose a matching color or an empty perch':'移到同色或空猫架',
    'Tap a group of cats':'点一组小猫','Try another perch':'换一个猫架试试','Undo or add a perch':'撤回或加一层','Undo to find another path':'撤回一步再试试',
    'Hidden cats wake up as you move':'移走前排小猫后，隐藏的小猫会出现','All home!':'全都回家啦！',
    'Next level':'下一关','tickets':'张票','Start again?':'重新开始？','Keep playing':'继续游戏',
    'Room':'房间','Garden':'花园','Blossom':'春花','Lagoon':'湖畔','Harvest':'丰收','Snow':'初雪',
    'Unlock at level':'解锁关卡','How to play':'玩法','Tap a perch, then a matching color or an empty perch. Six of one color go home.':'先点猫架，再点同色或空猫架。六只同色小猫排满一行就能回家。'
  };
  const korean={
    'Music':'음악','Haptics':'진동','Home':'홈','Fish':'물고기','Chair':'의자','Sleeping':'자는 중','Unlock':'열기',
    'Unlock perch':'선반 열기','Unlock chair':'의자 열기','Shuffle':'섞기','Add Perch':'선반 추가',
    'Add a full row of six empty slots.':'빈자리 여섯 칸을 더해요.','Open this empty perch for six cats.':'고양이 여섯 마리가 앉을 선반을 열어요.',
    'Make room for one more cat.':'한 마리가 앉을 자리를 만들어요.','Take back your last move.':'마지막 이동을 취소해요.','Mix the awake cats. Sleeping cats stay put.':'깨어 있는 고양이만 섞어요.',
    'Win levels to earn more fish.':'단계를 완료하고 물고기를 모아요.','Try Undo or Shuffle':'되돌리거나 섞어 보세요','Try another move':'다시 해 보세요',
    'Move the group or seat one cat':'함께 옮기거나 한 마리만 앉혀요','Six nap here. A chair holds one cat.':'여섯 마리씩 자요. 의자엔 한 마리만 앉아요.',
    'Some colors fill two rows':'두 줄을 채우는 색도 있어요',
    [rules]:'고양이를 누르고 같은 색이나 빈 선반을 눌러요. 의자에는 한 마리만 앉아요. 같은 색 여섯 마리는 그 자리에 잠들어요. 앞쪽 고양이를 옮기면 선물이 열려요.',
    [earning]:'단계를 깨면 물고기 50마리, 왕관 색을 모을 때마다 10마리를 더 받아요. 순서는 자유예요. 아이템은 이 단계에서만 쓸 수 있어요.',
    'Album':'앨범','Regular':'일반','Limited':'한정','Progress':'수집','Unlock at':'열리는 단계','Collected!':'수집 완료!','Win a level this month':'이번 달에 한 단계 깨기',
    'Back':'뒤로','Cutie Sort':'고양이 모으기','Back to BTS House':'BTS 하우스로 돌아가기','Settings':'설정','Pixel':'픽셀','Soft':'부드럽게',
    'Show style switch':'그림 전환 버튼 보기','Sound':'소리','Color labels':'색깔 표시','English':'한국어','Close':'닫기',
    'moves':'번 이동','Move':'옮기기','Undo':'되돌리기','Hint':'힌트','Perch':'선반 추가','Restart':'다시 시작',
    'Tap a cat perch':'선반을 눌러요','Now tap the other red cats':'다른 빨간 고양이를 눌러요','Make a row of six':'여섯 마리를 모아요',
    'Tap the marked perch':'표시된 선반을 눌러요','Choose a matching color or an empty perch':'같은 색이나 빈 선반을 골라요',
    'Tap a group of cats':'고양이를 눌러요','Try another perch':'다른 선반을 골라요','Undo or add a perch':'되돌리거나 선반을 추가해요',
    'Undo to find another path':'되돌려서 다른 길을 찾아요','Hidden cats wake up as you move':'옮기면 숨은 고양이가 깨어나요',
    'All home!':'모두 집에 왔어요!','Next level':'다음 단계','tickets':'장','Start again?':'다시 할까요?','Keep playing':'계속하기',
    'Room':'방','Garden':'정원','Blossom':'꽃','Lagoon':'호수','Harvest':'가을','Snow':'눈','How to play':'놀이 방법',
    'Tap a perch, then a matching color or an empty perch. Six of one color go home.':'선반을 누르고 같은 색이나 빈 선반을 눌러요. 같은 색 여섯 마리가 모이면 집에 가요.'
  };
  const rooms=['Garden','Blossom','Lagoon','Harvest','Snow'],unlock=[1,4,10,20,35];
  function open(dialog,book,save){
    if(active)return;
    const old=book.kittens||{},bts=ABCHouse.bts();
    const band=bts?A.lineup(A.names):null;
    const coatName=k=>band?.[k]?A.names[k]+' '+band[k].label:A.names[k];
    const start=old.board?E.restore(old.board):E.create(ABCHouse.age()===4?2:1);
    let s=start,selected=null,guide=null,feedback='',screen='',focus=null;
    const dressed=()=>s.advanced&&!bts;
    const houseMusic=bts&&ABCHouse.music();
    const prefs={music:houseMusic?houseMusic.on():old.music===true,haptics:old.haptics===true,pixel:old.pixel!==false,switch:old.switch!==false,sound:old.sound!==false,
      marks:old.marks===true,zh:old.zh===true,room:rooms[old.room]?Number(old.room):0};
    // Keep the original preference key in ABC saves. BTS has a separate book.
    const t=str=>prefs.zh&&(bts?korean:languages)[str]||str;
    const level=n=>prefs.zh?(bts?n+'단계':'第 '+n+' 关'):'Level '+n;
    // Credit earlier wins once. A restart keeps purchases and spent boosts.
    const natural=(n,fallback)=>Number.isSafeInteger(n)&&n>=0?n:fallback;
    let fish=natural(old.fish,Math.min(99999,(s.level-1+Number(s.won))*50)),
        undos=Math.min(3,natural(old.undos,3)),shuffles=Math.min(1,natural(old.shuffles,1));
    const persist=()=>{book.kittens={...prefs,seasons,fish,undos,shuffles,board:E.save(s)};save();};
    const slots=()=>s.rows.map((_,i)=>i).concat(s.chairs.map((_,i)=>20+i));
    const rowAt=i=>E.stack(s,i)||[];
    const vibrate=()=>{
      if(!prefs.haptics)return;
      try{
        if(window.AncestralNative?.catHaptic)window.AncestralNative.catHaptic();
        else navigator.vibrate?.(15);
      }catch{/* Device feedback is optional. */}
    };
    // A quiet, locally synthesized music box, independent of tap sounds.
    let timer=0,beat=0,bus;
    function music(){
      if(houseMusic||!prefs.music||document.hidden||!root.isConnected){
        clearInterval(timer);timer=0;
        if(bus){bus.disconnect();bus=null;}
        return;
      }
      if(timer)return;
      try{
        audio??=new AudioContext();
        if(audio.state!=='running')audio.resume().catch(()=>{});
        bus=audio.createGain();bus.gain.value=.035;bus.connect(audio.destination);
        const melody=[72,76,79,0,81,79,76,74,72,0,67,72,74,76,74,0,
          69,72,76,0,79,76,74,72,67,0,69,74,72,0,0,0];
        const play=m=>{
          const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
          o.frequency.value=440*2**((m-69)/12);
          g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.86,t+.025);
          g.gain.exponentialRampToValueAtTime(.001,t+1.2);
          o.connect(g);g.connect(bus);o.start(t);o.stop(t+1.22);
        };
        function tick(){
          if(!bus)return;
          if(beat%4===0)play([48,53,48,55,45,53,55,48][beat/4]);
          if(melody[beat])play(melody[beat]);
          beat=(beat+1)%melody.length;
        }
        tick();timer=setInterval(tick,395);
      }catch{/* A muted WebView can still play. */}
    }
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const root=document.createElement('div');root.id='abc-cats';root.dataset.game='cats';
    if(bts)root.dataset.band='bts';
    root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
    root.innerHTML='<canvas class="cs-wall" aria-hidden="true"></canvas><div class="cs-main">'+
      '<div class="cs-tools"></div><div class="cs-attic"></div><div class="cs-level"></div>'+
      '<div class="cs-shelves"></div><div class="cs-chairs"></div><div class="cs-prompt" role="status"></div><div class="cs-actions"></div></div>'+
      '<canvas class="cs-motion" aria-hidden="true"></canvas><div class="cs-overlay" hidden></div>';
    const $=sel=>root.querySelector(sel),main=$('.cs-main'),shelves=$('.cs-shelves'),attic=$('.cs-attic'),panel=$('.cs-overlay');
    const previous=[...dialog.children].filter(c=>!c.inert);
    previous.forEach(c=>c.inert=true);
    dialog.append(root);
    function button(action,name,content,pressed){
      return '<button type="button" data-cat="'+action+'" aria-label="'+t(name)+'"'+
        (pressed===undefined?'':' aria-pressed="'+pressed+'"')+'>'+content+'</button>';
    }
    const earned=Number.isInteger(old.seasons)?old.seasons&4095:0;
    let seasons=earned,prize=0,tab='regular',reader=null;
    const offsets={regular:0,limited:0},albumTabs=[];
    const reached=()=>s.level+Number(s.won);
    const hasMonth=i=>!!(seasons & 1<<(i-1));
    const countRegular=()=>regular.filter((_,i)=>arrives(i+1)<=reached()).length;
    // Album numbers are stable across sessions. Keep every print matched
    // to the same member in the album, close-up and victory screen.
    const guests={Mochi:4,Tangerine:2,Cheese:6,Blueberry:3,Matcha:0,'Purple Potato':5,
      Moonbeam:1,Mooncake:1,Sunny:3,Sunflower:3,Clover:0,Mocha:4};
    function photocard(container,i,seasonal){
      if(!bts)return;
      const name=(seasonal?limited:regular)[i-1],member=guests[name]??(i-1)%7;
      const svg=container.querySelector('.cs-portrait'),card=document.createElement('span');
      card.className='cs-photocard';
      svg.replaceWith(card);
      card.append(svg,A.badge([member],'#ffe5b9',container.classList.contains('cs-inspect')?256:96));
      const title=container.querySelector('strong');
      if(title)title.textContent=BTSHouse.names[member]+' · '+name;
      return BTSHouse.names[member];
    }
    function openAlbum(next='regular',reveal=0,returning=false){
      const wasOpen=screen==='album';
      if(!wasOpen)albumTabs.length=0;
      else if(next===tab)return;
      else if(!returning){
        if(albumTabs.length===64)albumTabs.shift();
        albumTabs.push(tab);
      }
      if(wasOpen)offsets[tab]=$('.cs-pages').scrollTop;
      else if(!screen)focus=document.activeElement;
      reader?.disconnect();
      tab=next;screen='album';main.inert=true;panel.hidden=false;
      const seasonal=tab==='limited',list=seasonal?limited:regular;
      const owned=seasonal?list.filter((_,i)=>hasMonth(i+1)).length:countRegular();
      const current=new Date().getMonth()+1;
      const month=i=>new Date(2024,i-1,1).toLocaleString(root.lang,{month:'long'});
      const pawprint='<svg class="cs-stamp" aria-hidden="true" viewBox="0 0 32 28"><path d="M5 21Q16 2 27 21Q30 29 21 27Q16 25 11 27Q2 29 5 21"/>'+
        '<ellipse cx="5" cy="11" rx="3.4" ry="4.6"/><ellipse cx="12" cy="6" rx="3.4" ry="4.6"/><ellipse cx="20" cy="6" rx="3.4" ry="4.6"/><ellipse cx="27" cy="11" rx="3.4" ry="4.6"/></svg>';
      const ribbon=(id,name)=>button(id,name,pawprint+t(name),tab===id);
      panel.classList.add('cs-desk');
      panel.innerHTML='<section class="cs-album" aria-label="'+t('Album')+'">'+
        '<div class="cs-cover">'+button('previous','Back',svg('back'))+'<b>'+t('Album')+'</b>'+button('close','Close',svg('close'))+'</div>'+
        '<div class="cs-progress" role="status">'+t('Progress')+' '+owned+'/'+list.length+'</div>'+
        (seasonal?'<div class="cs-season">'+month(current)+' · '+t(hasMonth(current)?'Collected!':'Win a level this month')+'</div>':'')+
        '<div class="cs-pages" tabindex="0"></div><div class="cs-tabs">'+ribbon('regular','Regular')+ribbon('limited','Limited')+'</div></section>';
      const pages=$('.cs-pages');
      const draw=card=>{
        const photo=card.querySelector('.cs-photo'),i=+card.dataset.card;
        photo.innerHTML=A.portrait(i,seasonal);
        if(bts)card.setAttribute('aria-label',photocard(photo,i,seasonal)+' · '+list[i-1]);
      };
      // Load artwork near the viewport only. All cards have a fixed footprint.
      if(window.IntersectionObserver)reader=new IntersectionObserver(entries=>{
        for(const entry of entries)if(entry.isIntersecting){
          draw(entry.target);reader?.unobserve(entry.target);
        }
      },{root:pages,rootMargin:'260px 0px'});
      list.forEach((name,j)=>{
        const i=j+1,unlocked=seasonal?hasMonth(i):i<=owned;
        const card=document.createElement(unlocked?'button':'div');
        card.className='cs-card'+(unlocked?'':' cs-locked');
        card.dataset.card=i;
        const clue=seasonal?month(i):t('Unlock at')+' '+arrives(i);
        card.innerHTML='<i>'+i+'</i><span class="cs-photo">'+(unlocked?'':shadow+'<b>'+clue+'</b>')+'</span>'+
          '<strong>'+(unlocked?name:'???')+'</strong>';
        if(unlocked){
          card.type='button';card.dataset.cat='portrait';
          if(reader)reader.observe(card);else draw(card);
        }
        pages.append(card);
      });
      pages.scrollTop=offsets[tab];
      const target=reveal&&pages.querySelector('[data-card="'+reveal+'"]');
      if(target){
        target.scrollIntoView({block:'center'});
        target.classList.add('cs-new');
      }
      (target||$('[data-cat='+(wasOpen?tab:'close')+']')).focus({preventScroll:true});
    }
    function inspect(card){
      const seasonal=tab==='limited',i=+card.dataset.card;
      const detail=document.createElement('div');
      detail.className='cs-inspect';detail.dataset.from=i;
      detail.innerHTML='<div>'+button('close','Close',svg('close'))+A.portrait(i,seasonal)+
        '<strong>'+(seasonal?limited:regular)[i-1]+'</strong><span>'+
        (seasonal?new Date(2024,i-1,1).toLocaleString(root.lang,{month:'long'}):level(arrives(i)))+'</span></div>';
      photocard(detail,i,seasonal);
      $('.cs-album').inert=true;
      panel.append(detail);detail.querySelector('button').focus({preventScroll:true});
    }
    function closeSheet(){
      if(screen==='album'){
        const detail=$('.cs-inspect');
        if(detail){
          detail.remove();$('.cs-album').inert=false;
          $('[data-card="'+detail.dataset.from+'"]').focus({preventScroll:true});return;
        }
        offsets[tab]=$('.cs-pages').scrollTop;
        reader?.disconnect();reader=null;
        panel.classList.remove('cs-desk');
        if(s.won)return sheet('won','album');
      }
      sheet('');
    }
    function kitten(k,blink=false){
      const result=document.createElement('span');result.className='cs-cat';result.setAttribute('aria-hidden','true');
      result.dataset.coat=k;
      // Every kitten with the same coat shares one decoded sprite.
      const img=new Image();img.alt='';img.draggable=false;
      img.src=kittenImage(prefs.pixel,k,blink,dressed());result.append(img);
      if(band?.[k])result.append(A.badge(band[k].members,A.coats[k][1]));
      if(prefs.marks&&k!==10){const tag=document.createElement('b');tag.textContent=A.labels[k];result.append(tag);}
      return result;
    }
    function scenery(){paint.resize();A.scene($('.cs-wall'),prefs.pixel,prefs.room,dressed());}
    function tools(){
      root.classList.toggle('cs-lounge',!!s.advanced);
      root.dataset.style=prefs.pixel?'pixel':'soft';root.lang=prefs.zh?(bts?'ko':'zh-Hans'):'en';
      root.setAttribute('aria-label',t('Cutie Sort'));
      $('.cs-tools').innerHTML=button('back',bts?'Back to BTS House':'Back to ABC House',svg('back'))+
        (prefs.switch?button('style','Pixel','<span class="cs-check"></span>'+t('Pixel'),prefs.pixel):'')+
        button('album','Album',svg('album')+'<span>'+t('Album')+'</span>')+
        button('settings','Settings',svg('settings'));
      if(s.advanced){
        $('.cs-tools').innerHTML+=button('wallet','Fish',medal('fish')+'<b></b>');
        $('.cs-actions').innerHTML=[['undo','Undo'],['shuffle','Shuffle'],['extra','Add Perch']]
          .map(([id,name])=>button(id,name,medal(id)+'<b></b>')).join('');
        scenery();return;
      }
      $('.cs-actions').innerHTML=[['undo','Undo'],['hint','Hint'],['extra','Perch'],['restart','Restart']]
        .map(([id,name])=>button(id,name,(id==='hint'?(bts?'':ABCPorch.sprite('poopsie')):svg(id))+'<span>'+t(name)+'</span>')).join('');
      if(bts)$('[data-cat=hint]').prepend(BTSHouse.face(2,80));
      scenery();
    }
    function houses(){
      attic.replaceChildren();
      if(s.advanced){
        for(const k of s.queue.slice(0,2)){
          const bed=document.createElement('span');bed.className='cs-throne';bed.dataset.home=k;
          bed.setAttribute('aria-label',coatName(k));bed.append(kitten(k));attic.append(bed);
        }
        attic.insertAdjacentHTML('beforeend',button('hint','Hint',medal('hint')));
        score();return;
      }
      const palette=[...s.homes,...s.queue];
      for(const k of palette){
        const bed=document.createElement('div');bed.className='cs-house';bed.dataset.home=k;
        bed.classList.toggle('cs-full',s.homes.includes(k));
        bed.append(kitten(k,s.homes.includes(k)));attic.append(bed);
      }
      score();
    }
    function score(){
      const finished=s.advanced?s.homes.length:attic.querySelectorAll('.cs-full').length;
      if(s.advanced){
        $('[data-cat=wallet] b').textContent=fish;
        $('[data-cat=undo] b').textContent=undos||'+';
        $('[data-cat=shuffle] b').textContent=shuffles||'+';
        $('[data-cat=extra] b').textContent='+';
      }
      attic.setAttribute('aria-label',finished+' / '+s.colors);
      $('.cs-level').textContent=level(s.level)+(s.advanced?'\n':'   ·   ')+finished+' / '+s.colors;
    }
    function rows(){
      shelves.replaceChildren();
      const chairs=$('.cs-chairs');chairs.replaceChildren();
      s.chairs.forEach((k,j)=>{
        const b=document.createElement('button');b.type='button';b.dataset.perch=20+j;
        const locked=j>=s.unlockedChairs;
        b.setAttribute('aria-label',t(locked?'Unlock chair':'Chair')+' '+(j+1)+(k==null?'':' · '+coatName(k)));
        b.classList.toggle('cs-locked',locked);
        b.innerHTML=chair+'<span class="cs-group"></span>'+(locked?'<b>+</b>':'');
        if(k!=null)b.querySelector('.cs-group').append(kitten(k));
        chairs.append(b);
      });
      const left=Math.floor((s.rows.length-Number(s.extra))/2)+(s.extra?1:0);
      const orig=left-Number(s.extra);
      shelves.style.setProperty('--rows',Math.max(left,s.rows.length-left));
      const sides=['left','right'].map(side=>{
        const col=document.createElement('div');col.className='cs-col cs-'+side;shelves.append(col);return col;
      });
      s.rows.forEach((r,i)=>{
        const right=i>=orig&&!(s.extra&&i===s.rows.length-1);
        const b=document.createElement('button');b.type='button';b.dataset.perch=i;
        b.setAttribute('aria-label',(right?'Right ':'Left ')+(sides[+right].children.length+1)+', '+
          (r.map((k,j)=>coatName(j<s.hidden[i]?10:k)).join(' ')||'empty'));
        const group=document.createElement('span');group.className='cs-group';b.append(group);
        if(s.advanced&&i===s.locked){
          b.classList.add('cs-locked');b.setAttribute('aria-label',t('Unlock perch'));
          group.innerHTML='<strong>'+t('Unlock')+'</strong>';
        }else if(s.advanced&&s.sleep[i]!=null){
          b.classList.add('cs-asleep');b.setAttribute('aria-label',coatName(s.sleep[i])+' · '+t('Sleeping'));
          for(let j=0;j<s.cap;j++)group.append(kitten(s.sleep[i],true));
        }else for(let j=0;j<r.length;j++)group.append(kitten(j<s.hidden[i]?10:r[j]));
        b.append(Object.assign(document.createElement('span'),{className:'cs-wood'}));
        sides[+right].append(b);
      });
    }
    function present(){
      const tutorial=s.level===1&&s.moves===0&&!s.extra;
      const target=guide?.undo?null:guide?(selected===guide.from?guide.to:guide.from):
        tutorial?(selected===null?1:selected===1?4:selected===4?1:null):null;
      $('.cs-paw')?.remove();
      for(const b of main.querySelectorAll('[data-perch]')){
        const i=+b.dataset.perch;
        b.setAttribute('aria-pressed',String(selected===i));
        b.classList.toggle('cs-dest',selected!==null&&!!E.count(s,selected,i));
        b.classList.toggle('cs-here',target===i);
        if(target===i)b.insertAdjacentHTML('beforeend',i<20?paw:'<span class="cs-paw cs-down">⬇</span>');
      }
      selection();
      const ids=slots(),canMove=i=>ids.some(j=>E.count(s,i,j));
      const stuck=!s.won&&!ids.some(canMove);
      const blocked=selected!==null&&!canMove(selected);
      const msg=feedback||(guide?.undo?'Undo to find another path':guide?'Tap the marked perch':
        tutorial&&selected===null?'Tap a cat perch':tutorial&&target!==null?'Now tap the other red cats':
        s.advanced&&stuck?'Try Undo or Shuffle':
        s.advanced&&selected!==null&&!blocked?(selected>=20?'Choose a matching color or an empty perch':'Move the group or seat one cat'):
        s.advanced&&selected===null&&!s.moves&&s.level===26?'Six nap here. A chair holds one cat.':
        s.advanced&&selected===null&&!s.moves&&s.level===62?'Some colors fill two rows':
        stuck?(s.extra?'Undo to find another path':'Undo or add a perch'):blocked?'Try another perch':selected!==null?'Choose a matching color or an empty perch':
        s.level===8&&!s.moves?'Hidden cats wake up as you move':s.level<3?'Make a row of six':'');
      const prompt=$('.cs-prompt');prompt.textContent=t(msg);prompt.hidden=!msg||s.won;
      if(bts&&msg==='Choose a matching color or an empty perch'){
        const {tag}=band[rowAt(selected).at(-1)];
        prompt.textContent=tag+' · '+(prefs.zh?'같은 색이나 빈 선반을 골라요':'Match or use an empty perch');
      }
      if(s.advanced&&selected!==null&&selected<20&&!guide){
        const j=s.chairs.findIndex((v,n)=>v==null&&n<s.unlockedChairs);
        if(j>=0)$('[data-perch="'+(20+j)+'"]').insertAdjacentHTML('beforeend','<span class="cs-paw cs-down">⬇</span>');
      }
      // Leave the space above a marked chair clear for the pointing arrow.
      prompt.classList.toggle('cs-quiet',!!$('.cs-down'));
      for(const id of ['undo','hint','extra',s.advanced?'shuffle':'restart']){
        const b=$('[data-cat='+id+']');
        b.disabled=s.won||(id==='undo'&&!E.canUndo(s))||(id==='extra'&&s.extra);
        b.classList.toggle('cs-here',id==='undo'&&!!guide?.undo);
      }
    }
    function board(){houses();rows();present();}
    function settings(){
      const toggle=(k,name)=>button(k,name,t(name)+'<span class="cs-check"></span>',prefs[k]);
      const roomsList=rooms.map((room,i)=>'<button type="button" data-cat="room'+i+'" aria-pressed="'+(prefs.room===i)+'"'+
        (s.level<unlock[i]?' disabled':'')+'>'+t(room)+(s.level<unlock[i]?' · '+unlock[i]:'')+'</button>').join('');
      return '<header>'+t('Settings')+button('close','Close',svg('close'))+'</header>'+
        '<div class="cs-choice">'+['Pixel','Soft'].map((name,i)=>button(i?'soft':'pixel',name,t(name),!!i!==prefs.pixel)).join('')+'</div>'+
        toggle('sound','Sound')+toggle('music','Music')+toggle('haptics','Haptics')+
        '<div class="cs-choice">'+button('restart','Restart',svg('restart')+t('Restart'))+button('home','Home',svg('back')+t('Home'))+'</div>'+
        toggle('switch','Show style switch')+toggle('marks','Color labels')+
        button('language','English',bts?'English / 한국어':'English / 中文')+
        '<details><summary>'+t('Room')+' · '+t(rooms[prefs.room])+'</summary><div class="cs-rooms">'+roomsList+'</div></details>'+
        '<details><summary>'+t('How to play')+'</summary><p>'+t(s.advanced?rules:'Tap a perch, then a matching color or an empty perch. Six of one color go home.')+'</p></details>';
    }
    // Reconstruct bonuses from completions so an undo cannot mint more fish.
    function payout(){
      if(!s.advanced)return 50;
      const pending=E.create(s.level).queue;
      let amount=50;
      for(const k of s.homes){
        const j=pending.indexOf(k);
        if(j<0)continue;
        if(j<2)amount+=10;
        pending.splice(j,1);
      }
      return amount;
    }
    function shop(paper,id){
      const [name,explanation,cost]=offers[id]||['Fish',earning,0];
      paper.classList.add('cs-shop');
      paper.innerHTML='<header>'+t(name)+button('close','Close',svg('close'))+'</header>'+
        '<div class="cs-price-art">'+(id==='seat'?chair:medal(id==='wallet'?'fish':id==='unlock'?'extra':id))+'</div>'+
        '<p>'+t(explanation)+'</p><strong>'+medal('fish')+fish+'</strong>'+
        (cost?button('buy',name,medal('fish')+cost):'');
      if(cost>fish){
        paper.querySelector('[data-cat=buy]').disabled=true;
        paper.insertAdjacentHTML('beforeend','<small>'+t('Win levels to earn more fish.')+'</small>');
      }
    }
    function spend(id,confirmed){
      const [,,cost,apply]=offers[id];
      const free=id==='undo'?(undos>0||guide?.undo):id==='shuffle'&&shuffles>0;
      if(!free&&!confirmed)return sheet(id);
      if(s.won||(!free&&fish<cost))return;
      if(!apply(s)){
        if(screen)sheet('');
        feedback='Try another move';present();return;
      }
      if(!free)fish-=cost;
      else if(id==='undo'&&undos)undos--;
      else if(id==='shuffle')shuffles--;
      selected=null;feedback='';guide=null;
      if(screen)sheet('');
      vibrate();persist();board();
    }
    function sheet(which,focusOn){
      if(!screen)focus=document.activeElement;
      const scroll=panel.querySelector('.cs-paper')?.scrollTop||0;
      const expanded=Array.from(panel.querySelectorAll('details'),d=>d.open);
      screen=which;main.inert=!!screen;
      panel.hidden=!screen;panel.replaceChildren();
      if(!screen){selection();if(focus?.isConnected)focus.focus({preventScroll:true});return;}
      const paper=document.createElement('div');paper.className='cs-paper';panel.append(paper);
      if(screen==='settings'){paper.classList.add('cs-options');paper.innerHTML=settings();}
      else if(screen==='wallet'||offers[screen])shop(paper,screen);
      else if(screen==='restart')paper.innerHTML='<header>'+t('Start again?')+'</header>'+
        button('close','Keep playing',t('Keep playing'))+button('reset','Restart',t('Restart'));
      else{
        paper.classList.add('cs-victory');
        const room=unlock.indexOf(s.level+1);
        const found=regular.findIndex((_,i)=>arrives(i+1)===reached())+1;
        const names=[found&&regular[found-1],prize&&limited[prize-1]].filter(Boolean);
        paper.innerHTML='<div class="cs-title">'+button('previous','Back',svg('back'))+t('Cutie Sort')+'</div>'+
          '<div class="cs-box"><i></i></div><strong>'+t('All home!')+'</strong>'+
          '<span>'+level(s.level)+' · '+s.moves+' '+t('moves')+'</span><b>+3 '+t('tickets')+' · +'+payout()+' '+t('Fish')+'</b>'+
          (room>0?'<span>★ '+t(rooms[room])+'</span>':'')+
          button('album','Album',svg('album')+(names.length?'★ '+names.join(' + '):t('Album')))+
          button('next','Next level',t('Next level')+svg('next'));
        const family=['jason','mei','ramya','susie','mark'];
        const helper=document.createElement('span');
        helper.className='af-sort';
        if(bts)helper.append(BTSHouse.face((s.level-1)%7,144));
        else helper.innerHTML=ABCFamilyArt.portrait(family[(s.level-1)%family.length],'cheer');
        const box=paper.querySelector('.cs-box');
        box.prepend(helper);
        if(found||prize){
          box.insertAdjacentHTML('afterbegin','<span class="cs-cat">'+A.portrait(found||prize,!found)+'</span>');
          photocard(box,found||prize,!found);
        }else box.prepend(kitten(s.level%10));
        if(!reduced.matches){
          const confetti=document.createElement('div');confetti.className='cs-confetti';
          confetti.setAttribute('aria-hidden','true');
          for(let i=0;i<32;i++){
            const piece=document.createElement('i');
            piece.style.cssText='left:'+((37*i)%100)+'%;--spin:'+(i%2?1:-1)+';animation-delay:'+(i%7)*.06+'s';
            confetti.append(piece);
          }
          panel.prepend(confetti);
        }
      }
      paper.querySelectorAll('details').forEach((d,i)=>{d.open=!!expanded[i];});
      paper.scrollTop=scroll;
      (focusOn&&paper.querySelector('[data-cat="'+focusOn+'"]')||paper.querySelector('button')).focus({preventScroll:true});
    }
    const canvas=$('.cs-motion'),paint=painter(canvas,prefs,dressed),flights=[];
    let held=null,frame=0;
    function seats(i,n){
      const group=$('[data-perch="'+i+'"] .cs-group'),r=group.getBoundingClientRect();
      const rootRect=root.getBoundingClientRect(),cell=r.width/(i>=20?1:s.cap);
      const h=prefs.pixel?26/24:27/24,w=Math.min(cell,r.height/h);
      const right=group.closest('.cs-right'),y=r.bottom-w*h-rootRect.top;
      // Keep ears in view above the highest shelf on landscape phones.
      const room=unit((y-16)/(w*2.2));
      return Array.from({length:n},(_,j)=>({
        x:(right?r.right-cell*(j+.5):r.left+cell*(j+.5))-rootRect.left,
        y,w,room
      }));
    }
    function schedule(){
      if(!frame)frame=requestAnimationFrame(render);
    }
    function selection(){
      if(held?.index===selected&&held.group.isConnected)return;
      if(held)for(const cat of held.group.children)cat.classList.remove('cs-raised');
      held=null;
      // Keep photocards on the shelf. Use the static move path instead of
      // replacing them with generic airborne sprites while selected.
      if(bts||selected===null||screen||reduced.matches)return;
      const row=rowAt(selected),count=E.run(row);
      const group=$('[data-perch="'+selected+'"] .cs-group');
      const spots=seats(selected,row.length).slice(-count).reverse();
      held={index:selected,group,spots,k:row.at(-1),start:performance.now()};
      for(const cat of Array.from(group.children).slice(-count))cat.classList.add('cs-raised');
      schedule();
    }
    function maskArrivals(){
      for(const f of flights)if(!f.home){
        const group=$('[data-perch="'+f.to+'"] .cs-group');
        for(const cat of Array.from(group.children).slice(-f.count))cat.classList.add('cs-enroute');
      }
    }
    function arrive(f,celebrate){
      flights.splice(flights.indexOf(f),1);
      if(f.nap&&celebrate){
        const bed=$('[data-perch="'+f.to+'"]');
        bed.classList.add('cs-doze');
        if(prefs.sound)note('home',f.color);
      }
      if(f.home){
        f.bed.classList.remove('cs-open');
        f.bed.classList.add('cs-full');
        f.bed.replaceChildren(kitten(f.color,true));
        if(celebrate)f.bed.classList.add('cs-cheer');
        score();
      }else{
        for(const cat of main.querySelectorAll('[data-perch="'+f.to+'"] .cs-enroute'))cat.classList.remove('cs-enroute');
      }
    }
    function finishFlights(){
      cancelAnimationFrame(frame);frame=0;
      for(const f of [...flights])arrive(f,false);
      paint.clear();
      if(held)for(const cat of held.group.children)cat.classList.remove('cs-raised');
      held=null;
      if(s.won&&!screen)sheet('won');
    }
    function render(now){
      frame=0;paint.clear();
      for(const f of [...flights]){
        const {color:k,spots,count,home,start,settled,bed,goal}=f;
        const age=now-start;
        if(home&&age>=settled+180&&!bed.classList.contains('cs-open')){
          bed.classList.add('cs-open');
          if(prefs.sound)note('home',k);
        }
        // Every cat lands before the full row starts to rise, tip first.
        for(let j=spots.length-1;j>=0;j--){
          const spot=spots[j],n=j-(spots.length-count),t=age-n*hopGap;
          if(!home&&n<0)continue;
          if(n>=0&&t<hopTime){
            const source=f.source.spots[n],lift=now-f.source.start-n*liftGap;
            paint.burst(source,lift,n);
            if(t<0)paint.hover(k,source,lift,n);
            else paint.hop(k,source,spot,t);
          }else if(home){
            const order=spots.length-1-j;
            const lift=age-settled-rowLift-order*hopGap;
            const fly=age-settled-homeLaunch-order*homeGap;
            paint.burst(spot,lift,j);
            if(fly<0)paint.hover(k,spot,lift,j);
            else if(fly<homeTime)paint.home(k,spot,goal,fly);
            paint.glint(goal,fly-homeTime+30);
          }else paint.draw(k,spot.x,spot.y,spot.w);
        }
        if(age>=f.end)arrive(f,true);
      }
      if(held)held.spots.forEach((spot,j)=>{
        const age=now-held.start-j*liftGap;
        paint.burst(spot,age,j);paint.hover(held.k,spot,age,j);
      });
      if(flights.length||held)schedule();
      else{
        paint.clear();
        if(s.won&&!screen){
          if(prefs.sound)note('win');
          sheet('won');
        }
      }
    }
    function jump(change,source){
      const {to,count,color,home}=change;
      if(!source||reduced.matches){
        board();
        if(prefs.sound)note(s.won?'win':home?'home':'move',color);
        if(s.won)sheet('won');
        return;
      }
      held=null;
      if(s.advanced)houses();
      rows();present();
      const spots=seats(to,home?s.cap:rowAt(to).length);
      if(s.advanced){
        const start=Math.max(performance.now(),source.start+liftTime),end=hopTime+(count-1)*hopGap;
        flights.push({...change,source,spots,home:false,nap:home,start,end});
        maskArrivals();schedule();
        if(prefs.sound)note('move',color);
        return;
      }
      const bed=$('[data-home="'+color+'"]'),basket=bed.getBoundingClientRect(),origin=root.getBoundingClientRect();
      const goal={x:basket.x+basket.width/2-origin.x,y:basket.y+basket.height*.48-origin.y,w:basket.width};
      const start=Math.max(performance.now(),source.start+liftTime),settled=hopTime+(count-1)*hopGap;
      const end=home?settled+homeLaunch+(spots.length-1)*homeGap+homeTime+340:settled;
      flights.push({...change,source,spots,goal,bed,start,settled,end});
      maskArrivals();schedule();
      if(prefs.sound)note('move',color);
    }
    function pick(i){
      const r=rowAt(i);
      if(s.advanced){
        if(i===s.locked||i>=20+s.unlockedChairs){
          finishFlights();return sheet(i<20?'unlock':'seat');
        }
        if(s.sleep[i]!=null){feedback='Sleeping';present();return;}
      }
      feedback='';
      if(selected===i){selected=null;guide=null;}
      else if(selected!==null&&E.count(s,selected,i)){
        const source=held;
        const result=E.move(s,selected,i);
        selected=null;guide=null;
        if(s.won){
          book.tickets+=3;fish+=payout();
          const month=new Date().getMonth()+1;
          if(!hasMonth(month)){prize=month;seasons|=1<<(month-1);}
        }
        vibrate();persist();
        jump(result,source);return;
      }else if(r.length){
        if(guide?.from!==i)guide=null;
        selected=i;vibrate();
        if(prefs.sound)note('pick');
      }else feedback='Tap a group of cats';
      present();
    }
    function action(id){
      if(id==='back'||id==='previous')return bts?ABCHouse.back():back();
      if(id==='home')return active(true);
      if(id==='settings'||id==='wallet')return sheet(id);
      if(id==='buy')return spend(screen,true);
      if(s.advanced&&offers[id])return spend(id,false);
      if(id==='album'){
        const fresh=s.won&&arrives(countRegular())===reached();
        return fresh?openAlbum('regular',countRegular()):prize?openAlbum('limited',prize):openAlbum();
      }
      if(id==='regular'||id==='limited')return openAlbum(id);
      if(id==='close')return closeSheet();
      if(id==='restart'&&s.moves)return sheet('restart');
      if(id==='hint'){
        if(prefs.sound&&!prefs.zh)ABCHouse.say(['directions','Find the cats that match.']);
        guide=E.hint(s);selected=null;feedback='';present();return;
      }
      if(['reset','restart','undo','extra','next'].includes(id)){
        if(id==='next'){s=E.create(s.level+1);prize=0;undos=3;shuffles=1;tools();}
        else if(id==='extra')E.add(s);
        else if(id==='undo')E.undo(s);
        else{E.restart(s);tools();}
        selected=null;feedback='';guide=null;
        if(screen)sheet('');
        persist();board();return;
      }
      if(id==='style')prefs.pixel=!prefs.pixel;
      else if(id==='soft'||id==='pixel')prefs.pixel=id==='pixel';
      else if(id==='language')prefs.zh=!prefs.zh;
      else if(['sound','music','haptics','switch','marks'].includes(id)){
        prefs[id]=!prefs[id];
        if(id==='music'){if(houseMusic){houseMusic.toggle();prefs.music=houseMusic.on();}else music();}
        if(id==='haptics')vibrate();
      }
      else if(/^room[0-4]$/.test(id))prefs.room=+id.at(-1);
      else return;
      persist();tools();board();
      if(screen)sheet('settings',id);
      else $('[data-cat=style]')?.focus({preventScroll:true});
    }
    root.onclick=e=>{
      const b=e.target.closest('button');
      if(e.target===panel&&screen&&screen!=='won')return closeSheet();
      if(!b||b.disabled)return;
      if(prefs.music&&audio?.state==='suspended')audio.resume().catch(()=>{});
      if(b.dataset.perch!==undefined&&!s.won&&!screen){
        // Tapping a perch in use finishes only its own animation. A second
        // move elsewhere can run alongside the first trip home.
        const i=+b.dataset.perch;
        for(const f of [...flights])if(f.to===i)arrive(f,false);
        pick(i);
      }else{
        finishFlights();
        if(screen&&!panel.contains(b))return;
        if(b.dataset.cat==='portrait')return inspect(b);
        if(b.dataset.cat)action(b.dataset.cat);
      }
    };
    function refresh(){finishFlights();scenery();selection();}
    const resize=new ResizeObserver(refresh);resize.observe(root);
    reduced.addEventListener('change',refresh);
    const blink=setInterval(()=>{
      if(bts||document.hidden||screen||flights.length||reduced.matches)return;
      const cats=shelves.querySelectorAll('[data-perch]:not(.cs-asleep) .cs-cat:not([data-coat="10"])');
      if(!cats.length)return;
      const cat=cats[Math.floor(Math.random()*cats.length)];
      const winkAt=wink=>{if(cat.isConnected)cat.firstChild.src=kittenImage(prefs.pixel,+cat.dataset.coat,wink,dressed());};
      winkAt(true);setTimeout(()=>winkAt(false),135);
    },1280);
    active=force=>{
      finishFlights();
      if(!force&&screen==='album'&&!$('.cs-inspect')&&albumTabs.length)return openAlbum(albumTabs.pop(),0,true);
      if(!force&&screen&&screen!=='won'){closeSheet();return;}
      reader?.disconnect();ABCHouse.stop();
      clearInterval(blink);resize.disconnect();reduced.removeEventListener('change',refresh);root.remove();active=null;
      document.removeEventListener('visibilitychange',music);music();
      previous.forEach(c=>c.inert=false);
      dialog.querySelector(dialog.dataset.page==='yard'?'[data-visit=cats]':'[data-room=cats]').focus({preventScroll:true});
    };
    tools();board();document.addEventListener('visibilitychange',music);music();
    if(s.won)sheet('won');else $('[data-cat=back]').focus({preventScroll:true});
  }
  function back(){if(!active)return false;active();return true;}
  return {open,back,close:()=>active?.(true)};
})();
