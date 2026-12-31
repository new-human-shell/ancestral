/* Authored translations. A page owns its switch, including when Back restores
   it. Never reopen a scene, replay a choice, or send a player's text anywhere. */
'use strict';
window.FarmPyongyangText=(()=>{
  const words={
    '평양':'Pyongyang','조선':'North Korea','평양 거리':'Pyongyang streets','평양 시내로':'Into Pyongyang',
    '평양국제비행장':'Pyongyang International Airport','비행장 가는 길':'Airport road','비행장으로':'To the airport',
    '비행장':'Airport','매표소':'Tickets','수속':'Check-in','표 사기':'Buy a ticket','제1탑승구':'Gate 1',
    '탑승구':'Gate','탑승하기':'Board','출구':'Exit','시내로':'Into town','시내':'Town',
    '김일성광장행 뻐스':'Bus to Kim Il-sung Square','뻐스 타기':'Take the bus',
    '모란봉 거리':'Moranbong Street','개선문':'Arch of Triumph','모란봉':'Moran Hill',
    '더 둘러보기':'Stay here','동영상 보관하고 보기':'Save and watch video',
    '같은 자리에서 찍은 낮과 밤의 풍경입니다.':'The same spot by day and by night.',
    '개선문 두 기둥에 1925와 1945라는 수자가 새겨져 있습니다. 그 사이로 무궤도전차가 지나갑니다.':'The pillars of the arch read 1925 and 1945. A trolleybus passes between them.',
    '모란봉 기슭에 가로수가 줄지어 서 있습니다.':'Trees line the road at the foot of Moran Hill.',
    '개선문 아치 너머로 전차의 마지막 불빛이 사라집니다.':'The last light of a trolleybus slips out of sight beyond the arch.',
    '모란봉 아래에 가로등이 하나둘 켜집니다.':'One by one the streetlights come on below Moran Hill.',
    '김일성광장과 만수대':'Kim Il-sung Square and Mansudae','류경호텔':'Ryugyong Hotel',
    '김일성광장':'Kim Il-sung Square','김일성':'Kim Il-sung','김정일':'Kim Jong-il',
    '만수대대기념비':'Mansudae Grand Monument','만수대':'Mansudae','꽃다발 놓기':'Lay flowers',
    '금수산태양궁전':'Kumsusan Palace of the Sun','금수산기념궁전':'Kumsusan Memorial Palace',
    '금수산':'Kumsusan','궁전 뜰':'Palace grounds','전시관':'Exhibition gallery','참관하기':'Tour the palace',
    '김일성 영생홀':'Kim Il-sung’s memorial hall','김정일 영생홀':'Kim Jong-il’s memorial hall',
    '웃층':'Upper floor','아래층':'Lower floor','유리관':'Glass coffin','경의 표시':'Pay respects',
    '발치에서 인사하기':'Bow at the feet','왼쪽에서 인사하기':'Bow on the left','오른쪽에서 인사하기':'Bow on the right',
    '훈장':'Medals','이동보도':'Moving walkway','전용렬차':'Private train','콤퓨터':'Computer',
    '화면 들여다보기':'Look at the screen','절전 상태로 바꾸기':'Put it to sleep','전망대':'Observation deck',
    '승강기 타기':'Take the elevator','대동강 분수':'Taedong fountains','대동강':'Taedong River',
    '동평양':'East Pyongyang','주체사상탑':'Juche Tower','주체':'Juche',
    '판문점':'Panmunjom','비무장지대':'DMZ','군사분계선':'Military demarcation line','통행금지':'No crossing',
    '신의주':'Sinuiju','압록강 철교':'Yalu railway bridge','압록강':'Yalu River','중국':'China',
    '장춘 방면':'Toward Changchun','장춘':'Changchun','북':'North','압록강을 건너 장춘으로':'Cross the Yalu to Changchun',
    '관저':'Residence','서재':'Study','김정은':'Kim Jong-un','책장':'Bookcase',
    '보라색 손콤퓨터':'Purple tablet','방탄소년단의 집 열기':'Open BTS House','피아노':'Piano','축음기':'Record player',
    '양각도국제호텔':'Yanggakdo International Hotel','양각도호텔':'Yanggakdo Hotel','양각도':'Yanggak Island',
    '창밖 풍경':'Window view','선전물 훔치기':'Steal the poster','선전물':'Propaganda poster','더 높이!':'Higher!',
    '빈 벽':'Bare wall','구류장':'Detention cell','석방':'Release','오토 웜비어':'Otto Warmbier',
    '석방되였습니다. 선전물은 압수당했습니다.':'Released. The poster has been confiscated.',
    '문이 잠겼습니다.':'The door is locked.','경비원이 당신을 때립니다.':'The guard hits you.',
    '문밖에서 열쇠 소리가 납니다.':'You hear keys outside the door.',
    '조선로동당 안내원':'Workers’ Party guide','글자 맞추기':'Match the syllables','돌아가기':'Back',
    '이동':'Go','보기':'Look','말걸기':'Talk','들어가기':'Enter','방면':'direction'
  };
  // Only match complete Korean terms. A longer name (e.g. the square) wins
  // over a shorter one (e.g. the person), even in a mixed travel caption.
  const terms=new RegExp('(^|[^가-힣])('+Object.keys(words).sort((a,b)=>b.length-a.length)
    .map(s=>s.replaceAll('.','\\.')).join('|')+')(?![가-힣])','g');
  const english=s=>s.replace(terms,(_,prefix,key)=>prefix+words[key]);
  function toggle(onChange){
    const b=document.createElement('button');
    b.className='folio-translate pyongyang-translate';b.type='button';b.lang='en';
    b.textContent='Translate with AI';b.setAttribute('aria-pressed','false');
    b.onclick=()=>{
      const on=b.getAttribute('aria-pressed')!=='true';
      b.setAttribute('aria-pressed',String(on));
      b.textContent=on?'Show original':'Translate with AI';
      onChange(on);
    };
    return b;
  }
  function dialogue(root,lines,update){
    const title=modal.querySelector('#modal-title'),body=root.querySelector('p');
    const labels=[title,...root.querySelectorAll('.life-option')].map(el=>[el,el.textContent]);
    const canvas=root.querySelector('canvas');
    const b=toggle(on=>{
      title.lang=root.lang=on?'en':'ko';
      for(const [el,ko] of labels)el.textContent=on?english(ko):ko;
      if(canvas)canvas.setAttribute('aria-label',title.textContent);
      if(lines)body.textContent=lines[Number(on)];
      update?.(on);
    });
    title.lang=root.lang='ko';
    body.setAttribute('aria-live','polite');
    root.prepend(b);
  }
  // Travel views also contain dates, route numbers and nested captions.
  // Preserve their DOM, event listeners, selected destination and scroll.
  function travel(root,live=false){
    const title=modal.querySelector('#modal-title'),originals=new WeakMap();
    let on=false;
    const b=toggle(value=>{on=value;render();});
    function render(){
      let found=false;
      for(const box of [root,title]){
        const nodes=document.createTreeWalker(box,NodeFilter.SHOW_TEXT);
        for(let node;node=nodes.nextNode();){
          const old=originals.get(node);
          const ko=old&&node.data===old.en?old.ko:node.data;
          if(!/[가-힣]/.test(ko))continue;
          const en=english(ko);
          if(ko===en)continue;
          found=true;
          originals.set(node,{ko,en});
          if(node.data!==(on?en:ko))node.data=on?en:ko;
        }
      }
      for(const el of root.querySelectorAll('[aria-label]')){
        const text=el.getAttribute('aria-label'),old=originals.get(el);
        const ko=old&&text===old.en?old.ko:text;
        if(!/[가-힣]/.test(ko))continue;
        const en=english(ko);
        if(ko===en)continue;
        originals.set(el,{ko,en});
        el.setAttribute('aria-label',on?en:ko);
      }
      if(found&&!b.parentNode)title.after(b);
      b.hidden=!found;
    }
    render();
    if(live)new MutationObserver(render).observe(root,{subtree:true,childList:true,characterData:true});
  }
  // Keep painted Korean signs intact. The translated directory uses the
  // actual walking targets, so closed routes never become shortcuts.
  function signs(map,area,note){
    const root=FarmPage.show(english(map.name),'',[['Show original',closeModal,'leave']],'pyongyang');
    const list=document.createElement('div');list.className='pyongyang-signs';
    root.prepend(list);
    function row(ko,target){
      const en=english(ko);
      if(!ko||en===ko)return;
      const item=document.createElement(target?'button':'div');
      const original=document.createElement('span');
      original.textContent=ko;original.lang='ko';
      item.append(original,document.createTextNode(en));
      if(target){
        item.type='button';
        item.onclick=()=>{closeModal();FarmGame.walkTo({kind:target.kind,id:target.id});};
      }
      list.append(item);
    }
    if(note)row(note);
    for(const t of map.targets)if(t.label)row(t.label,t);
    const extra={
      airport:['수속','출구','탑승구','뻐스 타기','표 사기','탑승하기'],
      'town-walk':['시내','비행장'],crossroads:['북','비행장','만수대'],
      'pyongyang-dmz':['군사분계선 · 통행금지'],
      'pyongyang-river':[map.targets.some(t=>t.id==='juche')?'주체':'동평양'],
      'pyongyang-hotel':map.targets.some(t=>t.id==='poster')?['더 높이!']:[],
      'pyongyang-cell':['문이 잠겼습니다.','경비원이 당신을 때립니다.','문밖에서 열쇠 소리가 납니다.']
    };
    for(const line of extra[area]||[])if(line!==note)row(line);
  }
  return {english,dialogue,travel,signs};
})();
