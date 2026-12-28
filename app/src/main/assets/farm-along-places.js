/* The things you see if you come by on foot. Nobody has to talk to
   their host or start another story to finish a walk. */
'use strict';
window.FarmAlongPlaces=(()=>{
  // Street, sign, an approximate fraction of the open floor to look
  // around, the object, what happens, two actions and their echoes.
  const corners=[
    ['row-square','Station Row',.26,.72,'A green chalk stub','A child has drawn the station from above. There’s the clock, a bus, and a place for a few round people.',
      ['Put us in','You draw three very poor circles. The smallest one comes out with ears.'],['Draw the rest of the road','At the edge of the pavement the chalk line climbs half an inch up the curb.']],
    ['row-river','The river path',.65,.77,'A red mitten','A red mitten with a clean patch on the palm. It’s been holding something very tightly.',
      ['Put it on the railing','A woman coming from the other end of the path starts to wave a red hand.'],['Look for its partner','The other hand turns out to be a bare one reaching up for it.']],
    ['row-roof','The night bus roof',.77,.73,'A strip of tickets','A whole row of holes, almost all in a straight line. One is right outside the little square.',
      ['Hold it up to the light','The moon fits exactly through the crooked one.'],['Make a paper whistle','It takes two of you to get the right tension. Three streets away a dog answers.']],
    ['loop-market','Glass Market',.36,.74,'A white plum','A white plum in a dish on the steps. On a card under the dish, in capitals, TRY THE LAST ONE.',
      ['Pass it round','Three bites. Somebody has to carry the stone all the way home.'],['Wait for the next person','The man in the apron stands in the doorway until somebody tries the plum. And then he puts out another one.']],
    ['loop-quay','Black Kite Quay',.68,.68,'A long brass key','There’s a little cork on the key ring. Somebody has already dropped it in the water at least once.',
      ['Ask along the dock','A voice from underneath your feet says, “oh thank god.”'],['Tie on a second cork','The woman who comes to get it picks up the end with two fingers and gives it a long, appraising look.']],
    ['loop-strand','The strand',.28,.76,'A smooth skipping stone','There’s a tray of flat stones lined up on the wall from very good to practically circular.',
      ['Try the difficult one','One skip, a slight pause in midair, another skip. When you turn around you have an audience.'],['Leave the perfect one','You can see it halfway down the path. Then a small boy reaches up and the little white dot disappears.']],
    ['loop-steps','The sea stairs',.52,.64,'A spool of silk','There’s a line of blue silk coming up from the beach. The other end has gone over the houses.',
      ['Tug twice','Very far away, a small square of yellow gets up off a roof.'],['Give it some slack','For a minute all the washing in town seems to be flying from a single line.']],
    ['noon-arcade','The west arcade',.74,.71,'One roller skate','The toe is scuffed to the wood. The leather strap has been lengthened a little at a time.',
      ['Give it a push','It makes a wide arc and comes right back. That’s how you find out the whole arcade leans to the left.'],['Listen to a wheel','One little tick on every revolution, closer and closer together until it’s a note.']],
    ['noon-roof','The high roof',.31,.69,'A paper telescope','A length of brown cardboard, crushed at one end. Somebody has drawn dials and buttons all along it.',
      ['Look at the stars','A tiny round piece of sky. You can cover every building in town with the palm of your hand.'],['Look the other way','Below you, framed in a small brown circle, somebody is carrying home a cake.']],
    ['bindery-yard','The bindery yard',.67,.59,'A crooked letter','A little piece of lead type turns up between two bricks. Your thumb comes away with a question mark on it.',
      ['Print a second one','The two marks face the same way. You arrange your hands so they’re having a conversation.'],['Take it to the window','“There it is.” The printer adds a question mark to an invitation. You all read it again.']],
    ['bindery-garden','The bindery garden',.4,.62,'A seed in a fold','A single seed in a page folded down to the size of a thumbnail. On the outside is a drawing of a pear.',
      ['Plant it by the wall','You take turns holding the little page open so the next person will know where not to step.'],['Pocket it for spring','It makes a very quiet rattle when you walk. Now and then you check to be sure it’s still there.']],
    ['bindery-letter','The letter walk',.71,.7,'An undelivered envelope','No name. No street. Just a rough drawing of two windows and a tree.',
      ['Find the windows','A face at each window. They’ve put the kitchen table across the space between them.'],['Turn it over','On the back someone has drawn the exact same tree from the other side of the street. You’re in the right place.']],
    ['jing-landing','Pear Tree Court',.22,.7,'A tiny glass bell','An orange hair has got itself all the way around the little brass tongue. It’s exceptionally quiet.',
      ['Loosen the hair','A note as small as a drop of water. An orange head appears at the window upstairs.'],['Carry it up in silence','Jing picks the hair off and puts it in the front of a book. “I was wondering where I’d left that.”']],
    ['neighbor-street','The side street',.57,.74,'A strip of leader','Four feet of translucent film. At the far end a few frames have been exposed by accident.',
      ['Look through it','In the first frame there’s a hand. In the second, the hand is halfway out of view. It’s waving.'],['Run it through your fingers','The little square holes tick against your thumbnail. Somebody counts you in.']],
    ['call-street','Hospital road',.36,.74,'A little pink spoon','On the wall by the late entrance somebody has set out two spoons and a little tub of ice cream.',
      ['Sit a while','Two people in pale green come out and sit behind you. One says “good,” very quietly, three times.'],['Move along','When you look around, the two people on the wall are sharing the last little corner of the tub.']],
    ['town','Main Street',.73,.56,'A second front door','At the bottom of the telephone pole is a front door the size of your hand. Brass knocker. Very small step.',
      ['Knock','Two little taps under your knuckles. You all crouch down at once.'],['Leave a note','“We came by. You were out.” There’s just enough room for the names.']]
  ];
  const at=area=>corners.findIndex(row=>row[0]===area);
  const side=k=>['row-river','loop-steps','loop-strand','loop-quay','lot-pier','noon-roof','thursday-pier','dawn-bridge','santabarbara'].includes(k);
  const names=new Set([...corners.map(v=>v[0]),'outside','yard','neighborhood','lot-market','lot-pier','garden','briarwood','oakhurst',
    'edmonton','santabarbara','california','escondido','carolina','elsewhen','neighbor-yard','neighbor-screening','thursday-pier','campus-courtyard',
    'loop-wye','flat-court0','flat-court1','flat-court2','flat-court3','lift-yard','reach-square','reach-orchard','reach-summit','reach-isle','dawn-porch','dawn-wood','dawn-bridge','dawn-reed','dawn-hill','dawn-orchard']);
  const supports=area=>names.has(area);
  return {corners,at,side,supports};
})();
