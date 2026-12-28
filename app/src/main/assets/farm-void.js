/* Civil time belongs to the save. The only departure desk is a root Terminal. */
'use strict';
window.FarmVoid=(()=>{
  const {show,canvas,animate,get,set,open,text,fine,group}=FarmPage;
  const names={3:'Present',5:'Two years on',8:'Five years on',15:'Twelve years on',28:'Twenty-five years on'};
  let departing=false,pending=null;
  const plugged=()=>FarmGame.isOpen()&&!FarmLife.visiting&&FarmGame.inspect().sitting==='work';
  function outlet(){
    if(plugged())return closeModal();
    FarmGame.visitPlace('panera');
    FarmGame.walkTo({id:'work',kind:'work'});
    FarmGame.note('Sit at the outlet. Press A to open the laptop.',5);
  }
  function civil(input){
    const m=/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?| ([a-z]{3,9}))?(?:[ T](\d{1,2}):(\d{2}))?$/i.exec(input);
    if(!m)return;
    const months='january february march april may june july august september october november december'.split(' ');
    const y=+m[1],mo=m[4]?months.findIndex(v=>[v,v.slice(0,3)].includes(m[4].toLowerCase())):+(m[2]||9)-1;
    const d=+(m[3]||(m[2]||m[4]?1:15)),h=+(m[5]??12),mi=+(m[6]??5);
    if(y<1900||y>2199||mo<0||mo>11||h>23||mi>59||d<1)return;
    const date=new Date(Date.UTC(y,mo,d,h,mi));
    if(date.getUTCMonth()!==mo)return;
    return date;
  }
  function landing(date){
    const year=date.getUTCFullYear(),day=year*10000+100*(date.getUTCMonth()+1)+date.getUTCDate();
    const hour=date.getUTCHours();
    if(year>=2005&&year<=2009)return 'boone';
    if(year===2010)return 'ualberta';
    if(year>=2011&&year<=2020){
      if(day<=20150420||year>=2018)return 'cep-court';
      if(day>=20150501&&day<=20150911)return 'iv-street';
      if(day>=20150912&&day<=20150919)return 'iv-abrego';
      if(day<=20150430||[20170818,20170820,20170821].includes(day))return 'iv-houses';
      if(day<20170821&&date.getUTCDay()===3&&hour>=12&&hour<15)return 'cep-court';
      if(year===2017)return 'iv-abrego';
      if(hour>=6&&hour<11)return 'iv-plaza';
      return 'iv-beehive';
    }
    if(year>=2021&&year<=2024)return 'cherokee-lane';
  }
  function travel(raw){
    if(FarmLife.visiting||!window.FarmTTY?.root())return 'Run su first.';
    const input=raw.trim().toLowerCase(),family=/^luna (3|5|8|15|28)$/.exec(input);
    if(input==='void'){diner();return true;}
    if(family&&!FarmLife.household)return 'Use a household profile to visit the family years.';
    const date=civil(input);
    if(!date&&!family&&input!=='home')return 'Invalid destination. Try a real date in 1900–2199 or time travel --help.';
    departing=true;
    try{
      if(date){
        if(FarmYears.age()!==3){FarmDay.rememberVisit();FarmLife.set('age',3);FarmGame.recast();}
        FarmDay.previewMoment(date.getTime()/60000);
        const town=landing(date);
        if(town)FarmGame.visitPlace(town);else FarmGame.goHome();
        FarmGame.note(date.toISOString().slice(0,10)+'  ·  '+FarmGame.inspect().place,4);
      }else{
        const n=family?+family[1]:3;
        const job=pending?.n===n&&pending.owner===FarmLife.role?pending:null;
        pending=null;
        if(job?.restore)FarmDay.backTo(n);
        else if(n===3){FarmDay.present();job?.then?.();}
        else{
          FarmDay.rememberVisit();
          FarmDay.restoreClock({preview:null,previewDate:null});
          closeModal();open('era',n,job?.then||(()=>FarmGame.goHome()));
        }
      }
      return true;
    }finally{departing=false;}
  }
  function era(area,t,a=FarmYears.age()){
    const town=area?.startsWith('boone')?'Boone':area?.startsWith('ualberta')?'Edmonton':
      area?.startsWith('cherokee')?'Escondido':area?.startsWith('iv-')?'IV':
      area?.startsWith('cep-')?'UCSB · '+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][t.dayOfWeek]:null;
    if(t.preview||town){
      return (town?town+' · ':'')+(t.month+1)+'/'+t.day+'/'+(t.year+a-3)+(a===3?'':' · Luna '+a);
    }
    return (a===3?'Present':String(t.year+a-3))+(FarmLife.household?'  ·  Luna '+a:'');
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
      ['The three clocks',clocks,'clocks','Dates pencilled on the wall'],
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
      ['Today · the calendar',calendar,'today','A timetable in the waitress’s hand'],
      ['Family years · the marked door',marks,'marks','Marks on the wall at 3, 5, 8, 15 or 28']
    ]);
  }
  function past(){
    page('A stack of tickets, held down by a jar of pencils.',[
      ['Santa Barbara · the CEP',lab,'campus','Wednesday at noon, 2011–2020'],
      ['Isla Vista',iv,'iv','Late 2015 to the fall of 2017'],
      ['Elsewhen station',station,'station','Boone, Edmonton and the old photographs']
    ]);
  }
  function instructions(command='time travel --help'){
    FarmPage.scene('A note beside the outlet',(FarmLife.get('phoneRooted')?'In Terminal on your phone or laptop':'Open Terminal on a laptop')+'\n\nsu\n'+command+'\n\nThe timetable is in man time-travel.',[
      FarmLife.get('phoneRooted')&&['Phone','phone','phone'],!plugged()&&['Find a table at Panera',outlet,'outlet','A to sit down, then A for the laptop.'],leave]);
  }
  function iv(){instructions('time travel 2015-09-12');}
  function lab(){instructions('time travel 2016-05-04 12:05');}
  function calendar(){instructions('time travel home');}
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
  function ticket(n,then,restore=false){
    if(!Object.hasOwn(names,n))return;
    if(n===FarmYears.age()&&then&&!restore)return then();
    pending={owner:FarmLife.role,n,then,restore};
    instructions('time travel luna '+n);
  }
  function choose(label,ages,then){
    FarmPage.scene(label,'Which year should I write down?',[group('Early years',ages.filter(a=>a<=8).map(row)),group('Later years',ages.filter(a=>a>8).map(row)),leave]);
    function row(n){return ['Luna at '+n,()=>ticket(n,()=>then(n)),'age'+n,names[n]];}
  }
  const directions=()=>instructions('time travel void');
  FarmLife.register({years:directions,'void-diner':directions,'void-calendar':calendar});
  return {era,diner:directions,ticket,choose,lab,iv,plugged,travel,instructions,outlet,get departing(){return departing;}};
})();
