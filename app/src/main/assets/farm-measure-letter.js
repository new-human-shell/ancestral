/* A last question from the Book. A distance measured with a ruler that
   goes into the picture, and the same distance from this side of the glass. */
'use strict';
window.FarmMeasureLetter=(()=>{
  const S=FarmMeasureState,H=FarmMeasureHand,M=FarmMeasureMachines,A=FarmMeasureArt,D=FarmMeasureSound,C=FarmMeasureCast;
  const {page,text,fine,slip,ribbon,buttons,status,put,grid}=H;
  const {black,ink,dusk,delft,blue,sea,teal,wave,mint,foam,ice,shine,paper,cream,gold,lemon,peach,orange,red,brick,
    rust,berry,plum,brown,wood,clay,brass,pewter,steel,chalk,mist,violet,rose,grass,sage,fir,pool,water,slate}=A.palette;
  const link=['A receipt for the Reader','measure-receipt','receipt'];
  const first=['The portable ruler',caliper,'caliper'];
  const width=160;
  const sizes=['Full size','Three quarters','Half size','One quarter'];
  const notice=[
    'Two extra marks at the start. A very small hand has been practicing a signature here.',
    'On one edge there’s a little piece of silver wire. Somebody’s been fixing a bicycle.',
    'A mustard stain in the corner makes an excellent full stop.',
    'When the paper bends it plays a little of the last song you heard.',
    'The page drifts into your hand exactly as fast as you’re lifting it.',
    'As the ink dries, the roof of the old baths comes out in a picture.',
    'The writing on the back of the page goes all the way round to the front.'
  ];
  function ready(s){
    return s.little??={span:20,print:0,inside:false,checks:[],trial:0,kept:{},draft:''};
  }
  function fraction(n,d){
    let a=n,b=d;
    while(b){const rest=a%b;a=b;b=rest;}
    return d===a?String(n/d):(n/a)+'/'+(d/a);
  }
  function read(q){
    const zoom=(4-q.print)/4,w=width*zoom,unit=q.span*(q.inside?zoom:1);
    return {zoom,w,unit,count:w/unit,fraction:fraction(w*4,unit*4),baseline:fraction(width,q.span),
      same:unit*width===q.span*w,half:unit*width===q.span*w*2};
  }
  function open(){
    const s=S.read(),q=ready(s);
    if(!s.ride.home){
      page('A drawer below the lamp',
        text('A little metal drawer sticks out above the pile of tickets. There’s a finger mark on the handle.')+
        slip('Will open on return','One trip over the roofs. Keep the slip from the top of the wheel.'),[
          S.canRide(s)&&H.ride,H.next(s),H.rooms,H.guide,H.back
        ],'note');
      return;
    }
    const age=S.midday();
    if(q.kept[age])return leaf(age);
    page('A receipt for the Reader',
      text('There’s been a mix-up at the desk. A very small receipt has been made out to the person holding the Book.')+
      slip('On the front',s.ride.home.line)+
      text('The writing gets smaller and smaller until you have to bring the paper right up to your nose. Then you can see the Author waving from the other side of a bright little window.')+
      slip('Author','Can you tell us how big a book this is? We keep getting different answers from in here.'),[
        q.trial===2&&['Open the little window',both,'both'],
        first,Object.keys(q.kept).length>0&&['Older receipts',roll,'roll'],H.ride,H.guide,H.back
      ],'note');
  }
  function caliper(){
    const s=S.read(),q=ready(s);
    if(!s.ride.home)return open();
    q.print=0;q.inside=false;
    const root=page('The width of a page',
      status('size')+grid('rule',3)+
      fine('Tap across the brass rule to set a length, or use the two handles. The little red marks will keep that distance apart.')+
      H.field('unit','Give one length a name',22,q.name||S.tool(s,0)),[
        ['Take this length',()=>{
          q.name=H.get(root,'unit').value.trim().slice(0,22)||S.tool(s,0);
          q.print=0;q.inside=false;
          if(q.trial===2){q.trial=0;q.checks=[];}
          S.write(s);answer();
        },'keep'],link,H.guide,H.back
      ],{kind:'note',h:122,custom:a=>pageArt(a,s,q),alt:'A blue spread of pages under a sliding brass ruler. A white stroke marks the end of a single length.'});
    H.get(root,'unit').oninput=e=>{q.name=e.target.value.slice(0,22);S.write(s);};
    function set(v){
      q.span=M.clamp(v,8,80);q.print=0;q.inside=false;q.trial=0;q.checks=[];
      S.write(s);D.key(1,q.span>>2);draw();
    }
    function draw(){
      root.redraw();
      put(root,'size',ribbon('Width of one mark   ·   '+q.span,'Full page   ·   '+fraction(width,q.span)+' marks'));
      buttons(root,'rule',[
        ['Shorter',()=>set(q.span-1),'less','',null,q.span===8],
        ['A thumb',()=>set(20),'span'],['Longer',()=>set(q.span+1),'plus','',null,q.span===80]
      ]);
    }
    H.touch(root,(x,y)=>set(Math.round(x-22)));draw();
  }
  function answer(){
    const s=S.read(),q=ready(s);
    if(!s.ride.home)return open();
    if(!q.name)return caliper();
    if(q.trial===2)return both();
    let message='';
    const target=q.trial===0?'Make the picture smaller. Keep the same number of marks across it.':'This time make the count exactly half what it was at full size.';
    const root=page(q.trial?'Measure from here':'Measure from inside',
      status('read')+grid('size',2)+grid('where')+status('result')+grid('take'),[
        ['About the two rulers',why,'why'],first,link,H.guide,H.back
      ],{kind:'note',h:122,custom:a=>pageArt(a,s,q),alt:target});
    function change(j,c){
      message='';q.print=j;q.inside=c;S.write(s);D.key(0,j+Number(c)*4);draw();
    }
    function compare(){
      const r=read(q),yes=q.print!==0&&(q.trial?r.half:r.same);
      if(!yes){
        message=!q.print?'The Book would like a smaller picture. Try another size.':
          q.inside?'The ruler came into the picture. What happens if we leave it behind?':
          q.trial?'Keep this ruler on the desk. Try the half-size picture.':'Try putting one of those rulers on the inside of the page.';
        return draw();
      }
      q.checks[q.trial]={unit:q.span,name:q.name,print:q.print,inside:q.inside,result:r.fraction};
      q.trial++;S.write(s);D.call(q.trial);
      answer();
    }
    function draw(){
      const now=read(q);root.redraw();
      put(root,'read',ribbon('Unit   ·   '+q.name,'At full size   ·   '+now.baseline)+text(target));
      buttons(root,'size',sizes.map((label,i)=>[label,()=>change(i,q.inside),'size-'+i,'',q.print===i]));
      buttons(root,'where',[
        ['Leave it here',()=>change(q.print,false),'outside','A fixed rule',!q.inside],
        ['Send it in',()=>change(q.print,true),'inside','Scale with the page',q.inside]
      ]);
      put(root,'result',ribbon('Width   ·   '+now.w,'Ruler   ·   '+M.show(now.unit)+'   ·   Count   '+now.fraction)+
        (message?fine(message):''));
      buttons(root,'take',[
        ['Give this reading',compare,'read-now'],
        ['Help me hold it',()=>change(2,!q.trial),'hint']
      ]);
    }
    H.touch(root,(x,y)=>change(q.print,!q.inside));draw();
  }
  function why(){
    page('Which side of the window?',
      text('Keep a ruler on this side. Each time you print the page smaller it takes fewer marks to get across it.')+
      text('Now send the ruler into the picture. The printer makes the page smaller and makes each mark smaller by just as much. The same number of marks will fit.')+
      slip('Mathematics','The thing you’re measuring has to get to hold still somehow. Sometimes it’s the thing, sometimes it’s the ruler.'),[
        ['Try the two readings',answer,'back'],first,H.guide,H.back
      ],'note');
  }
  function both(){
    const s=S.read(),q=ready(s),age=S.midday();
    if(q.trial<2)return open();
    const [a,b]=q.checks;
    const who=age===3?'A little hand from somewhere below your elbow steals the pencil.':age===5?'Luna draws a large circle around the mark and a smaller circle around the pencil.':
      age===8?'Luna is making a ruler with room at the end to put another ruler.':age===15?'Luna measures the ticket against the sleeve of her jacket and slides it into the cuff.':
      'There’s a row of marks on an old door at home, so close together at the beginning you can still see where the pencil slipped.';
    const root=page('As wide as this',
      slip('On the little desk',a.result+' marks with the rule inside. '+b.result+' with the rule outside and the Book at half size.')+
      text('Now you’re looking at a drawing of the Book on a screen. The drawing fits. You could put it on a larger screen and it would still fit. Inside the drawing the little mark called “'+a.name+'” would be the same size as ever.')+
      text(who)+slip('The Book','Can I put one of your marks on my own door? I’d like to see how big you are when you come back.')+
      H.field('reply','A line by the mark',96,q.draft||s.ride.home.line,true),[
        ['Draw the mark',()=>{
          const line=H.get(root,'reply').value.trim().slice(0,96)||q.draft.trim()||s.ride.home.line;
          q.kept[age]??={line,unit:a.unit,name:a.name,when:s.clock,age};
          q.draft='';S.note(s,'One more pencil mark inside the back cover. Luna at '+age+'.','age-'+age);
          S.award('reader','For the first time, the Book got a measurement of its reader.');
          S.write(s);D.chorus();leaf(age);
        },'mark'],
        first,H.guide,H.back
      ],{kind:'note',h:112,custom:a=>sill(a,s,q),alt:'A shop window inside a book. A very small person is measuring the outside with a very large ruler.'});
    H.get(root,'reply').oninput=e=>{q.draft=e.target.value.slice(0,96);S.write(s);};
  }
  function roll(){
    const s=S.read(),q=ready(s);
    page('Inside the cover',
      text('There’s a place next to every year for a line in pencil. Try the wheel at different ages. The first mark in each year is the one that stays.'),[
        ...Object.values(q.kept).map(v=>['Luna   ·   '+v.age,()=>leaf(v.age),'age-'+v.age,v.line]),
        link,H.ride,H.books,H.guide,H.back
      ],'note');
  }
  function leaf(age){
    const s=S.read(),q=ready(s),p=q.kept[age];
    if(!p)return open();
    const j=S.tools.findIndex(t=>S.tool(s,t.i)===p.name),which=j<0?M.wrap(p.unit,7):j;
    const old=FarmLife.get('books',{}).math||{},rest=[];
    if(old.word)rest.push('Over on the bridge, your old shortcut “'+old.word+'” is still holding up one end of the road.');
    if(old.cut)rest.push('A very warm piece of a staircase has been glued to the back of the door.');
    if(C.passed(s)===7)rest.push('Another hour has been left in the rack, in case you need one after you get home.');
    if(s.stubs.author)rest.push('The Book has brought its own chair. Nobody has to stand.');
    if(s.bath.done)rest.push('There’s a little water mark on the bottom of the page. If you hold it still you can just hear the other side.');
    page('One mark on an inside door',
      ribbon('Luna   ·   '+age,'Unit   ·   '+p.name)+slip(fraction(width,p.unit)+' marks',p.line)+
      text(notice[which])+text('Up at the top of the page, in new ink, are the words “About this big.” You close the Book very gently, so as not to catch anybody’s hand.')+
      (rest.length?slip('In the margin',rest.join('\n')):'')+
      fine('The earliest mark from each age stays in the cover.'),[
        ['Look at the other years',roll,'roll'],['Have another go',caliper,'caliper'],
        ['The evening ferry','wind-ferry','ferry'],H.books,H.guide,H.home,H.back
      ],{kind:'note',h:112,custom:a=>sill(a,s,q)});
  }
  function pageArt(a,s,q){
    const {w,h,n,r,e,line,box,board,disk}=a;
    const p=read(q),left=22,right=22+p.w,middle=22+p.w/2;
    a.fade(0,h,[ink,dusk,plum]);
    const dy=68-p.zoom*49;
    board(left-4,dy-3,p.w+8,75-dy,brick);
    r(left,dy,p.w,68-dy,paper);
    for(let j=0;j<2;j++){
      const x=left+j*p.w*.5;
      box(x,dy,p.w*.5,68-dy,j?cream:paper,brown,shine);
      for(let i=0;i<6;i++)r(x+p.zoom*7,dy+p.zoom*(9+i*6),p.zoom*52,p.zoom,brass);
    }
    line(middle,dy,middle,68,brown,2);
    for(let j=0;j<7;j++){
      const x=left+(7+j*23)*p.zoom;
      if(s.learn[j])r(x,dy+3,5*p.zoom,2,A.colors[j]);
    }
    box(13,84,179,16,brown,black,brass);
    for(let i=0;i<=160;i++){
      if(i%2)continue;
      r(left+i,88,1,i%8?3:6,i%8?brass:paper);
    }
    for(let j=0;j<=160/p.unit;j++){
      const x=left+j*p.unit;
      if(x<=right){r(x,68,1,16,rose);disk(x,73,1,red);if(p.unit>=10)r(x-1,69,3,3,cream);}
    }
    const y=q.inside?63:87,col=q.inside?teal:brass;
    box(left-1,y-3,p.unit+3,8,col,black,paper);
    r(left,y-6,1,13,lemon);r(left+p.unit,y-6,1,13,lemon);
    a.arrow(left+p.unit,y-9,Math.PI/2,lemon,3);
    for(const x of [left,right]){
      r(x,75,1,31,cream);disk(x,102,2,gold,black);
    }
    line(left,105,right,105,cream);
    if(q.inside)a.lantern(188,24,1.1,true);else a.lantern(188,24,1.1,false);
    if(s.stubs.seen)a.star(16,18+Math.sin(n*.32)*3,gold,2);
  }
  function sill(a,s,q){
    const {w,h,n,r,line,box,disk,board,walker}=a;
    a.fade(0,h,[dusk,ink,pool]);
    for(let x=0;x<w+9;x+=12){
      r(x,17,1,90,pool);r(x,27,1,6,sea);r(x,81,1,13,sea);
    }
    board(18,9,w-36,h-19,paper);
    box(27,16,72,h-32,cream,brown,shine);box(102,16,75,h-32,cream,brown,shine);
    A.arch(a,67,h-32,27,h-60,wood,brass,pool);
    for(let i=0;i<7;i++){
      const x=46+i*7;
      r(x,h-37,3,3,A.colors[i]);r(x,h-40,2,1,cream);
    }
    walker(65,h-33,null,teal,0,1,1.37);
    for(let i=0;i<8;i++)r(109,29+i*7,52-i%3*8,1,steel);
    for(const p of Object.values(q.kept)){
      const v=h-28-p.age*1.83;
      r(152,v,19,2,brick);a.text(140,v-2,String(p.age),ink);
    }
    const y=53+Math.round(4*Math.sin(n*.17));
    box(50,y,96,7,gold,black,lemon);
    for(let j=0;j<21;j++)r(57+4*j,y+1,1,j%4?2:4,brown);
    a.lantern(101,26,1.12);
  }
  FarmLife.register({'measure-receipt':open});
  return {link,open,read,caliper,answer,leaf,roll,pageArt,sill};
})();
