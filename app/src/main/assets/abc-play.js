/* The picture buttons, faces, numbers and prompts all work without a network.
   The vocabulary games share their recordings with the tracing cards. */
'use strict';
window.ABCPlay=(()=>{
  const lessons=[['trace','Learn the Alphabet'],['puppies','Puppies'],['count','Count'],['find','Listen'],['twins','Twins'],['build','Build']];
  const animals='猫兔鸟狗鱼牛',pictures=Array.from('木月兔日鱼狗花猫山鸟牛雨');
  const four=()=>ABCHouse.age()===4;
  const card=ch=>ABCHouse.bts()?ABCKorean.word(ch):ABCCards.find(row=>row[0]===ch);
  const words=(ch,language='both')=>{
    const [,en,sound,ko]=card(ch),a=['english',en],b=ABCHouse.bts()?['korean',ko]:['mandarin',sound];
    return language==='english'?[a]:language==='both'?[a,b]:[b];
  };
  function shuffle(list){
    for(let i=list.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    return list;
  }
  function art(kind,happy=false){
    const i=pictures.indexOf(kind),holder=document.createElement('div');
    if(i>=0){
      holder.innerHTML=ABCPorch.sheet('words',i,4,3);
    }else{
      const carrot=`<g transform="rotate(26 50 50)">
        <path fill="#499047" d="M49 38Q19 12 33 9Q41 6 45 22Q40 1 53 3Q63 6 54 24Q66 3 72 13Q78 22 53 38"/>
        <path d="M30 39Q29 26 51 27T70 44Q66 75 54 94Q50 100 45 91Q31 63 30 39" fill="#ff8739" stroke="#d8562e" stroke-width="3"/>
        <path d="M34 44l13 1m7 13 11-1M40 70l8 1" stroke="#d35e26" stroke-linecap="round" stroke-width="4"/>
        <path d="M38 36q6-6 17-4" stroke="#ffd377" stroke-linecap="round" stroke-width="4" fill="none"/></g>`;
      const door=`<path d="M13 90V44a37 37 0 0 1 74 0V90Z" fill="#c48046" stroke="#9b5b3a" stroke-width="4"/>
        <path d="M19 90V44a31 31 0 0 1 62 0V90Z" fill="#53bfae" stroke="#ffdd91" stroke-width="4"/>
        <path d="M33 87V33m17 54V21m17 66V33" stroke="#289083" stroke-width="2"/>
        <path d="M50 64Q18 43 38 35Q45 32 50 40Q55 32 62 35Q82 43 50 64" fill="#ffdc7c"/>
        <circle cx="71" cy="65" r="6" fill="#ffcb58" stroke="#a66b31" stroke-width="2"/>`;
      holder.innerHTML=`<svg aria-hidden="true" class="ah-guest" viewBox="0 0 100 100">${kind==='door'?door:carrot}</svg>`;
    }
    const picture=holder.firstElementChild;
    if(happy)picture.classList.add('ah-smile');
    return picture;
  }
  function button(parent,label,click){
    const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',label);
    b.onclick=click;parent.append(b);return b;
  }
  function hop(el){
    if(ABCHouse.bts()||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    el.animate([{transform:'translateY(0)'},{transform:'translateY(-8px)'},{transform:'translateY(0)'}],{duration:300});
  }
  // Hints always leave the last move to the child. The mitten points at a
  // tappable object even when the device has no local speech engine.
  const mitten=`<svg class="ad-hand" viewBox="0 0 70 72" aria-hidden="true">
    <g stroke="#293f59" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
      <path d="M10 24H4M13 13 8 8M25 10V4" stroke="#e6741d" stroke-width="4"/>
      <path d="M33 58C22 57 11 51 6 45C0 37 8 32 17 37L24 40L14 26C9 18 18 12 23 19L34 32C32 23 41 22 44 28C46 22 52 25 53 29C64 25 65 42 58 51L47 62Z" fill="#fffdec"/>
      <path d="M31 61 55 46Q58 44 61 47L66 55L40 71Z" fill="#ffbf36"/>
      <circle cx="56" cy="53" r="2" fill="#fff" stroke="none"/>
    </g></svg>`;
  function pointAt(b){
    b.dataset.help='';
    if(!b.querySelector('.ad-hand'))b.insertAdjacentHTML('beforeend',mitten);
  }
  function clearHints(board){
    for(const b of board.querySelectorAll('[data-help]')){
      delete b.dataset.help;
      b.querySelector('.ad-hand')?.remove();
      b.querySelector('.ad-peek')?.remove();
    }
  }
  const digits='一二三四五六七八九十';
  // BTS uses the same countable targets for tracing, sums and arrays.
  // Three rappers, four singers, V for five and all seven in chant order.
  const fanLines=[
    'Zero cards in the album.', 'One leader · RM', 'Jung Kook · two bunny ears',
    'Three on the rap line', 'Four on the vocal line', 'V is five in Roman numerals.',
    'Six cards. One more for the set!', 'All seven · OT7', 'Two rows of four',
    'Three rows of three', 'Two rows of five'
  ];
  const fanSets={2:[6,6],3:[0,2,3],4:[1,4,5,6],5:[5,0,1,2,3],6:[0,1,2,3,4,5]};
  const fanMember=(n,i)=>fanSets[n]?.[i]??i%7;
  function fanPhoto(i,size=90,x=5){
    // A nested SVG otherwise takes the whole row as its viewport in WebView.
    const card=BTSHouse.avatar(i).replace('<svg ', '<svg width="100" height="100" ');
    return '<g class="an-pc" transform="translate('+x+' '+x+') scale('+size/100+')" pointer-events="none">'+card+'</g>';
  }
  function fanTile(n,i){
    const member=fanMember(n,i);
    return '<rect x="3" y="3" width="94" height="94" rx="22" fill="'+BTSHouse.colors[member]+'" stroke="#543887" stroke-width="5"/>'+fanPhoto(member);
  }
  function fanCount(n){
    const cols=[1,1,2,3,2,3,3,4,4,3,5][n]||5,rows=Math.max(1,Math.ceil(n/cols));
    const units=Array.from({length:n},(_,i)=>{
      const r=Math.floor(i/cols),offset=r===rows-1?(rows*cols-n)/2:0;
      return '<g data-unit="'+(i+1)+'" transform="translate('+((i%cols+offset)*100)+' '+r*100+')">'+fanTile(n,i)+'</g>';
    }).join('');
    const zero='<ellipse cx="50" cy="50" rx="33" ry="43" fill="#f7ebff" stroke="#8553bf" stroke-width="9"/>';
    return '<svg class="an-friend" aria-hidden="true" viewBox="0 0 '+cols*100+' '+rows*100+'">'+(units||zero)+'</svg>';
  }

  // Count from the bottom, reading each row from left to right.
  function numberFriend(n){
    if(window.ABCHouse?.bts())return fanCount(n);
    const svg=(w,h,body)=>`<svg class="an-friend" viewBox="0 0 ${w} ${h}" aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
    const ink='#311c32';
    const oval=(x,y,w,h,color)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${color}"/>`;
    const path=(d,color='none',stroke='none',weight=0)=>`<path d="${d}" fill="${color}" stroke="${stroke}" stroke-width="${weight}"/>`;
    const eye=(x,y,blink=false)=>blink?path(`M${x-8} ${y+3}q8-13 16 0`,'none',ink,5):
      oval(x,y,9,12,ink)+oval(x-2.7,y-4.6,3.5,3.5,'white')+oval(x+3,y+5,1.8,1.8,'#ab8fbb');
    if(!n){
      const ring=(width,stroke)=>`<ellipse cx="55" cy="59" rx="38" ry="43" stroke="${stroke}" stroke-width="${width}"/>`;
      return svg(110,118,ring(28,'#276683')+ring(23,'#35bfd2')+
        path('M17 57C17 4 91-1 93 57','none','#8ee9e7',20)+path('M22 33Q28 19 46 13','none','white',5)+
        oval(16,45,2.6,2.6,'white')+oval(91,82,2.8,2.8,'white')+
        '<g transform="translate(24 63) scale(.62)">'+eye(27,54)+eye(73,54)+path('M42 61q8 11 16 0','none',ink,4)+'</g>');
    }
    const columns=n===9?3:[4,6,8,10].includes(n)?2:1;
    const w=100*columns,h=100*n/columns;
    const body=['','#fb373a','#ff9828','#ffe725','#7fcd46','#32c6ef','#a044ba','','#fb56aa','','#fffdfa'];
    const edge=['','#bc1328','#d76015','#e9a821','#48a03d','#11a2cd','#6c258e','','#d72e7c','#797985','#e62d39'][n];
    const limb=['','#962136','#733456','#c3313b','#21683c','#115287','#612471','#593584','#a91261','#393445','#b50e30'][n];
    const rainbow=['#f9373b','#ff9820','#ffe525','#66c84d','#22c8ef','#4256b9','#b94ba7'];
    const group=(transform,shape)=>`<g transform="${transform}">${shape}</g>`;
    const pair=shape=>shape+group(`translate(${w} 0) scale(-1 1)`,shape);
    const line=(d,c=limb,t=13)=>path(d,'none',c,t);
    const rect=(x,y,a,b,r,color,stroke='none',width=0)=>`<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="${r}" fill="${color}" stroke="${stroke}" stroke-width="${width}"/>`;
    function block(i){
      const x=i%columns*100,y=h-100-Math.floor(i/columns)*100;
      const tint=n===7?rainbow[i]:n===9?['#92929f','#bbbcc6','#ecebef'][i/3|0]:body[n];
      const stroke=n===7?['#ce1920','#d45d0b','#eab215','#44a32f','#0ca6ce','#32419a','#9e378e'][i]:edge;
      return `<g data-unit="${i+1}" transform="translate(${x} ${y})">`+
        (x===w-100?path('M95 2L106-4V91L97 99H94Z',stroke):'')+
        (y===0?path('M1 4L10-4H106L98 5Z',tint):'')+
        rect(1,1,98,98,6,tint,stroke,n===10?5:3)+
        path('M4 52V10Q4 4 10 4H92Q49 12 4 52Z','#ffffff21')+
        line('M6 45V12Q6 6 12 6H87','#ffffff4a',4)+
        line('M11 94H89Q94 94 94 89V13','#3a194516',6)+'</g>';
    }
    function star(x,y,r,color){
      return path(Array.from({length:10},(_,i)=>{
        const a=i*Math.PI/5,t=i%2?r*.57:r;
        return (i?'L':'M')+Math.round(x+Math.sin(a)*t)+' '+Math.round(y-Math.cos(a)*t);
      }).join('')+'Z',color,color,4);
    }
    function lens(x,y,r,frame,square=false){
      const rim=square?rect(x-r,y-r,r*2,r*2,4,'#fff',frame,r*.18):
        `<circle cx="${x}" cy="${y}" r="${r}" fill="white" stroke="${frame}" stroke-width="${r*.19}"/>`;
      const u=x+Math.sign(w/2-x)*r*.14,v=y+r*.03;
      return rim+oval(u,v,r*.52,r*.56,'#201928')+oval(u-r*.14,v-r*.24,r*.15,r*.15,'#fff')+
        oval(u+r*.24,v+r*.18,r*.08,r*.08,'#8b86a1');
    }
    const smile=(y,scale,color=limb,angle=0)=>group(`translate(${w/2} ${y}) rotate(${angle}) scale(${scale})`,
      path('M-29-2Q0 5 29-2C25 28-23 30-29-2Z','#550e2b',color,5)+
      path('M-26 1Q0 7 26 1Q25 4 22 7Q0 13-22 7Z','white')+path('M-14 16Q-3 9 12 17Q-1 23-14 16','#ff7089'));
    // The raised gloves show all five fingers.
    const glove=(x,y,angle,color)=>group(`translate(${x} ${y}) rotate(${angle})`,
      path('M-15 21Q-24 16-25 2L-34-13Q-36-21-27-19L-17-10L-24-34Q-23-42-15-38L-7-15L-9-43Q-5-51 2-45L4-15L9-39Q15-46 20-37L14-10L23-25Q32-30 32-20L24 4Q20 19 10 21Z',color,limb,3)+
      line('M-15 22H11','#fff',6)+line('M-16 15H13',limb,6));
    let arms='',head='',face='',detail='',side=53,top=12;
    const armsUp=(y,m=1)=>pair(group(`translate(0 ${y}) scale(${m})`,line('M3 0Q-30-3-42-39')+oval(-42,-39,8,10,limb)));
    const facePair=(x,y,r,c,square=false)=>pair(lens(x,y,r,c,square));
    switch(n){
      case 1:
        arms=armsUp(63);
        face=lens(50,37,28,'#a62038')+smile(74,.81,'#9a1428',-7);
        break;
      case 2:
        arms=line('M4 115Q-33 116-43 81M97 115Q143 111 136 153');
        face=line('M1 46H99','#6b286e',8)+facePair(26,46,21,'#712275')+smile(85,.85,'#ac3155',5);
        break;
      case 3:
        top=55;
        head=path('M7-42L30-19L50-44L70-19L93-42L83 4H17Z','#ff4047','#c81732',4)+
          [7,50,93].map(x=>oval(x,-43,8,8,'#ffcc16')).join('');
        arms=armsUp(152);
        face=facePair(27,48,20,'#cf3736')+smile(88,1,'#d42532',-6);
        detail=[143,198,253].map(y=>oval(50,y,15,15,'#be1729')+oval(50,y-2,14,13,'#ef2630')+oval(45,y-7,4,3,'#ff8c74')).join('');
        break;
      case 4:
        side=68;
        arms=armsUp(142,1.25);
        face=pair(rect(19,17,70,14,2,limb))+facePair(55,78,33,'#29794b',true)+smile(137,1.65);
        break;
      case 5:
        side=128;
        arms=line('M3 174Q-43 173-63 100M98 174Q152 157 158 211',limb,15)+glove(-70,91,-24,'#2973cc');
        face=star(23,51,35,'#134996')+lens(23,51,17,'#0e438c')+lens(73,51,19,'#145688')+smile(96,1,'#0d4d86',-5);
        break;
      case 6:
        side=76;
        arms=line('M3 157Q-47 145-60 105M196 156Q246 150 257 187',limb,18);
        detail=pair([28,173,262].map(y=>oval(48,y,22,22,'#f6bbff')).join(''));
        face=pair(line('M21 68L7 59M26 59L14 43M36 52L32 36',limb,6))+
          facePair(57,80,31,'#541768')+smile(121,1.35,'#530d61',-4);
        break;
      case 7:
        side=81;top=79;
        head=rainbow.map((c,i)=>group(`rotate(${(i-3)*18} 50 3)`,line('M50 6Q39-33 50-59',c,22))).join('');
        arms=line('M3 200Q-45 205-63 135M96 202Q153 210 164 155',limb,18);
        face=line('M1 65H98','#ffdf26',11)+facePair(26,65,21,'#fee42b')+smile(111,.98,'#5d226c',-4);
        break;
      case 8:
        side=103;
        arms=pair(line('M2 146Q-63 140-77 71M3 211Q-35 192-86 218M2 277Q-71 280-71 337',limb,22));
        face=path('M-13 41Q52 65 99 48Q140 67 213 41L197 90Q159 145 100 106Q30 147 3 89Z','#851450')+
          facePair(57,85,28,'#76134a')+smile(140,1.55,'#87194d',-3);
        break;
      case 9:
        side=79;
        arms=line('M3 171Q-35 174-61 214M297 171Q349 169 363 110',limb,21);
        face=pair(path('M27 45Q76 10 132 33L126 53Q65 41 33 66Z',limb))+
          facePair(86,112,47,'#57515c')+smile(193,2.36,'#423747',-4);
        break;
      case 10:
        side=133;
        arms=pair(line('M0 193Q-52 174-73 105',limb,20)+glove(-75,96,-23,'#f32c41'));
        face=pair(star(51,67,56,'#ed1632'))+facePair(51,67,27,'#cf0a27')+smile(137,1.67,'#e31d30',4);
        break;
    }
    const legs=pair(group(`translate(${w*.28} ${h-4}) scale(${w===100?1:1.45})`,
      line('M0 0L-4 34',limb,15)+oval(-8,35,13,8,limb)));
    const units=Array.from({length:n},(_,i)=>block(i)).join('');
    return svg(w+2*side,h+top+(w===100?49:69),group(`translate(${side} ${top})`,arms+legs+units+head+detail+face));
  }


  // Whole numbers in the two voices. Ten comes first in 十七, last in 七十.
  const smallWords='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  const tensWords='zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
  const tones='líng yī èr sān sì wǔ liù qī bā jiǔ shí'.split(' ');
  const numberLang=()=>ABCHouse.bts()?'ko':'zh-CN';
  // Keep the native Korean counting words already used for the carrots.
  // Say compounds in one utterance so the device reads a whole number.
  const koreanTens=['','열','스물','서른','마흔','쉰','예순','일흔','여든','아흔'];
  const koreanReadings=['','yeol','seumul','seoreun','maheun','swin','yesun','ilheun','yeodeun','aheun'];
  function numberName(n){
    const d=Math.floor(n/10),u=n%10;
    const en=n===100?'one hundred':n<20?smallWords[n]:tensWords[d]+(u?'-'+smallWords[u]:'');
    if(ABCHouse.bts()){
      if(!n)return {en,glyph:'영',reading:'yeong'};
      if(n===100)return {en,glyph:'백',reading:'baek'};
      const [one,,reading]=u?ABCKorean.word(digits[u-1]):['','',''];
      return {en,glyph:koreanTens[d]+one,reading:[koreanReadings[d],reading].filter(Boolean).join(' ')};
    }
    if(n===100)return {en,glyph:'一百',reading:'yì bǎi'};
    const parts=d?[...(d===1?[]:[d]),10,...(u?[u]:[])]:[u];
    return {en,glyph:parts.map(i=>('零'+digits)[i]).join(''),reading:parts.map(i=>tones[i]).join(' ')};
  }
  function numberSounds(n,voice){
    const {en,glyph,reading}=numberName(n);
    const english=en.split(/[- ]/).map(w=>['english',w]);
    const other=ABCHouse.bts()?[['korean',glyph]]:reading.split(' ').map(w=>['mandarin',w]);
    return voice==='both'?[...english,...other]:voice==='english'?english:other;
  }
  const lines=[
    'Pop! No blocks at all.', 'One big eye. Just me!', 'Two eyes, two lenses. A pair!',
    'Count my three red buttons!', 'Two by two. I’m a square!', 'High five! Count my fingers.',
    'Roll with me! Three pairs of dots.', 'Seven colors make my rainbow!',
    'Wiggle! Four pairs make eight!', 'Three rows of three. Another square!', 'Two towers of five. High ten!'
  ];
  const modes={write:['123','Write a number'],hanzi:['中文','Write in Chinese'],plus:['+','Add'],times:['×','Multiply'],more:['•••','More games and voices']};
  const rainbow=['#f44d54','#ff922f','#ffcd2c','#55c869','#20bfde','#5369e6','#ab5ad5'];
  const paint=['#9cd9ef',rainbow[0],rainbow[1],rainbow[2],rainbow[3],rainbow[4],'#9051d6','#894ed4','#f44195','#95a5b6','#fffafa'];
  function toolbar(host,open,mode){
    const bar=document.createElement('div');
    bar.className='an-tools';
    for(const [id,[label,name]] of Object.entries(modes)){
      if(!mode&&id==='hanzi')continue;
      const b=button(bar,name,()=>open(id));
      b.dataset.math=id;b.textContent=label;
      if(mode)b.setAttribute('aria-pressed',String(id===(modes[mode]?mode:'more')));
    }
    host.append(bar);
  }
  function numberLabel(n){
    const {en,glyph,reading}=numberName(n);
    return `<span class="an-label"><b>${n}</b><b lang="${numberLang()}">${glyph}</b><small>${en}</small><small>${reading}</small></span>`;
  }

  // Addition uses two color-coded collections. In a product each row is
  // another copy of the first factor, so ten times seven is seven tens.
  function tiles(a,b,op){
    const rows=op==='+'?[a,b].filter(Boolean):Array(b).fill(a);
    if(!rows.length||!a&&op==='×')return numberFriend(0);
    let count=0;
    const groups=rows.map((n,r)=>{
      let cells='';
      for(let i=0;i<n;i++){
        const k=op==='+'?n:a;
        const color=op==='×'&&b===7?rainbow[r]:k===7?rainbow[i]:paint[k];
        const border=k===10&&color===paint[10]?'#ed4656':'#24375042';
        cells+=`<g data-unit="${++count}" transform="translate(${i*32},0)">
          <rect width="29" height="29" rx="6" fill="${color}" stroke="${border}" stroke-width="2"/>
          <path d="M5 6H22" stroke="white" opacity=".42" stroke-width="3" stroke-linecap="round"/>${ABCHouse.bts()?fanPhoto(count===22?6:(count-1)%7,27,1):''}</g>`;
      }
      return `<g data-group="${r+1}" data-count="${count}" transform="translate(2 ${2+35*r})">${cells}</g>`;
    });
    return `<svg class="an-tiles" aria-hidden="true" viewBox="0 0 ${32*Math.max(...rows)+1} ${35*rows.length-2}">${groups.join('')}</svg>`;
  }
  // Each multiplication board gets its own set. Count In and addition still
  // use the ordered prefix of cards or blocks for their existing activities.
  function blockSelection(units,byTouch){
    const touched=new Set();
    return block=>{
      if(!block)touched.clear();
      else if(byTouch)touched.add(block);
      else return new Set(units.slice(0,Number(block.dataset.unit)));
      return touched;
    };
  }
  // Line up one friend with the rows and one with the columns. The original
  // drawings supply the face and the exact paint of each individual block.
  function productBoard(host,a,b,hear,solved){
    const w=b*100,h=a*100,concert=ABCHouse.bts();
    const seq=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
    function axis(n,index){
      const top=index===1,source=document.createElement('template');
      if(ABCHouse.bts()){
        const portraits=seq(n,i=>`<g data-axis-unit="${i+1}" transform="translate(${top?100*i:0} ${top?0:100*i})">${fanTile(n,i)}</g>`);
        return `<g role="button" tabindex="0" data-operand="${index}" aria-label="${n} ${top?'across':'down'}" transform="${top?'translate(0 -137)':'translate(-137 0)'}">${portraits}</g>`;
      }
      source.innerHTML=numberFriend(n);
      const units=[...source.content.querySelectorAll('[data-unit]')];
      // The face, crown and hair are drawn on top of the last block. Move
      // Three's buttons and Six's dots onto their new, single-file bodies.
      const parts=[];
      for(let node=units.at(-1).nextElementSibling;node;node=node.nextElementSibling)parts.push(node.outerHTML);
      if(n===3)parts.splice(4,9);
      if(n===6)parts.splice(0,2);
      const columns=n===9?3:[4,6,8,10].includes(n)?2:1;
      const ink=units[0].querySelector('rect').getAttribute('stroke');
      const face='<g transform="translate(4 3) scale('+(.92/columns)+' '+((n===7?.68:n===3?.83:n===5?.78:.92)/columns)+')">'+parts.join('')+'</g>';
      const blocks=seq(n,i=>{
        const rect=units[n-i-1].querySelector('rect');
        const fill=rect.getAttribute('fill'),edge=rect.getAttribute('stroke');
        const spot=n===3?'#da233c':n===6?'#f6bbff':'';
        return `<g data-axis-unit="${i+1}" transform="translate(${top?100*i:0} ${top?0:100*i})">
          <rect x="3" y="3" width="94" height="94" rx="11" fill="${fill}" stroke="${edge}" stroke-width="6"/>
          <path d="M11 41V17Q11 11 17 11H83" fill="none" stroke="#fff" stroke-width="6" opacity=".38"/>
          <path d="M14 88H81Q88 88 88 81V17" fill="none" stroke="${edge}" stroke-width="9" opacity=".32"/>
          ${!i?face:spot?`<circle cx="50" cy="50" r="16" fill="${spot}"/><circle cx="45" cy="45" r="5" fill="#fff" opacity=".56"/>`:''}
        </g>`;
      });
      const length=n*100;
      const limbs=`<g transform="${top?'translate(0 100) rotate(-90)':'translate(0 0)'}" stroke="${ink}" stroke-width="11">
        <path d="M3 66Q-13 73-21 49M97 66Q112 71 119 52M28 ${length-3}v25h-9M72 ${length-3}v25h9"/>
        <circle cx="-21" cy="49" r="3"/><circle cx="119" cy="52" r="3"/></g>`;
      return `<g role="button" tabindex="0" data-operand="${index}" aria-label="${n} ${top?'across':'down'}" transform="${top?'translate(0 -137)':'translate(-137 0)'}">
        ${limbs}${blocks}</g>`;
    }
    const rows=seq(a,r=>`<g data-group="${r+1}" transform="translate(0 ${100*r})">`+
      seq(b,c=>{
        const k=r*b+c+1;
        const label=concert?k:`Square in row ${r+1}, column ${c+1}`;
        return `<g data-unit="${k}" transform="translate(${100*c} 0)" aria-label="${label}" role="button" tabindex="${k===1?0:-1}">
          <rect width="100" height="100" fill="transparent"/>
          <rect class="an-outline" x="6" y="6" width="88" height="88" rx="14"/>
          <g class="an-ink">
            <rect x="9" y="9" width="82" height="82" rx="11" fill="${['#4fdbc0','#70d5f8','#c8abff','#ffafba','#ffcf62'][r%5]}"/>
            <path d="M18 42V26Q18 18 26 18H64" stroke="white" opacity=".65" stroke-width="8"/>
            ${solved&&ABCHouse.bts()?fanPhoto(k===22?6:(k-1)%7,80,10):''}
          </g>
          <circle class="an-dot" cx="50" cy="50" r="14" fill="#245267"/>
        </g>`;
      })+'</g>');
    const high=b===7?198:b===3?188:174;
    host.innerHTML=`<svg viewBox="-174 -${high} ${w+210} ${h+high+36}" fill="none" stroke-linejoin="round" stroke-linecap="round"
      role="group" aria-label="${a} rows of ${b}" class="${solved?'an-filled':''}">
      <rect x="-9" y="-9" width="${w+18}" height="${h+18}" rx="26" fill="#fffdf2" stroke="white" stroke-width="7"/>
      ${axis(a,0)}${axis(b,1)}
      <circle cx="-87" cy="-101" r="44" fill="#fff4bf" stroke="#fff" stroke-width="6"/>
      <text x="-87" y="-100" fill="#224b62" text-anchor="middle" dy=".34em">×</text>
      ${rows}
    </svg>`;
    const counter=host.querySelector('text'),cells=[...host.querySelectorAll('[data-unit]')];
    // Both standalone sites forbid inline style attributes in SVG markup.
    // Delay each diagonal together, starting at the upper left.
    if(solved)cells.forEach((cell,i)=>{
      const diagonal=Math.floor(i/b)+i%b;
      cell.querySelector('.an-ink').style.animationDelay=Math.round(diagonal*480/(a+b))+'ms';
    });
    const axes=[...host.querySelectorAll('[data-operand]')];
    const axisUnits=axes.map(g=>g.querySelectorAll('[data-axis-unit]'));
    const select=blockSelection(cells,!concert);
    function count(item){
      const counted=select(item),total=counted.size;
      counter.textContent=total||'×';
      counter.style.fontSize=(total>99?37:total>9?52:70)+'px';
      for(const cell of cells){
        cell.classList.toggle('an-counted',counted.has(cell));
        cell.classList.toggle('an-current',cell===item);
      }
      const index=cells.indexOf(item);
      const pos=item?[Math.floor(index/b),index%b]:[];
      axisUnits.forEach((axis,i)=>axis.forEach((u,j)=>u.classList.toggle('an-pointed',j===pos[i])));
      return total;
    }
    function activate(item){
      if(item.hasAttribute('data-operand')){
        count(null);hear(item===axes[0]?a:b);
      }else{
        const k=count(item);
        hear(k);
        if(concert){
          const cue=host.parentElement.querySelector('.an-cue');
          if(cue)cue.textContent=k===22?'22 · 兔兔 · Jung Kook':solved?'★  +3 tickets':'Tap the answer';
        }
      }
    }
    host.onclick=e=>{
      const item=e.target.closest('[data-unit],[data-operand]');
      if(item)activate(item);
    };
    host.onkeydown=e=>{
      const item=e.target.closest('[data-unit],[data-operand]');
      if(!item)return;
      if(e.key==='Enter'||e.key===' '){e.preventDefault();activate(item);return;}
      const delta={ArrowRight:1,ArrowLeft:-1,ArrowDown:b,ArrowUp:-b}[e.key];
      if(!delta||!item.dataset.unit)return;
      e.preventDefault();
      const next=cells[Number(item.dataset.unit)-1+delta];
      if(next){item.tabIndex=-1;next.tabIndex=0;next.focus();}
    };
  }

  // Alternate from the first pair of questions so even a short round
  // includes both operations. Each practice mode has its own progress.
  const addition=[[1,1],[1,2],[2,1],[2,2],[3,1],[3,2],[4,1],[2,3],[1,4],[3,3],[5,1],[4,3],[4,4],[5,4],[5,5]];
  const products=[[2,2],[3,2],[2,3],[4,2],[3,3],[5,2],[4,3],[6,4],[4,4],[5,3],[3,5],[5,5]];
  function question(mode,index){
    const mixed=mode==='quiz';
    const times=mixed?index%2===1:mode==='times';
    const sequence=times?products:addition;
    const step=mixed?Math.floor(index/2):index;
    let pair=sequence[step];
    if(!pair){
      const random=limit=>1+Math.floor(Math.random()*limit);
      const a=random(four()?10:5);
      pair=[a,random(four()?10:times?5:10-a)];
    }
    const [a,b]=pair;
    const answer=times?a*b:a+b;
    const alternatives=shuffle([answer-1,answer+1,answer-2,answer+2].filter(v=>v>0&&v<=100));
    return {a,b,op:times?'×':'+',answer,choices:shuffle([answer,...alternatives.slice(0,four()?2:1)])};
  }

  let closeMath=null;
  // Count In returns directly to the yard. Keep each writing pad's strokes
  // with the current book in memory, separate from the save and other players.
  const pads=new WeakMap();
  function mathBack(){
    if(!closeMath)return false;
    closeMath();return true;
  }
  function numberRoom(initial,goal,book,save,award,say){
    if(closeMath)return;
    const concert=ABCHouse.bts(),pieces=concert?'photos':'blocks';
    const drafts=concert?(pads.get(book)||{}):null;
    if(concert)pads.set(book,drafts);
    const house=document.getElementById('abc-house'),focus=document.activeElement;
    // In standalone mode Escape only closes activities, never the yard.
    const fromYard=house.dataset.page==='yard';
    if(fromYard)house.dataset.page='numbers';
    const siblings=[...house.children].filter(c=>!c.inert);
    for(const c of siblings)c.inert=true;
    const room=document.createElement('section');
    room.id='abc-math';room.setAttribute('role','dialog');room.setAttribute('aria-label',concert?'Count In':'Number friends');
    room.setAttribute('aria-modal','true');
    // Route Escape through the same house navigation as the arrow and Android.
    room.onkeydown=e=>{
      if(e.key==='Escape'&&!e.defaultPrevented&&!e.isComposing){
        e.preventDefault();e.stopPropagation();ABCHouse.back();
      }
    };
    house.append(room);
    let mode,friend=goal,first=10,second=7,pick=null,result=false,busy=false,task,misses=0,dispose;
    const tabs=[];
    const hear=n=>say(...numberSounds(n,book.mathVoice));
    const reduced=()=>concert||matchMedia('(prefers-reduced-motion: reduce)').matches;
    const writing=()=>mode==='write'||mode==='hanzi';
    const roundKey=()=>mode==='quiz'?'numbers':mode;
    const current=()=>book.rounds[roundKey()]||0;

    function keepPad(){
      if(drafts&&writing())drafts[mode]={friend,result,task:dispose.draft()};
    }
    closeMath=force=>{
      if(!force&&dispose?.back?.())return;
      if(!force&&pick!==null){pick=null;render();return;}
      if(!force&&tabs.length){
        ({mode,friend,first,second,pick,result,task,misses}=tabs.pop());
        render();return;
      }
      keepPad();dispose?.();ABCHouse.stop();closeMath=null;room.remove();
      for(const c of siblings)c.inert=false;
      if(fromYard)house.dataset.page='yard';
      focus?.focus({preventScroll:true});
    };
    function switchMode(next,advance=false){
      if(next===mode&&!advance&&pick===null)return;
      if(concert)keepPad();
      else if(initial!=='quiz'&&mode&&next!==mode){
        if(tabs.length===64)tabs.shift();
        if(writing())task=dispose.draft?.()||task;
        tabs.push({mode,friend,first,second,pick,result,task,misses});
      }
      const sameFriend=writing();
      mode=next;result=false;pick=null;misses=0;task=null;
      if(writing()&&drafts?.[mode])({friend,result,task}=drafts[mode]);
      else if(writing()&&!sameFriend)friend=(current()+1)%11;
      if(['quiz','plus','times'].includes(mode))task=question(mode,current());
      render();
    }
    function render(){
      dispose?.();dispose=null;ABCHouse.stop();busy=false;
      room.replaceChildren();room.dataset.mode=mode;
      const head=document.createElement('div');
      head.className='an-head';room.append(head);
      const exit=button(head,'Back',ABCHouse.back);
      exit.innerHTML='<svg aria-hidden="true" viewBox="0 0 30 30"><path d="M13 6 4 15l9 9M5 15h21" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      // Numbers opens straight into the quiz. Switching the operation is
      // a filter within that activity, so Back still goes to the yard.
      if(initial==='quiz'){
        const bar=document.createElement('div');
        bar.className='an-tools an-operations';
        bar.setAttribute('role','group');bar.setAttribute('aria-label','Practice');
        for(const [id,symbol,label] of [['plus','+','Add'],['times','×','Multiply'],['quiz','','Both']]){
          const b=button(bar,label,()=>{if(!busy)switchMode(id);});
          b.dataset.operation=id;b.setAttribute('aria-pressed',String(id===mode));
          if(symbol)b.innerHTML='<b aria-hidden="true">'+symbol+'</b>';
          b.append(label);
        }
        head.append(bar);
      }else toolbar(head,switchMode,mode);
      const stage=document.createElement('div');
      stage.className='an-stage';stage.setAttribute('aria-live','polite');
      room.append(stage);
      if(pick!==null)picker(stage);
      else if(writing())write(stage);
      else if(task)lesson(stage);
      else if(mode==='more')more(stage);
      else if(mode==='meet'){meet(stage);hear(friend);}
      else arithmetic(stage);
      const selected=stage.querySelector('.an-picking [aria-pressed=true]')||head.querySelector('[aria-pressed=true]')||
        stage.querySelector(result?'[data-more]':'.an-question')||exit;
      selected.focus({preventScroll:true});
    }
    function write(stage){
      const chinese=mode==='hanzi',english=smallWords[friend];
      const prompt=()=>ABCHouse.speak(chinese?'Write '+english+' in Chinese.':'Write the number '+english+'.');
      function choose(n){friend=n;result=false;task=null;render();}
      dispose=ABCHouse.writeNumber(stage,{
        n:friend,chinese,english,finished:result&&task,draft:task,art:numberFriend(friend),hear:prompt,
        guide:book.numberGuide,setGuide(value){book.numberGuide=value;save();},
        change:choose,next(){choose((friend+1)%11);},
        done(strokes){
          if(!stage.isConnected||result)return;
          result=true;task=strokes;
          book.rounds[mode]=friend;
          award(chinese?[['mandarin',tones[friend]]]:numberSounds(friend,book.mathVoice));
        }
      });
      if(!result)prompt();
    }
    function more(stage){
      stage.classList.add('an-menu');
      const choices=document.createElement('div');
      stage.append(choices);
      for(const [id,symbol,name] of [
        ['meet',numberFriend(7),'Meet 0–10'],concert?['carrots',numberFriend(2),'Count photos']:['carrots',art('carrot').outerHTML,'Count carrots'],
        ['sum','+','Make a sum'],['groups','×','Make groups'],['quiz','+ ×','Mixed quiz']
      ]){
        const b=button(choices,name,()=>{
          if(id!=='carrots')return switchMode(id);
          closeMath(true);
          house.querySelector('[data-room=count]').click();
        });
        b.dataset.math=id;b.innerHTML='<span>'+symbol+'</span>'+name;
      }
      const voices=document.createElement('div');voices.className='an-voices';
      voices.setAttribute('role','group');voices.setAttribute('aria-label','Hear numbers in');
      for(const [id,label] of [['english','English'],['both','Both'],ABCHouse.bts()?['korean','한국어']:['mandarin','中文']]){
        const b=button(voices,label,()=>{
          book.mathVoice=id;save();
          for(const v of voices.children)v.setAttribute('aria-pressed',String(v===b));
          hear(friend);
        });
        b.dataset.voice=id;b.textContent=label;
        if(id==='mandarin'||id==='korean')b.lang=numberLang();
        b.setAttribute('aria-pressed',String(id===book.mathVoice));
      }
      stage.append(voices);
    }
    function lesson(stage){
      const {a,b,op,answer,choices}=task,times=op==='×';
      const question=times?a+' rows of '+b+'. How many squares?':'How many '+pieces+' altogether?';
      const spoken=times?smallWords[a]+' rows of '+smallWords[b]+'. How many squares?':
        smallWords[a]+' plus '+smallWords[b]+'. How many '+pieces+' altogether?';
      const ask=()=>ABCHouse.speak(spoken+' Tap the answer.');
      stage.classList.add('an-problem',times?'an-multiply':'an-add');
      const questionBar=button(stage,result?'Hear the answer':'Hear the question',()=>result?hear(answer):ask());
      questionBar.className='an-question';
      questionBar.innerHTML='<i class="abc-speaker"></i><span></span>';
      const words=questionBar.lastElementChild;
      words.textContent=result?'Yes! '+a+' '+op+' '+b+' = '+answer:question;
      const scene=document.createElement('div');
      stage.append(scene);
      if(times){
        scene.className='an-product';
        productBoard(scene,a,b,hear,result);
      }else if(result){
        scene.className='an-combined';
        scene.innerHTML=answer<=10?numberFriend(answer):tiles(a,b,op);
        hop(scene);
      }else{
        scene.className='an-eq';
        for(const [index,n] of [a,b].entries()){
          if(index)scene.insertAdjacentHTML('beforeend','<b>+</b>');
          const card=button(scene,'Count '+n+' '+pieces,e=>{
            const block=e.target.closest('[data-unit]');
            const count=block?(index?a:0)+Number(block.dataset.unit):n;
            scene.querySelectorAll('[data-unit]').forEach((u,i)=>u.classList.toggle('an-dim',!!block&&i>=count));
            cue.textContent=block?count+' · Tap the answer':'Tap the answer';
            hop(card);hear(count);
          });
          card.dataset.operand=index;
          card.innerHTML=numberFriend(n)+'<b>'+n+'</b>';
        }
      }
      const cue=document.createElement('div');
      cue.className='an-cue';
      cue.textContent=result?'★  +3 tickets':'Tap the answer';
      stage.append(cue);
      const actions=document.createElement('div');
      actions.className='an-actions';stage.append(actions);
      if(result){
        const name=button(actions,'Hear '+answer,()=>hear(answer));
        name.dataset.result=answer;
        name.innerHTML=answer+' <span lang="'+numberLang()+'">'+numberName(answer).glyph+'</span>';
        const next=button(actions,'Next question',()=>switchMode(mode,true));
        next.dataset.more='';next.textContent='Next →';
        return;
      }
      function solve(){
        if(!stage.isConnected)return;
        result=true;
        book.rounds[roundKey()]=current()+1;
        render();
        award(numberSounds(answer,book.mathVoice));
      }
      for(const n of choices){
        const option=button(actions,'Answer '+n,()=>{
          if(busy||!stage.isConnected)return;
          if(n!==answer){
            option.classList.add('an-retry');hop(option);
            const hint=times?'Count the squares.':concert?'Count both sets of photos.':'Count both friends’ blocks.';
            cue.textContent=hint+' Try again!';
            ABCHouse.speak(hint+' Try again!');
            if(++misses>=2)pointAt(actions.querySelector('[data-choice="'+answer+'"]'));
            return;
          }
          busy=true;
          if(times||reduced())return solve();
          const cards=Array.from(scene.querySelectorAll('button'));
          const distance=(cards[1].offsetLeft-cards[0].offsetLeft)/2;
          Promise.all(cards.map((el,i)=>el.animate([
            {transform:'none'},{transform:'translateX('+(i?-distance:distance)+'px) scale(.68)'}
          ],{duration:330,easing:'ease-in',fill:'forwards'}).finished)).then(solve,()=>{});
        });
        option.dataset.choice=n;option.textContent=n;
      }
      ask();
    }
    function problem(){
      return mode==='groups'?[first,second,'×',first*second]:[first,second,'+',first+second];
    }
    function picker(parent){
      if(pick!==null){
        parent.classList.add('an-picking');
        parent.innerHTML=`<strong>${pick?'Pick the second number':'Pick the first number'}</strong>`;
      }
      const tray=document.createElement('div');
      tray.className='an-tray';parent.append(tray);
      for(let i=0;i<=10;i++){
        const b=button(tray,'Choose '+i,()=>{
          if(pick===null)friend=i;
          else if(pick===0)first=i;
          else second=i;
          pick=null;render();if(mode!=='meet')hear(i);
        });
        b.dataset.pick=i;
        b.setAttribute('aria-pressed',String(i===(pick===null?friend:pick?second:first)));
        b.innerHTML=`${numberFriend(i)}<span>${i} <span lang="${numberLang()}">${numberName(i).glyph}</span></span>`;
      }
    }
    function meet(stage){
      stage.classList.add('an-meet');
      const poster=document.createElement('div');
      poster.className='an-poster';stage.append(poster);
      const face=button(poster,'Count the '+pieces,e=>{
        const unit=e.target.closest('[data-unit]');
        const pos=unit?Number(unit.dataset.unit):friend;
        for(const u of face.querySelectorAll('[data-unit]'))u.classList.toggle('an-dim',Number(u.dataset.unit)>pos);
        hop(face);hear(pos);
        title.innerHTML=numberLabel(pos);
      });
      face.className='an-hero';face.innerHTML=numberFriend(friend);
      const title=button(poster,'Hear '+friend,()=>{
        face.querySelectorAll('.an-dim').forEach(u=>u.classList.remove('an-dim'));
        title.innerHTML=numberLabel(friend);hop(face);hear(friend);
      });
      title.className='an-name';title.innerHTML=numberLabel(friend);
      const line=document.createElement('strong');
      line.textContent=(concert?fanLines:lines)[friend];stage.append(line);
      picker(stage);hop(face);
    }
    function arithmetic(stage){
      const [a,b,op,answer]=problem();
      stage.classList.add('an-sum');
      const instruction=document.createElement('strong');
      instruction.textContent=result?(op==='×'?b+' groups of '+a:a+' and '+b+' together'):
        concert?'Tap a photo set to change it. Tap Join to see the answer.':'Tap a friend to change it. Tap Join to see the answer.';
      stage.append(instruction);
      const eq=document.createElement('div');
      eq.className='an-eq';stage.append(eq);
      const glyph=n=>numberName(n).glyph;
      function join(){
        if(busy||result||!stage.isConnected)return;
        busy=true;
        const reveal=()=>{
          if(!stage.isConnected)return;
          result=true;render();
          hear(answer);
        };
        if(reduced())return reveal();
        const [left,right]=eq.querySelectorAll('button');
        const distance=(right.getBoundingClientRect().left-left.getBoundingClientRect().left)*.5;
        const motion=[left,right].map((el,i)=>el.animate([
          {transform:el.style.transform||'none'},{transform:`translateX(${(i?-1:1)*distance}px) scale(.68)`,opacity:.84}
        ],{duration:390,easing:'cubic-bezier(.58,0,.75,.36)',fill:'forwards'}));
        Promise.all(motion.map(m=>m.finished)).then(reveal,()=>{});
      }
      function operand(n,i){
        const card=button(eq,'Change '+n,()=>{
          if(busy)return;
          pick=i;render();
        });
        card.dataset.operand=i;
        card.innerHTML=numberFriend(n)+numberLabel(n);
        let start;
        card.onpointerdown=e=>{
          if(!e.isPrimary||busy)return;
          start=e.clientX;card.setPointerCapture(e.pointerId);
        };
        card.onpointermove=e=>{
          if(start===undefined||!e.isPrimary||busy)return;
          const dx=Math.min(card.clientWidth,Math.max(0,(e.clientX-start)*(i?-1:1)));
          card.style.transform=`translateX(${dx*(i?-1:1)}px)`;
        };
        card.onlostpointercapture=card.onpointercancel=()=>{start=undefined;card.style.transform='';};
        card.onpointerup=e=>{
          if(start===undefined||!e.isPrimary)return;
          const dx=(e.clientX-start)*(i?-1:1);start=undefined;
          if(dx>Math.max(24,card.clientWidth*.26))join();
          card.style.transform='';
        };
      }
      if(!result){
        operand(a,0);eq.insertAdjacentHTML('beforeend',`<b>${op}</b>`);operand(b,1);
      }else{
        eq.classList.add('an-solved');
        eq.innerHTML=`<span>${a} ${op} ${b} = ${answer}</span><span lang="${numberLang()}">${glyph(a)} ${op} ${glyph(b)} = ${glyph(answer)}</span>`;
      }
      if(result){
        stage.classList.add('an-demo');
        const display=document.createElement('div');
        display.className='an-display';stage.append(display);
        const clue=instruction.textContent;
        const grid=button(display,'Count the '+pieces,e=>{
          const block=e.target.closest('[data-unit]');
          const counted=select(block),total=block?counted.size:answer;
          const name=numberName(total);
          instruction.textContent=concert&&total===22?'22 · 兔兔 · Jung Kook':
            block?total+' · '+name.en+' · '+name.glyph+' · '+name.reading:clue;
          for(const u of units)u.classList.toggle('an-dim',!!block&&!counted.has(u));
          hear(total);
          if(block&&!reduced())block.animate([{filter:'brightness(1.5)'},{filter:'brightness(1)'}],{duration:400});
        });
        grid.className='an-array';grid.innerHTML=tiles(a,b,op);
        const units=[...grid.querySelectorAll('[data-unit]')];
        const select=blockSelection(units,op==='×'&&!concert);
        if(result){
          const label=button(display,'Hear '+answer,()=>{
            select(null);
            grid.querySelectorAll('.an-dim').forEach(u=>u.classList.remove('an-dim'));
            instruction.textContent=clue;hop(label);hear(answer);
          });
          label.className='an-name';label.dataset.result=answer;
          label.innerHTML=(answer<=10&&answer>0?numberFriend(answer):'')+numberLabel(answer);
          if(answer===70)label.classList.add('an-rainbow');
          if(!reduced()){
            hop(label);
            grid.querySelectorAll('[data-group]').forEach((row,i)=>row.animate(
              [{opacity:0},{opacity:1}],{duration:200,delay:i*84,fill:'backwards'}));
          }
        }
      }
      const actions=document.createElement('div');
      actions.className='an-actions';stage.append(actions);
      if(result){
        const again=button(actions,'Try another',()=>switchMode(mode,true));
        again.dataset.more='';again.textContent='Change numbers';
        const repeat=button(actions,'Join again',()=>{result=false;render();room.querySelector('[data-join]').click();});
        repeat.innerHTML=replayIcon;
      }else{
        const go=button(actions,'Join the numbers',join);
        go.dataset.join='';go.innerHTML=`<span>→</span> Join! <span>←</span>`;
      }
    }
    switchMode(initial);
  }


  // Keep the two groups visible together. The child can always count the
  // pink flowers again to find the missing addend, even after a first guess.
  const sums=[[1,3],[2,5],[3,4],[2,4],[1,5],[3,6],[5,7],[4,8],[6,9],[5,10],
    [7,8],[6,10],[3,8],[4,7],[9,10],[5,9],[8,10],[4,9],[6,8],[7,10]];
  function countingTask(n){
    if(four())return sums[n%sums.length];
    // Count the whole collection first. Then count on from five, make
    // equal groups, and fill the missing part of a ten-frame.
    if(n<10)return [0,n+1];
    if(n<15)return [5,[7,8,6,9,10][n-10]];
    const i=Math.floor((n-15)/3);
    switch((n-15)%3){
      case 0:{const half=2+i%4;return [half,half*2];}
      case 1:return [9-i%5,10];
      case 2:return [0,6+i%5];
    }
  }
  function picnic(board,n,say,win,hint,book,save,turn,previous,award){
    const concert=ABCHouse.bts();
    const added=concert?'How many photos did you add?':'How many carrots did you add?';
    const [start,goal]=countingTask(n),ch=digits[goal-1],extra=goal-start;
    const framed=goal>5||start>0;
    let count=start,asking=false,done=false,misses=0,requests=0;
    board.innerHTML='<div class="abc-rabbit"></div><div class="abc-patch"></div>';
    const [lawn,patch]=board.children;
    if(framed)board.classList.add('ad-ten');
    board.classList.add('an-picnic');
    toolbar(board,mode=>numberRoom(mode,goal,book,save,award,say));
    const voice=()=>book.mathVoice;
    function help(){
      if(done)return prompt();
      if(asking){
        pointAt(lawn.querySelector('[data-answer="'+extra+'"]'));
        hint(start+' + '+extra+' = '+goal);
        say(...words(digits[extra-1],voice()));
        return;
      }
      showCarrot();
      hint((goal-count)+' more!');
      say(...words(digits[count],voice()));
    }
    const prompt=()=>{
      if(asking)return ABCHouse.speak(added);
      say(...words(ch,voice()));
    };
    function showCarrot(){
      pointAt(patch.querySelector('button:not(:disabled)'));
    }
    const bunny=button(lawn,'Hear '+smallWords[goal]+(concert?'':' or rabbit'),e=>{
      hop(bunny);
      if(!concert&&e.target.closest('.ah-guest'))say(...words('兔',voice()));
      else say(...numberSounds(goal,voice()));
      if(!done)showCarrot();
    });
    bunny.className='picnic-bunny';
    bunny.innerHTML=numberFriend(goal);
    if(!concert)bunny.append(art('兔'));
    const bubble=button(lawn,'Hear '+goal,()=>{
      if(!done&&!asking&&++requests>=2)showCarrot();
      prompt();
    });
    bubble.className='abc-bubble';
    const [number,,reading]=card(ch);
    bubble.innerHTML='<b>'+goal+'</b><span lang="'+numberLang()+'">'+number+'</span><small>'+smallWords[goal]+' · '+reading+'</small>';
    function equation(){
      const a=start||5;
      bubble.dataset.sum=a+' + '+(asking?'?':goal-a)+' = '+goal;
      bubble.setAttribute('aria-label',asking?added:'Hear '+goal+'. '+bubble.dataset.sum);
    }
    function finish(){
      done=true;asking=false;
      clearHints(board);
      if(framed)equation();
      if(!concert)bunny.lastElementChild.replaceWith(art('兔',true));
      win(ch,voice());
    }
    function ask(){
      asking=true;equation();requests=0;
      const choices=document.createElement('div');
      choices.className='ad-answers';
      bunny.replaceWith(choices);
      const numbers=shuffle([1,2,3,4,5].filter(k=>k!==extra));
      if(four())numbers.sort((a,b)=>Math.abs(a-extra)-Math.abs(b-extra));
      for(const k of shuffle([extra,...numbers.slice(0,2)])){
        const pick=button(choices,k+' more',()=>{
          if(k===extra){
            choices.replaceWith(bunny);finish();
          }else{
            pick.classList.add('ad-tried');
            if(++misses>=2)help();
            else{
              hint(concert?'Count the pink cards!':'Count the new flowers!');
              for(const flower of patch.querySelectorAll('[data-new]'))hop(flower);
              say(...words(digits[k-1],voice()));
            }
          }
        });
        pick.dataset.answer=k;
        pick.innerHTML='<b>'+k+'</b><i aria-hidden="true">'+'<i></i>'.repeat(k)+'</i>';
      }
      hint('How many did you add?');prompt();
    }
    function feed(b){
      if(b.disabled||asking||done)return;
      clearHints(board);requests=0;
      b.disabled=true;
      const carrot=b.firstChild;
      if(!concert&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const from=b.getBoundingClientRect(),to=bunny.getBoundingClientRect();
        const x=to.left+to.width*.5-from.left-from.width*.5,y=to.top+to.height*.7-from.top-from.height*.5;
        const flight=carrot.animate([{transform:'scale(1)'},{transform:'translate('+x*.48+'px,'+(y*.65-24)+'px) rotate(24deg)'},{transform:'translate('+x+'px,'+y+'px) scale(.15)'}],{duration:360,easing:'ease-in-out'});
        flight.onfinish=()=>carrot.remove();
      }else if(!concert)carrot.remove();
      b.dataset.picked=String(++count);
      const unit=bunny.querySelector('[data-unit="'+count+'"]');
      if(unit&&!concert&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
        unit.animate([{filter:'brightness(1)'},{filter:'brightness(1.75)'},{filter:'brightness(1)'}],{duration:530});
      b.setAttribute('aria-label',(concert?'Collected ':'Fed ')+count);
      if(!concert)b.append(art('花'));
      if(start)b.dataset.new='';
      hop(bunny);
      if(count===goal&&!start)return finish();
      turn();
      if(count===goal)return ask();
      hint((goal-count)+' more!');
      say(...words(digits[count-1],voice()));
    }
    for(let i=0;i<goal;i++){
      const member=fanMember(goal,i);
      const b=button(patch,(concert?'Collect '+BTSHouse.names[member]+' photo ':'Feed carrot ')+(i+1),()=>feed(b));
      if(concert)b.append(BTSHouse.face(member));
      if(i<start){
        b.disabled=true;b.dataset.picked=i+1;
        b.setAttribute('aria-label',(concert?'Collected ':'Already fed ')+(i+1));
        if(!concert)b.append(art('花'));
      }else if(!concert)b.append(art('carrot'));
    }
    if(framed)for(let i=goal;i<10;i++)patch.append(document.createElement('i'));
    return {prompt,help,hint:start?start+' already. Make '+goal+'!':
      concert?(goal===1?'Tap the photo!':goal>5?'5 + '+(goal-5)+' = '+goal:'Tap '+goal+' photos!'):
      goal===1?'Tap the carrot!':goal>5?'5 + '+(goal-5)+' = '+goal:'Tap '+goal+' carrots!'};
  }
  // Listen uses spoken vocabulary. Keep the ID mapping used by Twins, races
  // and the character cards intact (the picture for 木 is a tree, 树).
  const listenCards={
    木:['大树','dà shù','What has branches and a trunk?','什么有树干和树枝？'],
    月:['月亮','yuè liang','Find the crescent in the night sky.','夜空里弯弯的是什么？'],
    兔:['兔子','tù zi','Who hops on long back legs?','谁有长耳朵，蹦蹦跳跳？'],
    日:['太阳','tài yáng','What warms us in the sky?','天上什么晒得我们暖洋洋？'],
    鱼:['小鱼','xiǎo yú','Who swims with fins?','谁用鱼鳍游泳？'],
    狗:['小狗','xiǎo gǒu','Who says woof?','谁在汪汪叫？'],
    花:['花','huā','What has petals?','什么有花瓣？'],
    猫:['小猫','xiǎo māo','Who says meow?','谁在喵喵叫？'],
    山:['山','shān','What can you hike up?','什么有高高的山顶？'],
    鸟:['小鸟','xiǎo niǎo','Who has feathers and a beak?','谁长着羽毛，会飞？'],
    牛:['奶牛','nǎi niú','Who says moo?','谁在哞哞叫？'],
    雨:['雨','yǔ','What falls in drops?','什么从天上一滴一滴地落下来？'],
    车:['小汽车','xiǎo qì chē','What has wheels and goes beep?','什么有车轮，嘀嘀响？'],
    书:['书','shū','What has pages you turn?','什么可以一页一页地翻？'],
    门:['门','mén','What do you knock on?','进屋前要敲什么？'],
    羊:['小羊','xiǎo yáng','Who says baa?','谁在咩咩叫？'],
    鼓:['鼓','gǔ','What can you play with two sticks?','什么可以敲得咚咚响？'],
    灯:['台灯','tái dēng','What lights up your desk?','什么能照亮你的书桌？'],
    家:['家','jiā','Where do you live?',null],
    叶:['树叶','shù yè','What grows on a branch and falls in autumn?','什么长在树枝上，秋天会飘下来？'],
    心:['爱心','ài xīn','Find the shape that means love.','哪个形状代表爱？'],
    手:['手','shǒu','What do you wave to say hello?','你用什么挥一挥，打招呼？'],
    雪:['雪','xuě','What falls in white flakes?','什么白白的，一片一片飘下来？'],
    云:['白云','bái yún','What floats high in the sky like cotton?','什么像棉花一样飘在天上？']
  };
  const listenDeck=pictures.flatMap((ch,i)=>[ch,'车书门羊鼓灯家叶心手雪云'[i]]);
  function listenPicture(ch){
    if(pictures.includes(ch))return art(ch);
    if(ch==='门')return art('door');
    if(ch==='羊'){
      const lamb=new Image();
      lamb.src='art/pup-lamb.webp';lamb.alt='';lamb.draggable=false;
      return lamb;
    }
    const drawing={
      车:'<path fill="#ef5454" d="M8 58Q9 48 21 47L31 29Q34 24 45 24H58Q66 24 74 46Q93 46 93 63V69H8Z"/><path fill="#afe8ff" d="M27 47L37 30H47V47ZM54 30H59Q64 30 69 47H54Z"/><path stroke="#ffa087" d="M18 55H75"/><circle cx="84" cy="57" r="5" fill="#ffef84"/><g fill="#504467"><circle cx="27" cy="70" r="12"/><circle cx="73" cy="70" r="12"/></g><g fill="#fff8cd"><circle cx="27" cy="70" r="5"/><circle cx="73" cy="70" r="5"/></g>',
      书:'<path fill="#239eb1" d="M6 23Q34 15 50 28Q66 15 94 23V81Q69 75 50 86Q31 75 6 81Z"/><path fill="#fff8d9" d="M12 17Q32 10 50 25Q68 10 88 17V73Q66 66 50 80Q34 66 12 73Z"/><path d="M50 26V79"/><path stroke="#d7a76d" d="M21 51L39 54M21 61L35 63M60 35L79 31M60 45L79 41M60 55L76 52"/><circle cx="30" cy="35" r="9" fill="#ffcc40" stroke="#f79238"/><path fill="#ec5460" d="M69 74V91L75 86L81 91V73Z"/>',
      鼓:'<path fill="#fa6b58" d="M12 42V76C12 94 88 94 88 76V42"/><path stroke="#ffe887" stroke-width="5" d="M14 52L27 81L37 57L50 85L64 57L74 81L87 52"/><ellipse cx="50" cy="42" rx="38" ry="14" fill="#fff2bc"/><path d="M8 80Q50 101 92 80M9 45Q50 71 91 45" stroke="#379bbb" stroke-width="6"/><path stroke="#a8653a" stroke-width="5" d="M8 13L40 42M92 13L60 42"/><circle cx="40" cy="42" r="6" fill="#f6bb60"/><circle cx="60" cy="42" r="6" fill="#f6bb60"/>',
      灯:'<circle cx="50" cy="49" r="36" fill="#fff8a4" stroke="none"/><path fill="#5cbec0" d="M45 50V77Q26 78 25 87H75Q74 78 55 77V50Z"/><path d="M73 45V65"/><circle cx="73" cy="66" r="4" fill="#ff9452"/><circle cx="50" cy="46" r="14" fill="#fffab5"/><path fill="#ffac40" d="M16 49L31 13H69L84 49Z"/><path stroke="#ffdf71" stroke-width="6" d="M36 21L29 41M48 21V41"/>',
      家:'<path fill="#f8bf62" d="M15 43L50 16L85 43V87H15Z"/><path fill="#e95652" d="M6 43L50 8L94 43L88 52L50 22L12 52Z"/><path fill="#37b4aa" d="M29 87V64A10 10 0 0 1 49 64V87Z"/><path fill="#cbf0ff" d="M58 53H77V73H58Z"/><path d="M68 53V73M58 63H77"/><circle cx="42" cy="72" r="2" fill="#ffe26d"/>',
      叶:'<path fill="#82cb4c" stroke="#327c50" d="M24 78Q-6 25 88 10Q88 102 24 78Z"/><path stroke="#367e45" stroke-width="5" d="M11 91L70 31M34 67V44M34 67H60M52 50V33M52 50H68"/>',
      心:'<path fill="#fb526a" stroke="#c52e52" d="M50 87C-35 37 31-9 50 27C69-9 135 37 50 87Z"/><path stroke="#ffb9c0" stroke-width="7" d="M22 38Q23 26 33 26"/>',
      手:'<path fill="#ffbd82" stroke="#b66042" d="M29 80L9 50Q5 39 16 41L30 54L20 21Q18 11 28 13L41 43L36 10Q37 1 46 6L53 41L54 12Q56 3 64 10L65 45L73 23Q78 16 83 23L79 60Q78 88 57 91Q40 94 29 80Z"/><path stroke="#ce8055" d="M30 55Q47 59 44 72"/>',
      雪:Array.from({length:6},(_,i)=>'<path transform="rotate('+60*i+' 50 50)" stroke="#41a0dc" stroke-width="6" d="M50 50V8M35 15L50 30L65 15"/>').join('')+'<circle cx="50" cy="50" r="9" fill="#d5faff" stroke="#338ac6"/>',
      云:'<path fill="#e0f4ff" stroke="#4d94c3" d="M27 77A20 20 0 0 1 22 38A26 26 0 0 1 73 37A20 20 0 0 1 74 77Z"/><path stroke="white" stroke-width="8" d="M18 56Q18 47 32 46Q33 26 49 26"/>'
    };
    const holder=document.createElement('div');
    holder.innerHTML='<svg aria-hidden="true" class="ah-guest" viewBox="0 0 100 100" stroke="#694352" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">'+drawing[ch]+'</svg>';
    return holder.firstChild;
  }
  // Alternate the fan chant with familiar Korean words on sticker cards.
  // Jin's Moon and Super Tuna, Hobi's sunshine, Yoongi's cat, JK's bunny.
  const stickerMembers={木:0,月:1,兔:6,日:3,鱼:1,狗:5,花:4,猫:2,山:0,鸟:4,牛:6,雨:5};
  function listen(board,n,say,win,hint,book,save,turn,previous){
    const concert=ABCHouse.bts(),older=four(),partner=concert?'korean':'mandarin';
    const chant=concert&&n%2===0;
    const deck=chant?pictures.slice(0,7):concert||(!older&&n<12)?pictures:listenDeck;
    const offset=concert?Math.floor(n/2):n-(deck===listenDeck&&!older?12:0);
    const first=deck[offset%deck.length];
    const length=older?(n<6?2:n<18?3:4):(n<12?1:n<24?2:3);
    const count=older||length===3?4:3;
    // The rain picture has a cloud too. Keep the two off the same board.
    const menu=previous||[first];
    if(chant&&!previous){
      for(let i=1;i<count;i++)menu.push(deck[(offset+i)%7]);
    }else if(!previous)for(const ch of shuffle(deck.filter(i=>i!==first))){
      if((ch==='云'&&menu.includes('雨'))||(ch==='雨'&&menu.includes('云')))continue;
      menu.push(ch);
      if(menu.length===count)break;
    }
    const options=shuffle(menu.slice()),tiles=new Map();
    let step=0,misses=0,requests=0;
    const finished=()=>step===length;
    const index=()=>Math.min(step,length-1);
    const target=()=>menu[index()];
    const language=()=>book.language==='both'?((n+index())%2?partner:'english'):book.language;
    const name=ch=>chant?BTSHouse.names[deck.indexOf(ch)]:ch==='家'?'house':card(ch==='门'?'户':ch)[1];
    const extra={点:'點',阳:'陽',台:'檯',爱:'愛',干:'幹',么:'麼',里:'裡',弯:'彎',谁:'誰',晒:'曬',们:'們',鳍:'鰭',顶:'頂',着:'著',会:'會',来:'來',轮:'輪',响:'響',进:'進',挥:'揮',个:'個',图:'圖',状:'狀',样:'樣',这:'這',试:'試'};
    const script=text=>book.traditional?Array.from(text,ch=>ABCTraditional[ch]||extra[ch]||ch).join(''):text;
    board.innerHTML='<div class="abc-languages" role="group" aria-label="Language"></div>'+
      '<div class="abc-question"></div><div class="abc-pictures"></div>';
    const [tabs,question,pics]=board.children;
    if(count===4)pics.classList.add('ad-four');
    const hear=button(question,'Hear it again',()=>{
      if(!finished()&&++requests>=3)help();else prompt();
    });
    function update(){
      for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.voice===book.language));
      const ch=target(),lang=language();
      const [zh,pinyin,enClue,zhClue]=listenCards[ch];
      const puzzle=lang==='mandarin'?zhClue:enClue;
      const clue=older&&!concert&&!finished()&&!misses&&requests<3&&(step>0||n>=3)&&puzzle;
      const text=chant?(lang==='korean'?ABCKorean.chant[deck.indexOf(ch)]:'Find '+name(ch)+'.'):clue||(lang==='english'?'Tap the '+name(ch)+'.':
        lang==='korean'?card(ch)[0]:'点一下'+zh+'。');
      const progress=length===1?'':'<i class="ad-series" aria-hidden="true">'+menu.slice(0,length).map((_,i)=>
        '<b'+(i<step?' class="ad-check"':i===step?' class="ad-current"':'')+'>'+(i<step?'✓':i+1)+'</b>').join('')+'</i>';
      const locale=lang==='english'?'en':lang==='korean'?'ko':book.traditional?'zh-Hant':'zh-CN';
      const caption=lang==='mandarin'?script(text):text;
      const reading=lang==='mandarin'&&!clue?'<small>'+pinyin+'</small>':'';
      hear.dataset.voiceNow=lang;
      if(finished()){
        hear.hidden=true;
        if(!question.querySelector('.ad-solved'))question.insertAdjacentHTML('beforeend',
          '<div class="ad-solved">★ '+(lang==='mandarin'?'找到了！':'You did it!')+' '+progress+'</div>');
        return;
      }
      hear.setAttribute('aria-label','Hear again. '+caption);
      hear.innerHTML='<i class="abc-speaker" aria-hidden="true"></i><strong lang="'+locale+'">'+caption+
        reading+'</strong>'+progress;
      return [lang==='korean'?'korean':chant?'speech':lang==='mandarin'?'listen-zh':'listen-en',text];
    }
    function prompt(){
      const cue=update();
      if(!cue)return;
      const zh=language()==='mandarin';
      hint(misses>=2||requests>=3?(zh?script('试试这个'):'Try this one!'):
        misses?(zh?script('再试一次'):'Try again'):(zh?script('点一下图片'):'Tap one picture'));
      say(cue);
    }
    function help(){
      if(!finished()){
        requests=3;
        pointAt(tiles.get(target()));
      }
      prompt();
    }
    for(const [id,label] of [['english','English'],['both','Mix'],[partner,concert?'한국어':'中文']]){
      const b=button(tabs,label,()=>{book.language=id;save();prompt();});
      if(id===partner)b.lang=concert?'ko':'zh-CN';
      if(id==='both')b.setAttribute('aria-label','Mix English and '+(concert?'Korean':'Mandarin')+', one at a time');
      b.dataset.voice=id;b.textContent=label;
    }
    for(const option of options){
      const b=button(pics,name(option),()=>{
        if(finished()||b.classList.contains('abc-match'))return;
        hop(b);
        if(option!==target()){
          b.classList.add('abc-heard');
          if(++misses>=2)help();else prompt();
          return;
        }
        clearHints(board);misses=0;requests=0;
        for(const other of tiles.values())other.classList.remove('abc-heard');
        b.classList.add('abc-match');step++;
        b.setAttribute('aria-disabled','true');
        if(length>1)b.dataset.order=step;
        if(finished()){
          ABCHouse.stop();update();win();
          for(const tile of tiles.values())tile.setAttribute('aria-disabled','true');
          return;
        }
        turn();prompt();
      });
      tiles.set(option,b);
      if(concert){
        const member=chant?deck.indexOf(option):stickerMembers[option];
        b.dataset.member=BTSHouse.ids[member];
        b.append(BTSHouse.face(member));
        if(chant){
          const label=document.createElement('b'),hangul=document.createElement('small');
          label.textContent=name(option);
          hangul.lang='ko';hangul.textContent=ABCKorean.chant[member];
          label.append(hangul);b.append(label);
          b.setAttribute('aria-label',name(option)+' '+ABCKorean.chant[member]);
        }else{
          b.classList.add('fan-sticker');
          b.append(listenPicture(option));
        }
      }else b.append(listenPicture(option));
    }
    // The success chime needs no spoken encore, especially in Mandarin.
    return {prompt,help,plan:menu,cheer:null,hint:'Tap one picture'};
  }
  function twins(board,n,say,win,hint,book,save,turn,previous){
    const pairs=Math.min(animals.length,four()?3+Math.floor(n/2):2+Math.floor(n/3));
    const concert=ABCHouse.bts();
    const friends=shuffle(concert?[0,1,2,3,4,5,6]:pairs<4?Array.from(animals):pictures.slice()).slice(0,pairs);
    const photo=(ch,happy=false)=>concert?BTSHouse.face(ch):art(ch,happy);
    const speak=ch=>concert?say(['speech',BTSHouse.names[ch]],['korean',ABCKorean.chant[ch]]):say(...words(ch));
    const deck=previous||shuffle([...friends,...friends]);
    let open=[],matched=0,misses=0,guided=false;
    board.innerHTML='<div class="abc-doors"></div>';
    const doors=board.firstChild;
    doors.dataset.pairs=String(pairs);
    if(concert){
      const strip=document.createElement('div');
      strip.className='fan-checklist';
      for(const member of new Set(deck)){
        const photo=BTSHouse.face(member);
        photo.title=BTSHouse.names[member];strip.append(photo);
      }
      doors.before(strip);
    }
    function close(b){
      if(concert){
        b.textContent='BTS';
        b.setAttribute('aria-label','Flip card '+(b.index+1));b.className='fan-back';
      }else{
        b.replaceChildren(art('door'));b.setAttribute('aria-label','Open door '+(b.index+1));b.className='';
      }
    }
    function showPair(){
      const anchor=open[0]||doors.querySelector('button:not(.abc-match)');
      const ch=deck[anchor.index];
      for(const b of doors.children){
        if(deck[b.index]!==ch)continue;
        pointAt(b);
        if(open.includes(b))continue;
        const peek=photo(ch);
        peek.classList.add('ad-peek');b.append(peek);
      }
      return ch;
    }
    function help(){
      if(matched===pairs){
        for(const b of doors.children)if(deck[b.index]===deck[0])hop(b);
        return speak(deck[0]);
      }
      guided=true;
      clearHints(board);
      hint('Find this pair!');
      speak(showPair());
    }
    // A second tap on an already matched photocard reveals a fan clue.
    const secrets=['RM · Namjooning','Jin · 진짜? Really?','SUGA · Meowgust D',
      'j-hope · Blue Side','Jimin · Mochi','V · 보라해 · I purple you','Jung Kook · 22 · 兔兔'];
    function flip(b){
      const ch=deck[b.index];
      if(b.classList.contains('abc-match')){
        if(concert)hint(secrets[ch]);
        return speak(ch);
      }
      clearHints(board);
      // Leave two different animals visible until the child chooses to move on.
      if(open.length===2){open.forEach(close);open=[];}
      if(open[0]===b)return help();
      b.replaceChildren(photo(ch));b.setAttribute('aria-label',concert?BTSHouse.names[ch]:card(ch)[1]);b.className='abc-open';hop(b);
      open.push(b);
      if(open.length===2){
        if(deck[open[0].index]===ch){
          for(const friend of open){friend.className='abc-match';friend.replaceChildren(photo(ch,true));}
          open=[];matched++;misses=0;guided=false;
          if(matched===pairs)return win(concert?undefined:ch);
          hint(concert?'Tap the pair for a secret!':
            pairs-matched===1?'One pair left!':(pairs-matched)+' pairs left!');
        }else{
          misses++;hint('Try two more!');
        }
        turn();
        if(misses>=2||guided)return help();
      }else{
        turn();
        hint(concert?'Find the same member!':'Find its twin!');
        if(guided)showPair();
      }
      speak(ch);
    }
    deck.forEach((ch,i)=>{
      const b=button(doors,'',()=>flip(b));b.index=i;close(b);
    });
    return {prompt:()=>{},help,plan:deck,hint:concert?'Flip two cards!':'Open two doors!'};
  }
  function teamBadge(foot){
    const badge=document.createElement('div');
    badge.className='ad-turn';badge.hidden=true;
    badge.setAttribute('role','status');foot.prepend(badge);
    const names={jason:'Daddy',mei:'Mommy',ramya:'Ramya',susie:'Grandma',mark:'Grandpa'};
    let partner,adult=false;
    function update(){
      if(!partner){badge.hidden=true;return;}
      const name=ABCHouse.bts()?(adult?BTSHouse.name(partner):'You'):(adult?names[partner]:'Luna');
      const avatar=ABCHouse.bts()&&adult?BTSHouse.avatar(partner):
        adult?ABCFamilyArt.portrait(partner,'wave'):ABCPorch.sprite('luna');
      badge.innerHTML=avatar+'<b>'+name+'</b>';
      badge.setAttribute('aria-label',name==='You'?'Your turn':name+'’s turn');
      badge.classList.toggle('ad-adult',adult);
      badge.hidden=false;hop(badge);
    }
    return {
      set(on,who,firstAdult=false){
        const newPartner=on&&(ABCHouse.bts()?BTSHouse.index(who)>=0:Object.hasOwn(names,who))?who:null;
        if(partner===newPartner)return;
        partner=newPartner;adult=firstAdult;update();
      },
      change(){if(partner){adult=!adult;update();}},
      next(){return partner?{partner,adult:!adult}:null;}
    };
  }
  const replayIcon='<svg aria-hidden="true" viewBox="0 0 32 32"><path d="M5 14A11 11 0 1 1 7 23M5 5V14H14" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/></svg>';
  function installPractice(panel,foot,team,game,repeat){
    panel.setTeam=team.set;
    panel.hint=game.help;
    const again=button(foot,'Play this one again',repeat);
    again.className='ad-again';
    again.innerHTML=replayIcon+'<b>Again</b>';
  }
  function attach(nav,stage,{say,switchTo,award,save,cats}){
    const activities={puppies:ABCPuppies.play,count:picnic,find:listen,twins};
    let active='trace',book;
    // Keep at most one unfinished board per activity, including its shuffled tiles.
    const skipped=new Map();
    function round(id,practice=null,teamStart=null,fromShelf=false){
      const panel=document.createElement('section');
      panel.dataset.game=id;
      const n=practice?practice.n:book.rounds[id]||0;
      panel.innerHTML='<div class="abc-playboard"></div><div class="abc-finish"><span role="status"></span><button type="button">Next<i class="abc-right"></i></button></div>';
      const [board,foot]=panel.children;
      const [message,next]=foot.children;
      const team=['count','find','twins'].includes(id)?teamBadge(foot):null;
      let won=false,touched=false;
      board.addEventListener('pointerdown',()=>{touched=true;},{once:true});
      board.addEventListener('click',()=>{touched=true;},{once:true});
      function forget(){
        skipped.delete(id);
        foot.querySelector('.ad-undo')?.remove();
      }
      function win(ch,language){
        if(won||active!==id||!panel.isConnected)return;
        won=true;forget();
        panel.classList.add('abc-happy');
        if(practice){
          message.textContent='Hooray!';
          if(ch)say(...words(ch,language));
          return;
        }
        message.textContent='Hooray! +3 tickets';
        book.rounds[id]=n+1;
        award(ch?words(ch,language):[],game.cheer);
      }
      const hint=line=>{message.textContent=line;};
      const game=id==='build'?ABCBuild.play(board,n,win,hint,advance,fromShelf):
        activities[id](board,n,say,win,hint,book,save,team?.change,practice?.plan,award);
      if(team){
        installPractice(panel,foot,team,game,()=>{
          panel.replaceWith(round(id,{n,plan:game.plan},team.next()));
        });
        if(teamStart)team.set(true,teamStart.partner,teamStart.adult);
      }
      message.textContent=game.hint;
      if(skipped.has(id)){
        const undo=button(foot,'Undo skip',()=>{
          const old=skipped.get(id);
          if(!old)return;
          forget();ABCHouse.stop();
          book.rounds[id]=old.n;save();
          const partner=team?.next()?.partner;
          old.panel.setTeam?.(!!partner,partner);
          panel.replaceWith(old.panel);
          old.panel.replay();
        });
        undo.className='ad-undo';
        undo.innerHTML=replayIcon+'<b>Undo</b>';
      }
      function advance(model,keyboard=false){
        if(!won&&!practice){
          // A second tap on Next shouldn't replace real work with a blank board.
          if(id==='build')touched=game.started();
          if(touched||(!skipped.get(id)?.touched&&model==null)){
            forget();
            skipped.set(id,{panel,n,touched});
          }
          if(id!=='twins'&&model==null){book.rounds[id]=n+1;save();}
        }
        if(model!=null){book.rounds[id]=model;save();}
        const replacement=round(id,null,team?.next(),model!=null);
        panel.replaceWith(replacement);
        if(keyboard)replacement.querySelector('.abc-bin button')?.focus();
      }
      next.onclick=()=>advance();
      panel.back=game.back;
      panel.replay=game.prompt;game.prompt();
      return panel;
    }
    function select(id){
      // A return from the yard can resume the same board.
      active=id;switchTo(id,select);
      stage.hidden=id==='trace';
      for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.room===id));
      for(const panel of stage.children)panel.hidden=panel.dataset.game!==id;
      if(id!=='trace'){
        const existing=stage.querySelector('[data-game="'+id+'"]');
        if(existing)existing.replay();
        else stage.append(round(id));
      }
    }
    for(const [id,label] of [...lessons,['cats','Cutie Sort']]){
      const b=button(nav,label,id==='cats'?cats:()=>select(id));
      b.dataset.room=id;
      b.innerHTML='<span>'+ABCPorch.icon(id)+'</span><b>'+(id==='trace'?'ABC':label)+'</b>';
    }
    return saved=>{
      if(book!==saved){
        skipped.clear();stage.replaceChildren();
      }else{
        for(const panel of stage.querySelectorAll('.abc-happy'))panel.remove();
      }
      book=saved;active='trace';stage.hidden=true;
      for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.room==='trace'));
    };
  }
  return {attach,art,words,card,pictures,stickerMembers,shuffle,replayIcon,numberFriend,numberRoom,mathBack,closeMath:()=>closeMath?.(true)};
})();
