/* In priority order. The first option is the agent's prediction, never an
   answer. Keep IDs stable across releases. Use a new ID if meaning changes. */
'use strict';
// Original wording is needed to read the choices stored on earlier phones.
window.FarmAdminPreviousQuestions=[
  {"id":"what-alert","area":"What?","q":"When you tap a message alert, where should you land?","options":["The exact message in its chat","The first unread message in that chat","Keep opening the chat list"]},
  {"id":"update-details","area":"Updates","q":"What would you like to know before installing an update?","options":["What changed since my version","Just the latest changes","Keep versions and status"]},
  {"id":"phone-find","area":"Phone","q":"How should you find one app among all those icons?","options":["Add a search button","Group apps by job","Keep scrolling and stars"]},
  {"id":"settings-home","area":"Settings","q":"What should the top gear and the phone’s System app open?","options":["One shared settings screen","Quick switches plus All settings","Keep the two menus"]},
  {"id":"follow-live","area":"Follow","q":"If Luna goes offline while you follow her, what should happen?","options":["Label her offline and follow her game character","Pause until she returns","Keep following with the same label"]},
  {"id":"grug-voice","area":"Grug","q":"How should Cloudflare lessons sound with Grug on?","options":["Use simple words and normal grammar","Keep lines like “Grug want faster game”","Let me switch voices in the lessons"]},
  {"id":"trip-plans","area":"Travel","q":"How should your next real trip get into Ancestral?","options":["Let me pick flights from my calendar","Let me enter dates and stops","Keep building each trip into a release"]},
  {"id":"backup","area":"Saves","q":"How should you move your game and family records to a new phone?","options":["One backup with both","A checklist for both files","Keep the separate backup menus"]},
  {"id":"what-send","area":"What?","q":"If the signal drops when you send a message, what should happen?","options":["Queue it and let me cancel","Ask me before retrying","Keep manual retries"]},
  {"id":"local-time","area":"Clock","q":"When you land in Seoul, which time should you see?","options":["Show Seoul and home time","Switch to Seoul time","Keep the shared home clock"]},
  {"id":"find-apps","area":"Map","q":"What should a map search for Telepathy or Stroke do?","options":["Guide me all the way to the booth or desk","Show the building","Keep searches focused on places"]},
  {"id":"zoo-voice","area":"San Diego Zoo","q":"What should Listen read after an animal does a trick?","options":["The line on screen","The whole scene","Keep repeating the first greeting"]},
  {"id":"tubes-default","area":"Tubes","q":"If you have the latest 16-bit video, what should a tap play?","options":["Play the 16-bit cut","Remember my choice for each song","Keep asking me each time"]},
  {"id":"media-resume","area":"Videos","q":"After closing a video halfway, what should the next tap do?","options":["Resume with a Start over button","Ask where to start","Keep starting over"]},
  {"id":"what-search","area":"What?","q":"What should Search chats look through?","options":["All messages and chat names","One open chat at a time","Keep names and previews"]},
  {"id":"save-spots","area":"Space Time","q":"How many places and times should Save @ remember?","options":["Let me name several bookmarks","Keep my last five jumps","Keep one @"]},
  {"id":"grug-label","area":"Settings","q":"What should the plain-language switch say?","options":["Grug · Talk simple","Use simple words","Keep Grug and its current descriptions"]},
  {"id":"ride-pins","area":"Cars","q":"Which destinations should Cars show first?","options":["My pinned places and recent stops","The nearest destinations","Airport first, then the alphabetical list"]},
  {"id":"zoo-languages","area":"Zoo","q":"How should Luna hear animal names at the zoo?","options":["Say each name in English and Mandarin","Let her switch languages with a tap","Keep the English voice"]},
  {"id":"updates-name","area":"Updates","q":"What should the update button say across the game?","options":["Update All everywhere","Updates everywhere","Keep the two labels by edition"]},
  {"id":"face-chat","area":"Faces","q":"What should a linked friend’s profile let you do?","options":["Open their What? chat","Choose how to contact them","Keep messaging in other apps"]},
  {"id":"what-photos","area":"What?","q":"How should you send six photos at once?","options":["Pick once and send an album","Pick once and send six messages","Keep picking one at a time"]},
  {"id":"what-mute","area":"What?","q":"How should you quiet one busy chat?","options":["Mute for an hour, a day or longer","Allow mentions only","Keep one switch for all chats"]},
  {"id":"drafts","area":"SMS","q":"If you leave SMS mid-sentence, what should stay?","options":["A private draft per conversation","Ask before dropping the draft","Keep drafts for this visit only"]},
  {"id":"creator-queue","area":"Creator","q":"While one video saves, what should tapping another download do?","options":["Queue the next video","Offer to switch downloads","Keep the button disabled"]},
  {"id":"future-letter","area":"Luna","q":"What could you tuck inside a letter for grown-up Luna?","options":["A voice recording and a picture","A song from the game","Keep letters text only"]},
  {"id":"stay-dates","area":"Wilmington","q":"How should a stay at Susie and Mark’s end?","options":["Let me pick a checkout date","When we leave Wilmington","Keep renewing the 36-hour stay on visits"]},
  {"id":"which-world","area":"Inboxes","q":"How should a new player learn what New World and Old World mean?","options":["Add “Ancestral” and “All messages” below them","Rename the tabs to say what they show","Keep just the two world names"]},
  {"id":"contacts-search","area":"Contacts","q":"When you search for a name, which contacts should appear?","options":["All tabs with labels","Show a count on each tab","Keep this tab and a hint"]},
  {"id":"jarrod-talk","area":"Jarrod","q":"What should tapping Jarrod at home do?","options":["Offer a chat, music, or Six Feet Apart","Resume my latest story save","Open Six Feet Apart directly"]},
  {"id":"controls-size","area":"Controls","q":"How should the D-pad and action buttons fit your thumbs?","options":["Let me resize both sides","Offer small, regular and large","Keep automatic sizing"]},
  {"id":"keep-route","area":"Directions","q":"If you take a car partway to a marked destination, what should the arrow do?","options":["Keep guiding me from the drop-off","Ask whether to keep the route","Clear it after every ride"]},
  {"id":"phone-groups","area":"Phone","q":"How would you organize apps after the five pinned slots fill up?","options":["Drag icons into folders","Add a second row of pins","Keep five pins and stars"]},
  {"id":"update-progress","area":"Updates","q":"While Android downloads an update, what should you see in Updates?","options":["Percent and MB left","A progress bar","Keep the status sentence"]},
  {"id":"music-all","area":"Music","q":"What belongs in All before you search?","options":["Songs and the game soundtrack","Add a separate tab for game music","Keep songs only"]},
  {"id":"quest-recap","area":"Six Feet Apart","q":"What should you get when you load a save after a week away?","options":["A short recap and my next goal","The last few lines of dialogue","Just put me back in the game"]},
  {"id":"find-eras","area":"Space Time","q":"How should you find the old Wrightsville Beach outings?","options":["Offer a jump to a time when everyone is there","Show the right days and hours on the map","Leave them for me to stumble on"]},
  {"id":"what-speed","area":"What?","q":"How should long voice notes play?","options":["Offer normal, 1.5× and 2× speed","Give me a skip-silence switch","Keep normal speed and seeking"]},
  {"id":"reset-words","area":"Mini games","q":"What should a button that throws away a round say?","options":["Start over, then ask me first","Start over, with one tap to undo","Keep each game’s Reset or Restart wording"]},
  {"id":"faces-order","area":"Faces","q":"How should you keep favorite people easy to find?","options":["Pin them below the family row","Add a Recent strip","Keep the set page order"]},
  {"id":"tool-hint","area":"Tools","q":"What should happen when you tap a tree with the wrong tool?","options":["Select the axe, then wait for a tap","Offer an axe button","Keep the text hint"]},
  {"id":"lab-date","area":"Santa Barbara","q":"When the old lab is locked, how much of a clue should the door give you?","options":["Offer a trip to a Wednesday lab meeting","Show the years the lab was open","Keep the notice as the clue"]},
  {"id":"fish-speed","area":"Fishing","q":"What should make one fish harder to reel in than another?","options":["Its species and how it moves","A difficulty setting","Keep using the length of its name"]},
  {"id":"nature-finds","area":"Nature","q":"Where should you see which fish, trees and rocks you’ve found?","options":["Mark them in Nature by town","Add a collection page to Nature","Keep Backpack field notes"]},
  {"id":"movie-night","area":"Wilmington","q":"What else should Susie’s backyard cinema play?","options":["A video from Creator or my phone","A slideshow of in-game photos","Keep The Travelling Hat as the only show"]},
  {"id":"shortcuts","area":"Navigation","q":"How should the back arrow tell you where it goes?","options":["Show the destination beside it","Name it only on a long press","Keep the arrow alone"]},
  {"id":"dance-practice","area":"Tilt arcade","q":"How should you practice a tough stretch of Neon Tides?","options":["Loop a section at half speed","Slow down the whole song","Keep full-speed runs"]},
  {"id":"fight-hints","area":"Six Feet Apart","q":"After the same boss beats you twice, what would help?","options":["Explain the attack that beat me","Offer a practice round","Keep the current retry choices"]},
  {"id":"airport-return","area":"Flights","q":"What should a used ticket let you do?","options":["Book the return trip in one tap","Fly the same route again from its starting city","Just browse the old stubs"]},
  {"id":"secret-doors","area":"Exploration","q":"How should the map handle secret trips hidden in postcards and tickets?","options":["Mark the ones I’ve discovered","Show a question mark near every hidden route","Keep the clues on the ground"]}
];

