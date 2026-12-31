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
  function illustrate(tile,name){
    if(portraits[name])return tile.append(picture(portraits[name]));
    switch(name){
      case 'Small poodle':case 'Medium poodle':case 'Tall poodle':
        tile.className='pup-size '+name.split(' ')[0].toLowerCase();
        tile.append(picture('poodle'));break;
      case 'Three sheep':case 'One sheep':
        tile.className='pup-flock';
        tile.append(name==='Three sheep'?icon():picture('red-pup'),
          row(...Array(name==='Three sheep'?3:1).fill('sheep')));break;
      case 'Jumping kelpie':
        tile.className='pup-flock pup-jump';
        tile.append(picture('kelpie'),row('sheep','sheep','sheep'));break;
      case 'Standing heeler':
        tile.append(row('blue','sheep'));break;
      case 'Swimming Labrador':
        tile.className='pup-water';
        tile.append(picture('labrador'));break;
      case 'Two puppies':case 'One puppy':
        tile.append(name==='Two puppies'?row('blue-pup','red-pup'):row('floppy'));break;
      case 'Four paw prints':case 'Two paw prints':
        tile.className='pup-flock';
        tile.append(name==='Four paw prints'?icon():picture('red-pup'),
          row(...Array(name==='Four paw prints'?4:2).fill('paw')));break;
    }
  }
  function play(board,n,say,win,hint){
    const index=n%rounds.length;
    const [key,question,fact,...answers]=rounds[index];
    const match=answers[0],ask=['pup-voice',key],cheer=['pup-voice',key+'-answer'];
    const count=(index+1)+' of '+rounds.length;
    let found=false;
    board.innerHTML='<button type="button" class="pup-question"><i class="abc-speaker" aria-hidden="true"></i><span></span></button><div class="pup-choices"></div>';
    const [speaker,choices]=board.children;
    const caption=speaker.querySelector('span');
    caption.textContent=question;
    const prompt=()=>say(found?cheer:ask);
    speaker.onclick=prompt;
    for(const answer of ABCPlay.shuffle(answers)){
      const tile=document.createElement('button');
      tile.type='button';tile.setAttribute('aria-label',answer);
      illustrate(tile,answer);
      tile.onclick=()=>{
        if(found)return prompt();
        if(answer!==match){
          tile.classList.add('pup-tried');
          hint("Let's look again!");
          return say(['pup-voice','again'],ask);
        }
        found=true;
        tile.classList.add('abc-match');
        caption.textContent=fact;
        win();
      };
      choices.append(tile);
    }
    return {prompt,hint:count,cheer};
  }
  return {play,icon};
})();
