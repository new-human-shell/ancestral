/* On Time borrows a part in a story, never a login, house key, or mailbox.
   Keep the return address on the original player's own shelf, alongside the
   cartridge saves. Closing a chapter for the night doesn't end the trip. */
'use strict';
window.FarmOnTimeTrip=(()=>{
  const key='onTimeTrip',yard='neighbor-jarrod-yard';
  const ticket=()=>FarmLife.get(key);
  const active=()=>!!ticket();
  const view=()=>active()?'jason':null;
  let jason;
  function player(){
    if(!active())return;
    return jason??={id:'on-time:jason',name:'Jason Wilkes',story:true,sex:'Male',age:40,
      appearance:{...AvatarMaker.namedPreset('jason','Male'),hair:23,visualAge:40}};
  }
  function valid(p){
    return p&&['inside','outside'].includes(p.scene)&&typeof p.map==='string'&&typeof p.label==='string'&&
      [p.x,p.y].every(n=>Number.isFinite(n)&&Math.abs(n)<1000000)&&['up','down','left','right'].includes(p.face)&&
      [3,5,8,15,28].includes(p.age)&&FarmTowns.all.some(c=>c.id===p.townId)&&
      (p.preview===null||Number.isInteger(p.preview)&&p.preview>=0&&p.preview<1440)&&
      (p.previewDate===null||typeof p.previewDate==='string'&&/^\d{4}-\d\d-\d\d$/.test(p.previewDate)&&FarmVoid.plan(p.previewDate));
  }
  function arrive(){
    FarmFollow.end();
    if(modal.open)closeModal();
    FarmDay.restoreClock({previewDate:'2026-12-24',preview:16*60});
    FarmGame.recast();
    FarmGame.visitPlace(yard);
    FarmGame.note('Wilmington  ·  December 24, 2026',4);
    return true;
  }
  function leave(){
    const p=ticket();
    if(!p)return false;
    const ok=valid(p);
    if(!FarmLife.merge({[key]:null,age:ok?p.age:3}))return false;
    FarmFollow.end();
    if(modal.open)closeModal();
    FarmDay.restoreClock(ok?p:{preview:null,previewDate:null});
    FarmGame.recast();
    // Restore through the game's existing room locks and collision checks.
    if(ok&&p.house==='story:parents'&&FarmWilmingtonVisit.inside(p.map))FarmGame.visitParents();
    if(ok&&FarmGame.standWhere(p))FarmGame.note('Back at '+p.label,4);
    else{FarmGame.lane();FarmGame.note('That room has changed. Back on Homestead Lane.',5);}
    return true;
  }
  function play(){
    if(!FarmGame.isOpen())return false;
    const p=ticket();
    if(p){
      if(!valid(p))return leave();
      return FarmPage.show('On Time',FarmPage.text('Christmas Eve, 2026  ·  Jason Wilkes'),[
        ['Return to '+p.label,leave,'on-time-return','Your own character, place and clock'],
        ['Back to Jarrod’s door',arrive,'on-time-door'],
        ['Stay here',closeModal,'on-time-stay']]);
    }
    const home={...FarmDay.position(),age:FarmYears.age(),townId:FarmTowns.key};
    if(!valid(home)){toast('Finish this walk before opening On Time.');return false;}
    if(!FarmLife.merge({[key]:home,age:3}))return false;
    return arrive();
  }
  // The preview clock is shared by local profiles. Don't carry Christmas
  // into another person's game if the player switches while away.
  function switching(model){
    if(active()&&FarmLife.keyFor(FarmLife.profile,FarmLife.visiting)!==FarmLife.keyFor(model.profile,model.visiting))
      FarmDay.restoreClock({preview:null,previewDate:null});
  }
  function resume(){
    if(!active())return;
    if(!valid(ticket()))return leave();
    if(!FarmJarrod.has(FarmGame.inspect().area)||!FarmJarrod.christmas2026(FarmDay.time()))arrive();
  }
  function finish(){
    if(!active())return false;
    return FarmLife.role==='jason'?FarmLife.merge({[key]:null}):leave();
  }
  return {active,view,player,play,switching,resume,finish};
})();
