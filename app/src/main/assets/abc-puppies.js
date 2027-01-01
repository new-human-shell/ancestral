/* Puppy Pictures. The first answer is the match before shuffling. Each
   recording has a matching caption, so the game also works with sound off. */
'use strict';
window.ABCPuppies=(()=>{
  const rounds=[
    ['moo','Who says moo?','Moo! Heelers help farmers move cows.',
      'Cow','Duck','Sheep'],
    ['red','Can you find the red heeler?','Yes! Heelers can be red or blue.',
      'Red heeler','Blue heeler'],
    ['baby','Which puppy is the baby?','Baby heelers get their speckles as they grow.',
      'Baby puppy','Blue heeler'],
    ['spots','Which dog has black spots?','A Dalmatian! Those spots grow in after birth.',
      'Dalmatian','Poodle','Pomeranian'],
    ['sheep','Which dog has more sheep?','Three sheep! One, two, three!',
      'Three sheep','One sheep'],
    ['creep','Which dog is creeping down low?','A border collie can creep up on tiptoe.',
      'Border collie','Red heeler','Poodle'],
    ['jump','Who is jumping over the sheep?','A kelpie can run across the backs of sheep!',
      'Jumping kelpie','Standing heeler'],
    ['legs','Which dog has the shortest legs?','A dachshund can sniff right along the ground.',
      'Dachshund','Poodle'],
    ['tiny','Can you tap the smallest poodle?','A tiny toy poodle!',
      'Small poodle','Medium poodle','Tall poodle'],
    ['tall','Can you find the tallest poodle?',"That's the tallest poodle!",
      'Tall poodle','Medium poodle','Small poodle'],
    ['swim','Which dog is swimming?','A Labrador can steer with its tail.',
      'Swimming Labrador','Jack Russell terrier'],
    ['tail','Whose fluffy tail curls up?','That fluffy tail curls right over its back!',
      'Pomeranian','Dachshund'],
    ['ears','Which dog has floppy ears?','Those ears fold forward. Can you make floppy ears?',
      'Jack Russell','Kelpie'],
    ['pair','Can you find two puppies?','One, two! Two puppies make a pair.',
      'Two puppies','One puppy'],
    ['paws','Which puppy has four paw prints?','Four paws! Can you count them?',
      'Four paw prints','Two paw prints'],
    ['quack','Who says quack, quack?','Quack, quack! Some dogs can herd ducks, too.',
      'Duck','Pig','Cow'],
    ['sleep','Where is the sleeping puppy?','Shhh. Good night, little puppy.',
      'Sleeping puppy','Sheep','Pig']
  ];
  // After the starter cards, ask the same spoken questions in new settings.
  // Three alternatives include close sizes, nearby counts and mixed groups.
  // Use the original answer so each spoken fact is always true of the picture.
  const trail=[
    ['sheep','One sheep','Two sheep'],
    ['pair','Three puppies','One puppy'],
    ['moo','Pig and sheep','Duck and pig'],
    ['tiny','Medium poodle','Tall poodle'],
    ['paws','Three paw prints','Two paw prints'],
    ['red','Blue heeler','Dachshund'],
    ['jump','Standing heeler','Border collie'],
    ['quack','Cow and sheep','Pig and sheep'],
    ['legs','Poodle','Red heeler'],
    ['tall','Small poodle','Medium poodle'],
    ['ears','Kelpie','Blue heeler'],
    ['sleep','Two puppies','One puppy']
  ];
  // Keep the drawings familiar, but change the question. Each riddle has
  // just one answer even after the pictures change places.
  const riddles=[
    ['Which dog has just two sheep?','A pair of sheep! One, two.',
      'Two sheep','Three sheep','One sheep'],
    ['Who says moo and baa?','A cow and a sheep! What do you say?',
      'Cow and sheep','Duck and sheep','Cow and pig'],
    ['Find the poodle between the other two in size.','The medium one! One is taller and one is shorter.',
      'Medium poodle','Small poodle','Tall poodle'],
    ['Which dog left the fewest prints?','Just two! Two is less than three or four.',
      'Two paw prints','Three paw prints','Four paw prints'],
    ['A pair of pups and one more?','Two plus one makes three puppies!',
      'Three puppies','Two puppies','One puppy'],
    ['Which pair says quack and oink?','A duck has a beak and a pig has a snout!',
      'Duck and pig','Duck and sheep','Cow and sheep'],
    ['Find one less than three paw prints.','Three minus one is two. Can you clap twice?',
      'Two paw prints','Four paw prints','Three paw prints'],
    ['Which dog is jumping over three sheep?','The kelpie jumped right over them!',
      'Jumping kelpie','Standing heeler','Three sheep'],
    ['Which pair says quack and baa?','A duck and a sheep. Your turn to quack!',
      'Duck and sheep','Duck and pig','Pig and sheep'],
    ['Which puppy needs a friend to make a pair?','One pup plus a friend makes two!',
      'One puppy','Three puppies','Two puppies'],
    ['Which dog has more than two sheep?','Three is one more than two.',
      'Three sheep','One sheep','Two sheep'],
    ['Which poodle is shorter than both friends?','The little one! Can you crouch down low?',
      'Small poodle','Tall poodle','Medium poodle'],
    ['Find a pig without a duck or cow.','There is the pig with a sheep!',
      'Pig and sheep','Cow and pig','Duck and pig'],
    ['Which dog left one more than two prints?','Three! Tap your knees three times.',
      'Three paw prints','Two paw prints','Four paw prints'],
    ['Three sheep went out. Two came home. How many are still out?','One sheep is still out!',
      'One sheep','Two sheep','Three sheep'],
    ['Find two pairs of paw prints.','Two and two make four!',
      'Four paw prints','Three paw prints','Two paw prints']
  ];
  const counts={'One sheep':1,'Two sheep':2,'Three sheep':3,'One puppy':1,'Two puppies':2,
    'Three puppies':3,'Two paw prints':2,'Three paw prints':3,'Four paw prints':4};
  const companions={'Pig and sheep':['pig','lamb'],'Cow and sheep':['cow','lamb'],'Cow and pig':['cow','pig'],
    'Duck and sheep':['lamb','duck'],'Duck and pig':['duck','pig']};
  const portraits={
    Cow:'cow',Duck:'duck',Sheep:'lamb',Pig:'pig','Red heeler':'red','Blue heeler':'blue',
    'Baby puppy':'baby','Sleeping puppy':'baby',Dalmatian:'dalmatian',Poodle:'poodle',
    Pomeranian:'pomeranian','Border collie':'collie',Dachshund:'dachshund',
    'Jack Russell terrier':'terrier','Jack Russell':'floppy',Kelpie:'pointy'
  };
  function picture(name){
    const img=new Image();
    img.src='art/pup-'+name+'.webp';img.alt='';img.draggable=false;
    return img;
  }
  const icon=()=>picture('blue-pup');
  function row(...images){
    const group=document.createElement('div');
    group.className='pup-row';
    for(const name of images){
      group.append(name==='paw'?document.createElement('i'):picture(name));
    }
    return group;
  }
  function illustrate(tile,name,advanced){
    if(counts[name])tile.dataset.count=counts[name];
    if(companions[name])return tile.append(row(...companions[name]));
    if(portraits[name])return tile.append(picture(portraits[name]));
    switch(name){
      case 'Small poodle':case 'Medium poodle':case 'Tall poodle':
        tile.className='pup-size '+name.split(' ')[0].toLowerCase();
        tile.append(picture('poodle'));break;
      case 'Three sheep':case 'One sheep':case 'Two sheep':
        tile.className='pup-flock';
        tile.append(advanced||name==='Three sheep'?icon():picture('red-pup'),
          row(...Array(counts[name]).fill('sheep')));break;
      case 'Jumping kelpie':
        tile.className='pup-flock pup-jump';
        tile.append(picture('kelpie'),row('sheep','sheep','sheep'));break;
      case 'Standing heeler':
        tile.append(row('blue','sheep'));break;
      case 'Swimming Labrador':
        tile.className='pup-water';
        tile.append(picture('labrador'));break;
      case 'Three puppies':tile.append(row('red-pup','blue-pup','floppy'));break;
      case 'Two puppies':case 'One puppy':
        tile.append(name==='Two puppies'?row('blue-pup','red-pup'):row('floppy'));break;
      case 'Four paw prints':case 'Two paw prints':case 'Three paw prints':
        tile.className='pup-flock';
        tile.append(advanced||name==='Four paw prints'?icon():picture('red-pup'),
          row(...Array(counts[name]).fill('paw')));break;
    }
  }
  // Introduce all seven by name before asking younger players the solo clues.
  function fanRound(n,four){
    const solos=[
      ['Whose album is a shade of blue?', 'RM named his album Indigo.'],
      ['Who sings about a giant fish?', 'Jin sings Super Tuna!'],
      ['Who also records as Agust D?', 'SUGA is Agust D.'],
      ['Whose name hides inside Hope World?', 'Hope World is by j-hope!'],
      ['Whose album is called FACE?', 'That’s Jimin’s FACE!'],
      ['Who is five in Roman numerals?', 'V means five!'],
      ['Who sings Seven?', 'Seven is by Jung Kook!']
    ];
    const i=n%7,name=BTSHouse.names[i];
    const [question,fact]=!four&&Math.floor(n/7)%2===0?['Can you find '+name+'?',solos[i][1]]:solos[i];
    const others=ABCPlay.shuffle(BTSHouse.names.slice(0,7).filter(m=>m!==name));
    return [null,question,fact,name,...others.slice(0,four||n>=7?2:1)];
  }
  function play(board,n,say,win,hint){
    const four=ABCHouse.age()===4,concert=ABCHouse.bts();
    const step=n%(four?riddles.length:rounds.length+trail.length);
    const advanced=four||step>=rounds.length;
    const index=four||!advanced?step:step-rounds.length;
    const challenge=!concert&&advanced&&!four?trail[index]:null;
    const [key,question,fact,correct,...others]=concert?fanRound(n,four):four?[null,...riddles[index]]:
      challenge?rounds.find(r=>r[0]===challenge[0]):rounds[index];
    const match=advanced&&(key==='moo'||key==='quack')?correct+' and sheep':correct;
    const answers=[match,...(challenge?challenge.slice(1):others)];
    const ask=concert||four?['speech',question]:['pup-voice',key];
    const cheer=concert||four?['speech',fact]:['pup-voice',key+'-answer'];
    const count=concert?'BTS · '+(n%7+1)+' / 7':four?'Riddle '+(index+1)+' of '+riddles.length:
      advanced?'Trail '+(index+1)+' of '+trail.length:(index+1)+' of '+rounds.length;
    let found=false,target,requests=0,misses=0;
    board.innerHTML='<button type="button" class="pup-question"><i class="abc-speaker" aria-hidden="true"></i><span></span></button><div class="pup-choices"></div>';
    const [speaker,choices]=board.children;
    const caption=speaker.querySelector('span');
    caption.textContent=question;
    const prompt=()=>say(found?cheer:ask);
    speaker.onclick=prompt;
    choices.classList.toggle('pup-trail',advanced);
    function help(){
      if(found)return prompt();
      requests++;
      if(counts[match])choices.classList.add('pup-tally');
      if(requests===1&&misses<2&&counts[match]){
        hint('Count with me!');
      }else{
        target.classList.add('pup-guide');
        hint('Look here!');
      }
      prompt();
    }
    board.parentElement.hint=help;
    for(const answer of ABCPlay.shuffle(answers)){
      const tile=document.createElement('button');
      tile.type='button';tile.setAttribute('aria-label',answer);
      if(concert){
        const member=BTSHouse.names.indexOf(answer);
        tile.dataset.member=BTSHouse.ids[member];
        const name=document.createElement('b');
        name.textContent=answer;
        tile.append(BTSHouse.face(member),name);
      }else illustrate(tile,answer,advanced);
      if(answer===match)target=tile;
      tile.onclick=()=>{
        if(found)return prompt();
        if(answer!==match){
          tile.classList.add('pup-tried');
          if(++misses>=2)return help();
          hint("Let's look again!");
          return concert||four?prompt():say(['pup-voice','again'],ask);
        }
        found=true;
        tile.classList.remove('pup-guide');
        if(counts[match])choices.classList.add('pup-tally');
        tile.classList.add('abc-match');
        window.ABCFamily?.pass?.();
        caption.textContent=fact;
        win();
      };
      choices.append(tile);
    }
    return {prompt,help,hint:count,cheer};
  }
  return {play,icon};
})();
