/* The picture-book version of the house's family. Save only the five swatch
   numbers in the player's ABC book. The main Ancestral avatar stays as it was. */
'use strict';
window.ABCDressing=(()=>{
  // Keep Undo across trips to the yard, tied to this exact outfit in memory.
  const undoLooks=new WeakMap();
  let book={};
  const use=value=>{book=value||{};};
  const original=id=>window.AvatarMaker?.namedPresets?.find(p=>p.id===id)?.look||{};
  const luna=original('luna'),susie=original('susie-older'),mark=original('mark');
  const skins=[luna.skin||'#f3be98','#ffe1c8','#f7d19f','#dca16e','#bf7d54','#9d5f45','#774533','#533434'];
  // Keep the old blond swatch's index so saved outfits pick up dark brown too.
  const dyes=[luna.hairColor||'#352630','#7e4335','#d76733','#49312b','#e5dee2','#de4e84','#7c51b9','#257899'];
  const swatches={
    clothes:['Strawberries','Overalls','Rainbow','Astronaut','Bumblebee','Ballerina','Dinosaur','Sailor'],
    extra:['No extras','Bow','Cat ears','Glasses','Daisy','Crown','Sprout','Stars'],
    style:['Pigtails','Bob','Buns','Curls','Long hair','Short hair','Braids','No hair'],
    dye:['Black','Brown','Orange','Dark brown','Silver','Pink','Purple','Blue'],
    skin:skins.map((_,i)=>'Skin tone '+(i+1))
  };
  const tabs=Object.keys(swatches);
  const tabLabels=['Clothes','Extras','Hair','Colors','Skin'];
  // Ignore unknown fields and out-of-range choices from older or imported saves.
  function choices(){
    return Object.fromEntries(tabs.map(k=>{
      const i=book.look?.[k];
      return [k,Number.isInteger(i)&&i>=0&&i<swatches[k].length?i:0];
    }));
  }
  const member=()=>choices().style%7;
  function person(who,look){
    if(who==='mark')return {skin:mark.skin||'#df9f79',hair:mark.hairColor||'#59515a',style:8,clothes:8,extra:3,adult:true};
    if(who==='susie')return {skin:susie.skin||'#efb18e',hair:susie.hairColor||'#66423b',style:9,clothes:9,extra:0,adult:true};
    if(who==='everly')return {skin:'#ffcb9b',hair:'#733538',style:2,clothes:10,extra:0};
    return {...look,skin:skins[look.skin],hair:dyes[look.dye]};
  }

  const ink='#38243a',light='#fff7e7',gold='#ffbd38';
  const path=(d,fill='none',stroke='none',width=2.6)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const oval=(x,y,rx,ry,fill,stroke='none',width=2.6)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const dot=(x,y,r,c,s,w)=>oval(x,y,r,r,c,s,w);
  const group=(t,art)=>`<g transform="${t}">${art}</g>`;
  const mirror=art=>art+group('translate(168 0) scale(-1 1)',art);
  const move=(x,y,s,art)=>group(`translate(${x} ${y}) scale(${s})`,art);
  const svg=(art,box='0 0 168 216',side='100%')=>`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="${box}" width="${side}" height="${side}" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`;
  const star=path('M0-10 3-4 10-3 5 2 6 9 0 6-6 9-5 2-10-3-3-4Z',gold,'#a84d39',1.5);
  const sparkle=path('M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10',light);
  function flower(x,y,size,c=light){
    const petals=[0,72,144,216,288].map(a=>group('rotate('+a+')',oval(0,-6,4.7,6,c))).join('');
    return move(x,y,size,petals+dot(0,0,4,gold));
  }
  const berry=path('M-11-2C-11-10 11-10 11-2C11 6 4 13 0 13S-11 6-11-2','#e83853','#ab3948',1.6)
    +path('M0-6L-8-10Q-8-6-4-5L-7-2Q0-2 0-5Q3-2 8-3L4-5 8-10 1-7 2-12-2-12Z','#218560')
    +dot(-5,1,1.3,light)+dot(5,1,1.3,light)+dot(0,6,1.3,light);
  const bow=path('M0 0Q-20-20-17-2Q-19 14 0 4Q20 15 17-2Q19-20 0 0','#ff6986','#9f334e',2)
    +path('M-10-3L0 2 10-2','none','#d03664',2)+dot(0,2,5,'#ff9ba4','#ae375a',2);
  function accessory(n){
    switch(n){
      case 1:return group('translate(113 36) rotate(22) scale(1.2)',bow);
      case 2:return mirror(path('M36 47Q26 23 34 13Q44 10 68 32','#51415c',ink)+path('M41 38L38 21 56 31','#ff9eac'));
      case 3:return mirror(path('M46 68Q47 64 62 64Q79 64 79 69V76C79 92 48 92 47 77Z','#fff2',ink,3.8)
        +path('M47 70L37 67M79 70Q82 69 85 69','none',ink,3.8)+path('M51 72L55 68','none','white',2));
      case 4:return flower(119,40,1.69,'#a94c6d')+flower(119,40,1.52,'#fff3f1');
      case 5:return path('M60 31 54 8 73 18 84 3 95 18 114 8 108 31Q84 24 60 31',gold,'#a75a35')
        +dot(84,18,4,'#f05074')+mirror(dot(65,20,2.3,light));
      case 6:return path('M84 31Q80 17 73 14','none','#28735b',4)
        +path('M83 17Q67 22 59 5Q76 2 83 17Q89 1 108 6Q102 23 83 17','#89d855','#28735b');
      case 7:return move(119,41,1.2,star)+move(105,33,.7,star);
      default:return '';
    }
  }

  function backHair({hair:h,style:n}){
    if(n===7)return '';
    let sides='';
    if(n===0)sides=path('M48 51Q28 37 19 56Q18 72 5 74Q10 84 22 82L20 87Q46 84 48 51Z',h,ink)
      +path('M24 66Q27 54 34 56','none','#fff3',4)+oval(30,52,5,9,'#ff8198',ink,2);
    if(n===2)sides=dot(39,33,21,h,ink)+path('M25 30Q28 21 39 20','none','#fff4',5)
      +path('M25 46Q34 52 47 49','none',gold,6);
    if(n===3)sides=[[52,38,22],[37,58,21],[36,81,18],[39,99,16],[56,106,16]].map(([x,y,r])=>dot(x,y,r,h,ink)).join('');
    if(n===6)sides=[77,91,105,119].map((y,i)=>oval(i%2?38:41,y,11,10,h,ink)).join('')
      +path('M39 128Q29 136 36 148Q50 142 39 128Z',h,ink)+move(39,128,.62,bow);
    const long=n===4||n===9,short=[0,2,5,6,8].includes(n);
    const outline=long?'M34 63C34-3 134-3 134 63Q135 115 149 130Q125 154 84 136Q44 154 19 130Q33 114 34 63':
      short?'M34 68C34-1 134-1 134 68L128 84H40Z':
      'M32 63C32-1 136-1 136 63Q135 89 143 97Q127 112 84 106Q42 112 25 97Q33 89 32 63Z';
    return mirror(sides)+path(outline,h,ink)+(long?mirror(path('M40 95Q40 117 32 126','none',n===9?'#d9cac9':'#fff3',4)):'');
  }
  function fringe({hair:h,style:n}){
    if(n===7)return '';
    if(n===3){
      return [[43,48,17],[58,33,20],[82,30,21],[107,31,19],[124,47,17]].map(([x,y,r])=>
        dot(x,y,r,h,ink)+path(`M${x-8} ${y}q0-8 8-8`,'none','#fff3',4)).join('');
    }
    const line=n===8?'M37 70Q51 61 51 42Q71 51 105 38Q112 37 117 45L131 70':
      n===9?'M37 77Q47 72 53 56Q82 56 100 34Q113 58 122 59L131 74':
      n===1?'M36 80H44L48 51H67L71 38V51H101L104 39L106 51H120L124 80H132':
      n===5?'M36 73L47 52L47 62Q67 57 78 46L74 54Q94 53 109 37L130 71':
      'M36 72Q48 68 51 47Q68 57 90 44L84 51Q107 49 113 40Q115 62 132 72';
    const top=n===5?'Q138 29 108 24L116 16Q98 10 75 19L80 11Q29 15 36 73':
      'C144-5 24-5 36 73';
    return path(line+top,h,ink)+path('M49 39Q55 30 65 28M72 26L77 25','none','#fff3',5)
      +(n===8||n===9?mirror(path('M39 59Q39 45 47 38M43 62L47 51','none','#ded4cc',3)):'');
  }
  function head(p,cheer=false){
    const {skin:s,adult:a,style:n}=p;
    const ears=mirror(oval(39,78,11,12,s,ink)+path('M34 77Q37 74 40 81','none','#9c483e88',3)
      +(n===9?dot(35,89,4,gold,ink,1.7):''));
    const face=path('M38 66C39 6 129 6 130 66C130 83 137 108 84 111C31 108 38 83 38 66Z',s,ink)
      +([0,2,6].includes(n)?path('M41 59Q46 33 76 33Q108 28 126 53Q112 51 109 46Q69 61 53 52Q48 62 41 64','#72253926'):'');
    const eye=cheer?path('M55 76Q63 65 71 76','none',ink,4):oval(63,74,8,10,ink)+oval(64,79,4.7,3.9,'#844539')+dot(65,70,3,'white')+dot(60,76,1.4,light);
    const brows=path('M55 60Q60 55 67 58','none',p.hair,n===8?4:2.8);
    const cheeks=oval(51,86,8,4.6,a?'#e9556444':'#ff697e88')+
      (a?path('M46 80L43 82M48 84L45 87','none','#913f3f88',1.8):dot(49,85,1.5,'#ffe1c6'));
    const mouth=n===8?path('M73 93Q84 102 96 92','none','#7e3a38',3):
      path('M72 91Q84 94 96 91C93 106 75 106 72 91','#671f3b',ink,2.1)
      +path('M77 98Q84 95 91 98Q85 105 77 98','#ff8091')
      +path('M75 92Q84 94 93 92L91 95H77Z',light);
    return ears+face+mirror(cheeks+brows)+mouth+path('M81 85Q84 87 86 85','none','#9f453e88',2)
      +'<g class="abc-doll-eyes">'+mirror(eye)+'</g>'+fringe(p)+accessory(p.extra);
  }

  // Tops, trousers and shoes. Each outfit doubles as its own picker illustration.
  const fabrics=[
    [luna.shirtColor||'#f295ab',luna.pantsColor||'#755578',luna.shoeColor||'#df596b'],
    ['#ffc746','#4379ae','#f49b3b'],['#8c60ba','#634b9c','#7dcdbd'],
    ['#fafbff','#dfebf4','#5b62af'],['#ffc339','#4d3b49','#ffb032'],
    ['#fc9ec8','#ffe3ed','#e06a8c'],['#7ecf70','#4c9771','#63c286'],
    ['#fff5e0','#3e77ad','#ef6156'],
    [mark.shirtColor||'#a7a6a4',mark.pantsColor||'#495a78',mark.shoeColor||'#744533'],
    [susie.shirtColor||'#fff2d6',susie.pantsColor||'#f8e5c9',susie.shoeColor||'#b17851'],
    ['#67d3be','#404972','#eca941']
  ];
  function shirt(n){
    const [fabric,pants]=fabrics[n];
    const top=path('M60 115Q84 101 108 115L114 159Q84 166 54 159Z',fabric,ink)
      +path('M59 136L62 156Q89 160 112 153L112 158Q84 163 56 158Z','#30253721')
      +path('M72 111Q84 126 96 111','none','#37243b44',3);
    switch(n){
      case 0:return top+move(84,137,1.23,berry)+mirror(flower(65,146,.42));
      case 1:return top+path('M55 123L65 130V111L73 109V127H95V109L103 111V130L112 123L114 159Q84 166 54 159Z',pants,ink,2)
        +mirror(dot(69,131,3,gold))+path('M73 137H95V147Q84 158 73 147Z','#6398c2',ink,1.8)+move(84,144,.54,star);
      case 2:return top+['#ff6174',gold,'#73dadd'].map((c,i)=>path(`M${65+5*i} 144a${19-5*i} ${19-5*i} 0 0 1 ${38-10*i} 0`,'none',c,5)).join('')
        +mirror(oval(68,145,8,5,light)+dot(68,142,5,light));
      case 3:return top+path('M64 127H104V148H64Z','#5f64a7',ink,2)+path('M70 134H83M70 140H80','none','#9de8ec',3)
        +dot(96,137,4,'#fd786d')+path('M57 154H111','none','#727aa8',4);
      case 4:return top+path('M61 126Q84 130 107 126M59 141Q84 145 109 141M58 156Q84 160 110 156','none',pants,8)+flower(99,126,.65);
      case 5:return top+path('M62 132Q84 142 106 132','none','#df517b',6)+path('M61 138Q50 148 40 162Q84 178 128 162Q118 148 107 138Q84 148 61 138Z','#ffabcc',ink,2)
        +mirror(path('M69 144L59 161M79 147L75 164','none','#ffe2f4',4))+move(84,135,.8,bow);
      case 6:return top+oval(84,140,18,19,'#d8eb8e')+[133,141,149].map(y=>path('M74 '+y+'q10 4 20 0','none','#92c871',3)).join('');
      case 7:return top+[135,145,155].map(y=>path('M60 '+y+'q24 4 48 0','none',pants,5)).join('')
        +path('M62 114L84 129 106 114','none',pants,8)+move(84,127,.65,bow);
      case 9:return top+path('M57 147Q54 168 45 185Q84 199 123 185Q114 168 111 147',pants,ink)
        +[[70,125],[95,132],[76,146],[67,173],[86,159],[99,181]].map(([x,y],i)=>flower(x,y,.8,i%2?'#ef8192':'#76bbb2')).join('');
      case 10:return top+flower(84,136,1.22)+path('M62 152Q84 158 106 152','none','#fff4ba',3);
      default:return top+path('M90 129H105V142L98 146 90 142Z','#eee4',ink,1.5);
    }
  }
  function clothes(n){
    const [,pants,shoe]=fabrics[n];
    const legs=path('M57 150L55 193H78L84 169 90 193H113L111 150Z',pants,ink)
      +mirror(path('M60 185H74','none','#fff4',4));
    const feet=mirror(path('M57 187Q68 191 78 187L79 203Q63 207 44 203Q41 192 57 187Z',shoe,ink)
      +path('M46 199Q61 202 77 199V202Q61 205 46 202Z',light)
      +path('M55 193L62 195M62 191L68 193','none',light,2));
    return legs+feet+shirt(n);
  }
  function arms({skin:s,clothes:n}){
    const hand=path('M43 124Q35 133 25 133C20 132 18 139 22 140C12 148 22 156 31 152Q45 148 54 138Z',s,ink)
      +path('M21 147L25 144','none','#aa4f4288',1.5);
    const sleeve=path('M63 112Q49 113 38 126L54 144 68 132',fabrics[n][0],ink)
      +path('M44 125L55 137','none','#fff6',3);
    return hand+sleeve+'<g class="abc-doll-wave">'+group('translate(168 0) scale(-1 1)',hand+sleeve)+'</g>';
  }
  function extras(n){
    return n===4?mirror(oval(47,126,21,16,'#dcfaff',ink)):n===6?
      path('M54 155Q34 182 9 163L12 177 24 177 24 186 35 183 40 190Q60 187 72 167','#7ecf70',ink):'';
  }
  function lunaHead(pose){
    const p=person('luna',choices());
    return svg(backHair(p)+head(p,pose==='cheer'),'0 -19 168 168',256);
  }
  function portrait(who='luna'){
    const p=person(who,choices());
    const face=layer=>p.adult?group('translate(11 10) scale(.87)',layer):layer;
    return svg(extras(p.clothes)+face(backHair(p))+arms(p)+clothes(p.clothes)+path('M74 96V111Q84 122 94 111V96',p.skin,ink,2)+face(head(p)));
  }

  function item(k,i){
    const p=person('luna',choices());
    if(k==='clothes')return svg(extras(i)+clothes(i),i===6?'5 102 128 108':'16 102 136 108');
    if(k==='style'){
      const cut={...p,extra:0,style:i};
      return svg(backHair(cut)+head(cut),'0 -18 168 168');
    }
    if(k==='extra'){
      if(!i)return svg(dot(0,0,19,'none','#ac7592',4)+path('M-13 13L13-13','none','#ac7592',4),'-28 -28 56 56');
      const boxes=['','83 7 60 60','20 -40 128 128','27 18 114 114','92 13 54 54','46 -19 76 76','54 -12 60 60','89 14 50 50'];
      return svg(accessory(i),boxes[i]);
    }
    const color=(k==='skin'?skins:dyes)[i];
    return svg(dot(32,32,26,color,ink,2)+path('M15 25Q18 18 24 16','none','#fff7',5),'0 0 64 64');
  }
  const dice=svg(path('M9 5H23Q27 5 27 9V23Q27 27 23 27H9Q5 27 5 23V9Q5 5 9 5Z',light,ink)
    +[[11,11],[21,11],[16,16],[11,21],[21,21]].map(([x,y])=>dot(x,y,2.2,ink)).join(''),'0 0 32 32');
  const reset=svg(path('M7 14A10 10 0 1 1 9 24M6 6V15H15','none',ink,3.4),'0 0 32 32');
  const done=svg(path('M5 16L13 24 27 8','none',ink,4.5),'0 0 32 32');
  function mount(host,api){
    use(api.book);
    const four=window.ABCHouse.age()===4,bts=window.ABCHouse.bts();
    // Keep the same five saved indices. BTS uses the last three for member,
    // stage lights and backdrop, independent of the portrait's appearance.
    const labels=bts?['Outfit','Extras','Member','Lights','Set']:tabLabels;
    const options=bts?{...swatches,
      style:BTSHouse.names.slice(0,7),
      dye:['Purple','Gold','Mint','Pink','Blue','Peach','Silver','White'],
      skin:['Magic Shop','Spring Day','Blue & Grey','Sunset','Butter','Black Swan','Sea','Dawn']
    }:swatches;
    const lights=['#bf8dff','#ffd36b','#74ffdb','#ff98cd','#80caff','#ff996d','#c4d3e6','#fff'];
    const sets=['#4b2887','#b75080','#295da7','#b74739','#a86b05','#17172b','#15665b','#563e67'];
    const resetName=bts?'Reset my outfit':'Reset to Luna';
    const root=document.createElement('div');
    root.className=bts?'abc-dressing dress-tour':'abc-dressing';
    root.innerHTML=`<div class="dress-room">
      <div class="dress-stage">
        <button type="button" aria-label="Wave hello" class="dress-doll"></button>
        <div class="dress-sparkles">${svg(move(17,112,.96,sparkle)+move(5,97,.5,sparkle)+move(151,33,1.3,sparkle)+move(163,50,.68,sparkle))}</div>
      </div>
      <div class="dress-box">
        <div class="dress-tabs" role="group" aria-label="Choose what to change"></div>
        <div class="dress-items" role="group"></div>
        <div class="dress-actions">
          <button type="button" aria-label="${resetName}">${reset}<span>Reset</span></button>
          <button type="button" aria-label="Surprise outfit">${dice}<span>Mix</span></button>
          <button type="button" aria-label="Done">${done}<span>Done</span></button>
        </div>
      </div>
    </div>`;
    host.replaceChildren(root);
    const find=name=>root.querySelector('.dress-'+name);
    const doll=find('doll'),items=find('items'),bar=find('tabs');
    let current=bts?'style':'clothes';
    function paintDoll(){
      if(!bts){doll.innerHTML=portrait();return;}
      const look=choices(),i=member(),stage=find('stage');
      stage.style.setProperty('--spot',lights[look.dye]);
      stage.style.setProperty('--set',sets[look.skin]);
      const p=person('luna',{...look,skin:0});
      const neck=path('M74 91V111Q84 122 94 111V91',p.skin,ink,2);
      doll.innerHTML=svg(extras(p.clothes)+arms(p)+clothes(p.clothes)+neck);
      doll.append(BTSHouse.face(i));
      doll.insertAdjacentHTML('beforeend',svg(accessory(p.extra)));
      doll.setAttribute('aria-label',BTSHouse.names[i]+' on stage. Tap for the next member.');
      const badge=document.createElement('span');
      badge.textContent=i===1&&p.clothes===3?'The Astronaut':i===2&&p.extra===2?'Meowgust D':BTSHouse.tag(i);
      doll.append(badge);
      const tab=bar.children[tabs.indexOf('style')];
      tab.querySelector('canvas')?.remove();
      tab.prepend(BTSHouse.face(i));
    }
    function preview(k,i){
      if(!bts)return item(k,i);
      if(k==='style')return '<span>'+(i===6?'JK':BTSHouse.names[i])+'</span>';
      if(k==='dye'||k==='skin'){
        const color=(k==='dye'?lights:sets)[i];
        return svg(dot(32,32,26,color,ink,2)+move(32,32,1.45,k==='dye'?star:sparkle),'0 0 64 64');
      }
      return item(k,i);
    }
    // Opening Luna's wardrobe always starts in free play. Only the next
    // optional challenge is saved, never a requirement to finish one.
    const costumes=[[3,7],[4,4],[6,5],[7,3],[1,6],[5,2],[2,1],[0,4]];
    const outfits=['strawberry dress','overalls','rainbow outfit','astronaut suit',
      'bumblebee outfit','ballerina outfit','dinosaur suit','sailor outfit'];
    let clue,leaveMatch,target,solved=false;
    function missing(){
      const look=choices();
      return ['clothes','extra'].find(k=>look[k]!==target[k]);
    }
    function describe(){
      if(!bts){
        if(missing()==='clothes')return 'Tap the '+outfits[target.clothes]+'.';
        return 'Tap the '+options.extra[target.extra].toLowerCase()+'.';
      }
      return 'Can you match both pictures? '+options.clothes[target.clothes]+' and '+options.extra[target.extra].toLowerCase()+'!';
    }
    function paintClue(){
      if(!bts){
        leaveMatch.hidden=!target;
        const k=target&&!solved&&missing();
        const label=!target?'Match an outfit':solved?'Next outfit':describe();
        const picture=!target?svg(star,'-13 -13 26 26'):solved?done:item(k,target[k]);
        clue.setAttribute('aria-label',label);
        clue.innerHTML='<span>'+picture+'</span>'+label;
        return;
      }
      clue.setAttribute('aria-label',solved?'Next outfit':describe());
      const look=choices();
      clue.innerHTML=(solved?'Next →':'<i class="abc-speaker"></i>')+
        ['clothes','extra'].map(k=>`<span class="${look[k]===target[k]?'dress-check':''}">${item(k,target[k])}</span>`).join('');
    }
    function nextClue(){
      solved=false;
      let index=Number.isSafeInteger(book.costume)&&book.costume>=0?book.costume%costumes.length:0;
      do{
        const [clothes,extra]=costumes[index];
        target={clothes,extra};
        index=(index+1)%costumes.length;
      }while(!missing());
      target.next=index;
      paintClue();
      if(!bts)show(missing());
      api.speak(describe());
    }
    function freePlay(){
      target=null;solved=false;
      api.stop();paintClue();markSelection();
    }
    function hint(){
      if(solved)return ABCFamily.point(clue);
      const k=missing();
      show(k);
      ABCFamily.point(items.children[target[k]]);
      api.speak(bts?'Try '+options[k][target[k]]+'!':describe());
    }
    function wave(){
      if(bts)return;
      doll.classList.remove('waving');
      void doll.offsetWidth;
      doll.classList.add('waving');
    }
    function pick(parent,label,art,fn){
      const b=document.createElement('button');
      b.type='button';b.setAttribute('aria-label',label);b.innerHTML=art;
      b.onclick=fn;parent.append(b);return b;
    }
    function markSelection(){
      const chosen=bts&&current==='style'?member():choices()[current];
      const k=!bts&&target&&!solved&&missing();
      [...items.children].forEach((b,i)=>{
        b.setAttribute('aria-pressed',String(i===chosen));
        b.classList.toggle('dress-target',k===current&&target[k]===i);
      });
    }
    function show(k){
      current=k;
      [...bar.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(tabs[i]===k)));
      items.setAttribute('aria-label',labels[tabs.indexOf(k)]);
      items.replaceChildren();
      options[k].forEach((label,i)=>{
        const choice=pick(items,label,preview(k,i),()=>{
          change({...choices(),[k]:i},!bts&&k==='skin'?'':label);
        });
        if(bts&&k==='style'){
          choice.className='dress-member';
          choice.prepend(BTSHouse.face(i));
        }
      });
      markSelection();
    }
    const [restore,mix,finish]=find('actions').children;
    function labelRestore(){
      const undo=undoLooks.has(book.look);
      restore.setAttribute('aria-label',undo?'Undo':resetName);
      restore.querySelector('span').textContent=undo?'Undo':'Reset';
    }
    function change(next,line,undo=null){
      if(undo)undoLooks.set(next,undo);
      book.look=next;
      labelRestore();
      paintDoll();
      wave();markSelection();
      if(target&&!solved){
        if(!missing()){
          solved=true;book.costume=target.next;api.reward();
          line=bts?'Both pictures match! Tap Next for another outfit.':'You dressed Luna! You earned three tickets!';
        }else if(!bts){
          // Open Extras for the child as soon as the outfit is on.
          show(missing());
          line=describe();
        }
        paintClue();
      }
      api.save();api.refresh();api.pass();
      if(line)api.speak(line);
    }
    const icons=[item('clothes',bts?3:0),item('extra',5),bts?'':item('style',0),
      svg(dot(14,14,9,'#eb5f81',ink,1.6)+dot(28,14,9,gold,ink,1.6)+dot(21,27,9,'#41baaa',ink,1.6),'0 0 42 42'),
      bts?preview('skin',0):svg(head({...person('luna',choices()),style:7,extra:0}),'20 7 128 128')];
    tabs.forEach((k,i)=>pick(bar,labels[i],icons[i]+'<span>'+labels[i]+'</span>',()=>{
      if(k!==current){
        const previous=current;
        api.remember(()=>show(previous));
        show(k);
      }
      api.speak(labels[i]);
    }));
    labelRestore();
    restore.onclick=()=>{
      const previous=undoLooks.get(book.look);
      if(previous)return change(previous);
      change({},bts?'Back to your first outfit!':'Back to Luna!',choices());
    };
    mix.onclick=()=>{
      const now=choices();
      const roll=k=>(now[k]+1+Math.floor(Math.random()*(options[k].length-1)))%options[k].length;
      change({...now,clothes:roll('clothes'),extra:roll('extra')},'Surprise!',undoLooks.get(book.look)||now);
    };
    finish.onclick=()=>api.home();
    doll.onclick=()=>{
      if(!bts){wave();api.speak('Hello!');return;}
      const style=(member()+1)%7;
      change({...choices(),style},BTSHouse.names[style]);
    };
    host.hint=()=>{
      if(target)return hint();
      const now=bts&&current==='style'?member():choices()[current];
      const next=(now+1)%options[current].length;
      ABCFamily.point(items.children[next]);
      api.speak('Can you try '+options[current][next]+'?');
    };
    paintDoll();show(current);
    if(four){
      root.classList.add('dress-missions');
      const panel=document.createElement('div');
      panel.className='dress-guide';
      root.firstElementChild.prepend(panel);
      clue=pick(panel,'Match an outfit','',()=>{
        if(!target||solved)return nextClue();
        if(bts)return api.speak(describe());
        hint();
      });
      clue.className='dress-clue';
      if(bts)nextClue();
      else{
        leaveMatch=pick(panel,'Stop matching','×',freePlay);
        leaveMatch.className='dress-stop';
        host.back=()=>{
          if(!target)return false;
          freePlay();return true;
        };
        paintClue();
      }
    }
    return ()=>root.remove();
  }
  return {use,portrait,lunaHead,mount,member};
})();
