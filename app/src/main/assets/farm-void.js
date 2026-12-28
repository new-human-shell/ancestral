/* A counter outside the calendar. A story may hand you a ticket, but only
   punching it here changes the year. Closing the diner leaves no trace. */
'use strict';
window.FarmVoid=(()=>{
  const {show,canvas,animate,get,set,open,text,fine,group}=FarmPage;
  const names={3:'Present',5:'Two years on',8:'Five years on',15:'Twelve years on',28:'Twenty-five years on'};
  const anchors={'isla-vista':'Dec 2016',edmonton:'Winter term',santabarbara:'Grad school',
    apartment:'Early California',california:'California years',trading:'Trading years',escondido:'Before Texas',
    carolina:'Future Christmas',elsewhen:'Between years',garden:'A memory'};
  function era(area,t,a=FarmYears.age()){
    if(t.preview&&a===3&&/^(boone|ualberta|cherokee)(-|$)/.test(area)){
      const town=area.startsWith('boone')?'Boone':area.startsWith('ualberta')?'Edmonton':'Escondido';
      return town+' · '+(t.month+1)+'/'+t.day+'/'+t.year;
    }
    if(area?.startsWith('iv-'))return 'IV · '+(t.month+1)+'/'+t.day+'/'+t.year;
    if(area==='cep-room'||area==='cep-court')return 'UCSB · '+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][t.dayOfWeek]+' '+(t.month+1)+'/'+t.day+'/'+t.year;
    const anchor=Object.hasOwn(anchors,area)?anchors[area]:
      area?.startsWith('campus-')?'Grad school':area?.startsWith('exchange-')?'Trading years':
      area?.startsWith('escondido-')?'Before Texas':null;
    if(anchor)return a===3?anchor:(area==='elsewhen'?'Elsewhen':anchor)+' · Luna '+a;
    const day=t.preview?t.year+'·'+String(t.month+1).padStart(2,'0')+'·'+String(t.day).padStart(2,'0'):null;
    return (day?day+(a===3?'':' +'+(a-3)+'y'):a===3?'Present':'+'+(a-3)+' years')+(FarmLife.household?'  ·  Luna '+a:'');
  }
  const here=()=>era(FarmGame.inspect().area,FarmDay.time());
  const back=['Back to the counter',diner,'counter'],leave=['Step away',()=>closeModal(),'leave'];
  const marks=()=>FarmYears.years();
  const station=()=>open('elsewhen');
  function page(words,choices,hint=''){
    const root=show('The White Spot',canvas(180,90,'Three clocks above a white diner. A waitress, a cup of coffee and a man with a notebook.')+
      fine('THE VOID   /   You came from '+here())+text(words)+(hint?fine(hint):''),choices,'void');
    return animate(root,FarmVoidArt.draw,125);
  }
  function diner(){
    const image=page('“Breakfast all day,” says the waitress. “Which day?”',[
      ['The three clocks',clocks,'clocks','Time travel · past, home and possible futures'],
      ['Sit at the counter',coffee,'coffee','A man is drawing on a napkin.'],leave
    ]);
    image.onclick=e=>{
      const r=image.getBoundingClientRect(),x=(e.clientX-r.left)*180/r.width,y=(e.clientY-r.top)*90/r.height;
      if(y<32){if(x<66)station();else if(x<114)calendar();else marks();}
      else if(x<63)clocks();else if(x<115)coffee();else stephen();
    };
  }
  function clocks(){
    page('The first clock runs backwards. The second has stopped. The third keeps getting taller.',[
      ['Past · the departures board',past,'past','Elsewhen station and the Wednesday lab'],
      ['Today · the calendar',calendar,'today','Choose a date or go straight home'],
      ['Family years · the marked door',marks,'marks','Visit Luna at 3, 5, 8, 15 or 28']
    ]);
  }
  function past(){
    page('A stack of tickets, held down by a jar of pencils.',[
      ['Santa Barbara · the CEP',lab,'campus','Wednesday at noon, 2011–2020'],
      ['Isla Vista',iv,'iv','Late 2015 to the fall of 2017'],
      ['Elsewhen station',station,'station','Boone, Edmonton and the old photographs']
    ]);
  }
  function iv(){
    const ride=(label,date,hour,area,code,hint)=>[label,()=>{
      FarmDay.previewMoment(Date.parse(date+'T'+hour+':00Z')/60000);
      FarmGame.visitPlace(area);
    },code,hint];
    page('“How about the booth by the window? I can see your bike from here.”',[
      ride('The balcony · 2015','2015-11-20','19:15','iv-beehive','iv15','Friday evening · The Beehive'),
      group('Two tickets · 2016',[
        ride('The bagel line','2016-05-04','09:15','iv-plaza','iv16','May · Wednesday morning'),
        ride('A light upstairs','2016-09-24','00:15','iv-beehive','ivnight','September · Just after midnight')]),
      ride('Abrego Road · 2017','2017-09-21','15:25','iv-abrego','iv17','A warm afternoon')
    ],'Isla Vista · Four tickets behind the till');
  }
  function lab(){
    function ticket(year){
      // The first Wednesday of May. Use a civil date, independent of timezone.
      const first=new Date(Date.UTC(year,4,1)).getUTCDay();
      const day=1+(3-first+7)%7;
      return [String(year),()=>{
        FarmDay.previewMoment(Date.UTC(year,4,day,12,5)/60000);
        FarmGame.visitPlace('cep-court');
      },'cep'+year,'Wed · May '+day+' · 12:05 PM'];
    }
    const years=(label,ns)=>group(label,ns.map(ticket));
    page('“They used to meet every Wednesday.” She draws a little square around noon.',[
      years('2011 – 2013',[2011,2012,2013]),
      years('2014 – 2016',[2014,2015,2016]),
      group('2017 – 2020',[years('2017 – 2018',[2017,2018]),years('2019 – 2020',[2019,2020])])
    ],'Center for Evolutionary Psychology · Santa Barbara');
  }
  function calendar(){
    const t=FarmDay.time(),day=[t.year,String(t.month+1).padStart(2,'0'),String(t.day).padStart(2,'0')].join('-');
    const root=show('The middle clock',text('The waitress turns over a page of the calendar. “I can give you that day at this hour.”')+
      '<label class="field"><span>Farm date</span><input id="farm-preview-date" type="date" value="'+day+'"></label>',[
      ['Visit this date',()=>FarmDay.previewDay(root.querySelector('input').value),'date'],
      ['Return to the present',FarmDay.present,'present','Local time · back home'],back
    ],'void');
    root.querySelector('[data-choice=date]').id='farm-apply-date';
  }
  function coffee(){
    page('“There’s no last table,” the waitress says. She leans across the counter. “There’s a first one, though. You’re at it.”',[
      ['Read the napkin',stephen,'napkin'],['Ask about the empty stool',stool,'stool'],back
    ]);
  }
  function stephen(){
    page('Stephen writes {ha}* on his napkin. “Order any number of these.”\n\n“Does zero count?” asks the waitress.',[
      ['Order zero',()=>napkin('She brings an empty cup. Stephen slides it over. “Can you hear the laugh? It’s exactly as long as we ordered.”'),'zero'],
      ['Order three',()=>napkin('The printer behind the counter coughs up a receipt. It says hahaha. The waitress starts laughing before she gets to the total.'),'three'],back
    ],'At the bottom, in tiny letters, S. Kleene.');
  }
  function napkin(line){
    page(line+'\n\nMathematics folds up the receipt and slips it under the short leg of the table.',[
      ['Ask for the book','math','math'],back]);
  }
  function stool(){
    page('“Somebody once left a message under a chair. We’ve had to keep all the chairs ever since.”\n\nAt the far end of the counter Daniel is trying to read the bottom of his stool.',[
      ['Look in the book','library','library'],['Read On Time','on-time','letters'],back]);
  }
  function ticket(n,then){
    if(!Object.hasOwn(names,n))return;
    if(n===FarmYears.age()&&then)return then();
    page('Your ticket reads “'+names[n]+' · Luna at '+n+'”. The waitress holds the punch just above the paper.',[
      ['Take the trip',()=>open('era',n,then),'travel','Return with ↶ Present'],
      ['Stay in this year',()=>closeModal(),'stay']
    ]);
  }
  function choose(label,ages,then){
    page(label,[group('Early years',ages.filter(a=>a<=8).map(row)),group('Later years',ages.filter(a=>a>8).map(row)),leave]);
    function row(n){return ['Luna at '+n,()=>ticket(n,()=>then(n)),'age'+n,names[n]];}
  }
  FarmLife.register({years:diner,'void-diner':diner,'void-calendar':calendar});
  return {era,diner,ticket,choose,clocks,lab,iv};
})();
