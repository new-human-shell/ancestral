/* Picture-book portraits. The colors, hairstyles and frames correspond to
   avatar.js's named presets. Geometry is local so these also work off the farm. */
'use strict';
window.ABCFamilyArt=(()=>{
  // Complexion, hair and brow, irises, frames, shirt.
  const family={
    jason:['#e5aa8c','#684942','#495251','#211e26','#272731'],
    mei:  ['#eab080','#30242a','#392627','#62443c','#ea8b3c'],
    ramya:['#bf7a59','#211c26','#382124','#211b25','#e0a9a1'],
    susie:['#efb18e','#66423b','#74503b',null,'#fff2d6'],
    mark: ['#df9f79','#59515a','#4a352f','#352f36','#a7a6a4']
  };
  const ink='#38243a',cream='#fff8e5',gold='#ffbd38',silver='#e5e9ef';
  const p=(d,fill,stroke=ink,w=3.6)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const line=(d,col,w=3)=>p(d,'none',col,w);
  const fill=(d,col)=>p(d,col,'none');
  const oval=(x,y,a,b,c,s='none',w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
  const group=(t,art)=>`<g transform="${t}">${art}</g>`;
  const at=(x,y,s,art)=>group(`translate(${x} ${y}) scale(${s})`,art);
  const animate=(name,art)=>`<g class="abcf-${name}">${art}</g>`;
  const flip=art=>group('translate(190 0) scale(-1 1)',art);
  const pair=art=>art+flip(art);
  const star=p('M0-14Q2-3 11 0Q2 2 0 14Q-2 2-11 0Q-2-3 0-14Z','#ffe97c','#c66a2f',2);
  const flower=c=>[0,72,144,216,288].map(a=>group('rotate('+a+')',oval(0,-7,5,7,c))).join('')+oval(0,0,5,5,gold);

  function hairBack({id,hair:h}){
    if(id==='mei')return p('M134 95C173 82 159 129 182 145Q178 149 167 146L175 159Q131 161 126 129Z',h)
      +line('M154 112Q155 134 164 145','#765a65',4)+oval(151,112,10,7,'#f47b76',ink,2);
    if(id==='ramya')return p('M43 34C26 10 9 36 16 79Q21 122 6 137Q13 143 24 138L16 149Q59 142 51 70Z',h)
      +fill('M30 35Q17 32 24 82Q28 110 18 131Q34 114 31 76Q27 47 30 35','#655268')
      +oval(41,39,11,14,'#d89098',ink);
    if(id==='susie')return p('M24 66Q26 4 97 5Q161 7 166 67Q167 114 178 135Q160 166 99 158Q29 169 10 137Q23 113 24 66Z',h)
      +line('M33 83Q35 111 21 134M43 104Q40 135 32 140M155 88Q154 111 164 128','#c4aba3',4);
    return '';
  }
  function hairFront({id,hair:h}){
    switch(id){
      case 'jason':return line('M49 39Q56 25 74 20M83 18L86 18','#fff0c388',6)
        +fill('M154 55C153 29 130 13 110 11Q155 27 147 70Z','#75363c33');
      case 'mark':return p('M30 87Q21 46 34 38Q25 39 24 34C37 33 42 11 75 9Q70 7 69 4Q97 1 110 9Q153 7 162 49L160 88Q146 73 140 43Q119 45 105 33Q83 48 52 39Q49 73 30 87Z',h)
        +fill('M32 75Q26 47 39 39L47 41Q35 51 32 75M147 42Q159 46 157 75Q150 59 147 42','#c2bbc4')
        +line('M48 30Q70 14 98 18M77 28Q91 25 97 21M123 19Q137 23 142 31','#a29aa6',4);
      case 'susie':return p('M28 89C11 31 52 4 94 6Q160 5 164 68L160 87Q145 73 142 52Q126 50 109 29Q84 50 48 48Q46 78 28 89Z',h)
        +line('M38 55Q41 38 55 29M49 40Q66 38 79 27M105 15Q147 18 154 58','#cec2bc',5)
        +line('M83 39Q90 32 94 24M120 23Q134 31 137 40','#b58268',3);
      case 'ramya':return p('M31 83C8 20 60 3 92 6Q162 4 161 60Q161 76 155 83L147 50Q107 45 91 24Q81 40 48 47Q35 63 31 83Z',h)
        +fill('M29 68Q19 35 64 19Q41 37 29 68M36 47Q50 21 83 14Q63 35 36 47M108 13Q147 15 153 45Q137 24 108 13','#584960')
        +line('M46 30L53 26M65 25L69 22M125 22L130 25','#9c8391',3);
      default:return p('M31 91Q26 83 24 61C19 27 42 3 83 7Q155-1 164 58Q165 84 158 94L148 55Q112 55 81 30Q67 45 43 53Q41 74 31 91Z',h)
        +fill('M32 66Q26 31 65 18Q39 38 32 66M75 15Q68 27 49 37Q54 24 75 15M95 16Q124 8 144 39Q124 23 95 16M94 23Q114 30 132 44Q109 40 94 23','#66505e')
        +line('M40 39L46 33M115 20L122 22','#a88683',4);
    }
  }
  function glasses({id,frames:c}){
    if(!c)return '';
    const wire=id==='mei',twoTone=id==='ramya';
    const lens=wire?oval(67,84,23,20,'#fff1',c,2.8):
      p(twoTone?'M39 70Q57 64 89 71C93 108 47 111 42 87Z':'M40 74Q40 70 68 70Q90 70 89 76L87 89C84 104 47 103 44 90Z','#fffbf517',c,twoTone?5.3:4.6);
    return pair(lens+line('M41 78L28 75M89 79Q92 76 96 76',c,wire?3:5)
      +(twoTone?line('M47 91Q60 105 79 96','#d88987',3):'')
      +line('M50 81L56 75','#ffffffaf',3));
  }
  function beard(){
    return p('M31 88Q45 108 56 106Q68 107 72 111L73 120Q95 137 117 120L118 111Q126 104 135 106Q152 104 159 88Q160 150 95 155Q31 150 31 88Z','#664b48',ink,3)
      +fill('M43 116Q94 164 148 115Q111 175 54 133Z','#422d3c66')
      +pair(line('M41 108L46 116M52 116L55 120M55 128L59 132M65 130L68 135M75 143L77 145M82 136L83 138','#bea498',2.8))
      +line('M90 142L91 145M99 137L99 141M112 145L114 143M129 129L131 124','#b6a298',2.8)
      +pair(fill('M95 108Q80 105 65 118L73 108Q78 103 92 103Z','#74504b'));
  }
  function expression({id,pose,hair:h,eyes:c,frames}){
    const cheer=pose==='cheer',hint=pose==='hint',smile=id==='mei',older=id==='mark'||id==='susie';
    const eye=oval(67,84,10,smile?10:12,ink)+oval(68,88,7,6,c)+oval(70,80,3.8,3.8,'white')
      +oval(63,87,1.9,1.9,cream);
    const lid=cheer?line('M57 86Q67 71 77 86',ink,5):eye;
    const brow=line(id==='jason'||id==='mark'?'M52 62Q59 54 78 61':'M53 61Q63 53 76 59',h,id==='jason'||id==='mark'?6:4);
    const cheeks=oval(49,103,12,6,'#ed556650')+oval(46,102,2,1.5,'#ffe2ceaa')
      +(older?line('M41 88L34 90M42 94L37 97','#9c484966',2.2):'');
    const nose=id==='ramya'?'M89 102Q95 107 101 102':id==='mark'||id==='jason'?'M94 90L90 101Q94 104 100 101':'M92 101Q95 104 98 101';
    const mouth=hint||(!cheer&&id==='mark')?line('M80 115Q94 128 111 113','#7e353a',4):
      p('M77 112Q95 116 113 112C109 132 81 132 77 112Z','#721e38',ink,2.6)
      +fill('M84 123Q94 118 106 123Q96 131 84 123','#ff8790')
      +fill('M80 114Q95 117 110 114L107 118Q95 120 83 118Z',cream);
    const face=hint?group('translate(0 -4)',brow)+flip(brow):pair(brow);
    return pair(cheeks)+face+line(nose,'#993b4099',3)
      +(id==='jason'?beard():'')+(cheer?group('translate(-19 -20) scale(1.2)',mouth):mouth)
      +animate('eyes',pair(lid))+glasses({id,frames});
  }
  function face(person){
    const {id,skin:s}=person;
    const ears=oval(33,90,14,16,s,ink,3.5)+line('M25 91Q28 83 35 92','#a0534b99',3);
    const jewelry=id==='ramya'?oval(28,108,7,10,'none',ink,5.4)+oval(28,108,7,10,'none',silver,3):
      id==='susie'?oval(29,103,5.5,5.5,gold,ink,2)+oval(28,101,2,2,cream):'';
    const outline=id==='mark'?
      'M30 74C30 2 158 2 160 74L158 111Q153 148 95 148Q37 148 32 111Z':
      'M30 77C27-14 163-14 160 77C161 112 148 143 95 147C42 143 29 112 30 77Z';
    return pair(ears)+p(outline,s)
      +fill('M38 99Q46 139 93 145Q158 141 158 83L151 57Q151 125 96 137Q57 136 38 99','#8c37411f')
      +hairFront(person)+pair(jewelry)+expression(person);
  }

  function body({id,skin:s,shirt:c}){
    const torso=p('M30 188Q38 146 72 141H117Q155 145 164 188Q102 207 30 188Z',c)
      +fill('M36 184Q119 196 153 168L161 187Q99 203 36 188','#57203526')
      +line('M44 174Q48 162 58 158','#ffffff47',6)
      +p('M72 131V148Q94 167 118 148V131Z',s)
      +line('M69 151Q96 174 121 151','#71314255',3.5);
    switch(id){
      case 'mark':return torso+p('M112 168H138V180Q126 190 112 180Z','#eee4',ink,2.2);
      case 'susie':return torso+at(73,181,.8,flower('#fa8893'))+at(118,173,.91,flower('#62bba7'))+at(55,164,.51,flower('#62bba7'));
      case 'ramya':return torso+pair(p('M61 144L74 139L95 159L84 171L63 158Z','#f5c0ad','#79424d',2.5))
        +line('M95 161V195','#965764',3)+p('M91 166H99L100 177H90Z',silver,ink,2);
      default:return torso+line('M61 149Q93 183 129 149','#fff4',3.8);
    }
  }
  function hand({pose,skin:s}){
    // The wrist stays on the forearm while the palm pivots or reaches forward.
    const arm=p('M131 173Q139 173 154 147L178 153Q176 182 155 192Q138 198 131 173Z',s)
      +fill('M170 156Q163 184 137 185Q170 205 176 157','#73344033');
    const palm=p(pose==='hint'?
      'M154 153C147 149 146 134 143 124Q142 117 147 116Q152 115 154 124L157 129V97Q157 88 162 88Q168 88 168 97V122Q171 115 177 119Q185 115 188 124Q195 123 195 133Q195 149 177 158Q162 161 154 153Z':
      'M153 154Q146 148 139 132C133 119 143 117 149 124L155 131L149 110Q148 102 153 102Q158 101 162 118L161 103C160 93 172 91 172 103L173 118L176 105Q178 97 183 101Q187 104 182 122L187 115C193 107 199 114 194 123L189 139Q186 151 177 158Q163 162 153 154Z',s,ink,3.1)
      +fill('M155 149Q173 155 188 135Q183 164 155 149','#88384030')
      +line('M152 132Q161 132 163 141','#973f4677',2.4)
      +(pose==='hint'?line('M169 123Q168 139 178 133M179 121Q177 138 186 135M188 126L188 132','#78333f99',2.4):'');
    const gesture=pose==='hint'?at(164,68,.9,star):
      pose==='cheer'?at(169,68,1.08,star)+at(31,37,.94,star)+at(17,56,.56,star):
      line('M177 81L180 73M186 91L193 86','#fff4a4',5);
    return arm+animate('hand',palm)+animate('spark',gesture);
  }
  function portrait(who,pose='wave',headOnly=false){
    const id=typeof who==='string'&&Object.hasOwn(family,who)?who:'jason';
    if(!['wave','cheer','hint'].includes(pose))pose='wave';
    const [skin,hair,eyes,frames,shirt]=family[id],person={id,pose,skin,hair,eyes,frames,shirt};
    if(headOnly)return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 -12 186 186" width="256" height="256" stroke-linecap="round" stroke-linejoin="round">${hairBack(person)+face(person)}</svg>`;
    // Mei lifts the opposite hand, leaving her low ponytail visible.
    const bust=hairBack(person)+body(person)+animate('face',face(person));
    const art=id==='mei'?group('translate(10 0)',bust+flip(hand(person))):bust+hand(person);
    return `<svg class="abcf-art abcf-${pose}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 200 200" width="100%" height="100%" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
  }
  return {portrait};
})();
