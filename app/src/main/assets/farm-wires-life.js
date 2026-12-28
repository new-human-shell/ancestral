/* The phone remembers the state of each message separately. Looking
   forward in a scene has no side effects outside this story. */
'use strict';
window.FarmWireLife=(()=>{
  const T=FarmWireThreads,{nights,where,at,is}=T;
  const own=()=>!!FarmLife.profile&&!FarmLife.visiting&&FarmLife.household;
  const get=()=>own()?FarmLife.get('stillUp',{}):{};
  const put=q=>own()&&FarmLife.merge({stillUp:{...get(),...q}});
  const row=n=>is(n)?get().rows?.[n]||{}:{};
  const save=(n,data)=>is(n)&&put({rows:{...get().rows,[n]:{...row(n),...data}},last:n,on:true});
  const cast=(n,i)=>nights[n].cast[i];
  const name=k=>FarmSkyHands.name(k);
  const sender=(n,i)=>name(cast(n,i));
  const title=n=>nights[n].title;
  const who=(n,count=4)=>nights[n].cast.slice(0,count).map(name).join(', ');
  const root=n=>nights[n].street;
  const person=(n,i)=>FarmSkyHands.actor(cast(n,i));
  const age=()=>FarmFlatLife.age();
  const started=()=>!!get().on;
  const choice=n=>row(n).answer;
  const frames=n=>row(n).frames||[];
  const chosen=n=>row(n).selected;
  const photo=n=>frames(n)[chosen(n)];
  const done=n=>!!photo(n);
  const home=()=>FarmDay.present();
  const back=['Return to the present',home,'present'];
  const amount=()=>nights.filter((_,i)=>done(i)).length;
  const extent=()=>nights.reduce((m,_,i)=>m+frames(i).filter(Boolean).length,0);
  const rare=()=>nights.filter((_,i)=>frames(i)[2]).length;
  const next=()=>nights.findIndex((_,i)=>!done(i));
  function locate(n,u){
    if(!is(n)||!u)return null;
    const f=Number(u.f),x=Number(u.x);
    if(!Number.isInteger(f)||f<0||f>=24||!Number.isInteger(x)||x<0||x>128)return null;
    return {f,x};
  }
  // The finder sees 208 of 336 columns. The centre third is in focus.
  // There is an ordinary photograph on either side of the little event.
  const keyframes=[
    [238,14,17],[199,7,11],[168,17,21],[138,14,20],[217,9,13],
    [123,18,22],[244,13,21],[199,16,20],[105,11,16],[232,19,23]
  ];
  function judge(n,f,x){
    const [px,a,b]=keyframes[n],inTime=f>=a&&f<=b,inFrame=Math.abs(px-104-x)<=33;
    return inTime&&inFrame?2:x<64?0:1;
  }
  function pick(n,i){
    if(!own()||!is(n)||![0,1,2].includes(i)||row(n).answer!=null)return false;
    return save(n,{answer:i});
  }
  function shoot(n,p){
    const u=locate(n,p);
    if(!u||choice(n)==null)return false;
    const i=judge(n,u.f,u.x),shots=frames(n).slice(),fresh=!shots[i],first=!done(n);
    shots[i]={...u,age:age()};
    if(!save(n,{frames:shots,selected:i}))return false;
    if(first)FarmLife.event('wire-'+n,nights[n].spot+' · '+nights[n].angles[i]);
    if(fresh&&i===2)FarmLife.event('wire-did-you-see-'+n,nights[n].angles[2]);
    if(first&&amount()===10)FarmLife.event('wire-ten','All ten photographs have come in. Somebody is still typing.');
    return true;
  }
  function read(n){
    if(!own()||!is(n))return false;
    return save(n,{opened:true,readAge:age()});
  }
  function unread(){
    if(!started())return 0;
    return nights.filter((_,n)=>done(n)&&age()>0&&!(row(n).ages&(1<<age()))).length+
      (amount()===nights.length&&!get().end?1:0);
  }
  return {nights,where,at,is,own,get,put,row,save,cast,name,sender,title,who,root,person,age,started,choice,
    frames,chosen,photo,done,home,back,amount,extent,rare,next,locate,keyframes,judge,pick,shoot,read,unread};
})();
