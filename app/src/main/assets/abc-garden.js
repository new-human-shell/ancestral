/* Two plants, one unit of time. Each leaf marks a step. New leaves are
   pale green so a child can see the difference between height and growth. */
'use strict';
window.ABCGarden=(()=>{
  const colors=['pink','blue'];
  const pairs=[[4,5],[0,3],[1,2],[6,4],[5,6],[1,0]];
  const nums=['zero','one','two','three','four','five','six','seven','eight'];
  const steps=n=>nums[n]+(n===1?' step':' steps');
  const svg=body=>`<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;
  const cloud=svg(`<path d="M22 57C-2 55-1 24 20 23C26-4 68-4 73 23C101 17 108 55 81 57Z" fill="#fff" stroke="#4b9dbc" stroke-width="4"/>
    <g fill="#2888b7"><ellipse cx="37" cy="28" rx="3" ry="5"/><ellipse cx="61" cy="28" rx="3" ry="5"/><path d="M42 36Q50 42 56 36Q51 52 42 36Z"/></g>
    <g fill="#429adf">${[21,49,77].map((x,i)=>`<path transform="translate(${x} ${i===1?73:62})" d="M0 0Q-15 20 0 21Q15 19 0 0"/>`).join('')}</g>`);
  function face(i,bts){
    const a=i?'#5482d3':'#ec647c',b=i?'#93c7ff':'#ffb3c7';
    return svg(`<g stroke="${a}" stroke-width="2.8">${Array.from({length:9},(_,j)=>`<ellipse transform="rotate(${j*40} 50 50)" cx="50" cy="21" rx="14" ry="19" fill="${b}"/>`).join('')}</g>
      <circle cx="50" cy="50" r="29" fill="#ffdb64" stroke="#eb9740" stroke-width="3"/>
      ${bts?'':`<g fill="#4d3831"><ellipse cx="40" cy="46" rx="3" ry="5"/><ellipse cx="60" cy="46" rx="3" ry="5"/>
      <path d="M43 56Q50 60 57 56Q50 72 43 56Z"/></g>
      <g fill="#ff9370"><circle cx="33" cy="55" r="4"/><circle cx="67" cy="55" r="4"/></g>`}`);
  }
  function challenge(round){
    // Eventually make the most interesting case common. The shorter plant
    // grew more in the same shower, yet is still the shorter one.
    const flip=Math.floor(round/3)%2,mode=round%6,extra=(Math.floor(round/6)%2);
    const swap=a=>flip?a.reverse():a;
    if(window.ABCHouse.age()===4){
      // Let the smaller flower catch up and then pass the bigger one.
      // Alternate showers where the biggest change does or doesn't win.
      if(mode===0||mode===3)return {match:true,start:swap([2,4+extra]),lead:1+extra};
      return {compare:true,growth:mode===2||mode===4,start:swap([1+extra,5]),
        rain:swap(mode===2||mode===5?[1,2]:[3,1])};
    }
    if(mode===0||mode===3)return {match:true,start:swap([1,mode===0?3+extra:5+extra])};
    const growth=mode===2||mode===4||mode===5;
    return {growth,start:swap(mode===2?[1,1]:[1,4+extra]),
      rain:swap(mode===5?[1,2]:[2+extra,1])};
  }
  // A new garden or a different player's save never inherits this Undo.
  const undoPlots=new WeakMap();
  function mount(el,api){
    const bts=window.ABCHouse.bts(),names=['Pink','Blue'];
    const saved=api.book.garden;
    let round=Number.isSafeInteger(saved?.round)&&saved.round>=0?saved.round:0;
    let free=saved?.free===true;
    // The free garden and the puzzle each keep their own plants.
    let puzzle=free?saved.puzzle:saved,beforeReset=undoPlots.get(saved);
    const plot=Array.isArray(saved?.plot)&&saved.plot.length===2&&saved.plot.every(x=>Number.isInteger(x)&&x>=1&&x<=8)?saved.plot.slice():[1,1];
    let task,height,fresh,won=false,rained=false,line,again,answer;
    el.innerHTML=`<div class="ah-garden${bts?' ag-spring':''}">
      <div class="ag-toolbar"><button data-grow="puzzle">${bts?'Spring Day':'Can you?'}</button><button data-grow="free">My garden</button></div>
      <div class="ag-plants">${colors.map((c,i)=>`<button data-plant="${i}" class="ag-${c}">
        <span class="ag-stalk"></span><span class="ag-head">${face(i,bts)}</span>
        <b class="ag-pot"></b><span class="ag-rain"></span></button>`).join('')}</div>
      <div class="ag-foot"><button data-grow="hear"><i class="abc-speaker"></i><span aria-live="polite"></span></button>
      <button data-grow="go"></button></div>
    </div>`;
    const garden=el.firstElementChild;
    const plants=[...garden.querySelectorAll('[data-plant]')];
    const control=id=>garden.querySelector('[data-grow="'+id+'"]');
    const go=control('go'),message=control('hear').querySelector('span');
    function save(){
      if(!free){
        puzzle={won,rained,height:height.slice()};
        if(task.compared)puzzle.compared=true;
      }
      api.book.garden={round,plot:plot.slice(),free,...(free?{puzzle}:puzzle)};
      if(beforeReset)undoPlots.set(api.book.garden,beforeReset);
      api.save();
    }
    function say(s){message.textContent=line=s;api.speak(s);}
    function paint(){
      const allow=free||task.match||rained;
      plants.forEach((p,i)=>{
        const n=height[i];
        p.style.setProperty('--ag-n',n);
        p.setAttribute('aria-label',names[i]+' flower, '+steps(n)+(allow&&!won&&(task.match||free)?', tap to water':''));
        const pot=p.querySelector('.ag-pot');
        pot.textContent=n;
        if(bts){
          const label=document.createElement('small');
          label.textContent=names[i];
          pot.prepend(label);
        }
        const stalk=p.querySelector('.ag-stalk');
        stalk.replaceChildren();
        for(let j=1;j<=n;j++){
          const leaf=document.createElement('i');
          leaf.classList.toggle('ag-new',j>n-fresh[i]);
          leaf.textContent=j;
          stalk.append(leaf);
        }
        p.querySelector('.ag-rain').innerHTML=fresh[i]&&task.growth&&!free?'<strong>+'+fresh[i]+'</strong>':'';
        p.classList.toggle('ag-correct',won&&(task.match||answer===i));
      });
      go.dataset.action=free?(beforeReset?'undo':'reset'):won?'next':task.match?'undo':rained?'again':'rain';
      go.innerHTML={reset:'<span>↺</span> Reset',next:'Next <span>→</span>',undo:'<span>↶</span> Undo',again:'<span>↺</span> Replay',rain:cloud+' Rain'}[go.dataset.action];
      go.disabled=free?!beforeReset&&plot.every(n=>n===1):go.dataset.action==='undo'&&!again.length;
      for(const name of ['free','puzzle'])control(name).setAttribute('aria-pressed',String(free===(name==='free')));
    }
    function ask(){
      if(free)return 'Tap a flower to help it grow!';
      if(task.lead)return 'Can you make '+names[task.small]+' '+steps(task.lead)+' taller than '+names[1-task.small]+'?';
      if(task.match)return 'Can you make them the same height?';
      if(!rained)return 'Tap the cloud. Watch both flowers grow!';
      return task.growth?'Which flower grew more in the rain?':'Which flower is taller now?';
    }
    function begin(restore=false){
      if(bts){
        // Start with the '95 and '94 lines. Keep each pair through the replay.
        const pair=pairs[round%pairs.length];
        plants.forEach((plant,i)=>{
          names[i]=BTSHouse.names[pair[i]];
          const head=plant.querySelector('.ag-head');
          head.querySelector('canvas')?.remove();
          head.append(BTSHouse.face(pair[i]));
        });
      }
      task=challenge(round);won=false;rained=false;again=[];fresh=[0,0];answer=-1;
      height=free?plot:task.start.slice();
      if(task.match){
        task.small=task.start[0]<task.start[1]?0:1;
        task.goal=task.start[1-task.small]+(task.lead||0);
      }
      if(restore&&!free&&puzzle&&!puzzle.won){
        if(task.match&&Array.isArray(puzzle.height)&&puzzle.height.length===2){
          const shorter=task.small,n=puzzle.height[shorter];
          if(Number.isInteger(n)&&n>=height[shorter]&&n<task.goal){
            again=Array(n-height[shorter]).fill(shorter);height[shorter]=n;
          }
        }else if(!task.match&&puzzle.rained){
          if(task.compare&&puzzle.compared)changeQuestion();
          return shower(true);
        }
      }
      paint();save();say(ask());
    }
    function sprinkle(i){
      const p=plants[i];
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const drops=p.querySelector('.ag-rain');
      for(let j=0;j<3;j++){
        const drop=document.createElement('em');drops.append(drop);
        const flight=drop.animate([{transform:'translateY(-15px)',opacity:1},{transform:'translateY(13vh)',opacity:0}],
          {duration:500,delay:j*90});
        flight.onfinish=()=>drop.remove();
      }
    }
    function changeQuestion(){
      task.compared=true;task.growth=!task.growth;
    }
    function compare(){
      const values=task.growth?fresh:height;
      answer=values[0]>values[1]?0:1;
    }
    function shower(restoring=false){
      rained=true;fresh=task.rain;
      height=task.start.map((n,i)=>n+fresh[i]);
      compare();
      paint();sprinkle(0);sprinkle(1);save();say(ask());
      if(!restoring)api.pass();
    }
    function finish(s){
      if(bts&&round%pairs.length===0)s='The ’95 line! '+s;
      if(bts&&round%pairs.length===1)s='The ’94 line! '+s;
      won=true;round++;paint();save();api.reward();say(s);api.pass();
    }
    function choose(i){
      if(won)return api.speak(line);
      if(free){
        beforeReset=height[i]===8?plot.slice():null;
        height[i]=height[i]%8+1;
        fresh=[0,0];fresh[i]=1;
        paint();sprinkle(i);save();api.pass();
        return say(height[i]===1?'A new little sprout!':names[i]+' is '+steps(height[i])+' tall.');
      }
      if(task.match){
        if(i!==task.small)return say(task.lead?'Give '+names[task.small]+' a little rain.':'That one is taller. Give the little one some rain.');
        again.push(i);height[i]++;fresh=[0,0];fresh[i]=1;
        if(height[i]===task.goal)finish(task.lead?names[i]+' is '+steps(task.lead)+' taller!':
          'They match! Both are '+steps(height[i])+' tall.');
        else{
          const same=height[0]===height[1];
          api.pass();paint();say((same?'They match! ':'')+steps(task.goal-height[i])+' to go!');save();
        }
        sprinkle(i);return;
      }
      if(!rained)return shower();
      if(i!==answer)return say(task.growth?'Count just the new light leaves. Which grew more?':'Look at the tops. Which is higher?');
      if(task.compare&&!task.compared){
        const first=names[i]+(task.growth?' grew more! ':' is taller! ');
        changeQuestion();compare();paint();save();api.pass();say(first+ask());return;
      }
      const other=1-i;
      finish(task.growth?names[i]+' grew '+steps(fresh[i])+'! '+names[other]+' grew '+steps(fresh[other])+'.':
        names[i]+' is taller! '+steps(height[i])+' beats '+steps(height[other])+'.');
    }
    plants.forEach((p,i)=>p.onclick=()=>choose(i));
    control('hear').onclick=()=>api.speak(line);
    control('free').onclick=control('puzzle').onclick=e=>{
      const mode=e.currentTarget===control('free');
      if(mode!==free){
        const previous=free;
        api.remember(()=>{free=previous;begin(true);});
        free=mode;begin(true);
      }
    };
    go.onclick=()=>{
      switch(go.dataset.action){
        case 'rain':return shower();
        case 'next':case 'again':return begin();
        case 'reset':beforeReset=plot.slice();plot.fill(1);return begin();
        case 'undo':
          if(free){
            plot.splice(0,2,...beforeReset);beforeReset=null;
            return begin();
          }
          if(again.length)height[again.pop()]--;
          fresh=[0,0];paint();save();say(ask());
      }
    };
    el.hint=()=>{
      if(won)return ABCFamily.point(go);
      if(!free&&task.lead){
        ABCFamily.point(plants[task.small].querySelector('.ag-head'));
        return say('Give '+names[task.small]+' '+steps(task.goal-height[task.small])+' of rain.');
      }
      if(free||task.match){
        const smaller=height[0]<=height[1]?0:1;
        ABCFamily.point(plants[smaller].querySelector('.ag-head'));
        const gap=Math.abs(height[1]-height[0]);
        return say(gap?steps(gap)+' to make them match!':'They match! What if we add one?');
      }
      if(!rained)return ABCFamily.point(go);
      // Compare the change, not the old counts on the pots.
      for(const p of plants){
        if(task.growth)p.querySelectorAll('.ag-new').forEach(ABCFamily.point);
        else ABCFamily.point(p.querySelector('.ag-head'));
      }
      say(task.growth?'Count only the new leaves on each flower.':'Look at the two faces. Which one is higher?');
    };
    begin(true);
    return ()=>{garden.remove();api.stop();};
  }
  return {mount};
})();
