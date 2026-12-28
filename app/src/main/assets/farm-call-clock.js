/* A fictional call rotation in farm time. No patient data or real alerts.
   The same call has the same ending whichever way you enter the day.
   The proportions are narrative pacing, not estimates of surgical risk. */
'use strict';
window.FarmCallClock=(()=>{
  const mod=(a,n)=>((a%n)+n)%n;
  const epoch=Date.UTC(2020,0,6)/86400000;
  const slots=[0,1,3,4,5,7,8,10,11,13];
  const nightSlots=[1,5,7];
  const names=['an appendectomy','an appendectomy','a gallbladder operation','an appendectomy','a hernia repair',
    'an appendectomy','an operation for a bowel obstruction','an appendectomy','a gallbladder operation','an appendectomy'];
  const day=t=>Date.UTC(t.year,t.month,t.day)/86400000;
  const number=t=>day(t)*1440+t.minutes;
  function on(date){
    const delta=date-epoch,slot=slots.indexOf(mod(delta,14));
    if(slot<0)return null;
    const n=10*Math.floor(delta/14)+slot;
    const night=nightSlots.includes(slot);
    const mix=FarmArt.noise(n,2049);
    const start=date*1440+Math.min(nightSlots.includes((slot+1)%10)?982:1440,night?
      [7,52,73,91,117,136,164,181][mix%8]:
      [493,556,633,712,811,924,971,1008,1072,1122][mix%10]);
    // Three of each hundred calls take an unexpected turn. One ends
    // in a death. No choices the player makes affect this sequence.
    const fate=mod(n*37+11+Math.floor(n/100)*13,100);
    const kind=fate===0?'lost':fate<=2?'long':'quiet';
    const leave=start+6,inside=start+24;
    const out=inside+58+FarmArt.noise(17,n)%53+(kind==='quiet'?0:kind==='long'?86:119);
    const car=out+13+mix%11,home=car+19,end=home+(kind==='quiet'?32:68);
    return {n,date,night,start,leave,inside,out,car,home,end,kind,operation:names[FarmArt.noise(n,91)%names.length]};
  }
  let last;
  function state(t=FarmDay.time()){
    const now=number(t),d=day(t);
    if(last?.now===now)return last;
    let a,b;
    for(let i=-3;i<=4;i++){
      const shift=on(d+i);if(!shift)continue;
      if(shift.start<=now)a=shift;
      else if(!b)b=shift;
    }
    const phase=!a||now>=a.end?'off':now<a.leave?'ring':now<a.inside?'road':now<a.out?'inside':
      now<a.car?'hall':now<a.home?'back':'kitchen';
    const away=['road','inside','hall','back'].includes(phase);
    const hard=!!a&&a.kind!=='quiet'&&now>=a.out;
    const echo=hard&&now>=a.end&&now-a.home<24*60;
    return last={now,phase,away,a,b,hard,echo};
  }
  function display(n){
    const min=mod(n,1440),h=Math.floor(min/60);
    return ((h+11)%12+1)+':'+String(min%60).padStart(2,'0')+(h>=12?' PM':' AM');
  }
  function date(n){
    const d=new Date(Math.floor(n/1440)*86400000);
    return d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});
  }
  function location(t){
    const s=state(t);
    if(FarmYears.future())return null;
    if(s.away)return s.phase==='hall'?'call-hall':'call-away';
    if(s.phase==='kitchen'||s.phase==='ring')return 'parents';
    return null;
  }
  const key=t=>{
    const s=state(t);return [s.a?.n,s.phase,+s.echo].join('-');
  };
  return {on,state,number,day,date,display,key,location};
})();
