/* A playable aside to The Two Clouds, in Burn Math Class. Like the other
   bound stories, this one lives in the reader's own book, with no clock. */
'use strict';
window.FarmAxiomT=(()=>{
  function napkin(c,n){
    const {r,line}=FarmPlacesArt.kit(c);
    r(0,0,240,62,'#fff7da');
    for(let x=0;x<240;x+=12)r(x,0,1,62,'#8eb8b544');
    for(let y=0;y<62;y+=12)r(0,y,240,1,'#8eb8b544');
    for(let i=0;i<n;i++){
      const w=216/n,h=Math.round(48*(i/n)**2),top=Math.round(48*((i+1)/n)**2);
      r(12+w*i,54-top,w,top,'#f0ae7b');r(12+w*i,54-h,w,h,'#55a395');
      r(12+w*i,54-top,1,top,'#573641');
    }
    for(let x=0;x<216;x++)line(12+x,54-48*(x/216)**2,13+x,54-48*((x+1)/216)**2,'#422239',2);
    r(12,54,216,2,'#422239');
  }
  function read(c){
    const {s,action,add,next,say}=c;
    const stage=s.page<2?'tie':s.page<4?'order':s.page===4?'hats':'toast';
    const caption=['The Two Clouds','Formal attire','The Beweis Bar','The usual','A change of hats','The tab','The napkin','Axiom T'][s.page];
    c.scene(caption,'','');
    const alt=stage==='tie'?'Mathematics in a red bow tie with a '+(s.page?'letter A':'∀')+' pin outside the Beweis Bar.':
      'Stephen Kleene, Author, Waitress, Reader and Mathematics at the bar.'+(stage==='toast'?' All four orders have arrived.':'');
    add('<canvas class="bt-bar" width="320" height="132" role="img" aria-label="'+esc(alt)+'"></canvas>');
    c.mount(root=>{
      const bar=root.querySelector('.bt-bar');
      FarmAxiomTArt.draw(bar,stage,s.page>0,!!s.hats);
      if(!s.page)bar.onclick=()=>root.querySelector('[data-bk=pin]').click();
      const paper=root.querySelector('.bt-paper');
      if(paper)napkin(paper,s.slices||1);
    });
    function speak(who,words){
      add('<p class="bt-line"><b>'+esc(who)+'</b> '+esc(words)+'</p>');
    }
    const math=t=>speak('Mathematics',t),steve=t=>speak('Stephen Kleene',t),
      wait=t=>speak('Waitress',t),reader=t=>speak('Reader',t),author=t=>speak('Author',t);
    if(!s.page){
      c.note('Burn Math Class · You’re Reader. Steve has invited you out while Metamathematics inspects the foundations of the universe.');
      steve('There’s only one bar in the Void. I’m afraid it’s terribly formal.');
      math('I HAVE TIED A BOW IN MYSELF.');
      reader('You’ve put your A on upside down.');
      action('pin','Turn the pin ∀ → A',next,true);
      action('tie','Straighten the bow tie',()=>say('Mathematics straightens out into a very long line. Steve quietly ties it back into an infinity sign.'));
    }else if(s.page===1){
      math('THERE. NOW I’M DRESSED FOR A PARTICULAR OCCASION.');
      reader('And a second ago?');
      math('FOR ALL OCCASIONS.');
      steve('Meta, if you’d be so kind.');
      action('suppose','Suppose we’re inside',next,true);
    }else if(s.page===2){
      wait('The usual, Steve?');
      steve('Mahlo cocktails, please.');
      author('Hahn–Banach and tonic. Separable. I’ve got to finish this chapter.');
      math('WHAT’S A PAN MATHEMATIC GARGLE BLASTER?');
      wait('An excellent question. Would you like one?');
      math('ONE QUESTION IS PLENTY.');
      action('menu','Pass the menu to Reader',next,true);
    }else if(s.page===3){
      reader('I can’t see a thing. Who printed this menu?');
      author('You’re on the other side of the page.');
      wait('Try the WKL₀ shots. Fairly weak.');
      reader('What’s in them?');
      wait('That depends on what you call the ingredients. Here in the Void we only define drinks up to isomorphism.');
      action('example','Could I have an example?',next,true);
    }else if(s.page===4){
      wait(s.hats?'ŶÊŜ.':'YES.');
      if(!s.hats){
        reader('I think I’ve seen this example before.');
        wait('Give me a moment. The little hats keep falling off the S.');
        action('hats','Put hats on the letters',()=>{s.hats=true;},true);
      }else{
        reader('You still said yes.');
        wait('Precisely. I can put the hats on or take them off and you can still read my order pad. Now try it with numbers.');
        add('<p class="bt-slip">III + IV = VII</p>');
        action('seven','3 + 4 = 7',next,true);
        action('product','3 × 4 = 12',()=>say('Waitress draws a circle around ×. “That’s true too. But you’ve changed what I do to the numbers. Try keeping the addition.”'));
        action('unhat','Take off the hats',()=>{s.hats=false;});
      }
      c.hint('A relabeling has to work both ways and preserve what you do with the labels. Here, add first and translate, or translate first and add. Either way, you get seven.');
    }else if(s.page===5){
      wait('The Gargle Blaster goes to Mathematics. That leaves your WKL₀ and Author’s separable Hahn–Banach.');
      reader('I thought we’d ordered different things.');
      wait('Same strength. The Void can’t tell them apart.');
      reader('I can’t tell whether I’m confused.');
      steve('Then we’ve established you’re meta-confused.');
      action('curve','Turn over the coaster',next,true);
      action('formal','Ask for the formal version',()=>say('Waitress writes φ(a ∘ b) = φ(a) ⋄ φ(b). “An invertible translation from S to T that respects the operation.”\nReader   “Could you put the hats back?”'));
    }else if(s.page===6){
      const n=s.slices||1;
      author('I can measure the steepness of a curve in little pieces. How on earth do I get its area?');
      steve('Say that first sentence again. This time replace “steepness” with “area.”');
      add('<canvas class="bt-paper" width="240" height="62" role="img" aria-label="'+n+' strips estimating area under a curve"></canvas>');
      c.note('The green fits underneath. The orange is still in doubt. Gap between estimates · '+(1/n).toFixed(3));
      if(n<8)action('halve','Cut each strip in half',()=>{s.slices=n*2;},true);
      if(n>=4)action('tab','Ask for the check',()=>{c.finish('Reader resolved the bar tab at the Beweis Bar.');next();},n===8);
    }else{
      add('<p class="bt-slip">THE BEWEIS BAR<br>One round · Four friends<br>Balance due · '+(s.tied?'0':'∞')+'</p>');
      if(!s.tied){
        reader('How are we going to pay infinity?');
        math('I THINK THAT’S MINE.');
        action('untie','Give Mathematics back its bow tie',()=>{s.tied=true;},true);
      }else{
        wait('There. Paid in full.');
        author('Axiom T. Any sufficiently formal infinity may be worn as a tie.');
        steve('Precisely.');
        c.replay('Another round');
        c.path('fold','Visit Mathematics in Axiom S');
        c.path('math','Burn Math Class');
      }
    }
  }
  return {read};
})();