// The two readings ask for the same decision. Keep the choices in one place
// so changing the reading level never changes what an answer means.
window.FarmAdminQuestions=[
  {
    id:'phone-lost-app',area:'Phone',
    grug:'You put Music in a folder and forgot which one. How do you find it?',
    q:'Which shortcut should locate an app across every folder on the in-game phone?',
    why:'Search takes some typing. A list lets you look through every app at once.',
    options:['Type its name in a search box','Open an A–Z list of all apps','Look through my folders']
  },
  {
    id:'what-lock-screen',area:'What?',
    grug:'Your real phone is locked. What should a new What? message show?',
    q:'How much of an incoming What? message should appear on your device’s lock screen?',
    why:'Someone next to you might see the alert, too.',
    options:['Just the sender’s name','The name and a few words','Only “New message”']
  },
  {
    id:'car-short-list',area:'Cars',
    grug:'When you call a car in the game, which places should come first?',
    q:'How should Cars sort destinations before you type a place name?',
    why:'The first few stops fit on screen without scrolling.',
    options:['My saved places, then recent stops','The closest places first','The airport, then A–Z']
  },
  {
    id:'voice-playback',area:'What?',
    grug:'A friend sends a ten-minute voice note. How would you listen faster?',
    q:'Which playback control would you use for long voice messages?',
    why:'Speeding up speech and cutting out pauses sound different.',
    options:['Choose 1×, 1.5× or 2× speed','Skip long silences','I’d use the slider I have now']
  },
  {
    id:'calendar-overlap',area:'Travel',
    grug:'Your calendar shows the same flight twice. What should you see?',
    q:'How should the flight picker handle two calendar entries with the same flight number, date and route?',
    why:'You might have a family calendar entry and a ticket for the same flight.',
    options:['Show one flight and let me see both entries','Show both with a “Possible copy” tag','List both as usual']
  },
  {
    id:'phone-last-view',area:'Phone',
    grug:'You put the game phone away to walk. Where should it open next time?',
    q:'Which screen should the in-game phone restore after you return to the world?',
    why:'Opening the same app is handy on a walk, but it adds a tap to reach other apps.',
    options:['The app I left open','My last page of icons','The first page of icons']
  },
  {
    id:'follow-back-online',area:'Follow',
    grug:'You’re following Luna’s character. Luna comes back online. What now?',
    q:'When a friend reconnects, how should Follow switch from their offline character to their live position?',
    why:'Luna might be across town when she comes back.',
    options:['Ask before taking me to her','Take me straight to her','Stay here and stop following']
  },
  {
    id:'zoo-replay',area:'San Diego Zoo',
    grug:'Luna wants the elephant to do that trick again. What should she tap?',
    q:'How should a child replay the last animal trick without starting the visit over?',
    why:'A child who can’t read yet needs a target she can spot.',
    options:['The elephant itself','A big round arrow','The same trick in the menu']
  },
  {
    id:'what-late-send',area:'What?',
    grug:'“Meet me here” is still waiting to send an hour later. What now?',
    q:'If a What? message has waited offline for over an hour, what should happen when the connection returns?',
    why:'The plan may have changed while your phone had no signal.',
    options:['Ask if I still want to send it','Send it as soon as I’m online','Put it back in the typing box']
  },
  {
    id:'bookmark-preview',area:'Space Time',
    grug:'You saved two trips called “The beach.” How do you tell them apart?',
    q:'What should distinguish two Space Time bookmarks with the same title?',
    why:'A name alone can send you to the wrong summer.',
    options:['A little picture and the date','The town and the full date','Ask me to pick a different name']
  },
  {
    id:'jarrod-visit',area:'Wilmington',
    grug:'You stop by Jarrod’s house and tap him. What should he do first?',
    q:'How should visiting Jarrod at home connect to the Six Feet Apart quest?',
    why:'You might just want to hang out without starting a quest.',
    options:['Offer a chat, music or the quest','Say hello, with a button for the quest','Open the quest right away']
  },
  {
    id:'story-return',area:'Six Feet Apart',
    grug:'You haven’t played in a week. What would help you pick up the story?',
    q:'What context should appear when you resume a Six Feet Apart save after seven days away?',
    why:'A reminder can help you remember whom you were trying to find.',
    options:['Two lines about what happened and where to go','The last few things people said','Just put me back where I was']
  },
  {
    id:'boss-retry-tip',area:'Six Feet Apart',
    grug:'The same boss beats you twice. What would help on your third try?',
    q:'Which optional aid should appear after two consecutive losses to the same boss?',
    why:'A clue can save time, but it can also give away the trick.',
    options:['A hint button for the move that got me','A practice round','Just let me try again']
  },
  {
    id:'arcade-slow-section',area:'Tilt arcade',
    grug:'One stretch of Neon Tides trips you up. How should you practice it?',
    q:'Which practice mode should the dance machine offer for a difficult sequence in Neon Tides?',
    why:'Replaying the whole song can mean waiting a minute for five hard seconds.',
    options:['Loop that bit at half speed','Play the whole song slower','Stick to full-speed runs']
  },
  {
    id:'arcade-restart',area:'Mini games',
    grug:'Your thumb slips and hits Start over. How do you save the round?',
    q:'Which safeguard should protect a mini game in progress from an accidental restart?',
    why:'A second tap slows down players who restart a lot.',
    options:['Ask before starting over','Show Undo for five seconds','Hold the button to start over']
  },
  {
    id:'tree-wrong-tool',area:'Tools',
    grug:'You tap a tree while holding a fishing rod. What should happen?',
    q:'How should the game handle an attempt to use the wrong tool on a tree?',
    why:'Switching tools for you saves taps but puts away the rod.',
    options:['Get the axe ready and wait for another tap','Offer a “Use axe” button','Tell me which tool I need']
  },
  {
    id:'water-empty',area:'Garden',
    grug:'You run out of water halfway down a row. What would help?',
    q:'What should the game offer when the watering can runs dry during planting?',
    why:'Finding water can take longer than watering the garden.',
    options:['Point to the closest place to fill up','Offer to walk me there','Just tell me the can is empty']
  },
  {
    id:'fish-learning',area:'Fishing',
    grug:'A fish keeps getting away. What clue do you want?',
    q:'How much should Fishing reveal about a species after a failed catch?',
    why:'The way a fish moves can help you catch the next one.',
    options:['Tell me how it moved and what to try','Show its name only','Keep it a mystery until I catch it']
  },
  {
    id:'nature-missing',area:'Nature',
    grug:'You found four of the five fish in town. What should the last spot show?',
    q:'How should the town checklist display a species you haven’t caught yet?',
    why:'A hint helps you finish the list but can spoil a surprise.',
    options:['A shadow and a hint about where to fish','Its name and a picture','Only a question mark']
  },
  {
    id:'nature-first-memory',area:'Nature',
    grug:'You catch your first trout. What should Nature keep about that day?',
    q:'Which detail should your Nature entry preserve about the first catch of a species?',
    why:'Later catches could be bigger, but you only get one first catch.',
    options:['A little picture of the spot and the date','Just the place and date','Keep only my biggest catch']
  },
  {
    id:'zoo-say-again',area:'San Diego Zoo',
    grug:'Luna wants to hear “xiàng” one more time. What should she tap?',
    q:'How should the zoo sign let Luna repeat just the Mandarin name after hearing both languages?',
    why:'She might want to practice one word a few times in a row.',
    options:['A speaker beside each name','One button that switches languages','Replay both names together']
  },
  {
    id:'backyard-show',area:'Wilmington',
    grug:'You’re at Susie’s backyard movie screen. What else should it play?',
    q:'Which additional source should be available at the backyard cinema alongside The Travelling Hat?',
    why:'This decides what you can put on for a family movie night in the game.',
    options:['A video from Creator','A video saved on my phone','A slide show of game pictures','Keep just The Travelling Hat']
  },
  {
    id:'beach-history',area:'Wrightsville Beach',
    grug:'The beach is empty. How should you find a day when everyone was there?',
    q:'How should Space Time reveal past group outings at Wrightsville Beach?',
    why:'Showing the exact day makes it easy to meet the group but takes away the hunt.',
    options:['Offer to take me to that day','Show me the dates and let me travel','Let me stumble on the outing']
  },
  {
    id:'old-map-ride',area:'Map',
    grug:'You found a hidden trip last week. What should tapping its map pin do?',
    q:'What action should a discovered secret route offer from its marker on the map?',
    why:'You may want to walk back to the ticket or go straight to the other end.',
    options:['Guide me back to the ticket or postcard','Offer to take the trip again','Show me the clue I found']
  },
  {
    id:'flight-stub',area:'Flights',
    grug:'You flew from Austin to Seoul. What should that old ticket help you do?',
    q:'Which shortcut should appear on a used in-game boarding pass?',
    why:'Flying home and repeating a favorite trip start in different cities.',
    options:['Set up the flight home','Fly the same way again from Austin','Just look at the old ticket']
  },
  {
    id:'clock-other-day',area:'Clock',
    grug:'It’s Monday in Seoul and Sunday at home. How should the clock show that?',
    q:'How should the travel clock flag a date difference between local time and home time?',
    why:'It’s easy to call on the wrong day when you only see the hour.',
    options:['Put the day beside both times','Add “Yesterday” or “Tomorrow” by home time','Show dates when I tap the clock']
  },
  {
    id:'missed-flight',area:'Travel',
    grug:'Your real flight has landed, but your character is still at the gate. What now?',
    q:'When you reopen the game after a selected calendar flight, how should your character catch up?',
    why:'You might want to play out the flight even after you’ve arrived.',
    options:['Offer to jump to the arrival gate','Put me at the arrival gate','Let me board and fly as usual']
  },
  {
    id:'route-wrong-turn',area:'Directions',
    grug:'You leave the route to visit a friend. What should the arrow do?',
    q:'How should walking directions respond when you enter a building along the way?',
    why:'An arrow can get in the way while you’re looking around inside.',
    options:['Hide inside and come back outside','Keep pointing me toward the exit','Ask if I’m done with the route']
  },
  {
    id:'translation-signs',area:'Pyongyang',
    grug:'You turn on Translate and read a street sign. What should you see?',
    q:'How should translated street signs display English alongside the original Korean?',
    why:'Keeping both helps you learn the words but takes up more space.',
    options:['Korean with English underneath','English, with Korean on a tap','English only']
  },
  {
    id:'letter-open',area:'Letters to Luna',
    grug:'You leave Luna a letter for later. When should it be ready to open?',
    q:'How should the writer choose when a future letter becomes available to Luna?',
    why:'A birthday is easy to pick, but some memories belong to a different day.',
    options:['Let me choose a birthday or any date','Use her 18th birthday for every letter','Let her open it whenever she wants']
  },
  {
    id:'letter-preview',area:'Letters to Luna',
    grug:'What should Luna see on the outside of a letter before she opens it?',
    q:'Which details should identify a future letter while its contents are still sealed?',
    why:'A photo might give away what you wanted to save for later.',
    options:['Who wrote it and when it opens','A title I write on the envelope too','A small copy of the picture too']
  },
  {
    id:'faces-favorites',area:'Faces',
    grug:'After the family row, who should be easiest to find in Faces?',
    q:'Which people should appear immediately below the fixed family row in Faces?',
    why:'The first few faces fit on the phone without changing pages.',
    options:['People I pin there','People I visited lately','Leave everyone in their usual spot']
  },
  {
    id:'contact-same-name',area:'Contacts',
    grug:'Two people are named Alex. How should you tell them apart in search?',
    q:'What should distinguish contacts with identical names in results from the same tab?',
    why:'You want to know which Alex you’re about to text.',
    options:['A picture and the last four phone digits','A nickname I can set','Their full phone numbers']
  },
  {
    id:'what-search-order',area:'What?',
    grug:'You search for “airport” and get 40 messages. Which should come first?',
    q:'How should What? order matching messages from multiple conversations?',
    why:'The newest message and the one from your favorite chat may be different.',
    options:['Newest messages first','Group them by chat','Messages from my open chat first']
  },
  {
    id:'what-album-fail',area:'What?',
    grug:'One of six pictures won’t upload. What should happen to the other five?',
    q:'How should What? handle a photo album when one upload fails?',
    why:'A missing picture might be the one that explains the rest.',
    options:['Hold the album and offer to retry that picture','Ask whether to send the five now','Send the five and flag the missing one for me']
  },
  {
    id:'what-mute-direct',area:'What?',
    grug:'You mute a group. Someone tags you by name. Should your real phone buzz?',
    q:'Should a direct mention override the mute timer for a What? group conversation?',
    why:'One message may need your attention even when the rest can wait.',
    options:['Stay quiet until the timer ends','Offer “Allow mentions” when I mute','Always alert me for a tag']
  },
  {
    id:'sms-return-draft',area:'SMS',
    grug:'You start a text and get a reply before you send it. What should you see?',
    q:'How should SMS restore a draft when a newer message has arrived in that conversation?',
    why:'The reply may have answered the question you were typing.',
    options:['Show the reply above my draft','Keep my draft folded up until I tap it','Open my draft where I left off']
  },
  {
    id:'update-order',area:'Update All',
    grug:'You’ve missed five updates. How should you catch up on what changed?',
    q:'How should Update All organize the changes between your installed version and the latest one?',
    why:'A long list can bury a change to the one app you use every day.',
    options:['Group changes by app','Newest version first','Oldest version first']
  },
  {
    id:'backup-check',area:'Backup',
    grug:'Before you restore a backup, what do you want to check?',
    q:'Which comparison would help you choose between the current game and an older family backup?',
    why:'Yesterday’s backup might be missing a person or a game you saved today.',
    options:['Show what would change side by side','Show the date and number of saves and people','Show just the date and file name']
  },
  {
    id:'creator-failed-job',area:'Creator',
    grug:'The first video won’t download. Should the second one start?',
    q:'How should the Creator download queue handle a failed item when others are waiting?',
    why:'One broken link could hold up the rest of the list.',
    options:['Start the next one and show Retry on the first','Try the first one once more, then move on','Wait for me to choose']
  },
  {
    id:'tubes-new-version',area:'Tubes',
    grug:'You’re halfway through a video when a new cut comes out. What should a tap play?',
    q:'When a newer 16-bit cut appears, which version should Tubes open if the previous cut is unfinished?',
    why:'The same minute in two cuts might show different scenes.',
    options:['Resume my cut and offer the new one','Start the new cut and offer to resume the old one','Ask me which cut to open']
  },
  {
    id:'video-near-end',area:'Videos',
    grug:'You close a five-minute video with five seconds left. Where should it start next time?',
    q:'Should the player treat a five-minute video as finished if you leave during the last five seconds?',
    why:'Resuming for five seconds may mean hitting Play twice.',
    options:['Start from the beginning','Play the last five seconds','Ask which I want']
  },
  {
    id:'music-game-songs',area:'Music',
    grug:'You hear a song while walking around town. Where should you find it in Music?',
    q:'How should the Music app include tracks from the game soundtrack in its library?',
    why:'Putting game music in All also changes what you hear on shuffle.',
    options:['In All, mixed in with my songs','On a Game music tab only','Leave the soundtrack out of Music']
  },
  {
    id:'music-song-id',area:'Music',
    grug:'You like the song playing in town. How should you find out its name?',
    q:'Where should Ancestral identify the current background track as you explore?',
    why:'A song title can help you find it again, but it can cover up the view.',
    options:['On the game phone when I open it','Flash the title when the song starts','Show it only inside Music']
  },
  {
    id:'audio-collision',area:'Sound',
    grug:'You’re playing music and tap Listen at the zoo. What should the music do?',
    q:'How should background music respond while the zoo reads an animal sign aloud?',
    why:'The music can drown out a new word.',
    options:['Get quieter, then turn back up','Pause, then pick up where it stopped','Keep playing at the same volume']
  },
  {
    id:'folders-shrink',area:'Phone',
    grug:'You drag an app out of a folder. Just one app is left. Keep the folder?',
    q:'How should the in-game phone handle a folder reduced to a single app?',
    why:'Removing it saves a tap but loses the folder name.',
    options:['Put the last app in the folder’s spot','Keep the named folder','Ask each time']
  },
  {
    id:'controls-layout',area:'Controls',
    grug:'You turn your phone sideways. Should the buttons stay the same size?',
    q:'How should the size setting for the D-pad and action buttons carry over to landscape mode?',
    why:'Your thumbs reach different spots when you turn the phone.',
    options:['Let me pick a size for each way I hold it','Use one size both ways','Fit the buttons to the wider screen']
  },
  {
    id:'admin-skip-reason',area:'Admin',
    grug:'A question makes no sense. How should you tell me what’s wrong?',
    q:'How should Admin let you mark a question as unclear without choosing an answer?',
    why:'Right now a skip could mean “I don’t care” or “I don’t understand.”',
    options:['Add a “What do you mean?” button','Offer a note to explain why I skipped','Keep a single Skip button']
  },
  {
    id:'admin-guess',area:'Admin',
    grug:'Should you see my guess before you pick an answer?',
    q:'When should Admin reveal which option the agent predicted you would choose?',
    why:'A guess can save you time or sway your answer.',
    options:['Show it up front','Reveal it after I pick','Show guesses only in the email']
  },
  {
    id:'admin-repeat-email',area:'Admin',
    grug:'You email 20 answers, then answer five more. What should the next draft include?',
    q:'How should Admin prepare a second email for the same set of questions?',
    why:'Sending only changes keeps the email short, but the first draft might never have gone out.',
    options:['All 25, with changes marked','Only answers added or edited since the last draft','All 25 in the usual order']
  }
];
