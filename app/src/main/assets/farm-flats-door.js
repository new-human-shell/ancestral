/* One Flight Up. Small visits in two times. Conversation and a return
   to the gallery are always available without collecting anything. */
'use strict';
window.FarmFlatDoor=(()=>{
  const L=FarmFlatLife,B=FarmFlatArt,C=FarmFlatStreet,S=FarmSky,A=FarmSkyArt;
  const {name,groups,courts,rooms,memo,valid,group,ages}=L;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  const {pulse,sparkle}=A;
  const {leave,now}=S;
  const book=['All four landings',start,'landings'];
  function page(title,lines,list,pic,opts){
    const choices=list.some(b=>b?.[2]==='present')?list:[...list,now];
    return S.page(title,lines,choices,pic,{score:'stairlight',...opts});
  }
  const porch=n=>[courts[n][0],()=>L.point(n),'stairs','Walk the landing'];
  const back=k=>['Back to '+name(k),()=>visit(k),'talk'];
  const step=k=>['Step outside',()=>L.point(group(k)),'exit',courts[group(k)][0]];
  const where=(k)=>L.light(k)+' · '+rooms[k][0];
  function invite(k){
    if(!L.own()||!valid(k))return;
    return ['Visit '+name(k)+' at home',()=>door(k),'flat-door',courts[group(k)][0]+' · '+L.light(k)];
  }
  function picture(k,j=L.age(),kind='item',guest=''){
    const n=group(k),c=B.palette(k),v=L.index(k);
    return (a,t)=>{
      const {r,e,box,line,f}=a;
      r(0,0,210,113,c[0]);B.floor(a,0,83,210,30,v);
      for(let u=0;u<210;u+=11){r(u,0,1,83,c[3]);for(let h=10;h<74;h+=18)r(u+4,h,2,2,'#ffffff46');}
      box(0,77,210,7,c[1],ink,c[4]);
      if(kind==='item'){
        r(0,0,210,113,'#14123773');
        B.scenery(a,18,7,45,55,k,j,n===2);B.shelf(a,180,86,k,48,3);B.pot(a,180,19,1,0,c[2]);
        B.table(a,102,118,c);
        e(101,58,51,47,'#ffdeb42a');
        FarmFlatObjects.draw(a,k,102,90,t,j,2.08);
        sparkle(a,146,34,t);sparkle(a,60,52,t+13,cream);
      }else if(kind==='sofa'){
        B.scenery(a,45,8,76,39,k,j,true);
        B.sofa(a,86,97,c,v);B.lamp(a,23,96,c[4]);B.shelf(a,177,86,k,58,3);
        B.stool(a,155,106,c[3]);FarmFlatObjects.draw(a,k,156,92,t,j,.82);
        const sit=(who,u,d)=>{
          S.person(a,who,u,91,d>0?'right':'left',0,1.38);
          const x=u+(d<0?-13:-4);
          r(u-8,80,17,7,c[3]);r(u-8,87,17,3,c[2]);r(u-8,90,17,1,ink);
          box(x,78,18,7,deep,ink,blue);box(u+d*10-4,81,8,12,deep,ink,royal);
          box(u+d*11-5,91,11,5,plum,black,sand);r(u+d*8-1,78,4,2,sand);
        };
        sit(k,65,1);
        if(guest)sit(guest,106,-1);
        else{
          box(97,72,13,11,cream,ink,pearl);r(100,76,7,5,c[2]);
          for(let i=0;i<3;i++)r(100+i*3+pulse(t+i*4),60+(t+3*i)%10,1,3,pearl);
        }
      }else{
        B.scenery(a,14,13,91,52,k,j,kind==='moon');
        B.landscape(a,140,44,k);B.pot(a,23,92,2,j,orange);
        B.shelf(a,184,89,k,43,3);B.stool(a,132,97,c[2]);
        S.person(a,k,69,105,'right',0,1.83);
        if(guest)S.person(a,guest,126,110,'left',0,1.65);
        else if(kind==='plant')B.pot(a,131,82,3,j,green);
        else FarmFlatObjects.draw(a,k,132,82,t,j,1.12);
        for(let i=0;i<7;i++)r(28+i*10,18+(t+i*17)%41,1,2,'#ffffce99');
      }
    };
  }
  function outside(n){
    return (a,t)=>{
      const {r,e,box,line,f}=a,c=C.colors[n];
      a.horizon(87,n===2);B.floor(a,0,83,210,30,n);
      for(let i=0;i<3;i++){
        const k=groups[n][i],x=35+i*70,d=B.palette(k);
        box(x-34,16,69,76,d[0],ink,d[3]);box(x-35,12,70,9,d[1],ink,d[4]);
        box(x-21,40,42,52,d[1],ink,d[3]);box(x-17,43,34,46,d[2],ink,d[3]);
        box(x-33,23,66,13,d[1],ink,d[4]);a.text(x,27,name(k).toUpperCase(),pearl);
        box(x-15,46,30,29,d[4],ink,pearl);FarmFlatObjects.draw(a,k,x,71,t,L.age(),.66);
        r(x-18,94,37,4,d[2]);e(x+13,78,2,2,gold);
      }
      B.pot(a,72,104,2,n,c[2]);B.pot(a,139,102,1,n,c[2]);
      line(0,5,209,5,plum);
      for(let i=0;i<11;i++){e(i*19+9,6,2,3,cream);if((i+Math.floor(t/3))%7===0)sparkle(a,i*19+9,7,t,gold);}
    };
  }
  function start(){
    if(!L.own())return;
    const q=L.state(),last=q.last;
    page('One flight up',L.count()?('You know the way to '+L.count()+(L.count()===1?' apartment.':' apartments.')):
      'At the top, the front doors have names instead of numbers.',[
        ...courts.map(([title,where],n)=>[title,()=>directory(n),'court'+n,where+' · '+groups[n].filter(k=>L.situation(k)==='home').length+' home']),
        valid(last)&&[name(last),()=>door(last),'last','Last visit'],FarmFlatParcel.pocket(),now,leave
      ],outside(valid(last)?group(last):0));
  }
  function directory(n){
    if(!L.own()||!groups[n])return start();
    const [title,address,id,style,line]=courts[n];
    page(title,[line,'A light means they’re in. A note means they’re out. A moon means they’re asleep.'],[
      porch(n),...groups[n].map(k=>[name(k),()=>door(k),'knock-'+k,where(k)]),
      FarmFlatParcel.pocket(),['Downstairs',id,'street',address],book,now,leave
    ],outside(n));
  }
  function door(k){
    if(!valid(k)||!L.own())return;
    if(L.inside(k))return visit(k);
    const v=L.situation(k),n=group(k),ok=v==='home',sleep=v==='quiet';
    page(name(k)+' · '+rooms[k][0],[
      ok?'There’s light under the door.':sleep?'Lights out. The doorbell has a little knitted hat on.':'A note is tucked into the window.',
      !ok?'There’s an invitation for another hour. Play that visit here and the rest of town stays on its own clock.':''
    ],[
      [ok?'Knock':'Visit in the invited hour',()=>L.visit(k),'enter',ok?name(k)+' is in':'Leaves the farm clock alone'],
      FarmFlatParcel.deliver(k),['Find '+name(k)+' in town',()=>L.find(k),'find'],porch(n),
      [courts[n][0]+' · All doors',()=>directory(n),'directory'],book,now,leave
    ],outside(n));
  }
  function welcome(k,invited){
    page(name(k),[invited?'You open the door inside the invitation.':'Come in.',
      L.detail(k,L.age())],[
      [rooms[k][2],()=>object(k),'object'],['Say hello',()=>visit(k),'talk'],leave,step(k)
    ],picture(k,L.age(),'home'));
  }
  // Small talk can take more than one visit. A person gets the last word
  // the next time you come by. The time between visits is yours.
  const couch={
    debbie:['Dude, hang on. Something in the couch is ringing.','Found it. It was the little bell off Breezy’s coat. I sat down like thirteen times to make it happen for her and of course it didn’t.','She came over yesterday. Sat down. First try.'],
    breezy:['Here. Put your ear on the cushion. You can hear downstairs setting the table.','Every night I try and guess how many people. I usually get four. I’m pretty sure there’s just one guy and he keeps forgetting things.','Two. They came up to ask if we wanted to make it four.'],
    erin:['You know when you’re waiting for somebody and then you hear the car?','You’ve got all this stuff you wanted to say. Then they come in and you go, hey, do you want anything to drink?','Hey. Do you want anything to drink?'],
    sakura:['Wolkes. I’m going to teach you a trick. Shut one eye.','See the moon over that chimney? Now switch eyes. Okay. Which house has the moon?','I asked the people in both houses. They said it was over here.'],
    leda:['Listen. Listen. The icebox has just come in.','If I play a little loud I can make the dishes do that. If I play too loud the man downstairs comes up. He has a very fine bass voice.','There he is. Right on the beat.'],
    avery:['I have an idea for a movie. It’s just the bit where everybody picks a seat.','You know how when there are two people and one takes the aisle and the other one picks a whole different row and the first person has to get up again? That’s the whole movie.','I made it. The first person waits. I didn’t know she was going to do that.'],
    isha:['Wilkees. I just remembered what I was about to tell you.','You were here three weeks ago. I walked into the kitchen to get the thing and I forgot what I was doing. Stay exactly where you are.','Here. It’s your cup. I was just going to say don’t leave it.'],
    hayley:['Could you hold this end of the string?','If you follow it out the window and down to the street you can see exactly where the shadow of that apple ought to fall.','There’s a boy out there with a crash helmet and a bowl.'],
    emily:['You want the special?','I have one egg. I have two forks. I have the little dish you said made everything taste expensive.','The little dish has a crack in it. We’re doing half price.'],
    michelle:['Do me a favor. Sit very still.','Did it creak? I’ve gone and oiled the one board that gave me a little warning before the door opened.','I had Kara come up with some of her boards. Go ahead. It’s the third one.'],
    rae:['Will you look up there without turning your head?','Somebody’s kite has got itself into the only square of sky I can see lying down.','There’s a tiny bit of tail left up there. Right now it’s pointing due north.'],
    madeleine:['Do you mind if I leave this door open?','When I shut it I have to sit here wondering what in the world I came in for.','I came in to shut the door.'],
    jocelyn:['Scoot over. I want to see something.','If I put my feet up I can pedal the thing lying down. Could you reach the book?','It works. I did about nine miles of the first chapter.'],
    marjorie:['Hold out your hand a second.','Put that screw somewhere safe. We’re going to find out what it does in about five minutes.','Look under your end. That’s why we were both going downhill.'],
    kara:['How many feet do you hear?','Four. Two of them know the steps. The other two keep trying to lead.','Six. Somebody’s standing on somebody’s shoes.'],
    rachel:['Can you put your feet back where they were?','I’m taking a picture of the room while you’re in it. You won’t be in it. Just there, your toes.','You can see the rest of you in the kettle.'],
    serina:['Would you be so kind as to cough?','Thank you. I’ve been rehearsing the pause where I wait for the coughing to stop.','They were very quiet. I did the cough myself.'],
    michael:['I’ve been trying to remember a word meaning the distance between where you put a book and where you find it.','It should be a unit of length, I think. Could you get up a minute?','One cushion.'],
    nazanin:['You know that note the bus makes as it lets the air out?','On a good day it’s the exact note I need to come in on.','They’ve given us an electric bus. Would you mind terribly if I asked you to make the noise?'],
    tadeg:['Do you think the neighbors set their watches by my clock?','I hear the two doors open right after the bell every day. That’s a lot of responsibility.','It was the cat flaps. I feel much better.'],
    joel:['How many would you say we could get on this couch?','I’d like to ask everybody who helped me move it.','We all fit. Somebody asked if I wanted it back where it used to be.'],
    jami:['Have you ever had a key you liked turning so much you went outside just to come back in?','This one makes a double click. I could pick it out in a room full of keys.','You hear that? Somebody else has one.'],
    danielle:['Say something for me. Just into this end.','Good. Now I’ll go next door and you can tell me if it sounds like me when you can’t see me.','I knew it was you before you said anything. You cleared your throat.'],
    vanessa:['I put you here last time, right?','I remember you leaned over to see the garden and I had to go and move that tree.','It’s grown over the window. I moved you.'],
    tamsin:['If I stopped writing in the middle of the sentence, would you finish it?','It goes, “The two of them sat in the small room until.”','I left it. The next page begins, “Oh, is that the time?”'],
    chris:['Can you see the arrow from there?','I’ve been sitting here all morning trying to decide if that little stroke makes it clearer which way to go.','The little stroke was a moth.'],
    jaimie:['I need you to put a finger right here.','Just till I can cut the thread. There’s a fold in the fabric I don’t want to lose.','Look. You made the wing.'],
    daniel:['Have I shown you the picture I took of this room when it was empty?','The day I moved in, I thought, how am I going to fill all that? Could you take those books on your lap a minute?','I found the picture. It was under the books.'],
    janelle:['Make a wish. I had a candle left over.','Oh, you’re taking your time. Hang on. I’ll go find us another one.','I’ve got a whole drawer now. Go ahead.'],
    andy:['Have you got a minute to watch this flower open?','I keep going to make us a sandwich and coming back to see I missed it.','This time I made the sandwich first.'],
    amelie:['Tell me the very first thing you can see out of that window.','I always see the tiny piece of the next window with a head in it. I’m trying to figure out which house.','It’s my head. Hand me that cloth, will you?'],
    charles:['I regret to inform you we’re going to be on the ground a little longer.','I’ve got a library book due back before we can go anywhere.','You may now move freely about the kitchen.'],
    max:['Could you try coming in the other way?','I want to know whether you still turn around and say hello to this door.','You did.'],
    tracy:['Read this page. I’ll tell you when to turn.','I can hear you getting to the funny part. I’m still up here at the top.','I read ahead last night. I wanted to get there when you did.'],
    eva:['That book under your elbow has a garden in it.','Go on, open it. Gently. The whole month of June is right about where you’ve got your finger.','I found a tiny ant between July and August.'],
    kira:['Have a leaf.','I put my chair here so I could reach the mint without interrupting whoever’s talking. Where were we?','I put one over on your side too.'],
    linn:['Could I borrow the shadow of your hand?','Higher. Just so. Now the bird has somewhere to land.','People were asking for the name of the tree.'],
    kathy:['Do you normally read while you eat?','Good. We’ve got about twelve lines to get through before I bring the pie out.','I made a very small poem and a very large pie.'],
    diana:['Wait a second. Did somebody just knock twice?','I keep thinking it’s the door, and it’s me, at the typewriter, making that one letter.','I opened the door anyway. And there you are.'],
    jenni:['Let me see the way you sit when you’re eating something very hot.','That’s what I thought. The pocket needs to be over here.','Try this on. I put a little piece of bread in it so you can tell which way round it goes.']
  };
  const when=j=>j===0?'Luna at three':j===4?'Luna at twenty-eight':'Luna at '+ages[j];
  const quiet=k=>memo(k).sat!=null&&memo(k).times>memo(k).sat;
  function visit(k){
    if(!L.inside(k))return door(k);
    const [title,,thing]=rooms[k],q=memo(k);
    page(name(k)+' · '+title,[L.invited(k)?'An invited hour. Outside, the town keeps its own time.':'',
      q.sat!=null&&quiet(k)?[k,couch[k][2]]:L.detail(k,L.age())],[
      [thing,()=>object(k),'object',q.choice!=null?rooms[k][4+q.choice][0]:'Lend a hand'],
      ['Sit together',()=>sit(k),'sofa'],FarmFlatParcel.deliver(k),
      window.FarmDayOff?.invite?.(k),
      ['The plant by the door',()=>FarmFlatParcel.plant(k),'plant'],
      ['Look through the years',()=>years(k,L.age()),'years',when(L.age())],
      ['The bookshelf',()=>shelf(k),'shelf'],leave,step(k),book,now
    ],picture(k,L.age(),'home'));
  }
  function object(k){
    if(!L.inside(k))return door(k);
    const room=rooms[k],j=L.age();
    page(room[2],[j===4?'The first time Jason came here…':'',[k,room[3]]],[
      ...[0,1].map(d=>[room[4+d][0],()=>answer(k,d),'do'+d]),back(k),leave
    ],picture(k,j));
  }
  function answer(k,d){
    if(!L.inside(k)||![0,1].includes(d))return;
    const j=L.age(),seen=L.card(k)!=null;
    if(!L.keep(k,{choice:d,years:(memo(k).years||0)|(1<<j)}))return;
    if(!seen)L.stamp('done-'+k,name(k)+' · '+rooms[k][4+d][0]);
    page(rooms[k][2],[[k,rooms[k][4+d][1]],L.detail(k,j)],[
      ['Look through the years',()=>years(k,j),'years'],['Sit together',()=>sit(k),'sofa'],
      ['Try the other way',()=>object(k),'again'],back(k),leave,step(k)
    ],picture(k,j,'home'),{score:'cushion'});
  }
  function years(k,j){
    if(!L.inside(k))return door(k);
    if(!Number.isInteger(j)||j<0||j>=ages.length)j=L.age();
    if(!L.bit(k,j))L.keep(k,{years:(memo(k).years||0)|(1<<j)});
    page(rooms[k][2]+' · '+when(j),L.detail(k,j),[
      j<4&&['A little later',()=>years(k,j+1),'later',when(j+1)],
      j===4&&!L.bit(k,0)&&['From the beginning',()=>years(k,0),'first'],
      j>0&&['A little earlier',()=>years(k,j-1),'earlier',when(j-1)],
      j!==L.age()&&['Our visit',()=>years(k,L.age()),'today',when(L.age())],
      back(k),leave,step(k)
    ],picture(k,j),{score:'cushion',note:'You’re looking through a window. The clock stays put.'});
  }
  function sit(k,wait=false){
    if(!L.inside(k))return door(k);
    const q=memo(k),last=quiet(k),[first,more,later]=couch[k];
    if(wait&&q.sat==null&&!L.keep(k,{sat:q.times}))return;
    if(last&&!q.spoken&&L.keep(k,{spoken:true}))L.stamp('again-'+k,'Back on '+name(k)+'’s couch');
    page(name(k)+' · On the couch',last?[[k,later]]:wait?[[k,more]]:[[k,first]],[
      !last&&!wait&&['Stay a minute',()=>sit(k,true),'wait'],
      last&&['Remember the first visit',()=>{
        page(name(k),[[k,first],[k,more]],[back(k),leave],picture(k,L.age(),'sofa'),{score:'cushion'});
      },'earlier'],
      ['Watch the window',()=>years(k,L.age()),'view'],back(k),leave,step(k)
    ],picture(k,L.age(),'sofa'),{score:'cushion'});
  }
  function shelf(k){
    if(!L.inside(k))return door(k);
    let q=memo(k),list=[],story=L.H.stories[k],words=[q.choice!=null?'In pencil, beside a sketch of '+rooms[k][2].toLowerCase()+'…':'Someone’s been saving a little room on the shelf.'];
    if(q.choice!=null)words.push(rooms[k][4+q.choice][0]+'.');
    if(S.found(k)){
      words.push(story[7]);list.push([story[2],()=>FarmSkyTown.home(k),'sky','From the Upstairs Ocean']);
    }
    list.push([rooms[k][2],()=>object(k),'object'],['The view',()=>years(k,L.age()),'view',L.watched(k).length+' of five windows'],
      window.FarmLot?.offer?.(k),window.FarmAlong?.offer?.(k),window.FarmWires?.offer?.(k),window.FarmThursday?.option?.(k),['Look for '+name(k)+' in town',()=>L.find(k),'town'],back(k),leave);
    page(name(k)+' · The bookshelf',words,list,picture(k,L.age(),'moon'));
  }
  function phone(){
    if(L.hall()>=0)return directory(L.hall());
    if(valid(L.room()))return visit(L.room());
    start();
  }
  return {start,directory,door,visit,invite,welcome,picture,porch,page,back,book,step,phone,sit,shelf,object,years,answer,couch};
})();
