/* Reading a story marker must be free of side effects. Use the saved facts,
   never start a puzzle to discover where in it the player got to. */
'use strict';
window.FarmBowlStories=(()=>{
  const size=x=>Object.keys(x||{}).length;
  const count=x=>Array.isArray(x)?x.length:0;
  const card=(what,hint,action,route,finished=false)=>({what,hint,action,route,finished:!!finished});
  const year=(c,n)=>c&&({...c,hint:'This part happens with Luna at '+n+'. '+c.hint,action:'Find the diner',route:'years'});
  const stand=(area,key)=>()=>{FarmGame.visitPlace(area);FarmGame.walkTo({kind:'look',id:key});};
  function install(register){
    // The first box to open is always a real destination. Hand off all
    // choices involving a time change, travel or a recipe to that story.
    const add=(key,id,icon,name,title,place,district,read)=>register({key,id,icon,name,title,place,district,read});
    add('seventhTable','booth','mug','A chipped mug','The corner by the outlet','IHOP','street',(s,{family,role,age})=>{
      if(!family||role!=='jason')return;
      const q=s.active,l=s.album?.[0];if(!q&&!l)return;
      const hint={arrive:'Sit with Ramya at the outlet.',choose:'Choose what to work on together.',
        read:'Read the page once before moving a word.',edit:'The first version is still there if you need it.',
        phone:'Listen for the phone. Both hands are occupied.',more:'The waitress is coming back with the pot.',
        reply:'Leave a reply before you fold the page.',closed:'Fold the paper round the receipt.',
        lane:'Pick up the walk home. You can keep walking after the turn.',home:'Go upstairs with the folded page.'};
      const c=card(q?'The charging cable is still looped around the chair.':l.read?'The morning page is tucked in with the check.':'Someone has left the last page in the kitchen.',
        q?hint[q.phase]||'Pick up the page by the outlet.':'Choose the next morning to read it at home.',
        'See the booth','corner-booth',!q&&l.read);
      return age===3?c:year(c,3);
    });
    add('duetHours','mornings','tin','A red tin','Two Mornings','The kitchen','hours',(s,{family,age})=>{
      if(!family||!s.started)return;
      const who=s.focus==='mei'?'Mei':'Ramya',other=who==='Mei'?'Ramya':'Mei';
      const done=s.mei?.done&&s.ramya?.done,latest=s[s.focus]||{};
      const c=card(done?'Both evenings are in the tin.':latest.done?who+'’s side of the week is over.':who+' left a cup by the kettle.',
        done?'Play back the reel from either side.':'Walk as '+(latest.done?other:who)+'. The invitation remembers the next errand.',
        'Go to the tin','two-mornings',done);
      return age===3?c:year(c,3);
    });
    add('familySupper','supper','plate','A folded napkin','The blue plate','The kitchen','lane',(s,{family,age,today})=>{
      if(!family)return;
      const task=s.now?.stage;
      const resume={stove:'Finish cooking while the pan is still warm.',chairs:'Decide who sits beside whom.',
        pass:'Pass the plate around.',talk:'Stay for the conversation.',clear:'Clear the last dishes.'};
      const morning=s.until&&s.until!==today;
      if(!task&&!s.count&&!s.pack)return;
      const c=card(task?'We left partway through dinner.':s.pack?'There’s a portion folded up to go.':
        morning?'The napkin is dated yesterday.':'Dinner is in the recipe book.',
        resume[task]||(morning?'Open the napkin under the plate.':s.pack?'Take that portion to someone in town.':
          s.until?'Try the folded napkin on a different day.':'Look under the kitchen counter.'),
        'Find the plate','blue-plate',!task&&!s.until&&!s.pack&&s.hatch);
      return age===3?c:s.now?year(c,3):card('The blue plate is still here.','Open the old recipe notebook.','Look at the cards','blue-plate',c.finished);
    });
    add('fourLights','lights','train','A window ticket','Four lights','The station','station',(s,{family})=>{
      if(!family)return;
      const n=size(s.faces);
      return card(s.sent?'A little book has gone back down the stairs.':s.edition?'The folds hold. The book stands up by itself.':
        n+' of the four windows have a picture.',
        s.sent?'Look for the other copy when Luna is three.':s.edition?'Open the copy and see who it can travel to.':
        n===4&&s.views?.length?'Fold the book along the windows.':!s.views?.length?'Take a window seat. Keep a little of the view.':'Choose another window and visit that hour.',
        'Take the train','four-lights',s.openedDownstairs);
    });
    add('homeSong','song','record','A record sleeve','After the Oh','Beside the washer','lane',s=>{
      const n=[s.air,s.young,s.school,s.bass,s.record].filter(Boolean).length;
      return card(n===0?'The washer is almost at the end of a spin.':s.record?'The last take has a place on the shelf.':
        'There are '+n+' pencil marks on the kitchen table.',
        !s.air?'Listen to the last spin. Catch the four knocks.':s.record?'Try the record shelf or play another arrangement.':
        !s.young?'Hear what Luna adds at five.':!s.school?'Visit the classroom at eight.':!s.bass?'Find the second part at fifteen.':'Make a record with both parts.',
        'Listen again','home-song',s.record);
    });
    add(['paws','paws-film'],'paws','cat','A velvet paw','The long way round','Solomon’s box','lane',(first,{family,age,get})=>{
      if(!family)return;
      const older=age===28,q=older?get('paws-film',{}):first;
      if(!q?.spot&&!q?.started)return;
      const count=size(q.marks);
      return card(count+' of the four familiar hands have a paw print.',
        q.ending!=null?'Watch the part he kept.':count>=4?'Find the light on the highest shelf. Trail can take you to the eaves.':
        'Open Trail. Pick a missing hand and follow the gold paw.',
        older?'Play the spare footage':'Walk as Solomon','paws',q.ending!=null);
    });
    add('longReceiver','cord','phone','A red string','The Long Receiver','The little phone','lane',(s,{family,age})=>{
      if(!family||!s.started)return;
      const n=count(s.marks);
      return card(s.answered?'The other end picked up.':s.paired?'The double stair has two sets of footsteps.':
        s.dialed?'A second walker has appeared.':n+' of four keys have rung.',
        s.answered?(age===28?'Find the window across the hall.':'Follow the cord again when Luna is twenty-eight.'):
        s.paired?'Answer the ringing phone across the hall.':s.dialed?'Keep one walker on a mark. Look for its partner across the water.':
        n===4?'Try the number from the toy on the dial.':'Open the map on the handset. Visit another key.',
        'Lift the handset','long-receiver',s.answered&&(age!==28||s.later));
    });
    add('familySwap','swap','tin','A little basket','Family swap meet','At home','lane',(s,{family})=>{
      if(family&&window.FarmSwap&&s.started&&!s.end)return card('You left a basket in the hall.',
        'Find the other half of the trade.','Open the basket','swap');
    });
    add('dawnwatch','dawn','glass','Brass glasses','Dawn Chorus','Luna’s field book','morning-path',s=>{
      if(!window.FarmDawn||!s.started)return;
      const what=s.chorus?'All fourteen voices.':s.reunion?'The family is together again.':s.marked?'There’s a mark in the book.':
        s.track?'The tracks continue on the next page.':s.sun?'The sun is up.':s.answered?'Something answered.':
        s.prints?.comma?'The first print looks like punctuation.':'A white notch in the morning light.';
      return card(what,s.reunion?'Listen for the other voices.':'Find the last print in Luna’s field book.','Open the field book','dawn-field',s.reunion);
    });
    add('papertrain','rail','train','A card engine','One finger taller','The school cloakroom','schoolhouse',(s,{family})=>{
      if(!family||!s.current)return;
      const n=Object.keys(s.parcels||{}).filter(k=>k!=='blank').length;
      const m=window.FarmPaperTrack?.byId?.[s.current],done=s.ran?.[s.current];
      return card((m?.name||'The paper railway')+(done?' · the train made it through.':' · the last rails are still laid out.'),
        n===8?'The extra ticket is back at the station.':done?'Try another run from the timetable.':'Open the last route. Look ahead for gaps before sending the train.',
        'Back to the rails','papertrain',n===8);
    });
    add('spool','spool','disk','A tiny disk','The letter bird','Computer room and bindery','schoolhouse',s=>{
      const n=count(s.sent),coil=s.rig?.coil;
      const what=n>1?'The carriage made the return trip.':n?'One disk has gone along the wire.':coil?'The nail picks up a paper clip.':
        s.rig?.frame?'A frame for the letter bird.':s.bug?'A very good mistake, kept on purpose.':'Pip left the computer on the desk.';
      return card(what,n>1?'Follow the second piece of string twelve years on.':n?'Look in the letter tray on the next school morning.':
        coil?'Pack a disk and get it from postbox 0 to 5.':s.rig?.frame?'Wind the wire round the nail.':'Try a program, then carry a disk to the letter bird in the bindery.',
        n?'Check the tray':s.rig?.frame?'Find the carriage':'Open Spool',n?'spool-tray':s.rig?.frame?'spool-bird':'spool',s.coda);
    });
    add('reach','reach','boat','A model pier','Reach','Under the long table','reach',s=>{
      const n=count(s.homes),project=Object.keys(s.work||{}).find(k=>s.work[k]&&!s.homes?.includes(k));
      const workshop=({dock:'ferry works',loft:'sail loft',press:'little press',tram:'railway',song:'bandstand'})[project];
      return card(n+' of five workshops open on the pier.',workshop?'The '+workshop+' can be built. Find it on the town plan.':
        n===5?'Climb to the observatory. Look down at the town.':'Choose a closed workshop on the plan. The children pencilled in what they need.',
        'Unfold the pier','reach-guide',s.festival);
    });
    add('loomRoom','loom','thread','A cloth offcut','Optimal','Mei’s workshop','schoolhouse',s=>{
      const n=size(s.orders);
      return card(s.job?'Mei left a piece on the beam.':s.order!=null?'A client has a place in the order book.':n+' of four orders filled.',
        s.job?'Pick up the unfinished piece before putting up a new warp.':s.order!=null?'Take the design from the sketchbook to the loom.':
        n===4?'Open the samples together.':'See who is waiting in the order book.',
        'Go to the loom','optimal',!s.job&&n===4);
    });
    add('desk','company','pencil','A short pencil','The two desks','The laptop','lane',s=>{
      if(!s.used&&!s.job&&!s.night&&!size(s.projects)&&!(s.week>1))return;
      const shift=s.night&&!s.night.service;
      return card(s.freeMorning?'There’s nothing on the morning calendar.':shift?'The depot is still trying out the dispatch routes.':
        'Week '+(s.week||1)+' · '+(s.used||0)+' mornings spent on projects.',
        s.freeMorning?'Take a look at the two desks.':shift?'Finish a dispatch test before the week turns over.':
        s.job?'Check how many mornings are left after the contract.':'Try a project with a customer, then close the week.',
        shift?'Check the depot':'Open the ledger',shift?'night-dispatch':'company',s.freeMorning&&!shift);
    });
    add('desk','drawer','key','A brass key','The fifth chair','The laptop','lane',s=>{
      const q=s.drawer;if(!size(q))return;
      return card(q.installed?'The build made it to the phone.':q.merged?'There’s a new build.':q.pr?'The change is out for review.':'Somebody noticed a chair was missing.',
        q.installed?'Look at the other papers in the bottom drawer.':q.merged?'Try the build on the phone.':
        q.pr?'Look for the reviewer’s reply. Compare the week in the ledger.':'Check the ruler in the bottom drawer.',
        'Open the drawer',q.installed?'old-mail':'ruler',q.installed&&q.published&&q.aligned);
    });
    add('stationRow','station','ticket','A bus transfer','The last bus','Station Row','station',s=>{
      const n=FarmRow.keys.filter(k=>s[k]?.piece).length,g=count(s.night?.guests);
      if(!size(s.night)&&!FarmRow.keys.some(k=>size(s[k])))return;
      return card(n+' of seven windows lit. '+g+' passengers have taken a seat.',
        n>g?'Ride the loop to hear who gets on.':n===7?'Take the long way round again.':'Choose a dark window to see who still needs a hand.',
        'Find the last bus','last-bus',g===7&&s.night?.ride);
    });
    add('greenLine','tram','bell','A tram bell','Green Line','Glass Market','green',s=>{
      const touched=FarmLoop.keys.filter(k=>size(s[k])),waiting=touched.find(k=>!s[k].piece);
      const n=touched.filter(k=>s[k].piece).length;
      if(!touched.length)return;
      return card(n+' of twelve neighbors have left a mark.',waiting?'Check when '+FarmLoop.name(waiting)+' is next at work.':
        'Try someone on the other side of the loop. Their hours are on the card.',waiting?'Find '+FarmLoop.name(waiting):'See the neighbors',
        waiting?()=>FarmLoop.route(waiting):'green-people',n===12);
    });
    add('westArcade','noon','clock','An invitation','Five to twelve','West Arcade','arcade',s=>{
      const q=s.walk,wait=FarmNoon.keys.find(k=>size(s[k])&&!s[k].done);
      if(q?.active)return card('There are '+Math.max(0,5-count(q.queue))+' minutes of the walk left.',
        'Choose Continue to keep your errands in their current order.','Find Tadeg','noon-walk');
      if(wait)return card('You were helping '+FarmNoon.name(wait)+'.','Check the desk card for the next opening.',
        'Check the hours',()=>FarmNoon.find(wait));
      return card(count(q?.pictures)+' lunch photographs.','Choose the walk for another invitation, or look around the arcade.',
        'Go to office hours','noon-people',FarmNoon.keys.every(k=>s[k]?.done));
    });
    add('everyThursday','thursday','plate','A place setting','See you Thursday','The dining car','riverside',(s,{age,family})=>{
      const marks=size(s.marks),aboard=count(s.aboard);
      if(!marks&&!aboard&&!s.meal&&!s.move&&!s.cuts?.length&&!s.calls?.length)return;
      if(family&&(aboard||s.meal||s.calls?.length))return card(s.meal?'There’s an eighth place at the table.':aboard?'The windows are lit. '+aboard+' of seven aboard.':'There’s an old phone book open by the table.',
        s.meal?'Look again at where everyone sits.':aboard?'Follow the yellow lamps.':'Ask where to pick them up.',
        (age!==28?'Visit Luna at 28 · ':'')+(s.meal?'Find the table':aboard?'Take the wheel':'Finish the calls'),()=>{
          FarmThursday.travel(28);if(s.meal)FarmThursday.supper();else if(aboard)FarmThursdayRiver.sail();else FarmThursdayEnd.phone();
        },s.meal);
      if(s.move)return card('A bench is wedged in a corner.','Breezy has the other end.',age===3?'Give her a hand':'Visit Luna at 3 · Help Breezy',()=>{FarmThursday.travel(3);FarmThursday.work('breezy');});
      if(s.cuts?.length&&family)return card('There’s a little bit of film left.','Avery left the camera in the dining car.',age===15?'Pick up the camera':'Visit Luna at 15 · Take the camera',()=>{FarmThursday.travel(15);FarmThursday.work('avery');});
      return card(s.meal?'There’s an eighth place at the table.':aboard?'Luna is out on the water at twenty-eight. '+aboard+' of seven aboard.':
        marks+' people have left marks on the invitation.',
        s.meal?'Look again at where everyone sits.':aboard?'Keep going round the stops.':'Go back to the dining car to see whose place is empty.',
        s.meal?'Find the table':'Pick up the invitation','see-you-thursday',s.meal);
    });
    add('lightRide','ride','wheel','A bicycle lamp','The light in the spokes','Through the cutting','spokes',s=>{
      if(s.progress)return card('The bicycle stopped partway through a picture.','Choose the last ride on the invitation.','Find the bicycle','ride-invite');
      if(s.bell>0&&s.bell<4)return card('The bell is in a paper sack.',[
        '', 'Ask Ike at the last stop.','Go upstairs. Ask Clem for something quiet.','Try the bread oven before breakfast.'
      ][s.bell],'Find the visitors','ride-people');
      if(s.panes&&!s.mask)return card('There are two shadows on the glass.','Line up the registration marks on Campbell’s panes.','Back to the glass','ride-glass');
      if(s.wheel&&!s.trueDay)return card('The wheel wobbles on its stand.','Turn the spoke keys at Gage’s bench.','Find the wheel','ride-shed');
      return card(s.promise?'There’s a second seat on the bicycle.':count(s.runs)+' rides through the cutting.',
        'The invitation has the next evening marked. A missed night can leave a picture in the envelope.',
        'Read the invitation','ride-invite',s.runs?.length&&s.bell===4&&!s.promise);
    });
    add('quietForest','jing','book','A pear bookmark','Quiet Forest','Pear Tree Court','court',s=>{
      if(s.loan&&!s.returned){
        const i=s.loan.stop;
        return card(['A paperback wrapped in paper.','The book has left the bench.','A rubber band round the paperback.'][i],
          ['Leave the book on the bench by the school bus.','Try the hospital book cart.','Find the note inside the book in the reading room.'][i],
          ['Walk to the bench','Go to the lobby','Open the reading room'][i],[()=>FarmGame.streetAt('bus'),'call-hall','reading-room'][i]);
      }
      return card(s.returned?'The book came back.':s.met?'There was a little jingle on the stairs.':'A name on the door at Pear Tree Court.',
        s.met?'In the reading room, look for the small lending library.':'Try Jing’s door another day.',
        s.met?'Find the books':'Go to the landing',s.met?'reading-room':'jing-landing',s.returned);
    });
    add('markEvenings','pager','phone','A black pager','The second cup','Community hospital','court',(s,{age})=>{
      const sat=Object.values(s).some(q=>q.sat);
      return card(sat?'Two cup rings on the sleeve.':'There was a call for Mark.',
        age===28?'Look under the turntable.':'Check the pager. It lists visits you can make even if the hour has passed.',
        'Find the pager','on-call',sat);
    });
    add('briar','prints','photo','Glass negatives','A hundred years of light','Briarwood Farm','waxhaw',s=>{
      const n=count(s.plates),missing=FarmBriar.rolls.find(q=>!s.plates?.includes(q.key));
      return card(n+' of six negatives ready for the enlarger.',s.sitting?'The portrait is in the kitchen.':
        missing?missing.place+' · '+missing.task:'Line up all six pieces of glass at the kitchen enlarger.',
        'Take the field map','briar-map',s.sitting);
    });
    add('coast','coast','key','A car key','Four Hours to Breakfast','California','drive',s=>{
      const t=s.practice||s.trips?.at(-1);if(!t)return;
      const next=['the blue phone','the orange stand','the first train','the window table','the library','the last wash','the ridge','the apartment'][t.leg];
      const parked=t.mode==='parked',home=t.mode==='home';
      return card('Weekend '+(t.week+1)+(home?' · the key is back on its hook.':parked?' · parked by '+next+'.':' · driving toward '+next+'.'),
        home?'Look in the glove box or choose another weekend.':parked?'Step out of the car or keep driving.':'Take the wheel or ask to ride along.',
        'Find the car','coast-drive',home&&s.trips.length===4);
    });
    add('campus','coastclass','pencil','A chalk stub','Writing by the sea','Santa Barbara','sea',s=>{
      if(!(s.layers||s.taught||s.lesson||s.samples||s.discussion||s.bridge))return;
      const n=s.layers||0;
      return card(n+' of three versions of a syllabus uncovered.',n<3?'There’s paper under the classroom floor. Try the brush.':
        !s.taught?'Look back at the lectern after the dig.':!s.discussion?'Check shells at the four ledges, then bring the results to the meeting.':'Try the office windows.',
        n<3?'Take the brush':!s.taught?'At the lectern':'Open the notebook',
        n<3?stand('campus-dig','brush'):!s.taught?stand('campus-class','plan'):'campus-notebook',s.bridge);
    });
    add('campus','snow','glass','A blue lens','The winter term','Edmonton','north',s=>{
      if(!(s.bent||s.straight||s.glance||s.equal||s.heavy||s.stars||s.marginDay))return;
      const n=count(s.stars);
      return card(n?n+' of three pairs of photographs lined up.':s.equal?'Two tracks on the air table.':'A path through the snow.',
        s.equal&&!s.heavy?'Try a heavier target with the same offset.':!s.bent||!s.straight?'Draw the shortcut across the snow under both conditions.':
        n<3?'Compare two views through the telescope.':'Try the windows in the library.',
        'Open the notebook','campus-notebook',s.bridge&&n===3);
    });
    add('paperExchange','bell','bell','A brass bell','The paper exchange','Lower Manhattan','city',(s,{get})=>{
      const rang=get('elsewhere',{}).rang;
      return card(s.print?'A print is drying.':s.current?'A negative has been chosen.':rang?'The camera kept running after the bell.':
        count(s.stamped)+' paper orders stamped.',s.print?'Carry the picture out on the ferry.':s.current?'Try the bath in the darkroom.':
        rang?'Look through the three negatives.':'A paper visitor pass will take you to the bell.',
        s.print?'To the ferry':s.current||rang?'To the darkroom':'To the balcony',
        s.print?'exchange-ferry':s.current||rang?'exchange-darkroom':stand('exchange-balcony','ring'),s.inscription);
    });
    add('bookbindery','binding','thread','A sewing needle','The Bookbindery','Black Kite Quay','binding',s=>{
      const q=s.draft&&window.FarmBinderyEditions?.progress(s);
      return card(q?'An unfinished edition on the bench.':count(s.books)+' books on the shelf.',
        q?.tip||'Check the day board for a letter from a reader or a favor for the neighbors.',q?.action||'Read the day board',
        q?'bindery-order':'bindery-guide',!q&&s.poem?.done&&s.theatre?.done);
    });
    add('books','bottle','boat','A bottle cork','Bottle Post','The ferry works','reach',s=>{
      const l=s.fold?.paths?.post;if(!size(l))return;
      const q=FarmBottlePost.summary();
      return card(q.islands+' of twelve islands on the chart.',!q.taught?'Draw a crossing with Nellie and Moss in the chart workshop.':
        !q.returned?'Visit the post office with Luna at twenty-eight.':'Take another bundle to the islands.',
        'Open the chart','bottle-post',q.returned&&q.islands===12);
    });
    add('timeRead','letters','letter','A folded letter','On Time','By the ocean','sea',s=>{
      const n=count(s);if(n)return card(n+' of five letters read.','The notes in the margins lead to other pages.','Open the letters','on-time',n===5);
    });
    add('oneRoom','lamp','lamp','A blue corner','One room','The old shelf','photos',s=>{
      if(!s.free&&!s.book&&!s.cut&&!s.folds)return;
      return card(s.book?'The folded book fits between two others.':s.cut?'There’s a slit down the middle.':'A crease across one sheet.',
        s.book?'Hold it up to the light.':'Follow the folds and close the cover.','Unfold it','one-room',s.lamp);
    });
    add('christmas','winter','star','A glass star','The December line','The Green Line','snow',(s,{time})=>{
      const year=time.month===0&&time.day<=3?time.year-1:time.year;
      const q=s[year]||Object.values(s).at(-1);if(!q)return;
      const n=size(q.sent),windows=size(q.windows);
      return card(windows?windows+' small pictures on the glass.':n+' of twelve tags delivered.',
        q.sky?'Try Christmas morning at the breakfast table.':n<12?'Follow an unopened date on the December calendar.':'The last tram leaves on Christmas Eve at 11:59.',
        'Look at December','winter-fair',q.later);
    });
    add('paperWalks','walk','star','A paper star','A walk for you','Places I remember','atlas',(s,{get})=>{
      if(!window.FarmFootsteps)return;
      const w=s.walks?.find(a=>a.id===s.active),pages=get('atlasPages',[]);
      if(!w)return;
      const visible=w.pins.filter(p=>pages.some(q=>q.id===p.page&&!q.stored&&(q.revision||0)===p.revision));
      const n=visible.filter(p=>p.at).length,done=n&&n===visible.length;
      return card(n+' of '+visible.length+' rubbings on the open map.',done?'Unfold the drawing. There’s room for a reply.':
        visible.length?'Follow the next paper star.':'Review the stops on your map. A page might have changed.',
        'Find the folded map','footsteps',done&&w.reply);
    });
    add('lowerRiver','river','tin','A clay tablet','The Lower River','Beyond We the Nameless','river',s=>{
      if(!window.FarmRiverCity||!s.trace)return;
      return card(count(s.records)+' terms in the city records.',s.final?.note?'Return to the people who read the last page.':
        'Check the record of this term before you choose another.','Return to the river','river-arrive',s.final?.note);
    });
    add('signalHill','hill','lamp','A signal light','The Hill That Calls Back','Across the valley',null,s=>{
      if(!window.FarmHillScript)return;
      return card('The message has reached age '+(1+(s.age||0))+' of seven.',s.final?.note?'Read what came back.':
        'Look for the next way to carry the message.','Return to the hill','hill-arrive',s.final?.note);
    });
  }
  return {install};
})();
