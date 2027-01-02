/* The passenger's tablet is a local toy. Each ride starts on LooTube.
   It never launches a phone app, starts a download or changes a saved game. */
'use strict';
window.FarmReturnTablet=(()=>{
  const trips=new Map();
  const names={jason:'Daddy',mei:'Mommy',ramya:'Ramya',luna:'Luna'};
  const app=id=>trips.get(id)?.app||'lutube';
  function flight(a,t){
    const {r,e,f,fade}=a;
    fade(0,90,['#5499e5','#68baf1','#9ae0f7','#ffefbd']);
    e(135,19,13,13,'#fff8c7');e(135,19,10,10,'#ffe173');
    for(let i=0;i<7;i++){
      const x=185-(t+73*i)%210,y=12+i*10;
      e(x,y,15,3,'#e6f5ff');e(x+3,y-2,9,4,'#fffdf7');e(x-3,y-4,6,5,'#fffdf7');
    }
    for(let i=0;i<7;i++){
      const x=195-(t*2+57*i)%225,y=65+i%3*7;
      f([[x-38,90],[x,y],[x+36,90]],i%2?'#548faf':'#6ab8bd');
      f([[x-7,y+5],[x,y],[x+7,y+5],[x+2,y+4],[x-1,y+6]],'#f1fbff');
    }
    const x=Math.round(46+12*Math.sin(t*.04189)),y=Math.round(40+7*Math.cos(t*.08378));
    for(let i=0;i<4;i++)r(x-9-7*i,y+5,5,1,'#e8f9fa');
    FarmFlights.aircraft(a,x,y);
  }

  function open(id){
    const speaker=FarmLife.role;
    const state=trips.get(id)||{app:'lutube',movie:FarmReturnTrip.isRide(id)?2:0,frame:0};
    trips.set(id,state);
    const films=[['Up in the clouds',flight],...FarmReturnScreen.shorts];
    const people=Object.keys(names);
    const faces=people.map(k=>'<button type="button" data-friend="'+k+'"><span>'+
      (k==='luna'?ABCDressing.lunaHead():ABCFamilyArt.portrait(k,'wave',true))+
      '</span>'+names[k]+'</button>').join('');
    const {show,canvas,say,animate}=FarmPage;
    const root=show('Luna’s Pixel Tablet',
      '<div class="lt-device" role="group" aria-label="White Google Pixel Tablet">'+
        '<div class="lt-display" role="group" data-travel-tablet="">'+
          '<div class="lt-bar"><div class="lt-brand"><img src="lutube/icon.png" alt=""><span>Loo<b>Tube</b></span></div>'+
            '<div class="lt-abc"><b>A</b><b>B</b><b>C</b> House</div><span>Hi, Luna!</span></div>'+
          '<div class="lt-video"><button type="button" class="lt-picture">'+
            canvas(160,90,'Luna’s movie')+'<span class="lt-progress"></span></button>'+
            '<button type="button" class="lt-next" aria-label="Play the next video"><span></span><b>Next ▸</b></button></div>'+
          '<div class="lt-game"><div class="lt-question" aria-live="polite"></div><div class="lt-friends">'+faces+'</div></div>'+
        '</div></div>'+say('luna',''),[
        ['Play ABC House',swap,'tablet-switch']
      ],'cabin');
    const get=s=>root.querySelector(s),display=get('.lt-display'),toggle=get('[data-choice=tablet-switch]');
    const video=get('.lt-picture'),progress=get('.lt-progress'),prompt=get('.lt-question');
    const art=FarmPlacesArt.kit(video.querySelector('canvas'));
    let paused=false,turn=people.indexOf(speaker),won=false;
    function update(){
      const abc=state.app==='abc';
      display.dataset.travelTablet=state.app;
      display.setAttribute('aria-label',abc?'ABC House':'LooTube');
      toggle.textContent=abc?'Watch LooTube':'Play ABC House';
      get('.life-speaker p').textContent=(speaker==='luna'?'':names[speaker]+', ')+
        (abc?'Luna, game time!':'I love LooTube!');
      if(abc)ask();else title();
    }
    function swap(){
      state.app=state.app==='abc'?'lutube':'abc';
      paused=false;update();
    }
    function title(){
      const name=films[state.movie][0];
      get('.lt-next span').textContent=name;
      video.setAttribute('aria-label',(paused?'Play ':'Pause ')+name);
      video.classList.toggle('lt-paused',paused);
    }
    function next(){
      state.movie=(state.movie+1)%films.length;
      state.frame=0;paused=false;title();
    }
    video.onclick=()=>{paused=!paused;title();};
    get('.lt-next').onclick=next;
    function ask(){
      won=false;
      prompt.textContent='Can you find '+names[people[turn]]+'?';
      for(const b of root.querySelectorAll('[data-friend]'))b.classList.remove('lt-found');
    }
    for(const b of root.querySelectorAll('[data-friend]')){
      b.onclick=()=>{
        if(won)return;
        const key=b.dataset.friend;
        if(key!==people[turn]){
          prompt.textContent='That’s '+names[key]+'. Find '+names[people[turn]]+'!';
          return;
        }
        won=true;b.classList.add('lt-found');
        prompt.textContent='★ You found '+names[key]+'! ★';
        setTimeout(()=>{
          if(!root.isConnected||!won)return;
          turn=(turn+1)%people.length;ask();
        },1400);
      };
    }
    update();
    animate(root,()=>{
      if(state.app==='abc'||paused)return;
      if(state.frame>=FarmReturnScreen.frames)next();
      films[state.movie][1](art,state.frame++);
      progress.style.transform='scaleX('+state.frame/FarmReturnScreen.frames+')';
    },80);
  }
  return {app,open};
})();
