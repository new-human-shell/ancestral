/* The long window box. One circuit, no required starting address and
   no time limit. A rooted cutting makes a visible mark on both doors. */
'use strict';
window.FarmFlatParcel=(()=>{
  const L=FarmFlatLife,D=FarmFlatDoor,A=FarmSkyArt,B=FarmFlatArt;
  const {name,state,group,rooms,courts}=L;
  const {page,picture,book,step,back}=D;
  const {leave,now}=FarmSky;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  const notes={
    debbie:['Tell Breezy her half has roots.','Dude, you said you’d give me a piece when it was big enough.','I said you could have the whole thing if I killed it.'],
    breezy:['Danielle has a pair of tin cans that are just the size.','I’d have to put holes in the bottom.','Turn them upside down. You’ve already got the holes.'],
    danielle:['Could you see if Nazanin can hear this? Give it a shake.','I can hear a very small amount of gravel.','Good! It was coming through on the line and I thought there was a mouse.'],
    nazanin:['Leda’s looking for something to play on the offbeat.','Wonderful. One hand on the piano, the other in the dirt.','I’ll turn the pages.'],
    leda:['I promised Erin a pot of tea. Careful.','It’s got leaves in it, all right.','I believe you supply your own hot water.'],
    erin:['Emily needs something for the sunny end of the counter.','Do you think the customers will mind if it gets in the soup?','Yo, tell them it’s seasonal.'],
    emily:['Kathy gets a piece whenever I change the menu.','I’ve been using them as a sort of calendar.','You should see the one for last August. It’s taken the door off its hinges.'],
    kathy:['Michael wants a word for the color underneath this leaf.','Oh, I know that word. I wrote it on a plate.','Yes. That’s why we need it again. Somebody did the dishes.'],
    michael:['Be a dear and take this to Tamsin before I forget.','That’s very pretty. What’s it called?','I had rather hoped you wouldn’t ask me that.'],
    tamsin:['Diana wanted a leaf she could type on. I’ve picked a big one.','I’m going to make the smallest newspaper in the county.','I’ve got a very short item for it.'],
    diana:['Will you ask Madeleine if this will fit under the little door?','If we take it off the hinges.','The door?','No. The leaf.'],
    madeleine:['Jami found me a key. I’d like to return the favor.','Oh, this’ll do very well. I’ve got a play about a forest.','Do you need another tree?'],
    jami:['Max needs a way to tell which door leads outside.','Where do you want this?','Outside. Wait a second.'],
    max:['Michelle’s got the chair. I said I’d bring something to go beside it.','I hope it doesn’t mind a lot of sudden movement.','It’s been living by a door.'],
    michelle:['Tell Kara to put a saucer under it, for the floor.','The saucer jumps when I put a record on.','Glue it to the pot. That’s what I did with the chair.'],
    kara:['Jocelyn might find a use for the little rattle this makes.','At last. A bell for my bike.','I don’t think anyone’s going to hear it.','I’m the only person who rides in the kitchen.'],
    jocelyn:['Tadeg’s trying to tell the time by the sun. This ought to help.','It’s very slow.','Well, so’s your clock.'],
    tadeg:['Charles asked for the time in two places at once.','How do you read it?','When the leaves touch the pane it’s morning over here. I’ve no idea about the other place.'],
    charles:['Please make sure Joel gets his hand luggage.','Where’s the rest of it?','Still growing, sir.'],
    joel:['Vanessa needs a centerpiece we can all see over.','Just right. Could you make another one, very tall?','Sure. What for?','Some dinners I like to leave early.'],
    vanessa:['Serina would like the front row filled before the doors open.','Can you sit next to this one? It always looks a bit nervous.','Well, so do I. We’ll get along.'],
    serina:['Hayley asked if I had an understudy for her tree.','It’s a bit short.','That’ll give it longer to learn the part.'],
    hayley:['Take Andy the smallest branch. He knows what to do.','Which way was it facing?','Toward you. That’s why I picked it.'],
    andy:['I’ve got roots coming through the thumb. Kira’s got the pots.','One finger each?','All in the same one. They grew up together.'],
    kira:['Eva wanted to see what they look like before you shut the book.','It’s funny. I don’t remember it sticking up so far.','I think that’s the book.'],
    eva:['Rae has a little square of sunlight that isn’t doing anything.','Oh, good. I was afraid I’d have to mend that hole.','I marked the spot with a pin.'],
    rae:['Give Linn the piece with the bite out of it. Hold it up to the light.','A perfectly good alligator.','From this side it’s a duck.'],
    linn:['Sakura needs something to come between the moon and the audience.','Have you got a taller one?','We could move the moon.'],
    sakura:['Amelie’s running out of things to see in that little square.','It’s in the way.','Try looking at it.'],
    amelie:['Would Isha like this bit of blue? It comes with a plant.','It’s green.','Stand over here a minute.'],
    isha:['Rachel’s waiting for the light to change. This might speed things up.','You can see the veins. Just hold it there.','My arm’s going to go to sleep. Take the picture.'],
    rachel:['Daniel’s trying to get the whole room in. Let’s give him a little more room.','Where do you suggest it goes?','In the picture. Look, here’s the little blank spot.'],
    daniel:['Would Avery mind sitting behind this? I can’t get it to bend down.','Has it got a ticket?','I’ll get it one.'],
    avery:['Tracy needs something to hold her place in line.','I said hold my place on the page.','Oh. Smaller, then.'],
    tracy:['Janelle’s got a spare jar. Please ask her to put a little light behind it.','Would you like to make a wish?','Yes. Would you leave it just like that?'],
    janelle:['Chris wants to be able to see when there’s a draft.','There it goes. See how that leaf turns?','It’s me. I’m still blowing the candles out.'],
    chris:['I think Jaimie can do something with this shape.','I’ve been cutting it out of the cloth for weeks.','I know. I can see the light coming through from my place.'],
    jaimie:['Marjorie fixed the hinge. I’m giving her the bit I had to move to get at it.','Are you sure? It’s been there longer than I have.','It can watch me from your window.'],
    marjorie:['Jenni asked for one about the size of my smallest screwdriver.','Oh, good. I’m making an apron for the little fellow.','Leave the pocket open at the bottom.'],
    jenni:['This is for Debbie. Would you mind holding it upright?','Dude. You made it mittens.','I made it four. Look underneath.']
  };
  const loop=Object.keys(notes);
  const next=k=>loop[(loop.indexOf(k)+1)%loop.length];
  const vine=()=>state().vine;
  const rooted=k=>!!state().roots?.[k];
  const count=()=>loop.filter(rooted).length;
  const target=k=>vine()?.to===k;
  const pocket=()=>vine()?['A cutting for '+name(vine().to),carry,'carry',courts[group(vine().to)][0]]:
    count()>0&&['The long window box',garden,'grown',count()+' rooted'];
  const deliver=k=>target(k)&&['Bring the cutting from '+name(vine().from),()=>hand(k),'hand'];
  function plant(k){
    if(!L.inside(k))return D.door(k);
    const to=next(k),has=!!vine(),backHere=rooted(k);
    page('A cutting for '+name(to),[[k,notes[k][0]],rooted(to)?'There’s already one growing next door.':backHere?'It’s put out another shoot.':'This one comes off at the joint with almost no effort.'],[
      deliver(k),!has&&['Wrap it in wet paper',()=>take(k),'take'],
      has&&pocket(),['See what’s growing',garden,'box'],back(k),leave
    ],picture(k,L.age(),'plant'),{score:'windowsill'});
  }
  function take(k){
    if(!L.inside(k)||vine())return;
    if(L.update({vine:{from:k,to:next(k)}}))carry();
  }
  function carry(){
    const q=vine();
    if(!q)return garden();
    const {to,from}=q,n=group(to);
    page('A cutting for '+name(to),[[from,notes[from][0]],where(to)],[
      ['Go to '+name(to)+'’s door',()=>D.door(to),'go'],D.porch(n),
      ['Put the cutting back',()=>{if(L.update({vine:null}))garden();},'return'],
      ['The window box',garden,'box'],book,leave
    ],picture(from,L.age(),'plant'),{score:'windowsill'});
  }
  const where=k=>courts[group(k)][0]+' · '+rooms[k][0];
  function hand(k){
    if(!target(k)||!L.own())return;
    const {from}=vine(),before=rooted(k);
    if(!L.update({roots:{...state().roots,[k]:from},vine:null}))return;
    if(!before)L.stamp('roots-'+k,name(from)+' and '+name(k)+' · A leaf between two doors');
    exchange(from,k);
  }
  function exchange(from,k){
    const lines=notes[from].slice(1).map((s,i)=>[i%2?from:k,s]);
    page(name(from)+' and '+name(k),lines,[
      !vine()&&['Carry the next one',()=>{if(L.update({vine:{from:k,to:next(k)}}))carry();},'on',name(next(k))],
      ['The long window box',garden,'box',count()+' rooted'],
      L.inside(k)?back(k):[L.light(k)+' · '+name(k),()=>D.door(k),'enter'],leave,book
    ],picture(k,L.age(),'sofa',from),{score:'windowsill',note:'On an afternoon when both of them were home.'});
  }
  function gardenArt(a,t){
    const {r,e,f,box}=a,total=count();
    a.horizon(68,total===40);
    for(let i=0;i<10;i++){
      const u=21*i,v=27+FarmArt.noise(i,107)%18;
      box(u,v,22,68-v,[teal,royal,wood,grape][i%4],ink,cream);
      for(let j=0;j<4;j++)r(u+j*5+2,v+4,2,6,i%3===1?cream:deep);
    }
    r(0,60,210,53,plum);
    for(let j=0;j<4;j++){
      const y=57+j*16;
      box(0,y,210,14,[rust,wood,pine,deep][j],ink,sand);
      for(let i=0;i<10;i++){
        const q=loop[i+j*10],x=i*20+15;
        e(x,y,9,2,ink);
        if(!rooted(q))continue;
        const h=y-9+A.pulse(t+i+4*j);
        r(x,h,2,y-h,green);e(x-3,h+3,5,2,green);e(x+3,h+1,5,2,lime);
        e(x,h-1,4,4,B.palette(q)[3]);e(x,h-1,2,2,cream);
        if(total===40&&(i+j)%3===0)A.sparkle(a,x+5,h-4,t+i,gold);
      }
    }
  }
  function garden(n=0){
    const q=loop.filter(rooted),last=count()===40;
    const batch=q.slice(n,n+6);
    page('The long window box',last?['A woman on the pavement asks how many plants there are.',[q[0],'One.']]:
      q.length?'At the far end of the gallery you can see where the roots are starting to meet.':'Every cutting you take to a neighbor gets a place in the light here.',[
      vine()&&pocket(),
      ...batch.map(k=>[name(state().roots[k])+' and '+name(k),()=>exchange(state().roots[k],k),'leaf-'+k]),
      n+6<q.length&&['Farther along',()=>garden(n+6),'next'],
      n>0&&['Go back',()=>garden(n-6),'prev'],
      !vine()&&!last&&['Find another cutting',()=>D.door(loop.find(k=>!rooted(next(k)))),'find'],
      book,leave,now
    ],gardenArt,{score:'windowsill'});
  }
  return {notes,loop,next,vine,rooted,count,pocket,deliver,take,hand,plant,carry,garden,gardenArt};
})();
