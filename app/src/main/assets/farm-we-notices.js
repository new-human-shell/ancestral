/* Radicalize, assembly/03-history.txt (the Learn Different entry) and
   assembly/04-fundamentals.txt. Preserve the spelling, including both
   spellings in the indictment. The one moving part is the time-zone stamp. */
'use strict';
window.FarmWeNotices=(()=>{
  const history=[
    "An old, poorly-conceived, ill-fated attempt to do something pointless, with a fake trademark symbol and an improperly grammared name, which was mired in scandal before ceasing to exist.",
    "When Learn Different™ existed, its goal was to revolutionize education by establishing a series of loosely-knit cells that denied its existence, each identifying as anything other than a school, and in doing so, to free itself from the conventional legal and social regulations that constrain more official modern institutions of higher learning, and stuff.",
    "Each cell existed under a non-educational banner, typically presenting itself as some form of business, support group, or self-help organization related to a common illegal activity or vice.",
    "Some cells chose to adopt a stable identity, such as a sex shop, drug den, or a rehabilitation center for some totally-not-okay thing. Other cells adopted no stable identity, instead operating as businesses with nondescript names, under signs specifying no clear product or service.",
    "In reality, the daily activities of each cell resembled those of a school, primarily focusing on STEM fields, but with content ultimately determined by the members themselves.",
    "The history of the group is particularly difficult to trace because of the tendency of even its most loyal members to deny its existence, and to publicly demonize both the group and themselves by means of constant accusations of all manner of reprehensible scandals, in an effort to make their claims of the group's disintegration appear all the more plausible.",
    "It is not known how many Learn Different™ cells existed, who the group's original founder was, or when the first cell began.",
    "Nevertheless, it is widely accepted by all experts on the subject that all Learn Different™ cells have been gone for a fucking long time, the primary reason for its demise being a highly publicized controversy in which the group's founder was found erstwhile to have engaged in a series of lewd and immoral acts including incest, bestiality, pedophilia, rape, sympathizing with the worst groups of scum on the planet, prostitution, gambling, emotional abuse, wife beating, life beating, making things up, sexual harassment, sexual harrasment, (and spelling it both ways), deadnaming, headgaming, homicidal dreams, paying both sexes only 70% of what men make for the same work, homophobia, homosexuality, homophilia, veal, tax evasion, undisclosed feels, truancy, grooming, not responding to texts, smoking cigarettes even though it's like really bad for you, developing genuine emotional connections with the too-young and too-old and entirely too much experimentation with the medium, overloaded semantics, sexual soirees with the dead, satanism, vampirism, swinging both ways, heteronormativity, martyrdom, radicalization of an innocent late may and early summer, cultural imperialism, cultural appropriation, cultural revolutions, treating trans-women like objects and cis-women like men, slut shaming, victim blaming, deicide, fur, murder-suicide, contaminating the water supply, using the X word for socially ignorant values of X, gaslighting, time travel, polyamory, rape (again), mixing truths and falsehoods in descriptions of both himself and his loved ones, never loving anyone, infanticide, fratricide, barbicide, libel, neo-colonialism, hegemony, racketeering, free trade, engaging in unprotected anal sex for the purpose of procreation, communism, capitalism, masturbation, greed, and a series of other depraved activities that were sufficient to undermine the group's objectives and drive it once and for all from the planet. Amen."
];
  const leaves=[
    "Everybody is lonely, in one way or another.",
    "Everybody is really fucking weird inside. Probably in lots of ways they're embarrassed about.",
    "Try not to be a dick.",
    "Be very reluctant to let yourself think someone else is a dick. Maybe you just think about things different. Haven't we covered this?",
    "Please don't forget the part about not making too many rules.",
    "Any list that calls itself fundamental truths is probably gonna have a lot of stuff on it that's wrong. Especially if the list calls itself that in all capital letters. Those ones are the worst.",
    "If your group involves a concept like \"joining,\" you're probably already doing it wrong.",
    "Nothing happens in order."
];
  const zones={
    edmonton:'MST',santabarbara:'PST',escondido:'PST',sandiego:'PST',carlsbad:'PST',lajolla:'PST',losangeles:'PST',seattle:'PST',austin:'CST',
    saltlake:'MST',pasadena:'PST',woodstock:'EST',rockyriver:'EST',chapel:'EST',greenville:'EST',
    boone:'EST',charlotte:'EST',wilmington:'EST',waterloo:'EST',newyork:'EST',london:'GMT',
    paris:'CET',seoul:'KST',hyderabad:'IST',changchun:'CST',shanghai:'CST',fujian:'CST',yunnan:'CST',beijing:'CST'
  };

  function show(title,place,body){
    showModal(title,'we-paper','<article class="we-paper"><header><canvas width="114" height="29" aria-hidden="true"></canvas><span>'+
      esc(place)+'</span></header>'+body+'</article>',closeModal);
    const root=modal.querySelector('.we-paper');
    const d=root.querySelector('canvas').getContext('2d');
    FarmWeMarks.ld(FarmArt.brush(d),0,2,24,'#843c33');
    // Two runs of marks after the Wadi el-Hol tracings in the El welcome screen.
    const strokes=[
      '30,6 33,4 36,5 36,9 30,10 32,8 30,6','40,16 37,12 41,10 38,6 44,5 43,2 39,3 42,14 40,16',
      '46,11 48,4 50,8 46,11','51,11 56,8 55,11 51,11','61,5 58,7 60,11 56,15 58,21',
      '62,10 66,13 69,7 72,7 68,18 63,13','74,23 72,12 74,10 72,8',
      '79,22 76,19 79,16 80,11 78,10 80,8 83,9 82,11 80,11','75,12 84,15',
      '87,11 85,14 87,23','91,12 88,15 90,18 88,21 91,25','94,12 92,14 94,25',
      '97,23 99,14 103,15 101,21 98,20','106,19 109,16 112,18 111,21 107,22 106,19'
    ];
    d.fillStyle='#a77648';
    for(const s of strokes){
      let start;
      for(const pair of s.split(' ')){
        const [x,y]=pair.split(',').map(Number);
        if(start){
          const [a,b]=start,n=Math.max(Math.abs(x-a),Math.abs(y-b));
          for(let i=0;i<=n;i++)d.fillRect(Math.round(a+(x-a)*i/n),Math.round(b+(y-b)*i/n),1,1);
        }
        start=[x,y];
      }
    }
    modal.scrollTop=modalContent.scrollTop=0;
    return root;
  }
  const city=id=>FarmTowns.all.find(c=>c.id===id)?.name;
  function leaf(id,offset=0){
    const here=FarmGame.inspect().area==='we-'+id;
    const n=(FarmTowns.all.findIndex(c=>c.id===id)+(here?3:0)+offset)%leaves.length;
    const door=FarmWeDoors.door(id);
    const page=id==='seoul'?'One person can sing the tune. It takes two to sing it in a round.':
      id==='sandiego'&&!here?'You can share a story with a hundred people and still have the whole story to take home.':leaves[n];
    const root=show('A loose page',city(id),'<h3>FUNDAMENTAL TRUTHS</h3>'+
      '<p class="we-fragment">'+esc(page)+'</p><footer>Radicalize</footer>'+
      '<button type="button" class="btn">Turn over</button>');
    const flip=root.querySelector('button');
    const line=root.querySelector('.we-fragment');
    let rev=false;
    flip.onclick=()=>{
      rev=!rev;flip.textContent=rev?'Turn back':'Turn over';
      line.classList.toggle('we-pencil',rev);
      line.textContent=rev?'Someone has pencilled in a change of venue. “Meet '+door.detail+'. Bring a chair.”':page;
    };
    if(here&&id!=='seoul'){
      const next=document.createElement('button');
      next.type='button';next.className='btn';next.textContent='Next sheet';
      next.onclick=()=>leaf(id,offset+1);root.append(' ',next);
    }
  }
  function poster(id){
    const notes=id==='seoul'?['Class has moved to the Han River. Look for the brass mark on the ferry hatch.']:
      id==='sandiego'?['The old classroom has closed. Look for the brass mark on the boathouse hatch. Our new classroom is just below the pier.']:history;
    const root=show('Condemned · LD',city(id),'<h3>Learn Different™</h3>'+
      '<footer>Radicalize · III · History</footer>'+
      notes.map(s=>'<p>'+esc(s)+'</p>').join('')+
      '<p class="we-stamp">Meetings at 8:00am ('+zones[id]+').</p>');
    root.classList.add('we-posted');
  }
  const paragraph=history[history.length-1];
  return {leaf,poster,indictment:paragraph.slice(paragraph.indexOf("in which the group's founder was found erstwhile"))};
})();
