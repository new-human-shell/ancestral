/* The lamp line. Four plain switches give sixteen positions in a
   shared chart. Keep both ends visible so a crossed lead is legible. */
'use strict';
window.FarmHillWire=(()=>{
  const S=FarmHill,G=FarmHillSigns,C=S.city,Q=FarmHillCourse;
  const {read,write}=S;
  const order=[27,...Array.from(S.letters,S.letter),25,26];
  const labels=['A','B','C','D'];
  const chart=s=>s.wires.table??=order.slice();
  const bits=n=>n.toString(2).padStart(4,'0');
  const line=(input,pins)=>pins.map(from=>bits(input)[from]).join('');
  const view=(s,n,pins)=>chart(s)[parseInt(line(n,pins),2)];
  function jobData(s,j){
    const a=S.spelling(s.coast[0]),b=S.spelling(s.coast[1]),tail=S.law(s,2)===1;
    const named=ids=>tail?[...ids,25]:[25,...ids];
    const ids=j===0?[a[0]]:j===1?[26,27]:named(S.law(s,4)?b.filter(k=>k<16):b);
    const intro=[
      'A child on the western roof has borrowed a mirror and four shutters. The wires go over two ridges. Send the very first letter of '+S.side(s,0)+'.',
      'The wind has turned the whole rack of signals. Send an eye and a seal to tell the other bank you can see them. Check all four leads before you do.',
      'Someone is calling from the eastern stairs. Send the name '+S.side(s,1).toUpperCase()+' marked for speech. '+
        (S.law(s,4)?'The printer left the vowels in a box. We’ll have to ask the person at the other end to supply them.':'The vowels can travel on the wire.')+
        (tail?' Give the mouth at the end.':' Give the mouth first.')
    ][j];
    const pins=[[0,1,2,3],[2,3,1,0],[1,0,2,3]][j];
    return {ids,intro,pins,full:named(b)};
  }
  function index(){
    const s=read(),c=C();
    if(!S.has(s,5))return Q.locked(5);
    const post=s.wires.sent||[];
    c.page('Over the ridge',c.ribbon('Four lamps','Sixteen signs')+
      c.text('Two long roofs and a line between them. Each house has the same chart. The little door below the lamps means somebody is looking.')+
      c.fine('Every change on the chart belongs to both houses. Letters in the book of old messages keep their first reading.'),[
        ['The three signals',()=>Q.study(5),'signals'],['Send a line of my own',()=>job(3),'free'],
        ['Change the chart',()=>table(),'chart'],
        post.length&&['Open the jar of old messages',jar,'jar',post.length+' little rolls'],
        c.taskLink,c.spellLink,c.menuLink,c.close
      ],'wires');
  }
  function table(){
    const s=read(),c=C(),list=chart(s);let at=-1;
    const root=c.page('The two charts',c.text('Choose two rows to exchange their signs. A dark lamp is 0 and a lit one is 1. Both houses see the new chart as soon as you move a sign.')+
      c.status('status')+c.grid('rows',4),[
        ['The very first chart',()=>{s.wires.table=order.slice();write(s);table();},'reset'],
        ['The four lamps',index,'wire'],c.taskLink,c.menuLink,c.close
      ],{kind:'packet',ids:list,static:true});
    function redraw(msg){
      c.buttons(root,'rows',list.map((id,i)=>[bits(i),()=>{
        if(at===i)at=-1;
        else if(at<0)at=i;
        else{
          [list[i],list[at]]=[list[at],list[i]];at=-1;
          write(s);return redraw('The keeper on the other roof has changed the chart too.');
        }
        redraw();
      },'row-'+i,G.title(id),at===i,id]));
      c.put(root,'status',c.fine(msg||(at<0?'Pick a row.':'Pick another row to trade with '+bits(at)+'.')));
      root.redraw();
    }
    redraw();
  }
  function finish(s,j,d,q){
    if(j===2&&S.law(s,4)===1&&!q.heard){
      const c=C(),name=S.side(s,1),letters=S.spelling(s.coast[1]),start=letters.filter(k=>k<16);
      const pic={kind:'packet',ids:d.ids};
      const wrong=letters.map((k,i)=>i===3?16+(k-15)%5:k);
      const say=line=>line.map(G.short).join('').toUpperCase();
      c.page('The name in the dark',c.text('The shutters stop moving. The keeper on the other side reads the two sounds back. “'+say(start)+'? The girl at the end of the lane or the whole town?”')+
        c.fine('The old printer saved a great deal of paper. Tonight you have one more question to send.'),[
          ['Ask them to sing it through',()=>{
            q.heard=true;write(s);G.ring(s.coast[1]);
            c.page('A voice in each window',c.text('First the child, then the whole hill. “'+name.toUpperCase()+'.” Somebody on the eastern side had the little box of vowels all along.'),[
              ['Write it in full',()=>finish(s,j,d,q),'next'],c.menuLink,c.close
            ],{kind:'packet',ids:d.full});
          },'ask'],
          ['Who lives at the end of the lane?',()=>c.page(say(wrong),c.text('The keeper has a daughter named '+say(wrong)+'. She is asleep under a coat in the little room. “Next year she can tell us apart herself.”'),[
            ['Ask again',()=>finish(s,j,d,q),'back'],c.menuLink,c.close
          ],{kind:'packet',ids:wrong}),'who'],c.menuLink,c.close],pic);
      return;
    }
    Q.win(5,j,j===2?d.full:d.ids,[
      'One sign makes it across the gap. The child on the far roof takes the first letter to bed, as if the other three might come in the night.',
      'There’s a little patch of light in the middle of each mirror. On the far side someone answers with an eye and a seal.',
      '“That’s us!” The first person to see the lamps says it to the second person. By the time the keeper gets home everybody in the house has heard.'
    ][j]);
  }
  const readback=ids=>ids.map(i=>i<21?G.title(i):' '+G.title(i)+' ').join('').trim();
  function job(j){
    const s=read(),c=C(),free=j===3;
    if(!S.has(s,5))return Q.locked(5);
    const d=free?{pins:[0,1,2,3],ids:[]}:jobData(s,j),key='5-'+j;
    const q=s.sketch[key]??={pins:d.pins.slice(),input:0,letters:[],print:[],codes:[],wire:-1};
    const list=chart(s),goal=()=>d.ids[q.letters.length],pos=()=>list.indexOf(goal());
    const output=()=>view(s,q.input,q.pins);
    if(!free&&goal()==null)return finish(s,j,d,q);
    const pic={kind:'relay',q,goal:goal(),list,alt:'Sender on the left, receiver on the right. A line from each switch to its lamp.'};
    const root=c.page(free?'A letter in light':Q.chapter(5,j),
      c.text(free?'Set four switches and send one mark at a time. Tap a sign on the chart below if you want the switches set for you. The letter stays in the game.':d.intro)+
      c.status('target')+c.grid('switches',4)+c.status('through')+c.grid('pins',4)+c.grid('controls',2)+c.status('msg')+
      c.fine('A lead joins a switch to a lamp. Tap two leads to trade their plugs. The four lamps ought to come on in order, A to A, B to B, C to C, D to D.')+
      (free?c.grid('chart',4):''),[
        free&&['Roll my letter into the jar',seal,'seal'],!free&&['Help with the next change',assist,'hint'],
        ['Try one switch alone',pulse,'pulse'],['Look at the whole chart',table,'chart'],
        ['Reset this signal',()=>{delete s.sketch[key];write(s);job(j);},'reset'],
        ['Other messages',index,'wire'],c.menuLink,c.close
      ],pic);
    function test(){return q.pins.findIndex((v,k)=>v!==k);}
    function fix(i){
      if(q.wire===i)q.wire=-1;
      else if(q.wire===-1)q.wire=i;
      else{
        [q.pins[i],q.pins[q.wire]]=[q.pins[q.wire],q.pins[i]];
        q.wire=-1;
      }
      draw(q.wire<0?'Follow each lead from switch to lamp.':'Choose a second plug to trade places with this one.');
    }
    function assist(){
      const k=test();
      if(k!==-1){
        q.wire=k;fix(q.pins.indexOf(k));
        return draw('The '+labels[k]+' switch now lights lamp '+labels[k]+'.');
      }
      const at=Array.from(bits(q.input)).findIndex((v,i)=>v!==bits(pos())[i]);
      if(at<0)return draw('The two houses agree. Send the sign.');
      q.input^=8>>at;
      draw('Switch '+labels[at]+' is '+(bits(q.input)[at]==='1'?'on.':'off.'));
    }
    function pulse(){
      q.test=((q.test??-1)+1)%4;q.input=8>>q.test;
      draw('Switch '+labels[q.test]+'   →   Lamp '+labels[q.pins.indexOf(q.test)]+'.');
    }
    function send(){
      if(test()>=0)return draw('Test switch '+labels[test()]+'. Its light is coming on over at '+labels[q.pins.indexOf(test())]+'.');
      if(!free&&output()!==goal())return draw('The other side read '+G.title(output())+'. Light the positions with a 1 on the slip.');
      if(q.letters.length===16)return draw('The roll is full. Tie it up or lift the last sign.');
      G.ring(output());q.letters.push(output());q.print.push(G.glyph(s,output()));q.codes.push(bits(q.input));
      write(s);
      if(!free&&goal()==null)return finish(s,j,d,q);
      draw('A small flash in the doorway. The far keeper has it.');
    }
    function seal(){
      if(!q.letters.length)return draw('Send at least one sign first.');
      const post=s.wires.sent??=[];
      if(post.length>=18)return draw('The jar is full. You can take a roll out of it and return to this draft.');
      post.unshift({ids:q.letters.slice(),print:q.print.slice(),codes:q.codes.slice(),day:S.day(s),age:S.now(s)});
      delete s.sketch[key];S.reward(s,'first-signal',2,1);S.step(s);jar();
    }
    function draw(msg=''){
      pic.goal=goal();
      c.put(root,'target',c.ribbon(free?'My line':'Send '+G.title(goal())+'   ·   '+bits(pos()),
        q.letters.length+' / '+(free?16:d.ids.length)));
      c.buttons(root,'switches',labels.map((k,i)=>[k+' · '+bits(q.input)[i],()=>{
        q.input^=8>>i;draw();
      },'bit-'+i,'Switch',!!(q.input&(8>>i))]));
      c.put(root,'through',c.ribbon('Read '+G.title(output())+'   ·   '+line(q.input,q.pins),'Plugs'));
      c.buttons(root,'pins',q.pins.map((v,i)=>[labels[v]+' → '+labels[i],()=>fix(i),'plug-'+i,'',i===q.wire]));
      c.buttons(root,'controls',[
        ['Send this sign',send,'send'],['Lift the last',()=>{q.letters.pop();q.codes.pop();q.print.pop();draw();},'undo']
      ]);
      if(free)c.buttons(root,'chart',list.map((id,i)=>[G.title(id),()=>{q.input=i;draw();},'key-'+id,bits(i),q.input===i,id]));
      c.put(root,'msg',c.fine(readback(q.letters)||'The long line is quiet.')+c.text(msg));
      write(s);root.redraw();
    }
    draw();
  }
  function jar(){
    const c=C(),s=read(),post=s.wires.sent||[];
    c.page('The jar of old messages',c.text('The keeper rolls each strip around a reed. In the winter the jar goes in the warmest part of the house.'),[
      ...post.map((v,i)=>[readback(v.ids),()=>openRoll(i),'letter-'+i,'Day '+v.day+'   ·   Year '+S.years[v.age]]),
      ['Another message',()=>job(3),'free'],['Over the ridge',index,'wire'],c.menuLink,c.close
    ],'wires');
  }
  function openRoll(i){
    const c=C(),s=read(),v=s.wires.sent[i];
    c.page(readback(v.ids),c.ribbon('Year '+S.years[v.age],'Day '+v.day)+c.fine(v.codes.join(' · '))+
      c.text('The keeper’s copy above. Your cuts today below.'),[
        ['Make space in the jar',()=>c.page('Take out this roll?',c.text('This removes “'+readback(v.ids)+'” from the jar.'),[
          ['Take it out',()=>{s.wires.sent.splice(i,1);write(s);jar();},'remove'],['Keep it',jar,'jar']
        ],{kind:'packet',ids:v.print}),'discard'],
        ['Play the reading',()=>{s.sound=true;write(s);G.ring(v.ids);},'listen'],
        ['The jar',jar,'jar'],c.menuLink,c.close
      ],{kind:'proof',old:v.print,ids:v.ids});
  }
  return {chart,bits,line,view,jobData,index,table,job,jar,readback};
})();

