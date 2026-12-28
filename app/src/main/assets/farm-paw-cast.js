/* A seat beside somebody in the projection booth. No choices are
   graded. These conversations leave little objects at breakfast. */
'use strict';
window.FarmPawCast=(()=>{
  const S=FarmPawState,R=FarmPawReels;
  const people={
    jing:['Jing','reading-room','Quiet Forest'],
    mira:['Mira','reading-room','Reading room',12,27],
    eli:['Eli','quiet-forest','Pear Tree Court',11,24],
    ruth:['Ruth','call-hall','Hospital',12,68],
    kira:['Kira','bindery-person','Bookbindery'],
    tracy:['Tracy','bindery-person','Bookbindery'],
    eva:['Eva','bindery-person','Bookbindery'],
    ramya:['Ramya','',''],
    jocelyn:['Jocelyn','green-stop','The Green Line'],
    breezy:['Breezy','row-person','Station Row'],
    tadeg:['Tadeg','noon-find','The west arcade'],
    vanessa:['Vanessa','noon-find','The west arcade'],
    kathy:['Kathy','bindery-person','Bookbindery'],
    mei:['Mei','','']
  };
  const name=k=>people[k][0];
  const keys=Object.keys(people);
  function actor(k){
    const [name,route,,index,years]=people[k];
    const sex=k==='eli'||k==='tadeg'?'Male':'Female';
    let p;
    if(k==='jing')p=FarmJing.person();
    else if(route==='bindery-person')p=FarmBinderyCast.actor(k);
    else if(route==='row-person')p=FarmRow.person(k);
    else if(route==='green-stop')p=FarmLoop.actor(k);
    else if(route==='noon-find')p=FarmNoon.actor(k);
    else if(k==='mei'||k==='ramya')p={appearance:AvatarMaker.namedPreset(k,sex)};
    else p={appearance:AvatarMaker.preset(index,sex,3),age:years};
    return {id:'paw:'+k,name,sex:p.sex||sex,appearance:p.appearance,age:p.age};
  }
  const unlocked=(s,k)=>k==='jing'||S.watched(s).some(i=>R[i].people.includes(k));
  const seats=s=>keys.filter(k=>unlocked(s,k));
  const day=k=>{
    const [,route,where]=people[k];
    return route?['Meet by day · '+where,()=>FarmLife.open(route,k),'day']:null;
  };
  const booth={
    jing:[
      'An audience of one',
      'She tries the emptiest seat, the one directly behind the pillar.',
      'When I went to my first talk I had a question. I kept putting my hand on my knee to see if it wanted to go up. I went home with the whole question. Where did the talk end?',
      [
        ['On your knee','There’ll have to be a special seat here for knees. Give me a minute.','a seat with a very low desk'],
        ['Tell me the question','I’ve been to see a picture of the moon. I’d like to go to the moon. Are those two wishes connected in any way?','a small moon cut from a ticket']
      ],
      'I was so pleased when you asked me to go on that I forgot the person behind me might like to go on.'
    ],
    mira:[
      'The bottom shelf',
      'Mira rubs the letters off a library stamp with the side of her thumb.',
      'I caught a small person climbing the shelves to find a book. I was just going to tell him I’d reach it for him when he found one of mine. How many of the other good books are out of reach?',
      [
        ['Sit on the floor and look','From this height I appear to have made an entire library of the feet of tables.','a photograph of table legs'],
        ['Ask him to draw the shelves','Well, I’m on here. This big thing at the side of the desk is me. I hope those aren’t my teeth.','a map at knee height']
      ],
      'He’s rearranged the books in the order he’s going to need them in his life. I wonder where mine is.'
    ],
    eli:[
      'One of the two socks',
      'Eli takes off one shoe and fishes out a tiny drawing pin with the help of a ticket stub.',
      'I like getting here early enough to be the person who puts the chairs out. By the time the other people get here I’ve run out of things to do with my hands.',
      [
        ['Hold the door with me','I’d quite like it if you took the bottom half. It comes away from the top at the hinge.','a pair of brass hinges'],
        ['Fold the programmes into birds','Let me look at that bit again. I’ve folded all the names up inside a wing.','a lopsided paper bird']
      ],
      'There was a man at the door who said he came because he saw us through the glass.'
    ],
    ruth:[
      'The story so far',
      'Ruth’s book cart has a placard on the back. There’s a button instead of a full stop.',
      'I’ve got a reader who only wants the middle chapters. He has to tell me what happened before I got there. Some of his beginnings are pretty good.',
      [
        ['Give him two middles','Can you imagine? Coming through the very same door, a girl on a pony and a gentleman just up from his bath.','a book with two spines'],
        ['Bring a pencil','I’ll keep my pencil in the cart where he can see me looking for it. Then he can offer me his.','a blue pencil sharpened at both ends']
      ],
      'He asked me where he could get a copy of something he said. I’ve a feeling we ought to be writing this down.'
    ],
    kira:[
      'History of a particular nail',
      'Kira straightens a bent nail against the metal edge of her chair.',
      'There used to be a tiny shop down there selling one kind of fish. I know because I took a brick home. It took a month to stop smelling of it.',
      [
        ['Keep the smell in your history','I’ve put it between the front door and the weather. I can hardly wait to make the map.','a plan of the old fish shop'],
        ['Ask who ate the fish','The woman at the bus stop remembers the cat out back. I could start with him.','a sketch of a cat with a full belly']
      ],
      'I finished an entire page this morning and took the rest of the day off to see if I wanted to go back.'
    ],
    tracy:[
      'Other duties',
      'A yellow streak on her thumb has gone all the way through three layers of paper.',
      'It’s the last paragraph I’ve been working on. Could you take the other end of this page? I want to see if I can read it from here without touching it.',
      [
        ['Hold it at arm’s length','I thought it said she left. At this distance it says she leapt. I like that.','a crooked yellow line'],
        ['Read it to her','You put the emphasis in a wonderful place. Now I’m furious with a man I used to be quite fond of.','a page with one word circled']
      ],
      'Somebody’s still going to have to decide where it goes on the shelf. I intend to be at lunch when they ring.'
    ],
    eva:[
      'A present borrowed back',
      'Eva is shaking the last drops out of a pen over a postcard held upside down.',
      'I gave somebody a book. They’ve written in it, which is fine. Now I want the copy with their notes in it. How do I explain that part?',
      [
        ['Offer a swap','I’ve got six copies. One of them has been to sea. I think that’s my best chance.','a book that smells of salt'],
        ['Read it together','I’d have to go to their house. That’s funny. I’m already in my coat.','an address folded inside a coat']
      ],
      'I found the bit where I stopped paying attention. They’ve drawn a picture above it of a whole little village.'
    ],
    ramya:[
      'Cut to the glove',
      'Ramya has one glove on. The other one’s hanging over the lens.',
      'If I pull this away, everybody will immediately see who’s on screen. I’d like you to miss them a little before you meet them. How long can I leave it there?',
      [
        ['Until somebody moves','That little scrape. That’s someone deciding to stay in their seat. Now I can take it away.','the sound of a wooden seat'],
        ['Let them hear the room first','I’ve got the sound of an empty kitchen on this strip. It’s got a lot of people in it, if you listen.','a loop of kitchen sounds']
      ],
      'My favourite bit of this whole film is the second before you open your eyes.'
    ],
    jocelyn:[
      'The way back',
      'Jocelyn’s putting the wheels back on somebody’s pushchair. It has acquired a tiny headlight.',
      'They sent two tickets for the opening. They say I can bring someone. I can get here and back on my own but I can’t think who I’d like to make wait a whole hour at my stop.',
      [
        ['I’ll bring a pack of cards','I meant here, after the show. You knew that? I’ve got all the threes in my other coat.','a very small card table'],
        ['Arrange to meet on the last car','If you sit right at the back you can see the whole train get home just before you do.','two tickets clipped together']
      ],
      'You know the minute on the clock before a bus is due, how it’s ten minutes long? That was a good ten minutes.'
    ],
    breezy:[
      'The lady at the window',
      'Breezy is trying on a pair of extremely long gloves inside out.',
      'For about a month now I’ve been waving every morning to somebody I hope I know. This afternoon I’m going to walk right past that window. I’m having second thoughts.',
      [
        ['Wave from the other side','It’s two people taking turns to mind the shop. No wonder I could never place the hat.','an enormous white glove'],
        ['Wear the gloves','I got to the door. Somebody handed me a parcel. I’m doing a delivery now, if you want to come.','a parcel tied with green string']
      ],
      'The first time you meet somebody after waving to them for a month, you really do want to give them a hug.'
    ],
    tadeg:[
      'A particular noise',
      'Tadeg has the wheel of a little trolley balanced on one fingertip.',
      'If I oil this it’ll stop going tick. Somebody on the floor above me times their coffee by it. I can smell it when I get to the stairs.',
      [
        ['Go upstairs and ask','Oh, it’s a whole pot. We’re apparently just late for it every morning.','a cup with no handle'],
        ['Record the wheel','We tried that. You can tell which way I’m going. Tomorrow I’m going to turn round halfway and see who comes out.','a reel of tiny footsteps']
      ],
      'I’m going to leave the oil up there for a day. I want them to think about it.'
    ],
    vanessa:[
      'Reserved for sleep',
      'Vanessa’s been folding the back of the programme into little pleats.',
      'If I fall asleep here it’s because I really like this place. At home I’ve got a whole evening of being tired before I get round to it.',
      [
        ['Offer the end seat','There’s a bit of light on the end of that seat. That’ll do very well for waking up.','a ticket to the end seat'],
        ['Take over the folding','Do the rest the other way. I can put this over my eyes. Wake me if he comes back for his trousers.','a pleated paper shade']
      ],
      'I remember thinking I must ask you something important. I was just going to tell you what a nice elbow you have.'
    ],
    kathy:[
      'A person you haven’t invited',
      'Kathy is cutting the pie into extremely unequal parts. Some are so sharp they could be used as bookmarks.',
      'There’s always a piece left at the end because everybody thinks it belongs to somebody else. I’ve begun setting a place for them.',
      [
        ['Cut the last piece in two','The good thing about very small pieces is you can sit and have them with somebody all day.','two fine slivers of pie'],
        ['Send it to the projectionist','I had no idea that little flap opened from this side. That changes quite a few things.','a small hinged flap']
      ],
      'I found another pie cooling on the sill by the booth. I’d have liked to see the size of the oven they have up there.'
    ],
    mei:[
      'Terrible at sitting still',
      'Mei has peeled off the little rubber feet from a broken stool. One’s stuck to the side of her thumb.',
      'If I sit down here I can see everybody’s faces, but everybody who goes out has to ask me to get up. It’s a very good seat if you want to know how everybody is.',
      [
        ['Ask her how she is','Well. I was going to sit down in a minute. Is your bag going to need that whole seat?','an empty place beside you'],
        ['Offer to take turns','You can do the second half. I’d like to get out once without having to explain what’s wrong with the stool.','three little rubber feet']
      ],
      'I’ve moved it to the end. Now everybody who goes out tells me when they’ll be back.'
    ]
  };
  function remember(k,j){
    const s=S.read(),prev=s.visits[k];
    if(!unlocked(s,k)||![0,1].includes(j))return;
    s.visits[k]={j,heard:(prev?.heard||0)|(1<<j)};
    S.write(s);
    if(complete(s))S.event('booth','Every seat in the projection booth has a little something under it. Mei kept one clear for me.');
  }
  const complete=s=>keys.every(k=>s.visits[k]);
  const keepsake=(s,k)=>s.visits[k]?booth[k][3][s.visits[k].j][2]:'';
  return {people,keys,name,actor,day,unlocked,seats,booth,remember,complete,keepsake};
})();
