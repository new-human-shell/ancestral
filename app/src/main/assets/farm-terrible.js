/* An original sideshow for the barbecue counter and reading room.
   Its questions live for one sitting. Only the prize goes in the journal. */
'use strict';
window.FarmTerrible=(()=>{
  const {show,canvas,animate,text}=FarmPage;
  const gold='#efac50',cream='#fff0b4',ink='#18152c',rose='#b23f54',shine='#ffde77';
  const digits=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717'];
  function stage(p,frame,{plate,flips,loose,number,prize}){
    const {rect:r,ellipse:e,poly}=p;
    const beat=Math.floor(frame/4)%2;
    function write(value,x,y,s){
      const line=String(value);
      x-=Math.floor((line.length*4-1)*s/2);
      for(const ch of line){
        const glyph=ch==='?'?'71202':digits[ch];
        for(let j=0;j<5;j++)for(let i=0;i<3;i++)
          if(glyph[j]&(4>>i))r(x+s*i,y+s*j,s,s,cream);
        x+=4*s;
      }
    }
    // Velvet, brass and a strand of very nearly working bulbs.
    r(0,0,168,64,ink);
    for(let x=0;x<168;x+=9){
      r(x,0,8,59,'#582443');r(x+1,0,5,59,'#872f4a');r(x+2,0,2,59,rose);
      e(x+4,1,6,5,'#582443');e(x+4,0,6,4,rose);
    }
    r(0,7,168,2,'#421c3c');
    for(let x=3;x<168;x+=8){
      r(x,6,3,3,'#a25240');r(x+1,6,1,2,(x+frame)%29<3?gold:cream);
    }
    r(54,13,100,43,ink);r(55,14,98,41,gold);r(56,15,96,39,'#733840');
    r(58,17,92,35,'#123336');r(59,18,90,34,'#24504b');
    // The faceless host. His hat rises when he loses the argument.
    const bob=prize?-4:beat;
    e(29,49,20,9,ink);r(17,36,24,18,ink);
    poly([[11,51],[13,43],[22,38],[38,38],[47,44],[49,54],[10,54]],'#374063');
    poly([[21,37],[37,37],[29,54]],cream);
    poly([[20,38],[15,42],[21,43],[19,46],[28,53]],'#70709b');
    poly([[38,38],[44,42],[38,43],[40,46],[31,53]],'#70709b');
    r(23,39,4,5,rose);r(31,39,4,5,rose);r(27,40,4,3,'#ea644e');r(28,40,1,1,cream);
    e(29,28,12,11,gold);e(29,28,11,11,ink);
    e(29,28,10,10,'#32253e');e(30,28,9,10,'#0e1024');
    r(18,10+bob,23,11,ink);r(20,11+bob,19,7,'#42365b');r(21,11+bob,3,6,'#71527a');
    r(19,17+bob,21,3,rose);r(20,17+bob,7,1,'#ef7852');
    r(13,20+bob,33,2,ink);r(15,19+bob,29,1,'#977195');
    e(13,37,4,5,ink);e(13,36,3,4,'#9592ad');r(11,35,5,1,'#50475e');r(12,41,2,13,ink);
    e(49,47,4,5,ink);e(49,46,3,4,cream);r(48,42,2,5,cream);
    for(let j=0;j<12;j++)r(49+j,42-j+beat,2,2,'#ce8144');
    r(60,31+beat,2,2,cream);
    // Picnic cloth.
    r(0,54,168,2,ink);
    for(let i=0;i<42;i++)for(let j=0;j<2;j++)
      r(i*4,56+j*4,4,4,['#fff0c6','#e99474','#b3484a'][i%2+j]);
    if(prize){
      r(94,47,20,3,ink);r(96,46,16,2,gold);r(102,41,4,5,shine);
      e(104,34,7,10,'#9e5326');e(104,34,6,9,gold);e(102,33,3,7,shine);
      r(100,30,1,5,cream);r(106,31,2,2,'#c2742f');r(105,38,2,2,'#c2742f');
      poly([[96,19],[101,22],[104,19],[107,22],[112,19],[109,26],[99,26]],shine);
      r(99,25,11,1,'#ca7232');r(103,22,2,2,rose);
      for(const [x,y] of [[79,30],[131,35],[119,25],[86,42]]){
        const n=1+(x+beat)%2;r(x-n,y,2*n+1,1,shine);r(x,y-n,1,2*n+1,cream);
      }
    }else if(number!==undefined){
      write(number,104,24,4);
    }else if(flips!==undefined){
      const lit=!loose&&flips%2===0;
      const bulb=(x,y)=>{
        if(lit){e(x,y,15,14,'#576344');e(x,y,12,11,'#93833b');}
        e(x,y,8,8,ink);e(x,y,7,7,lit?shine:'#5e8191');
        e(x-3,y-2,2,2,lit?cream:'#99bcb9');
        r(x-4,y+6,9,3,ink);r(x-3,y+6,7,2,lit?shine:'#91a6a5');
        r(x-3,y+9,7,4,'#44536d');r(x-3,y+10,7,1,cream);
      };
      r(91,46,26,3,ink);r(97,43,14,4,'#955034');r(97,43,14,1,gold);
      if(loose)bulb(79,36);else bulb(104,31);
      r(128,27,10,14,ink);r(129,28,8,12,'#b97952');r(129,lit?28:34,8,6,cream);
    }else{
      [1,2,4,plate].forEach((n,i)=>{
        const x=71+i*22;
        e(x,29,9,7,'#233744');e(x,28,9,7,'#b3c4aa');e(x,27,8,6,cream);
        for(let j=0;j<n;j++){
          const count=Math.min(4,n-4*Math.floor(j/4));
          const a=x+3*(j%4)-Math.floor(1.5*(count-1)),b=27+(n<=4?0:j<4?-2:2);
          r(a-1,b-1,3,4,'#33713c');r(a,b-1,1,3,'#99bf45');
        }
        write(n||'?',x,38,2);
      });
    }
  }
  function open(back){
    const leave=back?['Back to the counter',back,'back']:['Back to the library','library','back'];
    function screen(round,prompt,art,buttons){
      const label=round===1?'The Family Tree · Chapter Lud Omega':round===2?'Sudocode':round===3?'Burn Math Class':'Golden Gherkin';
      const root=show('Terrible Trivia',canvas(168,64,'The faceless figure presents '+label)+
        '<div class="tt-round"><strong>'+esc(label)+'</strong>'+(round?'<span>'+round+'/3</span>':'')+'</div>'+
        text(prompt),[...buttons,leave],'terrible');
      root.dataset.round=round;
      animate(root,(p,f)=>stage(p,f,art),matchMedia('(prefers-reduced-motion: reduce)').matches?0:260);
    }
    function pickles(plate){
      const reply={
        8:'You double the pickles. The host nods. Then the cook asks why she can’t start over at one.',
        7:'You add one, then two, then three. The host puts his eighth pickle back in the jar.',
        1:'You repeat the first three plates. The host looks at the menu. It does say “all you can eat.”'
      };
      screen(1,plate?reply[plate]+' More than one rule fits.':
        'The faceless host serves 1 pickle, then 2, then 4. He bets you a trophy that the next plate MUST have 8. What do you serve?',
        {plate},plate?[
          ['Next round',()=>lamp(0),'lamp'],
          ['Try a different rule',()=>pickles(),'retry']
        ]:[1,7,8].map(n=>[n+(n===1?' pickle':' pickles'),()=>pickles(n),'plate-'+n]));
    }
    function lamp(flips,answer=''){
      const loose=answer==='bulb';
      const prompt=answer?(loose?'You take the bulb out. The host checks the fine print. Apparently the bulb was optional.':
        'Two flips undo each other. The host crosses out “OFF” and writes “EXACTLY AS IT WAS.”'):
        ['The lamp is on. Your job is to turn it off. The instructions say to flip the switch exactly twice.',
         'One flip. The lamp is off. The host taps the word “twice.”',
         'Two flips. The lamp is on again. The host would like to know why it’s still so bright.'][flips];
      screen(2,prompt,{flips,loose},answer?[['Last round',()=>biggest(99),'biggest']]:
        flips<2?[[flips?'Flip it again':'Flip the switch',()=>lamp(flips+1),'flip']]:[
          ['Two flips cancel out',()=>lamp(flips,'pair'),'pair'],
          ['Take out the bulb',()=>lamp(flips,'bulb'),'bulb']
        ]);
    }
    function biggest(n){
      screen(3,n===99?'Whoever names the biggest whole number wins. The host opens with 99.':
        'You say '+(n-1)+'. The host adds one and says '+n+'. He has an enormous stack of blank cards.',
        {number:n},[
          n<1000000&&[n<105?'Say '+(n+1):'Skip ahead to a million',()=>biggest(n<105?n+2:1000001),'raise'],
          ['There’s always one more',prize,'more']
        ]);
    }
    function prize(){
      if(!FarmLife.visiting)FarmLife.event('terrible-trivia','Won the Golden Gherkin by proving nobody could win it.');
      screen(0,'Any whole number you name can be beaten by adding one. The host awards you the trophy for proving he can never award you the trophy.',
        {prize:true},[['Play again',()=>pickles(),'again'],['Burn Math Class','math','math'],['Sudocode','sudo','sudo']]);
    }
    pickles();
  }
  FarmLife.register({terrible:()=>open()});
  return {open};
})();
