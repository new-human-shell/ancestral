/* Reed, charcoal, cast type and four lamps all use one small set of
   matrices. A mark in the archive is a print, not a live link to the type. */
'use strict';
window.FarmHillSigns=(()=>{
  const S=FarmHill,C=S.city;
  const {read,write,roots,letters}=S;
  // Seven rows per sign. Earliest eight objects, the initials borrowed
  // from their names, vowel marks, tallies, a reading mark, eye and seal.
  const sheets=[
    [14,17,18,124,84,124,68], [8,42,28,73,62,8,8], [8,12,22,12,127,62,28], [62,18,26,44,26,18,62],
    [8,24,56,124,8,127,62], [65,34,20,62,65,73,62], [8,20,34,127,73,73,73], [18,42,82,84,36,62,8],
    [14,18,20,120,72,72,64], [8,42,28,8,8,8,4], [8,12,22,12,0,62,8], [62,18,12,24,32,32,32],
    [8,24,56,120,8,12,8], [65,34,20,8,20,34,65], [8,20,34,65,73,8,8], [34,20,8,62,8,20,34],
    [0,8,20,34,62,0,0], [0,8,0,8,8,8,0], [0,34,34,34,20,8,0], [0,28,34,34,34,28,0], [0,8,16,62,16,8,0],
    [0,8,8,8,8,8,0], [0,20,20,20,20,20,0], [0,42,42,42,42,42,0], [0,85,85,85,85,85,0],
    [0,0,62,127,34,28,0], [0,28,34,73,34,28,0], [8,20,42,93,42,20,8]
  ];
  const stock=sheets.map(rows=>rows.map(v=>v.toString(2).padStart(7,'0')).join(''));
  const icons=['One','Two','Three','Four','Mouth','Eye','My seal'];
  const own=27;
  const glyph=(s,id)=>typeof id==='string'&&id.length===49?id:s.marks[id]||stock[id]||'0'.repeat(49);
  const title=id=>id<8?roots[id].name:id<21?letters[id-8].toUpperCase():icons[id-21]||'';
  const short=id=>id<8?roots[id].sound:id<21?letters[id-8]:id===25?'mouth':id===26?'eye':id===27?'seal':String(id-20);
  const hint=id=>id<8?roots[id].clue:id<16?'The first sound in '+roots[id-8].sound.toUpperCase():
    id<21?'A mark for the voice in '+roots.find(r=>r.sound[1]===letters[id-8]).sound.toUpperCase():
      id<25?'One stroke for each bundle':id===25?'Read the sound of this picture':id===26?'Bring the thing drawn here':'A mark for the person reading the page';
  function change(bits,fn){
    let out='';
    for(let y=0;y<7;y++)for(let x=0;x<7;x++){
      const [u,v]=fn(x,y);out+=bits[u+7*v]||'0';
    }
    return out;
  }
  const mirror=bits=>change(bits,(x,y)=>[6-x,y]);
  const rotate=bits=>change(bits,(x,y)=>[y,6-x]);
  function ink(a,id,x,y,size,s,shade='#3e233a',paper='#ffe3ac'){
    const bits=glyph(s,id);
    if(paper)a.r(x-size,y-size,9*size,9*size,paper);
    for(let i=0;i<49;i++)if(bits[i]==='1')a.r(x+i%7*size,y+Math.floor(i/7)*size,size,size,shade);
  }
  function options(ids,fn,prefix='sign-',selected=null,labels=false){
    return ids.map((id,i)=>[labels?title(id):short(id).toUpperCase(),()=>fn(id,i),prefix+id,
      labels&&id<8?short(id).toUpperCase():'',selected==null?null:selected===id,id]);
  }
  const tones=[0,2,4,7,9,11,12,14];
  function ring(id){
    const s=read();
    if(!s.sound)return;
    const seq=(Array.isArray(id)?id:[id]).map(v=>v==null?null:tones[v%8]);
    window.FarmDevices?.sound?.(seq);
  }
  const origins=s=>[...s.coast[0],2,6,...s.coast[1]];
  const pictures=(s,ids)=>ids.map(id=>glyph(s,id));
  function naming(msg=''){
    const c=C(),s=read();
    if(s.letter.sent)return review();
    const g=s.sketch.names??={at:0,west:s.coast[0].slice(),east:s.coast[1].slice(),note:''};
    const values=[...g.west,...g.east];
    const place=i=>S.sounds(i?g.east:g.west).toUpperCase();
    const label=()=>['West · First','West · Second','East · First','East · Second'][g.at];
    const pic={kind:'name',ids:values,at:g.at,alt:'Two little signs for the western village and two for the eastern village.'};
    const root=c.page('The names on the bell',c.ribbon(place(0),place(1))+
      c.fine('Give the villages two sounds each. Choose a place above the pictures, then a sound. Or keep the two names already here.')+
      c.grid('position',4)+c.grid('sound',4)+c.status('message'),[
        ['Use these names',()=>{
          if(place(0)===place(1))return naming('The bell rang twice for the same place. Give the other bank its own call.');
          s.coast=[g.west.slice(),g.east.slice()];write(s);send();
        },'name'],
        ['Play the two calls',()=>{s.sound=true;write(s);ring([...g.west,null,...g.east]);},'listen'],
        ['Keep the original names',()=>{s.coast=[[2,0],[5,1]];delete s.sketch.names;write(s);send();},'default'],
        ['Back to Writing','writing','writing'],c.close
      ],pic);
    c.buttons(root,'position',values.map((k,i)=>[short(k).toUpperCase(),()=>{g.at=i;write(s);naming();},'slot-'+i,
      (i<2?'West ':'East ')+(1+i%2),i===g.at]));
    c.buttons(root,'sound',options(roots.map(r=>r.i),id=>{
      const bank=g.at<2?g.west:g.east;bank[g.at%2]=id;g.at=(g.at+1)%4;
      ring(id);write(s);naming();
    },'sound-',values[g.at]));
    c.put(root,'message',c.fine(msg||'Next   ·   '+label()));
  }
  function send(){
    const c=C(),s=read(),draft=s.letter,ids=origins(s),west=S.side(s,0),east=S.side(s,1);
    const root=c.page('Leave a light',c.ribbon(west+'   →   '+east,'Year 1')+
      c.text('You tie six little pictures to the rope. The two in the middle, a lamp under a roof, are a request. “Leave a light for me.”')+
      c.field('note','A line on the back, if you wish',112,draft.note||'')+
      c.fine('The letter goes under the bridge, inside this game. You can cut your seal before you send it.'),[
        ['Put my seal here',()=>cut(own,send),'seal'],
        ['Tie the letter to the bridge',()=>{
          draft.note=c.get(root,'note').value.trim();
          draft.ids=ids;draft.first=pictures(s,ids);draft.seal=glyph(s,own);draft.sent=true;
          S.remember(s,'A letter from '+west+' to '+east+' went under the bridge.');
          S.award('begin','Two names and a sign for the person at the other end of the book.');
          write(s);start();
        },'send'],
        ['Change the names',()=>naming(),'rename'],c.close
      ],{kind:'packet',ids,stamp:glyph(s,own)});
    c.get(root,'note').oninput=e=>{draft.note=e.target.value;write(s);};
  }
  function start(){
    const c=C(),s=read();
    c.page('A bell that fits your pocket',c.speak(2,'You’ll come back, won’t you? That’s what we put the light there for.',s)+
      c.text('There’s a warm spot on the brass where it’s been in somebody else’s pocket. The children run off in opposite directions.')+
      c.fine('Tap the little bell in any street for the map. Each year has a new errand and six things worth looking for.'),[
        ['Walk onto the bridge',c.go('stone'),'bridge'],c.taskLink,c.mapLink,c.menuLink
      ],'bell');
  }
  function review(){
    const c=C(),s=read();
    if(!s.letter.sent)return naming();
    c.page('The first printing',c.ribbon(S.side(s,0),S.side(s,1))+
      c.text('A lamp. A roof. Somebody on the road wants to see a light when they come home.')+
      (s.letter.note?c.slip('The other side',s.letter.note):'')+
      c.fine('These outlines are the ones you left at the first bridge.'),[
        ['The letter in later years',c.years,'years'],['Cut another sign',gallery,'marks'],c.menuLink,c.close
      ],{kind:'packet',ids:s.letter.first,stamp:s.letter.seal});
  }
  function snapshot(j){
    const c=C(),s=read(),q=s.scroll[j];
    if(!q)return review();
    c.page('Two impressions',c.ribbon('Year '+S.years[j],S.materials[j])+
      c.text(q.title+'. '+q.after)+
      c.fine('Above, the impression at the time. Below, the same marks using today’s cuts. Look for the gap left by any changed sign.'),[
        ['The year itself',()=>c.visit(j),'year'],['The first letter',review,'letter'],c.spellLink,c.menuLink,c.close
      ],{kind:'proof',old:q.print,ids:q.ids});
  }
  const categories=[
    [0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20],[21,22,23,24,25,26,27]
  ];
  const titles=['Things','Initials','Vowels','Reading marks'];
  function gallery(tab=0){
    const c=C(),s=read(),ids=categories[tab];
    if(!s.letter.sent)return naming();
    const count=Object.keys(s.marks).length;
    const root=c.page('The stone cutter',c.ribbon(titles[tab],count+' recut by hand')+
      c.grid('families',2)+c.grid('icons',4)+
      c.fine('Choose an outline to change. Impressions already in the archive stay as they were. Children here learn the new shape.'),[
        ['The eight words',dictionary,'words'],['The first letter',review,'letter'],
        [s.sound?'Turn the chimes off':'Turn on little chimes',()=>{
          s.sound=!s.sound;write(s);ring(1);gallery(tab);
        },'sound'],c.taskLink,c.menuLink,c.close
      ],{kind:'cuts',ids,tab});
    c.buttons(root,'families',titles.map((name,k)=>(k===0||k===3||s.age>=3)&&[name,()=>gallery(k),'tab-'+k,'',tab===k]));
    c.buttons(root,'icons',options(ids,id=>cut(id,()=>gallery(tab)),'cut-',null,true));
  }
  function dictionary(){
    const c=C(),s=read();
    if(!s.letter.sent)return naming();
    const root=c.page('Eight little words',c.text('Each picture has a thing and a sound. Tap to see the little trick a child uses to remember it.')+c.grid('words',4),[
      ['Cut stone',gallery,'cuts'],['The games',()=>FarmHillCourse.lessons(),'study'],
      ['The old writing room','writing','writing'],c.menuLink,c.close
    ],{kind:'packet',ids:roots.map(r=>r.i)});
    c.buttons(root,'words',options(roots.map(r=>r.i),id=>entry(id),'word-',null,true));
  }
  function entry(i){
    const c=C(),s=read(),q=roots[i];
    const sayings=[
      'I can still tell the sheep on the hill from the one I drew yesterday. The one on the hill has eaten all the paper.',
      'At home we put this sign at the bottom of the bowl. By the time you can read it you’re full.',
      'When I made my first lamp I put a spot on the floor in case the light fell out.',
      'There’s a person with a piece of string in the next room. I found her by winding it up.',
      'The boat sign will carry everything that’s written on it. We filled it up with the names of people who wanted to come.',
      'The skin of the drum is loose in winter. You can tell how cold it is by the way it says its name.',
      'We take the roof to mean the house underneath. It’s the first part you can see from the other hill.',
      'The reed is for making all the other things. One of them was going to have to draw the reed.'
    ];
    c.page(q.name,c.ribbon(q.sound.toUpperCase(),q.clue)+c.text(sayings[i])+
      (s.age>=3?c.slip('The knife',q.sound.split('').join(' + ')+'   ·   An initial and a vowel.'):''),
      [['The eight words',dictionary,'words'],['Recut this picture',()=>cut(i,()=>entry(i)),'cut'],
        ['Play the bell',()=>{s.sound=true;write(s);ring(i);},'listen'],c.menuLink,c.close],
      {kind:'word',ids:s.age>=3?[i,...S.spelling([i])]:[i]});
  }
  function cut(id,back=gallery){
    const c=C(),s=read(),q=s.sketch.cuts??={};
    let bits=q[id]||glyph(s,id);
    const history=[];
    const pic={kind:'stonecut',id,bits,static:true,w:192,h:117,alt:'Tap a square to cut or fill it. Seven by seven dots.'};
    const root=c.page(title(id),c.status('msg')+c.grid('tools',3)+c.grid('cursor',4)+c.fine(
      'Tap the large stone to cut or fill a square. Or move the little brass frame with the arrows. Your draft stays here until you sign.'),[
        ['Keep my cut',finish,'save'],['Leave it for later',back,'back'],
        ['Use the original outline',()=>update(stock[id]),'stock']
      ],pic);
    let at=24;
    function update(v){
      if(v!==bits){history.push(bits);if(history.length>64)history.shift();bits=v;}
      draw();
    }
    function toggle(index){
      at=index;
      update(bits.slice(0,index)+(bits[index]==='1'?'0':'1')+bits.slice(index+1));
    }
    function move(n){
      const x=at%7,y=Math.floor(at/7);
      at=Math.abs(n)===1?(x+n+7)%7+7*y:x+((y+n/7+7)%7)*7;
      draw();
    }
    function draw(msg=''){
      pic.bits=bits;pic.at=at;q[id]=bits;write(s);
      c.put(root,'msg',c.ribbon(msg||hint(id),'Row '+(Math.floor(at/7)+1)+' · '+(at%7+1)));
      c.buttons(root,'tools',[
        ['Mirror',()=>update(mirror(bits)),'mirror'],['Turn',()=>update(rotate(bits)),'rotate'],
        ['Clear',()=>update('0'.repeat(49)),'clear'],
        ['Cut / fill',()=>toggle(at),'toggle'],['Original',()=>update(stock[id]),'reset'],
        ['Undo',()=>{if(history.length){bits=history.pop();draw();}},'undo','',null,null,!history.length]
      ]);
      c.buttons(root,'cursor',[-1,-7,7,1].map((v,i)=>[['←','↑','↓','→'][i],()=>move(v),'move-'+i]));
      root.redraw();
    }
    function finish(){
      if(!bits.includes('1'))return draw('A blank stone leaves no mark.');
      const twin=stock.findIndex((v,k)=>k!==id&&glyph(s,k)===bits);
      if(twin>=0)return draw('The same as '+title(twin)+'. Try one more cut.');
      if(bits===stock[id])delete s.marks[id];else s.marks[id]=bits;
      delete q[id];
      S.remember(s,'You recut '+title(id)+' at the western roofs.');
      S.award('chisel','We cut a little sign. It turned up in a book six hundred years later.');
      write(s);S.sync();back();
    }
    c.touch(root,(x,y)=>{
      const u=Math.floor((x-8)/15),v=Math.floor((y-6)/15);
      if(u>=0&&u<7&&v>=0&&v<7)toggle(u+v*7);
    });
    draw();
  }
  return {stock,own,glyph,title,short,hint,change,mirror,rotate,ink,options,ring,origins,pictures,naming,send,start,review,
    snapshot,gallery,dictionary,entry,cut};
})();
