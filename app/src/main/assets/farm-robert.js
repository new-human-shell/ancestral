/* One in-world routine for the map, the contact card and all three rooms.
   These are game hours, independent of a real calendar or device location. */
'use strict';
window.FarmRobert=(()=>{
  const key='robert-young',home='carlsbad-home',aventine='la-jolla-aventine',bluff='la-jolla-aicadium';
  const names={[home]:'Home in Carlsbad',[aventine]:'WeWork Aventine',[bluff]:'High Bluff · Suite 140'};
  function location(t=FarmDay.time()){
    const day=t.dayOfWeek??new Date(Date.UTC(t.year,t.month,t.day)).getUTCDay();
    if(day===0||day===6||t.minutes<540||t.minutes>=1020||FarmDogs.day(t)<20220301)return home;
    return day===2||day===4?aventine:bluff;
  }
  function actor(t){
    const look=FarmPeople.profile(key).portraitLook;
    const color=t.dayOfWeek===3||t.dayOfWeek===5?'#394351':look.shirtColor;
    return {id:'past:'+key,name:'Robert Young',sex:'Male',cardKey:key,switchId:key,
      appearance:AvatarMaker.normalize({...look,sex:'Male',shirtColor:color,pantsColor:color})};
  }
  const locals=(id,t)=>location(t)===id?[actor(t)]:[];
  function talk(id){
    const {page}=FarmElsewhere.ui;
    const work=id!==home;
    const story=work?()=>{
      page('The scratched one','“Here. Two pictures of the same part. The line’s on the left in one and the right in the other. What do you do?”',[
        ['Turn the part around',()=>page('The scratched one','“Exactly. If the line turns with it, pull the part. If it stays put, somebody’s got to clean the lens.”')],
        ['Order a new camera',()=>page('The scratched one','“You sound like the guy who sold me the first one.”',[['Take another look',story]])]
      ]);
    }:()=>page('One more plate','“See that little blackened tip? That’s the one I was saving for myself. Go on, try it.”',[
      ['Head out back',()=>FarmGame.visitPlace('carlsbad-patio')]
    ]);
    const copy=id===aventine?'“One nice thing about a round building. If you go the wrong way, you still get to the meeting.”':
      work?'“I’ve got a camera that’s very good at spotting scratches. This morning it found the same scratch on every single part.”':
      '“Hey, you made it! Did you come up the trail? Grab a plate before they tell you we’re out of wings.”';
    page('Robert Young',copy,[
      [work?'Show me the pictures':'Any wings left?',story],
      ['Open Faces',()=>FarmFaces.open(key)],
      ...(!FarmLife.visiting?[['Exchange cards',()=>FarmCards.exchange(actor(FarmDay.time()),id,FarmDay.time())]]:[])
    ]);
  }
  function visit(panel){
    const here=location(),playing=FarmSixChurch.form()===key;
    if(playing)return;
    const go=document.createElement('button');
    go.type='button';go.dataset.findRobert='';
    go.textContent=(FarmSpaceTime.allowed()?'Visit Robert':'Walk to Robert')+' · '+names[here];
    go.onclick=()=>{
      const dest=location();
      if(FarmSpaceTime.allowed())FarmGame.visitPlace(dest);
      else FarmTowns.guide(FarmTowns.cityFor(dest),dest,names[dest]);
    };
    panel.append(go);
  }
  return {locals,talk,visit,location,actor};
})();
