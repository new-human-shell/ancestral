/* Original score for Ancestral. The cartridge, so to speak, consists of
   these parts and the recipes for a small bank of pitched PCM samples.
   All mixing and performance happen locally, after the listener opts in. */
'use strict';
window.FarmScore=(()=>{
  // One character per quaver, '-' carries a note, '.' is silence.
  // 1..7 = degrees in the parent major scale, 8..e = the next octave.
  // L/M/N below the tonic, s is the raised fifth on the way to vi.
  const tones={L:-5,M:-3,N:-1,1:0,2:2,3:4,4:5,5:7,6:9,7:11,8:12,9:14,a:16,b:17,c:19,d:21,e:23,s:8,f:6,t:10};
  // Bass offset followed by close-voiced chord tones. Lowercase letters
  // include inversions, the minor plagal turn and a few borrowed chords.
  const chords={
    C:[0,0,4,7,12],c:[4,0,4,7,12],J:[7,0,4,7,12],
    D:[2,2,5,9,14],d:[5,2,5,9,12],E:[4,4,7,11,14],S:[4,4,8,11,14],
    F:[5,0,5,9,12],f:[5,0,5,8,12],G:[7,2,7,11,14],g:[11,2,7,11,14],
    A:[9,0,4,9,12],a:[7,0,4,9,12],B:[2,2,6,9,12],T:[10,2,5,10,14],
    H:[8,0,3,8,12],R:[7,2,5,7,11],P:[0,0,5,9,12],Q:[0,0,4,7,10]
  };
  const pieces={};
  function part(id,title,where,root,tempo,meter,style,voices,harmony,melody,answer){
    pieces[id]={id,title,where,root,tempo,meter,style,voices:voices.split(' '),
      harmony:harmony.replace(/ /g,''),melody:melody.split(' '),answer:answer.split(' ')};
  }
  // The rising third, leap to 8 and fall to 7 come back in the family
  // music. The second voice has its own four-bar phrases between solos.
  part('road','There You Are','Homestead Lane',62,280,6,'ride','flute horn strings',
    'CgAE FcDG CAFG DFGC',
    '3-58-- 7-5-23 6-89-8 7--5-. 4-68-a 9-53-- 2-46-8 7----5 a-9-85 6-386- 4-6b-a 9-87-5 6--4-2 4-68-6 5-79-7 8----.',
    '1--3-5 2--.23 3-54-3 2--5--');
  part('hook','Three Coats on One Hook','Home',60,184,6,'waltz','reed piano violin',
    'CcFD GgAC FfCE DFGC',
    '5---.3 8--753 6-4--1 2---.4 5-2-7- 98-7-5 6--3-2 3---.5 6-85-4 s--5-. 3-5-8- 7--5-3 4-62-4 68-6-4 5-2-7- 8----.',
    '3--1-- 5-43-2 1--4-- M--2--');
  part('arms','A Head Against Your Shoulder','Mei & Luna',65,122,6,'cradle','celesta reed flute',
    'PCDc FgAC FCEE DfGC',
    '6---54 5--3-- 4-6-2- 3----. 4--6-8 7-5--2 3--6-- 5----. 8-6--4 3--5-8 7--9-7 5----. 6-42-- 4--s-- 5---23 1----.',
    '1--4-- 3---21 2--1-M 1--.23');
  part('night','One Window Left','After dark',60,127,8,'still','piano flute cello',
    'AaFc DEAS AFCE DfSA',
    '3---6--3 1--.3-2- 1---4-6- 5----.32 2---4--6 7-5--32- 3--6--.3 s------. 6---8-9- a--86--4 5---3-1- N---.3-5 6--42--- 1--s--54 3---s-7- 6------.',
    '1---M--- L--.123- 4---.2-1 3-------');
  part('town','A Table by the Window','IHOP & Main Street',58,226,8,'skip','reed trumpet piano',
    'CADG CEFR FADE DGJC',
    '3.5-8.53 6--.38-6 4-26-.42 5.79-75. 8-.53-12 3.57--.5 6-48-6.4 2--.5-7- 6.8-a-68 9--86-.3 42.46-82 3---.57- 6--.2-46 5.7-9-75 8-3.5-23 1----...',
    '1.3-5-3. M--.1-3- 2.14--.6 7--5-2-.');
  part('trial','The People v. One Missing Sock','Before the bell',60,236,8,'march','horn trumpet reed',
    'ASAA DASA CTFQ DASA',
    '6-36-836 7-.3s-73 6-8-a-98 6--.3-56 4-64-246 3-68-a86 7-.39-7s 6---.36- 85-38-9a t-.25-t- 68-4b-a8 5-3-t--. 46-82-46 3-6-a-86 7-39-.7s 6-----..',
    '3-1-3-5- s---3-2- 1--M1-2- 3---.M1-');
  part('gear','A Machine for Making Mistakes','Workshop',62,242,7,'gears','mallet pluck flute',
    'ADSG CgAF DAFB GDSA',
    '36-83.6 42-46-2 3s-73s7 5-29.75 83-58-a 75-29.7 86-35-6 4-68-4. 24-6b-9 8-36-a8 64-86.4 2f-6f-2 57-92.5 64-26-8 7s-379s 6--3-..',
    '1-313-1 M--214- 3--23-7 5--72-.');
  part('else','The Things We Almost Kept','Elsewhen',61,144,8,'tide','violin piano horn',
    'AEFc DGCS AFCE DfSA',
    '6--.3-12 3--.5-7- 8---64-2 3------. 4-62--.4 5--29--7 8---5-3- s-----.. 6-8-aa-9 8--.b-a6 5--8--.5 7---9--7 6-4--2-4 1--s--54 3-----s- 6------.',
    '3---1--M L---N-2- 1--2-4-- 5---3---');
  part('snow','The Bus Before Daybreak','Edmonton',64,148,6,'still','bell flute piano',
    'AEFc DgAS ACDF fGCA',
    '6--.83 5---.7 8-6-4- 3----. 2--4-6 7--5-2 3-1--M N----. 3-6-8- a-85-- 9-.642 4---.6 s--8-- 7-5-9- 8-3-5- 6----.',
    '1--M-- 3--2-N 1-4-2- 3-----');
  part('west','Eight Hours West','California',65,257,6,'ride','flute violin trumpet',
    'FCGD FcAG ACEF DGFC',
    '.46a-8 5-35-- 2-57-9 8-64-. .46b-a 8-53-1 3-68-6 7---.5 6-3-68 a-95-- 7-59-7 8--6-4 2-4-68 9-75-- 6-48-6 5----.',
    '1-24-- 3--1-- N-25-- 4--2--');
  part('band','The Fifth Kitchen Chair','Mark & Susie’s',59,213,8,'skip','trumpet reed mallet',
    'CFCD GCAE FDcA DGR C',
    '5-3.58-3 4.68-.64 3--.1-35 642-4--. 2-57-.9- 8---.35- 6.38-6-3 5--.7-53 4.68-46- 9--.6-42 3-58-.53 6--1-3.6 4-62-4.6 5--.7-9- 2.45-7.9 8-----..',
    '3--15-.3 4--.6-42 3.1-3--5 6--42--.');
  part('ink','The Book Noticed','Reading room',62,165,6,'waltz','pluck flute reed',
    'DCAg FEAD FCBG DfGC',
    '2-46-2 3---51 M-1-3- 2----. 4--68- 7--532 3-6-8- 9--.64 6-48-a 5--83- 2-6f-2 5----. 4-26-- s--4-1 2-57-2 1----.',
    'M--2-- 1-35-- 6--3-- 2---NL');
  part('class','The Day We Invented Zero','New Human School',63,220,8,'skip','mallet flute reed',
    'CFAG cDGR CcFA DFGC',
    '1..35-83 4-68-.64 6-3..168 7----.52 3-58..53 6-24-62. 5-79-7.2 5----.57 8-5.a-98 7-53-.25 6--4b-a8 6----.31 2-4.6-42 4-68..64 57-92-57 8------.',
    '3-.1.3-5 6-.4-2.1 3--6.3-1 2--57---');
  part('december','An Extra Place for Christmas','Carolina',60,190,6,'cradle','horn celesta strings',
    'CgAF DEFR CcFD GFC C',
    '3--58- 9-7-52 3-68-- 6---.4 2--469 7--5-3 4-6b-- 9----. a-9a-8 5---.3 6-48-6 4-2--4 5-79-5 6-48-a 9--5-3 1----.',
    '1-35-- 2--7-- 6--3-1 4--.21');
  part('chair','Here You Are Again','Luna at 28',62,180,6,'tide','piano violin horn',
    'FCE A DgCG AcFD FfGC',
    '6-8a-- 9--5-3 5-7-9- 8----. 4-6-42 5--7-9 a-85-3 2----. 3-68-a 9--853 6--4-1 2---.4 6-48-a s--4-1 2-57-9 8----.',
    '1--4-- 3--.21 N-2-3- 1---.3');
  part('orchard','A Line of Paw Prints','Briarwood Farm',60,248,6,'ride','reed flute pluck',
    'CFCG AcDG FAET DFGC',
    '1-353- 4--681 3-58-3 2---.5 6-38-6 5-31-- 2-46-2 5---.7 8-6b-a 6-38-a 7-95-- t--52- 4-26-4 6-48-6 75-29- 8----.',
    '3--1-2 4--1-- 5--31- N--2--');
  part('letter','For When You Find This','A letter in Luna’s room',65,111,6,'letter','piano celesta cello',
    'PcDF AcDG FfCE DgPC',
    '6----. 5---32 4-6-2- 1----. .36-8- 5---.3 4--62- 2----. 6---54 s-8--4 5--3-1 N----. 2--4-6 7-5--- 8--6-4 3----.',
    '1---4- 3--1-- M--2-- 1----.');

  // A four-note question answered by the same four notes in reverse.
  // A child can change the bell line at the workshop without restarting.
  part('brass','Who Left the Light On?','School hall after hours',60,167,8,'tide','celesta flute piano',
    'PCDA FcRG ACFE DfGC',
    '3.5.8-9- 9-8-5.3. 4.6.9-a- a-9-6.3. 4-1-6--5 3-53-2-- 2-48-79- 7----.52 3.5.8-9- 9-8-5.3. 4-68-6-4 3--2-1-N 2.4.6-8- 8-6-4.2. 5-327--2 1------.',
    '1---3-2- 3-1-5--- 4--2--4- 3------.');
  part('sparks','Things That Fit in a Pocket','The computer room',65,257,7,'gears','pluck flute mallet',
    'CcDG ADGF CgAF DGJC',
    '1.35-83 2.35-75 4.26-94 5--3-2. 3.16-83 4.26-94 5-7-9-8 6---.54 3.58-a5 5.79-b7 6-85-3. 4-64-2. 24-6-4- 57-9-7- 8-35-23 1------',
    '1-35-3. 2-35-2. 4-62-4. 5--72-.');

  // A question floats in on the second quaver. The other side answers
  // with the same four notes, two bars later.
  part('unwritten','N Days','On Time · Isla Vista',62,139,6,'letter','piano celesta cello',
    'PcFD EgAC FAED DfGC',
    '.35-9- 8--.53 4--6-8 6----. .35-9- 7-.52- 3--65- 3----. 8--a-9 6--.38 7--95- 6-4--. 2--4-6 s--5-4 2--7-9 8----.',
    '1---3- M----. .35-9- 8--.53');

  // The downbeat is a cup touching a piece of wood. On the third pass
  // the cello finds the note a bar before the piano does.
  part('secondCup','Side One, Before the Music','Mark’s kitchen',63,118,6,'letter','piano flute cello',
    'CcFD GgAC FAED DfGC',
    '..3-52 3----. 6-5-4- 2---.4 5--.92 7--5-- 3-6-8- 5----. .46-8- 6---.8 7-93-- 4--2-- 6-4--2 1--s-- 2-5--7 8----.',
    '1---.3 5--3-- 4---1- M----.');
  // Two tempos for the same pair of notes. The bell on Jing’s bag
  // comes in slightly out of time with the slow 6/8 on the television.
  part('blueGlass','The Blue Hour in Room 2','Jing’s television',61,128,6,'glass','piano flute celesta',
    'AEFC DAgS AFcE DfSA',
    '7-3--- 5--.32 4--6-- 3----. .27-6- 3--.1- 2-5-7- s----. 7-3--6 8--.64 5-39-- 7--.52 4---1- s--4-- 3--.7- 6----.',
    '.31--M 3---5- 1--.4- 3----.');
  part('forest','Quiet Forest · 林静','The bench under the pear tree',61,109,8,'still','celesta piano flute',
    'FcAG DgCF FfCA DEPC',
    '7-3----. 5---32-- 3--.6-8- 7----.5- 6--42--- 2-5-.7-- 8---5-3- 4------. 6-8--.b- s--4-1-- 3-5--3-2 6----.83 4--.6-42 3--5-7-- 6-4--21- 1------.',
    '1----.4- 3--.52-- M--.1-3- 2------.');

  // A turn signal accents the wrong beat. The tune that crossed the
  // dashboard in the dark turns up on a different instrument at breakfast.
  part('lamps','Exit 47, Lights on the Left','Coast road before dawn',62,201,8,'still','piano pluck flute',
    'ACFE DgCA FJBG DfSA',
    '.36-8-75 3---.5-- 4-6-8-9- 7----.52 4--.2-46 7---5-.2 3-5-8-97 6----.53 .46-8-a9 5---.3-- 6-29-f-6 7----.52 4--62--- s---.4-1 3-s-7-9- 6------.',
    '1---.3-2 1--5-3-. 4--1-M-1 3------.');
  part('orange','Sunday, Through the Glass','Breakfast with Mei',62,212,6,'waltz','reed piano strings',
    'FcDG CgFA DgCE FfGC',
    '.36-8- 75-3-- 4-62-4 7----. .35-8- 9--75- 6--4-1 3----. 46-98- 7-25-2 3-5a-8 7--5-. .46-8- s-54-2 5-72-5 8----.',
    '1-41-- 3--5-3 4--2-M 2----.');
  part('chalk','What Do You Mean, Together?','A blackboard by the sea',60,208,7,'gears','piano flute pluck',
    'FDcG AEFC DgAC DfGC',
    '4-6-8-9 6-4.2-- 3-5-8-7 5---2-3 6-3-1-M 3-5-7-9 8--6-4- 3---.5- 4.26-9- 7-52-7- 6-38-9- a---5-3 4-26-8- s-41-2- 5.7.9-7 8------',
    '1-3-1-4 M--12-- 3--5-3- 2----.5');

  // An old bus with a pair of loose windows. The first six notes are
  // the reflection of the other melody in the glass of the window.
  part('platform','The Timetable in Green Paint','Station Row',58,219,8,'skip','reed piano flute',
    'FCAD gCFQ DgCE FfGC',
    '6.45-8.6 53--.25- 3-1.65-3 42.46--- 7.59--72 3--18.53 4.86-4.6 5-8--t95 9.64-2.4 7.52-7-- 8-5-3-1- N----357 6.4-86.4 s-41--s4 5-9.7-52 1------.',
    '4-1-2.41 3--1.3-5 M--1-32- 2-----4-');
  part('afterhours','Are You Still Laughing?','On the last ride round',58,151,6,'tide','piano flute strings',
    'CFDA FgAS FACD cFGC',
    '3--1-3 4-68-- 6--42- 3----. .46-8- 9--752 3-1-63 7----. 8--6-4 3-68-- 5--98- 6-4--2 3--5-8 6--4-2 5-72-7 8----.',
    '1---3- 4--13- 2--1-M 1----.');
  part('paperback','The Last Page First','The Interval',60,184,6,'waltz','mallet flute horn',
    'AEFc DgCS AGcF DfSA',
    '3-6--8 7-35-2 1-4--6 5--3-- 4-2-46 7-29-- 8-5-31 s----. 6-38-9 7--5-9 8-5-3- 4--6-- 2-46-8 s-14-- 3-s-7- 6----.',
    'M-131- N--2-3 1--4-- 3----.');

  // The fiddler and the pilot trade banks. Neither one has the melody
  // by herself. At the light they play the same note an octave apart.
  part('bottles','When Our Lamps Are Level','The two mail boats',62,212,6,'boats','flute violin reed',
    'CFdG AEFG CcDG AGfC',
    '3----. .46-5- 4--21- ....2- 3-68-- a---.9 8-64-- 5----. 8-32-- 5----. 6-48-- 7-.25- 6----. .57-9- 8-6-4- 3-21--',
    '.12-3- 1----. ....4- 5-42--');
  part('shuttle','Inside Out, Right Side Out','Mei’s workshop',60,207,7,'loom','pluck breath strings',
    'CAFc DgPC FACD AfGC',
    '3-58-5- 3-1-6-- 4-65-42 3---1-. 2-4-68- 7--52-- 4-5-38- 5----.. 8--4-6- 8-a9-86 5--3-1- 2----.3 6-53-16 4--1-4- 5-7-92- 1------',
    '1-3-5-- 3--1-3- 1-2-46- 3------');
  part('reach','The Town Under the Table','Reach',65,239,8,'village','reed flute mallet',
    'CfCE CgAC FcDG AGfC',
    '1-3-5.31 4-68--.4 5.328-5- 3------5 8--53-1- 7-52-.35 6.83-1-3 5----.34 6-48.46- 5-31-5-8 6-4-28-6 7----.59 8-3-6-5- 7-52--2- 4--64-2- 1------.',
    '1--35-3- 4---1-4- 3-1-3--2 1----.23');

  // A two-part invention. The upper line enters after the other has
  // started to go about an ordinary morning.
  part('mornings','Two Mornings','Mei and Ramya',59,203,6,'invention','piano flute breath',
    'CdAG FcDG AFcG DfGC',
    '...35- 4.68-4 3--168 7--5.. 6-48-6 5-3.13 4-2-8- 7---.5 6-3-1- 4----8 5-32.1 2-57-9 8-6-.4 6-41-4 5---72 3-1---',
    '3-58-3 2-4-8- 6.38-6 5-2N--');

  part('greenway','The Fare on the Way Home','Green Line tram',58,248,8,'skip','reed pluck piano',
    'CFAG FgAD cGAE FfGC',
    '3..58-35 4.61-46- 8-38-853 2--.575- 4.61-3-4 7--52.57 8.62-6-3 4--.2--- 3.53-1-5 2-7-97-5 8..638-6 7-3---.3 4-68-a-8 6.412-4- 5-279.52 1-------',
    '1--3-5-3 4-1-6--4 3-6-1.3- 2---N-2-');
  part('tideline','Count the Sea Stairs','Black Kite Quay',63,162,6,'tide','harp breath flute',
    'AGFE DgCA CgFd AgFC',
    '6--18- 7---.5 6-4-21 3----. 2-4-8- 7--5-2 3-1-53 6----. .35-8- 9--75- 8-6-43 2--42- 3-68-a 9--752 4-1-6- 8----.',
    '3---1- 2-57-- 6-4-31 3--1--');

  // At the rink the left-hand part falls on two long strokes. The
  // reflection answers in threes. Only the little bell crosses the ice.
  part('lanterns','There Is a Town Below the Ice','Twelve nights',62,181,6,'ice','celesta flute strings',
    'FAcF DgCG AfCF DfGC',
    '...4-6 8--63- 5-32-1 4---.3 2-46-8 7--52- 1-35-8 9----. 8--6-3 4-8-s4 3--5-3 4-68-a 9-6-42 4-1--4 5--72N 1-----',
    '...1-4 3--1-3 5-32-1 4---6-');

  // Short piano strokes over three tuned cooking pots. The little
  // double knock between phrases is an answer from the kitchen window.
  part('ladle','Take One Over','The Blue Plate',60,213,6,'kitchen','piano pluck reed',
    'CGDc FCDG AEGC FfGC',
    '3.58-5 2.57-2 4.68-6 5---.3 4-684- 3.58-5 6.4-2- 5---.7 8-63-6 7-53.3 2.57-2 3---.5 6.8a-8 s.84-1 2-5.2N 1-----',
    '1--35- 7-52-- 2.46-4 3---.1');

  // Four beats to cross a courtyard, a fifth to hold the door.
  part('noon','Five to Twelve','The west arcade',57,220,5,'noon','pluck flute reed',
    'CcGF DEAG CgAF DfGC',
    '3-581 5-3.5 2-7-5 6-4.1 4-2-4 3-5-7 8-63. 2-7-- 3-8-3 5-7-2 6-8-6 4-a-8 9-864 s-418 7-52N 1----',
    '1--35 3-1-3 2--57 4-6-1');

  // The press takes three strokes to come down, three to come up,
  // and two to turn the sheet. By lamplight the reader turns it over.
  part('imprint','Black on Both Sides','The Bookbindery',62,231,8,'press','reed piano pluck',
    'CDFG cAFG AEFD CGFC',
    '358--3.1 246--2.1 468--6.4 7-52-7-- 358--3.1 638--b-a 968--4-6 7-52---- 8-63-618 7-53-25- 6-48-614 2-4--62- 3-58-9a- 7-52-7-- 6-4--231 1-------',
    '1--35--8 4--21--4 6--41--6 5--72-5-');
  part('edges','In the Margin','Letters after dark',62,146,6,'letter','flute breath piano',
    'CFGD FfCG AcFD dGFC',
    '8--53- 6--42- 7-52-- 4---.2 6--841 s--4.1 3-58-- 2----. 6-18-6 5-3--5 4-68-a 9-46-- 6--42- 7-52N- 4--621 3----.',
    '3-51-- 4---6- 2-75-- 4-2--1');

  // Two handsets. The string goes slack for a beat before each
  // reply. Each answers the other in its own key, a fourth apart.
  part('receiver','Is That the Same Moon?','The Long Receiver',62,159,6,'cord','celesta piano breath',
    'CAFG CgAC AGFD FfGC',
    '...3-5 8---.3 4-68-- 7----. ...3-5 7---.3 6-38-- 5----. 8--6-3 7----5 6-81-- 4----. 6--4-1 4-81-- 2---N- 1-----',
    '...1-3 6--3-- 4-6--4 2-----');

  // One gear, sixteen teeth. A brass bird takes two attempts to fly.
  part('spool','Wound by Hand','School · the brass bird',63,213,8,'spring','mallet flute celesta',
    'CFcD GgAC FfCE DBGC',
    '1.355-3. 4.61--.. 3.588-5. 4.62--.. 5-795-2- 7-9-5-2. 6-8a8-6- 5---.35. 6-8b--a9 s-85---- 3-58--75 7-935--- 4-681-2. 2-f96-2. 5.798-7- 8---....',
    '1--3-5.. 4---31-- 3--5-8.. 2---.4--');

  // Two ways of remembering the same hour. The walk starts on the
  // pickup the table leaves hanging. The phrase has one more beat outside.
  part('outlet','An Outlet for Two','IHOP · table seven',60,138,6,'margin','piano reed flute',
    'FcDA FEBG FcDA fCGC',
    '3-5-6- 5--3-- 24--62 3---.. 6-85-6 7-5--3 2-f-6- 5---.3 8-5-6- 5--3-- 24--62 3---.. 4--s5- 3---21 2--75- 1---.3',
    '1--3-4 3--1-- 2--4-2 M-----');
  part('crossing','The Dry Half','The walk home',60,187,8,'pavement','flute piano violin',
    'FcDA FEBG FcDA fCGC',
    '3-5-6--- 5---3--. 2-4--62- 3-----.. 6-8-5-6- 7---5--3 2-f---6- 5-----.3 8-5-6--- 5---3--. 2-4--62- 3-----.. 4---s-5- 3----21- 2---7-5- 1-------',
    '1---3-4- 3---1--- 2---4-2- M-------');

  // The first three notes creep up the stairs. The fourth misses
  // the landing. Every other bar, the strings try the jump again.
  part('paws','He Can Absolutely Reach That','Solomon',63,261,8,'tail','pluck reed mallet',
    'CcFD GBGR AFEB DFgC',
    '1.3.5.9. 8--5-.3. 4.6.8.c. a--9-6.. 7.9.5.2. f-9-6-2. 7.9.5.2. 4--2-5-. 6-38-.6. 4-18-.4. 7-35-.7. 9-6-f-21 2.46--4. 6.8.a-65 7.52-97. 8--5.3..',
    '1...5-.. 3.53.1.. 4...6-.. 2-4-6-..');

  // The ratchet of the bike and the paper lantern, one part plucked,
  // the other tied over the first beat as the wheel comes round again.
  part('wheel','The Light in the Spokes','Gage & Campbell',62,218,6,'rider','reed violin piano',
    'CgAE FDBR FcDS AFJC',
    '385-3- 2-757- 618-6- 3-535- 46b-a8 9-6-42 6-f-29 7----5 8-648- 5-3-18 6-219- 7-s-35 8-a-98 6-8b-a 9-7-52 1-----',
    '1--3-5 N--2-5 M--3-6 3-5-3-');

  // The wheel repeats. At each stop the whistle gets one note higher
  // until the whole caravan ducks to fit under the bridge.
  part('papertrain','One Finger Taller','Preschool · the railway',60,249,8,'papertrain','flute pluck reed',
    'CcFC DGBG CcFA DFRC',
    '355.3-1. 383.5--- 466.4-1. 585.3--- 466.4-2. 595.2--- 6f6.9-2. 7---5-23 588.5-3. 5a5.3--- 688.6-4. a9863--- 466.4-2. 6-8-6-4- 5-2-7-5- 8-----..',
    '1-3-5-.. 3-1-3-.. 1-4-6-.. 1--3-5--');

  // They used to say it on the walk back from the table. The first
  // two bars come back slowly when the car is out on the water.
  part('thursdays','See You Thursday','The old dining car',62,212,6,'thursdays','reed piano violin',
    'CcFD GgAS FfCE DFGC',
    '5.3-58 9--5-3 4-681- 2---.4 5.2-57 9-7-5. 6-83-2 3--s-7 8.6-8a b--8-s 5-83-2 3--5-7 6-426- 8-6-4. 5-7297 8----.',
    '3-1.M1 2--1-- 4-1-2- 3---.5');
  part('ferryride','A Table on Two Floats','Thursday service',62,221,8,'ferryride','flute harp horn',
    'AaFE DcBG AFcE DfGC',
    '6--.3-68 9-857--- 6--.4-68 7-535--- 4--.2-46 5-835--- f--.6-9a 9---.5-7 8-6.3-68 a-8.6-4- 5--.3-58 9-757--- 6--.4-26 8--.s-54 5-2.7-97 8-----..',
    '3---1-32 3-5----- 4---2-14 3-2-1---');
  part('supperbell','The Eighth Seat','Riverside · years later',62,128,6,'supperbell','piano cello breath',
    'CcFD EASE FfcA DfRC',
    '5-3-58 9---.3 4-68-- 6--4-2 3-2-57 8---.5 7--s-7 9----. 8-6-8a b---.s 5-83-- 6--3-2 4-2-6- 8--s-4 5--2-- 1----.',
    '3----1 2--5-- 4--1-- 3----.');

  // The red bird on the sill calls 5 7 . 5 7 6 5 2. Let it finish
  // before the reed answers. Sometimes breakfast is running late.
  part('dawnwatch','A Comma at the Window','Dawn Chorus',62,169,8,'dawnwatch','flute reed piano',
    'CGAF DfCG AcFP DcGC',
    '57.57652 3--.5--- 68.68753 4----.32 46.46542 1---.s-4 3-5--832 2-----.. 68.68a98 5--.3--- 46.46b86 5----.12 46.4-6-9 8--5-3-- 57.57652 3-----..',
    '1---3-5- 2--5-7-- 3---1-2- 1----.32');

  // Daro's pole goes in on 1, 4 and 6, against seven quick steps.
  // At the gate we slow the first three notes to read the old account.
  part('silt','The Other Bank Goes Back and Forth','The Lower River',60,224,7,'silt','reed pluck flute',
    'DdAG FcEG DAFG dGCD',
    '2-46964 6--8-65 3-6.83- 2--7-52 4-68126 5--3-12 3-5.97- 5---.54 2-46986 8--6-53 4-68b-a 9--7-52 4-6.8-6 7-5.4-2 3-5123- 2----..',
    '6--4-21 2-4--6- 5--3-12 4--2-1-');
  part('shards','In Another Hand','The street underneath',60,133,6,'shards','harp breath cello',
    'DFcG AEGD FfCE AdGD',
    '2--46- 8---.6 5--13- 2---.7 6--38- 7---.3 5--24- 6----. 8--6-4 s---.4 3--5-8 7---.5 6-83-- 4--6-4 5--2-N 2----.',
    '4--2-- 1---.4 3--1-- 2----.');
  part('torrent','Open All Six','The gates rise',60,261,8,'torrent','horn violin reed',
    'DFTG DBGC DFAT FfGD',
    '2-26-4.2 4-48-6.4 t-9-4-2- 5----.42 2-26-4.2 6-f6-9-6 7--5-9-7 8----.32 9-96-4.2 b-a8-6-4 a--8-6-3 t-9-t-b- 8--6-4-2 s-8-s-4- 5-72-5-N 2-----..',
    '6--.6-42 1--.4-61 2--.4-25 7--.5-42');

  // The little garden railway takes a lap in the lower register,
  // then a high descant. A bicycle bell rings across the hedge.
  part('swaptable','Do You Still Want This?','The family swap meet',62,217,6,'swaptable','reed pluck flute',
    'CFEA DGBG cFAE DfGC',
    '3.3568 6-48-6 7.7532 3--6-- 4.4268 7-52-5 6.f6-9 7----. 3.358a b-86.4 6.6386 7-5--3 4.4689 8-s4-- 5.7279 8---.5',
    '1--3-5 6-4-1- 3--5-7 6---.5');
  part('backroad','The First Fifteen Minutes','The back roads',60,227,8,'backroad','violin flute piano',
    'CgAF DgCE FEAa DFGC',
    '3.5-8-53 2-575--- 3.6-8-63 4-686--- 4.6-9-64 5-792--- 3.5-8-9a 7-----53 4.6-b-86 5-793--- 6.8-a-98 6----.53 4.6-9-86 4-681--- 2.5-7-97 8-----..',
    '1---3-2- 2--57--- 6---3-1- 2--4-6--');

  // Twin valleys answer one another. The high part first appears
  // as four lamps in the dusk and returns in the written language.
  part('signalhill','One Lamp for Yes','The Hill That Calls Back',59,266,6,'signalhill','horn flute strings',
    'CgAE FDGR CgAE FfGC',
    '1-35-- 2--5-7 6-38-6 7---.5 6-84-8 9---.6 5-27-9 8-75-- a-85-- 9-57-9 8-6-38 7---.5 6-864- s-854- 5-7297 8----.',
    '1--35- 5--2-3 3-6--- 5---..');
  part('signs','Let Me Write It Down','The alphabet at the window',59,293,6,'signs','pluck reed flute',
    'CDED FGCE ADFf CGJC',
    '1.35.. 6.492- 3.5-7. 6-42-5 4.68.. 7.59-. 8.53-8 7----. 6.8-a8 6.49-6 4-68-4 s-854- 5.83-5 7.295- 3.58-a 8---..',
    '1--3-- 2-46-- 3-57-- 6---..');

  // A voice through the bedroom wall. The first two notes rock
  // back and forth until a listener picks up the end of the phrase.
  part('windowlight','A Small Pool of Light','The room where someone is reading',61,336,6,'windowlight','piano breath cello',
    'CaFD CGAE FfCE DFJC',
    '3.53-- 3.536- 4-6--4 2----. 3.58-- 7---.5 6-3-56 7---.5 6.86-- s-854- 3--5-8 7----. 6-4-2- 4--6-8 5-3-25 3----.',
    '1----3 5----3 4--6-1 2-----');
  part('sleepwalker','The Street Under the Door','The night walk',61,228,6,'sleepwalker','flute harp celesta',
    'CaFD GgAE FfCE DJGC',
    '3.5358 9-853- 4.684- 2--6-4 5.759- 7--2-5 6-3a-6 7----. 6.86-a s-8b-a a-5853 7---.5 6-49-6 5-38-5 2.7597 8----.',
    '1--3-- 3--1-5 4--6-- 2---46');

  // The first four notes are the laundry rising on three gusts.
  // At the clock the same figure falls, one beat too soon. The dinner
  // table puts it back in six and makes room for the player's own calls.
  part('updraft','Above the Chimney Pots','The Upstairs Ocean',62,267,6,'updraft','flute horn violin',
    'CGAF cDGg AFcD FJGC',
    '1.358- 7-5257 6.8a-8 6-48-- 3.58a- 9-6b-9 7.9c-9 7---.5 a-8-36 b-864- a.98-5 6.49-- 4-6b-a 8-3853 2.57-9 8---..',
    '3--5-- 2--5-7 3-68-- 4---6-');
  part('starfish','Five Small Hands','The people in the water',65,206,6,'starfish','mallet pluck reed',
    'FDGC AGEF dGCF fGJC',
    '6.84.6 4-29-- 5.27.5 3-1-35 6.38.a 7-59-- 5.37.5 4---.6 9.64.2 7.59-7 8-358a 6-4-68 s.48-- 7-2-57 8.53-5 1----.',
    '4--6-8 2---46 2-5--- 3--1--');
  part('columns','The Sound Below the School','The underside',59,163,8,'columns','cello breath harp',
    'AgFE DAEG FDcA FfJE',
    '6----.38 7---5--- 4-6--8-- 7-----.. 6----.42 3-6--8-6 5---3-57 9------- b----.86 9---4--2 3-5--8-9 a-----8- 6-4--8-6 s---8-54 5-2--3-5 7-----..',
    '3---1--- 2---5--- 1---4-6- 5-----..');
  part('brasswater','Three Strokes to a Wave','Crossings',60,282,6,'brasswater','violin trumpet horn',
    'ADGS AFGB EGCA FDSE',
    '6.386- 4.296- 5.27-9 s--3-s 6.38a- 6-8486 7.2597 9----2 3.57a- 7-5297 8-53-8 a--368 b-8684 9-6496 s.37-s 7--5-3',
    '1-3-68 4--2-6 5.7-52 3-s---');
  part('minutehand','What Time It Was','The escapement',59,262,8,'minutehand','horn violin cello',
    'AagE FfSH AdGE FfSJ',
    '8-5-31.3 6--3-5.6 7.79--75 3---.537 8-6-41.4 s--4-8.s 7.7a--7s 8----.53 6.68-a8- 9--6-46- 7.795.29 a-----7- b.8-4-68 s.8-4-s8 7--s-7.3 5-------',
    '3.18--63 5.386-5- 7.527-9- 7--3-57-');
  part('teacup','Hands at the Other End','The red umbrella',63,198,6,'teacup','piano celesta reed',
    'CGAE FGCQ FEAD FfJC',
    '1.35-- 2---.5 6.83-6 5---.3 4.68-- 7--2-5 8-35-- t---.8 6.48-a 7-3579 a.86-- 4--6-9 8-6-4- s-814- 5--2-3 1----.',
    '3---1- 2-5--- 3--1-3 5---2-');
  part('daywater','The Way the Tables Fit','Two towns, one sea',62,204,6,'daywater','harp strings flute',
    'PCAF cGDF AFcD FfJC',
    '1-358- 5-3853 6.38-a 8--4-6 3-5-8a 9-5-27 6.9b-9 8----. a-8-65 b-86-4 3-5-8a 9---64 6-48-- s.654- 5-2385 8-----',
    '4---1- 3-1-35 8---63 4--6--');

  // One Flight Up. The staircase goes up in pairs. The room takes
  // the same four notes a bar late. The window box grows a new part
  // as the cuttings are handed around the town.
  part('stairlight','Two Steps at a Time','The landings',62,243,6,'stairlight','pluck reed horn',
    'CPDG AEFD CgAF DfGC',
    '1.355- 4-631- 2.466- 5----2 3.586- 5-375- 4.6a86 5---52 1.355- 7-52-- 6.8a8- 4-68-- 2.4a6- 6-4s5- 2.3752 1----.',
    '3--1-3 6---4- 4--2-- 2.5.7-');
  part('cushion','What I Came In to Say','On the couch',60,174,8,'cushion','piano breath cello',
    'FcDE AgFC dGCE FfJC',
    '6---.813 5--3-5-- 4--2-6-4 3----.53 6---.81a 7--5-2-- 4--6-8-a 8----.53 6-49---- 7--5-2-5 3--8--5- 7-5-3--- 6--a-8-6 s-4-3--- 5---2-3- 1------.',
    '4---6--- 3--1-3-- 2--4-2-- 5----.2-');
  part('windowsill','All One Plant','The long window box',65,214,6,'windowsill','mallet flute harp',
    'FCGD AFcG DEAF dGPC',
    '4.68-a 8--531 2.57-9 6----4 3-36-8 a-86-4 3-58-5 7---.5 6-49-- 7--537 8-6-38 a--864 6-9--4 5.29-7 6-438- 8-----',
    '6---4- 5--3-- 2-52-7 6-42--');

  // Eight pairs of steps across the bathhouse. The wheel turns the
  // straight eighths into two streams of three, keeping the same tune.
  part('calipers','A Foot the Size of Yours','Night School of Measurement',60,236,8,'calipers','mallet flute pluck',
    'CGAF DGJC EcFD AgGC',
    '1.235--8 7-523--- 6.35-68- 4---6.86 2.46-93- 5--752.3 8-531--2 3----.57 9.757-35 8--538-- 6.468-4- 2.496--- 8.356--8 7.5-279- 5--2-375 1-------',
    '3--5-3-- 2--7-5-- 3-68-6-- 4-6-4---');
  part('waterwheel','In the Teeth of the Wheel','The midnight wheel',60,199,6,'waterwheel','harp breath strings',
    'AFcG dGJF DGAE FfGC',
    '6-735- 4-86-- 3.58-- 2-37-- 6-962- 5-279- 8-35-- 4---.6 a-9426 9-52.3 6.38-- 7-53-- 4-68-a s--4-3 2.3752 8-----',
    '3--6-- 4--1-- 5-38-- 2.57--');

  part('busfare','Number Zero','Between two stops',63,252,8,'busfare','reed horn mallet',
    'CGAF dGJC FgCE AcDG',
    '1.35-531 2.5-7-52 3-58-63- 4---.864 2.46-69- 7-52-757 8-53-1-2 3----.13 6.8a-864 5.72-579 8-5-31-3 7---.537 8.63-68a 8-53-853 2-4-69-4 5-72-51.',
    '3--1-53- 2-5-7-2- 3--6-38- 4---6---');
  part('picnic','On the Roof of a Bus','A day off',65,195,6,'picnic','flute pluck strings',
    'FcDG AJFD FdGC AFJC',
    '4-6-8a 8-53-- 4.62-4 5---.2 6-38-- 5-83-5 6.48-a 9---.6 a-86-4 6-24-6 7.52-5 8---.5 6-38-a 6.48-6 5-232- 1-----',
    '4--1-- 3-58-- 2--4-- 5-7-2-');

  // A shop between the station and the hospital. The single high A
  // which greets a customer becomes the last low note on the reel.
  part('aisles','The Automatic Door','Halfway Grocery',60,218,8,'aisles','mallet piano cello',
    'FAcD GgCJ dEGC FfJC',
    '6.48-a86 8-536--- 3.58-535 4---.269 7-52-7-5 2--79-57 8.35-8-5 3----.13 4-96-426 5.37-9-5 7-25-32- 1---.358 6-8a-684 s-46---- 5-2-375- 1-------',
    '4---1-4- 3--8--6- 5-3-1--3 2---4---');
  part('porchlight','Only the Coffee Is Hot','The night counter',60,192,6,'porchlight','reed breath harp',
    'AcFD EGAF DcFD FfJC',
    '6--853 5-3--- 4-68-- 9---.6 5-37-- 2.57-- 8--653 4---.8 9-46-a 8-53-- 6--864 2---.6 a.86-4 s--4-6 5-37-2 1-----',
    '3--1-- 3-5-1- 4---6- 2--4--');
  part('till','Keep the Little Slip','On the loading bay wall',60,205,6,'till','piano strings flute',
    'FAcD FgCG dEAF cDJC',
    '4-68-a 8-356- 5--381 2----. 6-84-6 7-52-- 3-13-5 7----. 9-6-24 5.37-- 8---63 4--68a 8-53-- 6-49-6 5--327 8-----',
    '1--4-6 3---1- 5--3-- 2-4-6-');

  // Four notes of a message, a waltz for a room where everybody's
  // moving, and a second print at half speed.
  part('nightwire','Still Up?','One night on the phone',60,198,8,'nightwire','mallet reed celesta',
    'AcFD EAFG AcFD fJGC',
    '.386--.3 5-3-1--- .468--.9 6---4-24 3.57--.5 6-3-1--- 4-6-8-64 5--7-.2. .386--.3 5-3-1--3 4-68-a-8 9--6-42- 4-s-8-s- 5--3-1-5 7---5-2- 1---.---',
    '1-3---1- M---1-3- 1--3--4- 2--4--6-');
  part('elevenseconds','Before the Shutter','A pocket camera',60,184,6,'elevenseconds','piano flute cello',
    'FcgA DaCG FcEA dGJC',
    '4-6-8- 5--3-1 2-579- 8--6-- 4-6--8 5-386- 5---3- 2-5--7 8-6-4- 5--89- a--7-5 6-3-1- 2-4-6- 7--25- 3--2-- 1----.',
    '1--4-6 5---3- 2--.57 6----3');
  part('outofframe','Go Forward One','On the wash house steps',60,152,8,'outofframe','breath piano strings',
    'AcFD gJEA FcfC DgPC',
    '3---8-6- 5-----3- 4-6-8--9 6---.4-- 2-57--.9 8---5--3 7---.537 6-----5- 4-6-8--9 a---8-53 4---s--4 3----.1- 2-4-6--8 7---2-57 8-6-4-2- 1-------',
    '1--3--1- 3---5--- 1--4--3- 2--4--2-');

  // A four-note knock on the ticket window. In the last local the
  // melody takes two whole measures to make that same little journey.
  part('yardbell','Put the Kettle On','The station market',62,253,8,'yardbell','reed piano violin',
    'CFcG DagC CFSA dGRJ',
    '5-366--. 4-268-96 5.53.1.3 2---.3-5 6-428-.6 5--3.1-. 2.57-2-7 8---.5-6 5-366--. 4689a-8- 7---53.7 6-.386.5 4-286-4- 5.27-9-7 8---7--5 8-------',
    '1-3-5-.3 4--3.21. 3-1---1- 2-.45-2-');
  part('turnstile','Cross at the Light','The other bank',60,176,6,'turnstile','piano flute celesta',
    'dCgA DgFC PcEA fRJC',
    '4-26-- 5-.386 7-9-75 6---3- 2.468- 7--2-5 6-48-6 5-.3-. 4-68-a 9--8-3 7-57-9 a---8- s--8-4 5--729 8-5-3- 1-----',
    '1--3-6 5-3--1 2---25 3--5--');
  part('bankholiday','Head for the Lights','Saturday fair',60,292,6,'bankholiday','mallet reed pluck',
    'AGCF DGCE FGAc DGRJ',
    '6-3186 5-2597 3.58-6 4--8.6 2-4686 5-2797 8-a5-8 7---53 4-68a9 7-95-7 6-8.53 5-3813 2-46-8 9-7.25 8-9-7- 8---.5',
    '3-.1.3 2--5-2 1-.5-3 4-.1-6');
  part('moontide','A Perfect Little Moon','The last local',62,135,8,'moontide','piano strings breath',
    'cFdG CAFf EcFD AJgC',
    '5---3--- 6---6-8- 9-8-6--- 5----.2- 3---8--9 a---8-6- 4-----6- s----.4- 5---3--- 6---5-3- 4-6-8--- 9-----4- 3-5-6-39 8---5--- 7-9-7-2- 1-------',
    '1---.3-- 4--6--1- 2---4-6- 2--.5---');

  // The jump down from seven to three is the first sound of Jing’s
  // own television score. Doctor keeps stopping to listen for it.
  part('pawprints','Two Front Paws','Doctor’s other morning',61,228,6,'pawprints','mallet pluck reed',
    'AEFC dAGC FAES DgPA',
    '7-3.36 5.35-2 46-8.4 3--.1. .26-46 3-18.6 575-29 8--35. 6-48-6 a.86.3 7-5.37 s-3-52 46-2.1 2-57-5 8-6.83 6---..',
    '3-.5.6 5-3--2 1--46- 3--.1-');
  part('tealeaves','Which Side of the Cup','In the projection room',61,135,8,'tealeaves','breath piano cello',
    'AcFD gEFA FCdA DFSA',
    '7-3----. 5---3-2- 4--68-6- 4-----2- .2-57--9 7---5-3- 4---8-6- 3--.1--- 6---48-a 9-8-5--- 6----.4- 3---8--6 4-2----4 s---4-1- 3-----7- 6-------',
    '3---.1-3 5---3-1- 4--6--4- 2-4-.6--');

  // The two short sounds before the lift catches come back at the
  // kitchen table. In the last variation the two hands cross.
  part('upright','Something for Lunch','A secondhand piano',60,174,6,'upright','piano flute cello',
    'CFcG AFDG cESA dGPC',
    '35-8-- 6---24 3-5-9- 7---.5 68-a-- 6---84 2-4-6- 5--7-2 35-8-- 7--53- 7-3-52 6---.3 4-68-6 5-2-79 8-6-4- 3-----',
    '1-.35- 4--1-4 3-.57- 2--57-');
  part('hoist','Eight Floors and a Window','The freight lift',60,161,8,'hoist','harp breath strings',
    'AcED FAJS AFcD TGRA',
    '3.5----- .89-a-8- 7-----3- 6--4.2-- 46-8---- .68-a-c- b-----5- 7--3-.52 3.5-68-a 9--864-. 5-3-8-5- 4---2--- 2-4-8--6 7---9-5- 8-5-2-7- 6-------',
    '1-35--1- 3-15--3- 5-37--5- 2-46--2-');
  part('castors','Mind Your Toes','Over the sill',60,244,8,'castors','pluck piano horn',
    'CGAE FCFG cFAB DGJC',
    '35.8-6.3 2-5.7975 3-686.35 7--.5.3- 46.8-a.6 5-3.5853 4-686.42 5--.2-57 35.8-9.8 6-4.2864 3-686.35 2--.2-54 6-8-4.26 5-2.5797 8-5-3-5- 8----.35',
    '1...35-3 2.57--2- 3...53-1 2.57--5-');
  part('fourhands','The Kitchen Is Just Here','Number three',60,131,6,'fourhands','piano celesta strings',
    'CFcD gACE FfCA dGPC',
    '35---- 8--6-4 3----. 2--46- 57---- 6--.3- 5---38 7----. 68-a-- s---4- 3-5--- 6---3- 4-68-6 5--.27 8--64- 3-----',
    '1--.35 4--6-1 3--.53 2--46-');

  // Two friends take turns with the pickup. The little melody has a
  // short dry-weather walk, a rainy one and a last pass on the stairs.
  part('handrail','Whatever Street You Like','A walk with friends',60,221,8,'handrail','reed mallet flute',
    'FcDG AcFG CAFD GgPC',
    '.468--.4 3-51-3-. 2.46-82- 5---3-2- 3-68-6.3 5--3-.12 4-6-88-6 5--2.357 8-5-3-58 a--8.36- 4-28-6.4 2--4-686 7-5.9--7 5.7-2--- 3-6-4-2- 1----.1-',
    '1--4-68- 5.3-1--3 4-2-4.6- 5---2-5-');
  part('puddles','The Moon Is Following Us','The long way home',60,234,6,'puddles','mallet piano reed',
    'AFcD gCEA dGCF DgJC',
    '368-6. 46-8-4 35-8.5 2-6-4- 5--729 8-535- 7.53-7 6--.36 48-6.2 5-72-9 8.358- 6--48- 4-6.98 7-5-27 8--5-3 1----.',
    '1-.68- 4--6-1 3-5.31 2--.24');
  part('sparrows','Wait Till You Turn the Corner','One more block',60,146,8,'sparrows','flute piano strings',
    'FcDA FgCA DFcA FGJC',
    '.4-68--- 3---5--3 2---4-6- 3--1---- 4-68--a- 9--7-5-- 8--3---5 6------. 2---6-4- 1-4--86- 5--.3--5 6----.3- 4---8-6- 5---2-7- 8--.5-3- 1-------',
    '1---.468 5--3.1-- 2-.4-6-- 3---1---');

  // Original circle dance. Reeds call across the room, a fiddle answers,
  // then the trumpet takes everyone up a fourth for the last round.
  part('lchaim','L’chaim · One Chair Short','Old Jewry',62,282,8,'skip','reed violin trumpet',
    'ASAA DASA AFDE DSAA',
    '6.68-9a8 7-s7-3.s 68a-9865 6--.3.56 4.468-64 3-568-a9 7-9-s-7s 6--.6.78 a.aa-cba b-a86-54 4689b-98 7--53-57 9.98-642 3-7-s.75 68a-9865 6---.3s7',
    '3.5-3-1. .37-s-37 3.561-35 1--.3.5.');
  // Relative amplitudes of the partials, attack, release, decay time and
  // depth of the slow pitch motion. A zero decay is a held instrument.
  const voices={
    breath:[[1,.045,.05,.12,.08,.012,.018],.038,.076,0,.41],
    flute:[[1,.21,.11,.055,.018],.055,.16,0,.17],
    reed:[[1,.055,.51,.035,.21,.06,.057],.044,.12,0,.09],
    horn:[[1,.67,.55,.28,.125,.075,.04],.062,.18,0,.09],
    trumpet:[[1,.77,.57,.42,.34,.17,.09,.055],.024,.09,0,.08],
    strings:[[1,.63,.33,.34,.15,.16,.11,.12,.06],.19,.42,0,.2],
    violin:[[1,.49,.44,.28,.23,.1,.14,.065,.047],.083,.24,0,.26],
    cello:[[1,.88,.52,.53,.25,.15,.2,.08],.082,.23,0,.24],
    bass:[[1,.52,.22,.08,.048],.016,.082,.57,.02],
    piano:[[1,.56,.31,.13,.12,.086,.033],.008,.35,.39,.03],
    pluck:[[1,.38,.29,.06,.1,.02,.07],.005,.11,.13,.02],
    harp:[[1,.29,.12,.07,.04,.11],.008,.29,.32,.04],
    mallet:[[1,.02,.04,.28,.025,.09],.003,.14,.14,.03],
    celesta:[[1,.04,.35,.048,.14,.08],.006,.37,.35,.03],
    bell:[[1,.025,.16,.016,.23,.04,.012],.009,.53,.48,.06],
    china:[[1,.18,.59,.15,.047],.001,.14,.054,0],
    kick:[[],.003,.09,.066,0],snare:[[],.002,.067,.058,0],brush:[[],.003,.05,.036,0]
  };
  let ac=null,master=null,bank=new Map(),performanceBus=null,driver=0,muting=0;
  let area='',time={},playing=false,away=false,preview='',available=true,played=0,scene='';
  // Let the live band play in its own room unless the player turned music off.
  const prefs=()=>FarmLife.get('score',{enabled:area==='london-room-jewry',quiet:false});
  const noiseInstrument=name=>!voices[name][0].length;
  // A whole number of cycles in a loop, including the chorus and vibrato,
  // keeps even a long, transposed string note continuous across the seam.
  function sample(name){
    if(bank.has(name))return bank.get(name);
    const [partials,,,,vibrato]=voices[name],percussion=!partials.length;
    const rate=24000,size=percussion?7200:18000,turns=196;
    const buffer=ac.createBuffer(1,size,rate),data=buffer.getChannelData(0);
    const tau=Math.PI*2,section=['violin','cello','strings','horn'].includes(name);
    let seed=9281,prev=0,peak=.01;
    for(let i=0;i<size;i++){
      const t=i/size,p=tau*t;
      let x=0;
      if(percussion){
        seed=(Math.imul(1664525,seed)+1013904223)>>>0;
        const u=seed/2147483648-1;
        if(name==='kick')x=Math.sin(p*16+6*(1-Math.exp(-t*19)))+.13*u*Math.exp(-60*t);
        if(name==='snare')x=.67*u+.44*Math.sin(p*53)+.28*Math.sin(p*83);
        if(name==='brush')x=u-prev;
        prev=u;
      }else{
        const phase=p*turns+vibrato*Math.sin(p*4);
        for(let h=1;h<=partials.length;h++){
          let detune=0;
          if(name==='china'&&h>=2)detune=h===3?-73:29;
          if(name==='bell'&&h>=3)detune=h===3?-51:47;
          if(name==='celesta'&&h>=3)detune=h===3?7:-3;
          if(name==='piano'&&h>=4)detune=h-3;
          const a=phase*h+p*detune;
          x+=partials[h-1]*(Math.sin(a)+(section?.39*Math.sin(a+p)+.26*Math.sin(a-p):0));
        }
      }
      data[i]=x;peak=Math.max(peak,Math.abs(x));
    }
    for(let i=0;i<size;i++)data[i]=Math.round(data[i]*16383/peak)/16383;
    const result={buffer,hz:turns*rate/size};
    bank.set(name,result);return result;
  }
  function ramp(param,value,seconds){
    const now=ac.currentTime;
    if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(now);
    else{const v=param.value;param.cancelScheduledValues(now);param.setValueAtTime(v,now);}
    param.linearRampToValueAtTime(value,now+seconds);
  }
  function createAudio(){
    const Context=window.AudioContext||window.webkitAudioContext;
    ac=new Context();
    master=ac.createGain();master.gain.value=0;
    const silk=ac.createBiquadFilter();silk.type='lowpass';silk.frequency.value=7300;silk.Q.value=.36;
    master.connect(silk);silk.connect(ac.destination);
    ac.onstatechange=()=>{if(ac.state==='running')pump();};
  }
  function bus(piece,index=0){
    const output=ac.createGain();output.gain.value=0;output.connect(master);
    const lanes=[-.58,-.27,0,.26,.53].map(pan=>{
      const channel=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();
      if(channel.pan)channel.pan.value=pan;
      channel.connect(output);return channel;
    });
    // Two short, filtered returns. They live inside this cue's own fader,
    // so even the room tail disappears when the game goes to sleep.
    const send=ac.createGain();send.gain.value=.16;
    const dark=ac.createBiquadFilter();dark.type='lowpass';dark.frequency.value=3100;
    for(const lane of lanes)lane.connect(dark);
    dark.connect(send);
    const taps=[.139,.251].map((delay,i)=>{
      const returnPath=ac.createDelay(.4);returnPath.delayTime.value=delay;
      const level=ac.createGain();level.gain.value=i?.52:.71;
      send.connect(returnPath);returnPath.connect(level);level.connect(output);
      return level;
    });
    const song={piece,output,lanes,taps,live:new Set(),index,next:ac.currentTime+.055};
    ramp(output.gain,1,.36);
    return song;
  }
  function release(song,immediate){
    if(!song)return;
    const fade=immediate?0:.42;
    ramp(song.output.gain,0,fade);
    for(const source of song.live){
      try{source.stop(ac.currentTime+fade);}catch{}
    }
    const dispose=()=>{
      song.output.disconnect();
      for(const lane of song.lanes)lane.disconnect();
      for(const tap of song.taps)tap.disconnect();
    };
    if(immediate)dispose();else setTimeout(dispose,540);
  }
  function note(song,name,midi,at,length,level,lane){
    const [,attack,release,decay]=voices[name],perc=noiseInstrument(name);
    const wave=sample(name),src=ac.createBufferSource(),env=ac.createGain();
    src.buffer=wave.buffer;src.loop=!perc;
    src.playbackRate.value=perc?1:440*2**((midi-69)/12)/wave.hz;
    const a=Math.min(attack,length*.46),end=length+release;
    const volume=level*(midi>79?.84:1);
    env.gain.setValueAtTime(0,at);
    env.gain.linearRampToValueAtTime(volume,at+a);
    env.gain.exponentialRampToValueAtTime(Math.max(.00008,volume*(decay?Math.exp(-(length-a)/decay):.77)),at+length);
    env.gain.exponentialRampToValueAtTime(.00004,at+end);
    src.connect(env);env.connect(song.lanes[lane]);
    song.live.add(src);src.onended=()=>{song.live.delete(src);src.disconnect();env.disconnect();};
    src.start(at);src.stop(at+end+.009);played++;
    return src.playbackRate;
  }
  function duration(row,i){
    let n=1;
    while(i+n<row.length&&row[i+n]==='-')n++;
    return n;
  }
  function beatLength(p,index){
    const bar=Math.floor(index/p.meter),fraction=(index%p.meter)/p.meter;
    const ritard=bar===47?1+.31*fraction:bar%16===15?1+.115*fraction:1;
    return 60/p.tempo*ritard;
  }
  // Three passes. The first introduces the tune, the middle hands it to a
  // second player against a written reply. The last starts in the
  // subdominant, comes back to the opening key and thins to a cadence.
  function scoreTick(song){
    const p=song.piece,{meter:m,style:k}=p;
    const i=song.index%m,bar=Math.floor(song.index/m)%48,b=bar%16,pass=Math.floor(bar/16);
    const tender=['cradle','still','letter','tide','glass','ice','cord','margin','pavement','handrail','puddles','sparrows','upright','hoist','fourhands','pawprints','tealeaves','turnstile','moontide','nightwire','elevenseconds','outofframe','aisles','porchlight','till','picnic','calipers','waterwheel','cushion','stairlight','windowsill','teacup','daywater','columns','sleepwalker','windowlight','signalhill','shards','dawnwatch','supperbell'].includes(k),odd=k==='gears',march=k==='march';
    const full=pass===1||(pass===2&&b>7&&b<14);
    const quiet=bar<3||bar>=46||k==='letter'&&bar<8;
    const transpose=pass===2&&b<8?(tender?-5:5):0;
    const lower=k==='cord'&&((b>>2)%2===1)&&b<12;
    const root=p.root+transpose+(lower?-5:0),h=chords[p.harmony[b]],row=p.melody[b];
    const unit=60/p.tempo,accent=i===0?1.13:i===3&&m===6?1.05:.92;
    const swell=quiet?.79:full?1.07:.96;
    const at=song.next+(k==='skip'&&i%2?.119*unit:0);
    const beat=(name,midi,n,volume,lane=2,late=0)=>{
      note(song,name,midi,at+late*unit,n*unit,volume*accent*swell,lane);
    };
    if(p.id==='secondCup'&&bar===0){
      if(!i){
        beat('china',84,.35,.28,1,.51);
        beat('mallet',47,.24,.15,1,.50);
        beat('china',81,.31,.14,2,.66);
      }
      if(i<2){song.next+=unit;song.index++;return;}
    }
    if(p.id==='brass'&&b%4===0){
      const roll=FarmLife.get('bellSong');
      if(roll?.length===8)beat(roll[i]==='1'?'bell':'mallet',root+h[1+(i%4)]+(roll[i]==='1'?12:0),.93,.072,i%2?1:3);
    }
    const [solo,second,third]=p.voices;
    const homes=k==='village'?FarmLife.get('reach',{}):null;
    const built=homes?.homes?.length||0;
    const leader=lower?'piano':k==='loom'&&b>7?'breath':k==='boats'?(b>=8?second:solo):
      pass===1?second:pass===2&&b<8?third:solo;
    const shift=leader==='cello'?-12:leader==='bell'&&p.root<63?12:0;
    const air=p.id==='hook'&&(bar===16||bar===17)?window.FarmHomeSong?.refrain?.():null;
    if(air){
      const pitch=air[(bar-16)*m+i];
      if(Number.isFinite(pitch))beat('celesta',root+pitch,1.49,.17,2);
    }else if(Object.hasOwn(tones,row[i])){
      const n=duration(row,i),pitch=root+tones[row[i]];
      beat(leader,pitch+shift,n*(march?.76:.96),leader==='trumpet'?.21:.18,k==='boats'?(b<7?0:b>8?4:2):2);
      if(full&&b>=8&&b<=13&&n>=2&&k!=='letter'){
        beat(tender?'flute':'horn',pitch-12,n*.91,.071,3,.041);
      }
    }
    if(p.id==='lchaim'){
      if(i===2||i===6)beat('pluck',root+h[2],.58,.07,i===2?1:3);
      if(i===7&&b%4===2)beat('violin',root+tones.s,.4,.08,3,.42);
      if(i===0&&b%4===3)beat('cello',root-3,2,.10,1);
    }
    if(k==='invention'){
      const counter=['3-58-3','2-4-8-','6.38-6','5-2N--','4-.13-','3-58-3','2-4-6-','5.27-5',
        '3----.','4-68-4','3-5-8-','7--52-','4---26','4.1-4-','2-57--','1-----'][b];
      if(Object.hasOwn(tones,counter[i])){
        beat(leader==='flute'?'piano':'flute',root+tones[counter[i]]-12,duration(counter,i)*.96,.137,1,.026);
      }
    }else if(k==='boats'){
      // Crossing the harbor. Countermelody starts at the right speaker.
      const line=['..1-3-','4----.','..21--','2-57--','3----.','3-57-.','4--6-4','5----.',
        '8----.','..31-3','2---4-','5----.','..3-1-','2--52-','4---6-','1----.'][b];
      if(Object.hasOwn(tones,line[i])){
        const position=b<7?4:b>8?0:2;
        beat(b<8?second:solo,root+tones[line[i]]-12,duration(line,i)*.93,.154,position,.027);
      }
      if((b===7||b===8)&&i===0)beat('bell',root+tones[line[i]]+12,3.7,.062,2);
    }else if(!quiet&&(pass===1||b%8>=4)){
      const reply=p.answer[b%4];
      // Keep a reply in the harmony when the phrase is reharmonized.
      if(Object.hasOwn(tones,reply[i])){
        const pitch=tones[reply[i]];
        const candidates=h.slice(1).flatMap(q=>[q-12,q,q+12]);
        const nearest=candidates.reduce((a,q)=>Math.abs(q-pitch)<Math.abs(a-pitch)?q:a);
        const value=Math.abs(nearest-pitch)<2||i%2?pitch:nearest;
        beat(pass===1?solo:third,root+value-12,duration(reply,i)*.9,.087,1,.034);
      }
    }
    const bass=root-24+h[0];
    if(!i&&!(k==='letter'&&quiet)&&!(k==='glass'&&bar<5)){
      beat(tender?'cello':'bass',bass,tender?m*.83:march?1.55:2.48,.143,2);
      if((!quiet||tender)&&k!=='skip'){
        const strings=tender?'strings':full?'strings':'horn';
        for(const v of [1,2,3]){
          if(quiet&&v===2||!full&&v===1)continue;
          beat(strings,root-12+h[v],m*.92,tender?.058:.048,v===2?0:4,v*.045);
        }
      }
    }
    // The pulse changes character with the location. The pottery wheel
    // turns in 2 + 2 + 3. In the cafes the second eighth hangs back.
    if(k==='loom'){
      const w=[1,2,3,2,1,4,2][i];
      if([0,2,4].includes(i))beat('mallet',root-12+h[w],.76,.105,i===2?4:0);
      if(i===1||i===5)beat('brush',60,.5,.058,i===1?0:4);
      if(i===3||i===6)beat('pluck',root-12+h[w],.72,.109,i===3?3:1,.047);
      if(b>=8&&i===4)beat('cello',root-12+h[3],2.75,.085,3);
    }else if(k==='margin'){
      if(i===1||i===4)beat('piano',root-12+h[i===1?1:3],2.7,.103,1,.066);
      if(i===2&&b%4!==3)beat('pluck',root-12+h[2],1.92,.057,4);
      if(i===5&&b%4===2)beat('china',root+h[3],1.22,.045,0,.2);
    }else if(k==='pavement'){
      if(i%2===0&&b!==15)beat('harp',root-12+h[[1,3,2,4][i/2]],2.3,.109,i<4?1:3);
      if(i===3||i===7&&b%4!==3)beat('brush',60,.53,.049,i===3?3:1,.14);
      if(i===6&&b%4===3)beat('celesta',root+h[3],1.98,.066,4);
    }else if(k==='papertrain'){
      if((i%2===0||i===7)&&b!==15)beat('brush',60,.56,i%4?.057:.087,i<4?1:3,.11);
      if(i===2||i===6)beat('pluck',root-12+h[i===2?2:3],.66,.102,4);
      if(i===4&&b!==15)beat('bass',bass+7,.97,.131,2);
      if(!quiet&&b%4===1&&i===6)beat('mallet',root+h[3],.72,.084,0);
      if(b===15&&i===7)beat('china',root+h[4],.66,.067,3);
    }else if(k==='thursdays'){
      if(i===1||i===4)beat('pluck',root-12+h[i===1?1:3],.98,.13,i===1?1:3);
      if(i===2||i===5)beat('brush',60,.37,.048,i===2?0:4,.07);
      if(i===3&&b%4===2)beat('china',root+h[4],1.41,.062,3);
    }else if(k==='ferryride'){
      if(i%2===0)beat('harp',root-12+h[[1,3,4,2][i/2]],2.98,.093,i<4?0:4);
      if(i===3||i===7)beat('brush',60,.76,.067,i===3?3:1,.22);
      if(full&&i===4&&b%2===0)beat('horn',root-12+h[2],3.54,.084,2);
    }else if(k==='supperbell'){
      if((i===1||i===4)&&b!==15)beat('piano',root-12+h[i===1?1:2],2.79,.107,i===1?1:3);
      if(b%4===3&&i===4)beat('china',root+h[4],2.81,.062,3,.27);
    }else if(k==='dawnwatch'){
      if(i===2||i===6)beat('harp',root-12+h[i===2?1:3],2.75,.091,i===2?0:4,.07);
      if(b%2&&i===4)beat('celesta',root+h[3],2.02,.073,b%4===1?4:0);
      if(full&&i===3&&b%2===1)beat('breath',root-12+h[2],3.48,.102,1);
    }else if(k==='silt'){
      if(i===0||i===3||i===5){
        beat('mallet',root-12+h[!i?1:i===3?3:2],.85,.094,1);
        beat('brush',60,.32,.081,i===3?0:4,.03);
      }
      if(i===2||i===6)beat('pluck',root-12+h[i===2?2:4],1.3,.112,3);
      if(full&&i===4)beat('bass',bass+7,1.37,.109,2);
    }else if(k==='shards'){
      if(b%4!==3&&i===1)beat('piano',root-12+h[1],3.92,.091,0,.11);
      if(i===5&&b%2===0)beat('china',root+h[2],1.62,.065,4,.18);
      if(full&&i===3&&b%2)beat('celesta',root+h[3],2.1,.083,3);
    }else if(k==='torrent'){
      if(i===0||i===3||i===6)beat('mallet',bass+12,1.44,.138,i===3?1:3);
      if(i===4&&b!==15)beat('bass',bass+7,2.59,.145,2);
      if(i%2===0||i===7&&b%4===3)beat('brush',60,.64,.092,i<4?0:4);
      if(!quiet&&i%2)beat('pluck',root-12+h[[1,3,4,3][i>>1]],1.12,.109,1);
    }else if(k==='swaptable'){
      if(i===1||i===4)beat('mallet',root-12+h[i===1?2:3],.67,.123,i===1?1:3);
      if(i===2&&b%2)beat('china',root+h[3],1.11,.062,0);
      if(i===5&&b%4===3)beat('reed',root+h[1]+12,.8,.093,4);
      if(!quiet&&i===3)beat('bass',bass+7,1.34,.126,2,.04);
    }else if(k==='backroad'){
      if(i===0||i===3||i===6)beat('pluck',root-12+h[i===0?1:i===3?3:2],1.26,.136,i===3?3:1);
      if(i%2)beat('brush',60,.42,.071,i===1?1:3,.085);
      if(i===5&&b%4===3){
        beat('bell',root+h[1],1.61,.068,0);
        beat('bell',root+h[1],1.34,.043,4,.55);
      }
    }else if(k==='signalhill'){
      if(i===3)beat('harp',root-12+h[2],2.11,.108,3);
      if(i===0&&b%4!==3)beat('bell',root+h[2]+12,1.65,.063,b%2?0:4,.08);
      if(i===5&&b%4===2)beat('bell',root+h[1]+12,1.26,.051,b%2?4:0,.29);
    }else if(k==='signs'){
      if(i===0||i===3)beat('mallet',root-12+h[i?2:1],.92,.125,i?3:1);
      if(i===2&&b%2)beat('brush',60,.33,.053,1);
      if(i===5)beat('china',root+h[2],1.1,b%4===3?.047:.074,3);
    }else if(k==='windowlight'){
      if(!i||i===3)beat('harp',root-12+h[i===3?3:1],2.3,.11,i===3?3:1);
      if(i===5&&b%4===1)beat('celesta',root+h[2],2,.073,4,.25);
    }else if(k==='sleepwalker'){
      if(i===0||i===2||i===3)beat('pluck',root-12+h[i===2?2:i===3?3:1],1.6,.114,i===0?1:3);
      if(i===4&&b%4===1)beat('bell',root+h[3]+12,1.8,.073,4,.15);
      if(!quiet&&i===5)beat('brush',60,.37,.061,b%2?1:3);
    }else if(k==='updraft'){
      if(i===0||i===2||i===4)beat('harp',root-12+h[i===0?1:i===2?3:4],1.94,.125,i===4?3:1);
      if(!quiet&&(i===0||i===3))beat('kick',57,.5,.069,2);
      if(i===5&&b%2===1)beat('bell',root+h[2]+12,1.4,.057,4,.06);
      if(i===1||i===4)beat('brush',60,.46,.067,i===1?0:4,.133);
    }else if(k==='starfish'){
      if(i===0||i===4)beat('pluck',root-12+h[i?3:1],1.23,.146,i?1:3);
      if(i===2||i===5)beat('china',root+h[i===2?3:4],.45,.073,i===2?0:4,.12);
      if(!i&&b%4===2)beat('celesta',root+h[3]+12,1.68,.081,4);
    }else if(k==='columns'){
      if(i===0||i===3||i===6)beat('harp',root-12+h[i?i===3?2:4:1],3.7,.12,i?3:1);
      if(i===2&&b%2===1)beat('bell',root+h[1]+12,2.89,.068,4,.26);
      if(i===5&&b%4===2)beat('breath',root+h[1],5.2,.125,0,.12);
    }else if(k==='brasswater'){
      if(!(i%2))beat('pluck',root-12+h[[1,3,2][i/2]],1.17,.163,i===2?3:1);
      if(i===2||i===4||!i)beat('kick',60,.52,i===0?.115:.081,2);
      if((i===1||i===5)&&!quiet)beat('snare',60,.47,.097,i===5?3:1,.06);
      if(i===3)beat('horn',root-12+h[3],1.76,.128,3);
    }else if(k==='minutehand'){
      // The regulator beats in three, three, two against the oar.
      if(i===0||i===3||i===6){
        beat('bass',bass+7,1.36,.145,1);
        beat('kick',60,.55,.143,2);
        beat('mallet',root+h[1],.73,.086,3,.067);
      }
      beat('china',root+(i%2?16:12),.17,.045,i%2?1:3);
      if(i===7&&b%4===3)beat('bell',root+7,3.1,.139,0,.41);
      if(!quiet&&i===2)beat('snare',61,.58,.09,2,.08);
    }else if(k==='teacup'){
      if(i===2||i===5)beat('mallet',root-12+h[i===2?2:3],2.18,.096,i===2?3:1);
      if(i===4&&b%4===0)beat('china',root+h[4],.5,.055,4,.31);
    }else if(k==='daywater'){
      if(i===0||i===2||i===4)beat('piano',root-12+h[i===0?1:i===2?3:4],2.06,.109,i===2?1:3);
      if(i===3&&b%4===0)beat('strings',root-12+h[2],5.8,.088,1);
      if((b===3||b===7||b===11||b===15)&&i<4){
        const cue=FarmLife.get('upstairsOcean',{}).lofts?.[b%8===3?1:5]?.cue;
        const reply=[0,4,7,9,12][cue?.[i]];
        if(Number.isFinite(reply))beat('celesta',root+reply+12,1.3,.094,i%2?1:3,.195);
      }
    }else if(k==='stairlight'){
      if(i===0||i===3)beat('piano',root-12+h[i?3:1],1.61,.132,i?3:1);
      if(i%3===1)beat('mallet',root+h[i===1?2:3],.98,.077,i===1?1:3,.092);
      if(!quiet&&i===5&&b%2)beat('brush',57,.51,.076,1);
    }else if(k==='cushion'){
      if(i===0||i===4)beat('harp',root-12+h[i?2:1],3.5,.088,i?3:1);
      if(i===6&&b%4===1)beat('celesta',root+h[3]+12,2.32,.049,4,.18);
    }else if(k==='windowsill'){
      const leaves=Object.keys(FarmLife.get('oneFlight',{}).roots||{}).length;
      if(!i||i===3)beat('harp',root-12+h[i?3:1],2.12,.122,i?1:3);
      if(leaves&&i===1)beat('celesta',root+h[2],1.23,.077,3,.12);
      if(leaves>=8&&i===4)beat('piano',root+h[4],1.7,.083,1);
      if(leaves>=20&&i===2)beat('strings',root-12+h[3],4.4,.095,4,.05);
      if(leaves===40&&i===5&&b%4===1)beat('bell',root+19,3,.085,1,.14);
    }else if(k==='calipers'){
      // Walking one long step for every two short ones.
      if(i===0||i===4)beat('piano',root-12+h[i?3:1],1.91,.126,i?3:1);
      if(i===2||i===6)beat('pluck',root+h[2],.81,.118,3,.11);
      if(!quiet&&(i===1||i===5))beat('brush',57,.49,.064,1);
      if(b%4===3&&i===7)beat('celesta',root+12+h[3],1.4,.082,4,.08);
    }else if(k==='waterwheel'){
      beat('harp',root-12+h[[1,2,3,2,3,4][i]],2.35,.11,i%2?1:3);
      if(i===0)beat('cello',root-12+h[1],3.6,.11,1);
      if(i===4&&b%2)beat('china',root+h[3],.38,.061,4,.13);
      if(!i&&b%4===0)beat('bell',root+h[2]+12,2.4,.066,2,.22);
    }else if(k==='busfare'){
      if(i%4===0)beat('piano',root-12+h[i?2:1],1.68,.13,1);
      if(i%4===2)beat('pluck',root+h[3],.93,.12,3,.09);
      if(!quiet&&i%2)beat('brush',57,.28,.066,i%4===1?0:4,.09);
      if(b%4===3&&i===4)beat('bell',root+19,1.8,.078,3,.12);
    }else if(k==='picnic'){
      if(i%2===0)beat('harp',root-12+h[[1,2,4][i/2]],2.38,.125,i?1:3);
      if(i===3&&b%2===1)beat('mallet',root+h[2],1.29,.087,3,.12);
      if(i===5&&b%4===2)beat('celesta',root+h[3]+12,1.56,.058,0,.157);
    }else if(k==='aisles'){
      if(i===0||i===4)beat('pluck',root-12+h[i?3:1],2.15,.136,2);
      if(i===2||i===7)beat('brush',60,.37,.065,i===2?1:3,.168);
      if(i===1&&b%4===0)beat('bell',root+21,1.17,.049,4,.23);
    }else if(k==='porchlight'){
      if(i===2||i===5)beat('piano',root-12+h[i===2?2:3],2.42,.096,i===2?1:3,.051);
      if(i===0&&b%4===2)beat('cello',root-12+h[1],4.14,.106,2);
      if(i===4&&b%4===1)beat('china',root+h[3],.41,.057,3,.217);
    }else if(k==='till'){
      if(i%2===0)beat('harp',root-12+h[i===0?1:i===2?3:4],2.11,.127,i?1:3);
      if(i===3&&b%2===1)beat('mallet',root+h[3],1.61,.08,4,.095);
      if(i===0&&b%4===3)beat('piano',root-3,2.14,.109,1);
    }else if(k==='nightwire'){
      if(i===2||i===6)beat('pluck',root-12+h[i===2?3:2],.98,.136,i===2?1:3,.13);
      if(i===7&&b%4===3)beat('china',root+16,.19,.055,2,.18);
      if(i===0&&b%4===2)beat('cello',root-12+h[1],5.58,.086,1);
    }else if(k==='elevenseconds'){
      if(i===1||i===4)beat('harp',root-12+h[i===1?3:4],2.01,.127,i===4?4:0,.079);
      if(i===3&&b%4!==3)beat('brush',60,.41,.048,2);
      if(i===0&&b%4===1)beat('bell',root+12+h[3],2.66,.062,3,.409);
    }else if(k==='outofframe'){
      if(i===0)beat('cello',root-12+h[1],6.94,.105,1);
      if(i%4===2)beat('piano',root-12+h[i===2?3:4],1.9,.115,3,.108);
      if(i===1&&b%4===0)beat('celesta',root+16,1.56,.074,4,.32);
      if(i===5&&b%4===0)beat('celesta',root+21,2.14,.074,0,.27);
    }else if(k==='yardbell'){
      if(i%4===2)beat('pluck',root-12+h[i===2?2:3],1.03,.14,i===2?3:1,.046);
      if(i===1&&b%4===0)beat('china',root+19,.27,.055,1,.06);
      if(i===4)beat('brush',53,.58,.048,3,.106);
    }else if(k==='turnstile'){
      if(i===2||i===4)beat('harp',root-12+h[i===2?3:2],2.6,.1,i===2?1:3,.12);
      if(i===0&&b%2)beat('cello',root-12+h[1],5.75,.084,1);
      if(i===5&&b%4===2)beat('celesta',root+19,2.0,.07,3,.08);
    }else if(k==='bankholiday'){
      if(i===0||i===3)beat('pluck',root-12+h[i===0?1:2],.8,.16,2);
      if(i===2||i===5)beat('brush',64,.51,.071,3,.12);
      if(i===4&&b%4===3)beat('bell',root+12+h[2],1.85,.083,1,.13);
    }else if(k==='moontide'){
      if(i===0)beat('cello',root-12+h[1],7.88,.096,1);
      if(i===2||i===5)beat('harp',root-12+h[i===2?3:4],3.83,.079,i===2?3:0,.14);
      if(i===7&&b%4===2)beat('celesta',root+19,2.93,.065,4,.345);
    }else if(k==='pawprints'){
      if((i===1||i===3)&&b%4!==3)beat('pluck',root-12+h[i===1?2:3],.65,.097,i===1?0:4,.041);
      if(i===2&&b%4===3)beat('china',root+16,.19,.054,2,.265);
      if(i===0&&b%2)beat('brush',60,.37,.037,3);
    }else if(k==='tealeaves'){
      if(i===0)beat('cello',root-12+h[1],6.8,.067,1);
      if((i===3||i===5)&&b%4!==3)beat('harp',root-12+h[i===3?3:4],2.6,.084,i===3?3:1,.08);
      if(i===6&&b%4===3)beat('celesta',root+12+h[3],2.75,.056,4,.31);
    }else if(k==='upright'){
      if(i===0||i===1)beat('piano',root-12+h[i?3:2],2.25,.077,i?3:1,.06);
      if(i===4)beat('harp',root-12+h[4],1.84,.1,3,.078);
      if(i===2&&b%4===2)beat('cello',root-12+h[1],3.72,.088,1);
    }else if(k==='hoist'){
      if(i%4===0)beat('mallet',root-12+h[i===0?2:1],2,.094,i?3:1,.063);
      if(i===1||i===5)beat('china',root+7,.16,.04,1,.038);
      if(i===6&&b%2)beat('celesta',root+h[4],2.52,.082,4,.17);
    }else if(k==='castors'){
      if(i===2||i===6)beat('brush',58,.42,.062,i===2?1:3);
      if(i===1||i===4)beat('piano',root-12+h[i===1?3:2],1.14,.113,4,.107);
      if(i===0&&b%4===1)beat('pluck',root+h[3],.78,.076,1,.09);
    }else if(k==='fourhands'){
      if(i===0)beat('cello',root-12+h[1],5.7,.067,1);
      if(i===3||i===5)beat('piano',root+(b%4===3?0:-12)+h[i===3?2:3],2.36,.083,3,.047);
      if(i===4&&b%4===2)beat('celesta',root+19,2.61,.047,4,.24);
    }else if(k==='handrail'){
      if(i===2||i===6)beat('piano',root-12+h[i===2?2:3],1.58,.096,i===2?1:3,.06);
      if(i===4)beat('brush',62,.36,.042,3);
      if(i===7&&b%2)beat('pluck',root+h[1],.94,.088,0,.1);
    }else if(k==='puddles'){
      if(i===1||i===4)beat('pluck',root-12+h[i===1?3:2],1.36,.121,i===1?1:3,.08);
      if(i===0&&b%2)beat('cello',root-12+h[1],5.22,.066,1);
      if(i===5&&b%4===1)beat('celesta',root+16,1.44,.061,4,.09);
    }else if(k==='sparrows'){
      if(i%4===1)beat('harp',root-12+h[i===1?2:3],3.03,.111,3,.093);
      if(i===0)beat('cello',root-12+h[1],7.12,.076,1);
      if(i===7&&b%4===3)beat('celesta',root+19,1.98,.052,4,.23);
    }else if(k==='rider'){
      if(i===0||i===4)beat('pluck',root-12+h[i?3:1],1.12,.135,i?4:0);
      if(i===1||i===3||i===5)beat('brush',60,.38,.042,i===1?3:1,.07);
      if(!quiet&&i===2)beat('mallet',root-12+h[2],1.52,.072,2);
      if(b%4===3&&i===4)beat('bell',root+h[4],2.57,.071,3);
      if(full&&i===5&&b%2===0)beat('breath',root+h[1],2.87,.081,1,.04);
    }else if(k==='tail'){
      if(i===1||i===5){
        beat('pluck',root-12+h[i===1?2:3],.65,.139,i===1?4:0);
        if(!quiet)beat('brush',60,.3,.069,1,.048);
      }
      if(i===3&&b%2===1)beat('bass',bass+7,1.4,.126);
      if(i===7&&b%2===0)beat('mallet',root+h[3],.63,.074,4,.13);
      if(full&&i===4)beat('cello',root-12+h[1],.88,.113,2);
    }else if(k==='spring'){
      const slot=(i+8*(b%2))%16;
      if(slot===0||slot===5||slot===10||slot===13)
        beat('pluck',root-12+h[slot===0?1:slot===10?2:3],.61,.123,slot<8?1:3);
      if((i%2)&&b%4!==3)beat('brush',60,.24,.042,i===1?0:4);
      if(i===6&&b%4===2)beat('bell',root+h[3],1.41,.079,2);
      if(full&&i===2)beat('cello',root-12+h[2],3.9,.068,1);
    }else if(k==='cord'){
      if(i===0&&b%4!==0)beat('bell',root+12+h[1],3.1,.055,lower?3:1);
      if(i===1||i===4&&b%4!==3)beat('celesta',root-12+h[i===1?1:3],1.57,.076,i===1?0:4);
      if(i===3&&b%2===0)beat('piano',root-12+h[2],1.91,.092,lower?0:4);
      if(b===15&&i===5)beat('china',root+7,.34,.063,2);
    }else if(k==='press'){
      if(i===0||i===3||i===6){
        beat('mallet',root-12+h[i===0?1:i===3?3:4],1.34,.139,i===3?3:1);
        beat('brush',60,.36,.042,i===3?0:4,.05);
      }
      if(i===2||i===5)beat('pluck',root-12+h[i===2?2:1],.8,.098,i===5?1:3);
      if(!quiet&&i===7)beat('china',root+h[3]+12,.57,.064,3);
      if(full&&i===3)beat('bass',bass+7,2.3,.11);
    }else if(k==='noon'){
      if(!i||i===2)beat('piano',root-12+h[i?3:1],1.84,.112,1);
      if(i===2)beat('bass',bass+7,1.53,.09);
      if(i===1||i===4)beat('mallet',root-12+h[i===1?2:4],1.08,.084,4);
      if(i===4&&b%4===3)beat('bell',root+12+h[1],1.98,.071,3,.08);
    }else if(k==='kitchen'){
      if(i===0||i===3)beat('mallet',root-12+h[i===0?1:3],1.48,.099,i===0?1:3);
      if(i===2||i===5&&b%2===1){
        beat('china',root+h[i===2?3:2]+12,.73,.076,i===2?4:0);
        if(i===5&&b%4===3)beat('china',root+h[1]+12,.47,.06,1,.48);
      }
      if(i===4&&full)beat('brush',60,.49,.056,4);
      if(i===3&&b%4===1)beat('bass',bass+7,1.15,.11);
      if(i===1||i===4)beat('pluck',root-12+h[i],.85,.086,i===1?0:3);
    }else if(k==='ice'){
      if(!i||i===3)beat('harp',root-12+h[i===0?1:3],2.8,.148,i===0?1:3,.02);
      if(!quiet&&i%2===0)beat('piano',root-12+h[1+(i>>1)],1.4,.079,4-i,.085);
      if(b%4===3&&i===5)beat('bell',root+h[2]+12,2.97,.083,Math.floor(b/4));
      if(full&&b%2===0&&i===1)beat('breath',root+h[4],3.95,.053,3,.21);
    }else if(k==='village'){
      // The rooms join the band in the order the children open them.
      if(i===2||i===6)beat('pluck',root-12+h[3],1.15,.114,i===2?0:4);
      if(built>=1&&i%2===1)beat('mallet',root+h[1+(i>>1)],.78,.062,i<4?0:4);
      if(built>=2&&i===4)beat('bass',bass+7,1.81,.109);
      if(built>=3&&(i===2||i===7))beat('brush',60,.5,.071,1);
      if(built>=4&&i===0)beat('strings',root+h[1],5.5,.059,4);
      if(built>=5&&b%4===3&&i>=4)beat('bell',root+h[8-i],.96,.072,i%2?1:3);
      if(homes.festival&&i%4===0)beat('kick',60,.71,.086,2);
    }else if(k==='glass'){
      // Widely spaced left-hand keys. The third note is missing every
      // other bar. A faint, high octave answers from somewhere off screen.
      if(!i)beat('piano',bass,4.7,.169,1);
      if(i===1||i===4&&b%2===0)beat('piano',root-12+h[i===1?3:2],2.3,.113,1,.044);
      if(i===3&&b%4!==3)beat('piano',root+h[1],1.8,.084,3,.015);
      if(pass&&i===5&&b%4===1)beat('bell',root+12+h[3],3.2,.054,4,.07);
    }else if(k==='gears'){
      const w=[1,3,2,4,3,1,2][i];
      beat(b%2?'pluck':'mallet',root-12+h[w],.72,.095,i%2?0:4);
      if(i===2||i===4)beat('bass',bass+(i===2?7:12),1.1,.103);
      if(i===6||full&&i===3)beat('brush',60,.38,.055,1);
    }else if(march){
      if(i===2||i===4||i===6)beat('bass',bass+(i===4?7:12),1.28,.119);
      if(i===2||i===6){
        beat('snare',60,.67,.108,3);
        for(const v of [2,3])beat('horn',root-12+h[v],.84,.071,1);
      }
      if(!(i%4))beat('kick',60,.78,.153);
      if(!quiet&&b%4===3&&i>=6){beat('snare',60,.31,.073,4,.48);if(i===7)beat('snare',60,.28,.062,4);}
    }else if(k==='skip'){
      if(i===4)beat('bass',bass+7,1.72,.14);
      if(i===6&&b%2===1)beat('bass',root-24+chords[p.harmony[(b+1)%16]][0]-1,1.6,.094);
      if(i===2||i===5||i===7&&b%2===0){
        for(const v of [1,2,3])beat('piano',root-12+h[v],.82,.072,v===2?1:4);
      }
      if(i%2===1&&!quiet)beat('brush',60,.36,.043,4);
      if(!(i%4)&&full)beat('kick',60,.74,.09,1);
    }else if(k==='ride'){
      if(i===3)beat('bass',bass+7,2.43,.131);
      if(!quiet||i===1||i===4){
        const j=[1,3,4,2,3,4][i];
        beat(full?'harp':'pluck',root-12+h[j],1.37,.086,i<3?0:4);
      }
      if(full||b>7){
        if(!i||i===3)beat('kick',60,.92,.11);
        if(i===4)beat('snare',60,.44,.06,3);
        if(b%4===3&&i===5)beat('brush',60,.5,.061,4);
      }
    }else if(k==='waltz'){
      if(i===2||i===4)for(const v of [2,3])beat('piano',root-12+h[v],1.12,.078,3);
      if(i===5&&full)beat('pluck',root+h[1],.8,.076,0);
      if(i===4&&full&&b%2===1)beat('bass',bass+12,1.68,.078,2);
    }else{
      const figure=m===8?[1,3,4,2,3,2,4,3]:[1,3,4,2,3,4];
      const j=figure[i];
      if(k==='letter'&&quiet){
        if(!i||i===3&&b%2)beat('piano',root-12+h[j],2.8,.072,1);
      }else if(!i||i===2||i===4||full&&i!==m-1){
        beat(k==='still'||k==='letter'?'piano':'harp',root-12+h[j],1.98,.068,i%3?1:4,.067);
      }
      if(b%4===3&&i===m-2&&!quiet)beat('bell',root+12+h[1],1.94,.046,4,.08);
    }
    song.next+=beatLength(p,song.index);song.index=(song.index+1)%(m*48);
    if(!song.index)song.wrapAt=song.next;
  }

  // The transport schedules a short way ahead on the audio clock. A slow
  // frame cannot dump all the missed beats on the player at once.
  function pump(){
    clearTimeout(driver);driver=0;
    if(!performanceBus||ac.state!=='running')return;
    if(document.hidden||away||!playing||time.lightsOut){sync();return;}
    const now=ac.currentTime,song=performanceBus;
    if(song.next<now-.05)song.next=now+.025;
    while(song.next<now+.16)scoreTick(song);
    driver=setTimeout(pump,51);
  }
  function hush(){
    clearTimeout(driver);driver=0;
    if(performanceBus){release(performanceBus,true);performanceBus=null;}
    if(ac&&ac.state==='running')ac.suspend().catch(()=>{});
  }
  let duckEnd=0,quietSetting;
  function adjust(){
    if(!master)return;
    const quiet=performance.now()<duckEnd;
    quietSetting=prefs().quiet;
    ramp(master.gain,(quietSetting?.19:.51)*(quiet?.2:1),quiet?.057:.22);
  }
  function duck(ms=1400){
    if(!performanceBus)return;
    duckEnd=Math.max(duckEnd,performance.now()+Math.min(120000,Math.max(100,Number(ms)||1400)));
    clearTimeout(muting);adjust();
    muting=setTimeout(adjust,Math.ceil(duckEnd-performance.now())+5);
  }
  function route(){
    if(window.FarmMediaDock?.playing)return '';
    if(document.querySelector('#abc-angry,#abc-house[open][data-edition=btsHouse]'))return '';
    const dialog=document.querySelector('#modal[open]');
    if(dialog){
      const tag=dialog.querySelector('[data-score]')?.dataset.score;
      if(tag==='mute')return '';
      if(Object.hasOwn(pieces,tag))return tag;
      if(dialog.dataset.kind==='life-score'&&preview)return preview;
      if(dialog.dataset.kind==='life-mark'||dialog.querySelector('.bk-slots,#dx-sound')||
          dialog.querySelector('#modal-title')?.textContent==='Headphones')return '';
      const page=dialog.querySelector('[data-book]')?.dataset.book;
      if(page){
        if(page==='workshop'||page==='sudo')return 'gear';
        if(page==='school')return 'class';
        if(page==='radical')return 'night';
        return 'ink';
      }
    }
    if(area==='london-room-jewry')return 'lchaim';
    if(area==='booth-lane')return 'crossing';
    if(['neighbor-cutting','neighbor-shed','neighbor-glass','neighbor-oven','neighbor-stairs'].includes(area))return 'wheel';
    if(area==='thursday-river')return 'ferryride';
    if(area.startsWith('thursday-'))return FarmYears.age()===28?'supperbell':'thursdays';
    if(area.startsWith('dawn-'))return 'dawnwatch';
    if(['rivercity-gate','rivercity-archive','rivercity-dig'].includes(area))return 'shards';
    if(area.startsWith('rivercity-')){
      const s=window.FarmRiver?.ready();
      return s&&FarmRiver.flood(s)?'torrent':'silt';
    }
    if(area.startsWith('backroad-'))return 'backroad';
    if(area.startsWith('hill-'))return 'signalhill';
    if(area.startsWith('nocturne-'))return 'sleepwalker';
    if(area==='sky-sea')return window.FarmSkySea?.deep?.()?'columns':'updraft';
    if(area.startsWith('sky-deep'))return 'columns';
    if(area.startsWith('sky-upper'))return 'teacup';
    if(area.startsWith('sky-dock'))return area==='sky-dock7'?(FarmSky.state().ending?'daywater':'minutehand'):'updraft';
    if(area.startsWith('flat-court'))return 'stairlight';
    if(area.startsWith('flat-'))return 'cushion';
    if(area.startsWith('measure-'))return /^measure-(tank|drive|wheel|below)$/.test(area)?'waterwheel':'calipers';
    if(area.startsWith('dayoff-'))return area==='dayoff-bus'||area==='dayoff-yard'?'busfare':'picnic';
    if(area.startsWith('midnight-'))return area==='midnight-market'||area==='midnight-dock'?'aisles':'porchlight';
    if(area.startsWith('lot-'))return area==='lot-pier'?'turnstile':'yardbell';
    if(area.startsWith('lift-'))return area==='lift-car'?'hoist':area==='lift-flat'||area.startsWith('lift-seam')?'fourhands':'upright';
    if(area.startsWith('cord-'))return 'receiver';
    if(area.startsWith('bindery-')){
      if(area==='bindery-stage')return 'paperback';
      if(time.night||['bindery-letter','bindery-stacks','bindery-garden','bindery-dinner'].includes(area))return 'edges';
      return 'imprint';
    }
    if(area.startsWith('noon-'))return 'noon';
    if(area.startsWith('winter-'))return 'lanterns';
    if(area.startsWith('hours-'))return 'mornings';
    if(area.startsWith('optimal-'))return 'shuttle';
    if(area.startsWith('reach-'))return 'reach';
    if(area.startsWith('loop-')){
      if(['loop-quay','loop-steps','loop-book'].includes(area))return 'tideline';
      if(area==='loop-hall')return 'paperback';
      if(area==='loop-garage'&&time.night)return 'lamps';
      return 'greenway';
    }
    if(area.startsWith('row-')){
      const k=area.slice(4);
      return k==='river'?'forest':k==='cinema'?'paperback':k==='table'?'chalk':
        k==='studio'?'sparks':k==='roof'||time.night&&k==='square'?'afterhours':'platform';
    }
    if(area.startsWith('coast-'))return ['grove','station','breakfast','flat','pools'].includes(area.slice(6))?'orange':'lamps';
    if(area.startsWith('campus-'))return ['rink','shelves','glass','snow'].includes(area.slice(7))?'snow':
      area==='campus-window'?'unwritten':area==='campus-tide'?'west':area==='campus-office'?'ink':'chalk';
    if(area==='jing-flat')return 'blueGlass';
    if(area==='jing-landing'||area==='jing-club')return 'forest';
    if(area==='call-street')return time.night?'night':'secondCup';
    if(area==='call-hall')return '';
    if(['parents','parents-up'].includes(area)&&!FarmYears.future()&&window.FarmCallClock){
      const duty=FarmCallClock.state(time);
      if(duty.hard&&(duty.phase==='kitchen'||duty.echo)||duty.phase==='ring')return '';
      if(duty.away||duty.phase==='kitchen')return 'secondCup';
    }
    if(area==='isla-vista')return 'unwritten';
    if(area==='annex')return time.night||FarmLife.get('bellSong')?'brass':'class';
    if(area==='clocks')return 'brass';
    if(area==='bits')return 'sparks';
    if(area==='bindery')return 'gear';
    if(area==='stacks')return 'ink';
    if(area==='garden')return 'letter';
    if(FarmLife.get('age',3)===28)return 'chair';
    if(area==='upstairs')return 'arms';
    if(area==='rabbit')return time.night?'night':time.morningLuna?'arms':'hook';
    if(area==='parents'||area==='parents-up')return time.christmas?'december':'band';
    if(area==='school')return 'class';
    if(area==='trading')return 'trial';
    if(area==='edmonton')return 'snow';
    if(area==='carolina')return 'december';
    if(['elsewhen','apartment','grandma'].includes(area))return 'else';
    if(['briarwood','oakhurst','yard'].includes(area))return 'orchard';
    if(['santabarbara','california','escondido'].includes(area))return 'west';
    if(area==='cowboys')return 'town';
    if(area?.startsWith('food-'))return 'town';
    if(['town','panera','heb','bbq','ihop'].includes(area))return 'town';
    if(time.night)return 'night';
    if(time.minutes<480)return 'west';
    return 'road';
  }
  function sync(gesture=false,index=0){
    scene=route();
    if(!playing||time.lightsOut||away||document.hidden||!scene||!prefs().enabled){
      if(ac)hush();
      return;
    }
    if(!available)return;
    if(!ac&&!gesture&&!navigator.userActivation?.hasBeenActive)return;
    try{
      if(!ac)createAudio();
      if(ac.state!=='running'){
        if(!gesture&&performanceBus)return;
        ac.resume().catch(()=>{});
      }
      if(performanceBus?.piece.id===scene){
        if(prefs().quiet!==quietSetting)adjust();
        if(!driver)pump();
        return;
      }
      if(performanceBus)release(performanceBus,false);
      performanceBus=bus(pieces[scene],index);
      adjust();pump();
    }catch{
      available=false;
      if(ac)hush();
    }
  }
  function update(place,now,active){
    area=place||'outside';time=now||{};playing=!!active;
    if(!playing)preview='';
    sync();
  }
  const active=()=>playing&&prefs().enabled;
  function wake(){
    if(active()&&(!ac||ac.state!=='running'))sync(true);
  }
  function watch(){
    const dialog=document.querySelector('#modal');
    if(!dialog)return;
    new MutationObserver(()=>{
      if(!dialog.open||dialog.dataset.kind!=='life-score')preview='';
      if(active())sync();
    }).observe(dialog,{attributes:true,attributeFilter:['open','data-kind','data-score'],childList:true,subtree:true});
  }
  // A saved preference never bypasses the platform audio gesture requirement.
  document.addEventListener('pointerup',wake,true);
  document.addEventListener('keydown',wake,true);
  document.addEventListener('visibilitychange',()=>{if(active())sync();});
  window.addEventListener('pagehide',()=>{away=true;hush();});
  window.addEventListener('pageshow',()=>{away=false;if(active())sync();});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch,{once:true});
  else watch();

  // Small record sleeves share a horizon and a palette with the player.
  // The light, sky and little details vary from one arrangement to the next.
  const sleeveColors=[
    ['#393267','#a25375','#ef8565','#ffd48a','#502e57','#292042','#191b36'],
    ['#28377d','#5269ae','#67aabe','#b6ece4','#365c84','#253963','#1c2144'],
    ['#3c2458','#67407f','#b36799','#fdad8f','#603969','#382958','#221d3b'],
    ['#275979','#408d9c','#93cfa2','#fedb8a','#42786d','#225559','#152e42'],
    ['#533758','#a94362','#e37059','#f8b257','#64334b','#39253e','#211c35']
  ];
  function sleeve(canvas,id){
    const {rect:r,ellipse:e,poly:f}=FarmArt.brush(canvas.getContext('2d'));
    const seed=Object.keys(pieces).indexOf(id),noise=i=>FarmArt.noise(i,seed);
    const sea='west bottles thursdays teacup updraft chalk unwritten starfish tideline daywater ferryride silt shards torrent columns brasswater minutehand coast'.split(' ').includes(id);
    const town='town trial gear sparks class brass platform afterhours noon crossing bankholiday turnstile outlet aisles till yardbell'.split(' ').includes(id);
    const snow=['snow','december','lanterns','dawnwatch'].includes(id);
    const palette=sleeveColors[snow?1:seed%5];
    const [top,mid,glow,sun,haze,hill,ink]=palette,cream='#fff3b5';
    for(const [y,c] of [[0,top],[12,mid+'40'],[17,mid+'70'],[22,mid],[29,glow+'68'],[34,glow+'9e'],[39,glow],[46,sun+'85'],[51,sun]])r(0,y,144,96-y,c);
    const sx=101+noise(70)%20;
    e(sx,34,22,22,sun+'20');e(sx,34,17,17,sun+'50');e(sx,34,13,13,cream);
    if(seed%4===1)e(sx-4,30,11,11,mid);
    for(let i=0;i<90;i++){
      const x=noise(i)%144,y=noise(i+918)%30;
      r(x,y,1,1,i%3?cream+'8f':cream);if(!i||i%29===0){r(x-1,y,3,1,cream);r(x,y-1,1,3,cream);}
    }
    for(let i=0;i<6;i++){
      const x=noise(i+5)%144,y=25+noise(i+31)%20;
      r(x-13,y,26,1,sun);r(x-4,y-1,10,1,sun);r(x+5,y+2,14,1,cream+'99');
    }
    for(let j=0;j<2;j++)for(let x=0;x<144;x++){
      const y=44+j*9+Math.round(7*Math.sin(x/16+j*2+seed)+4*Math.cos(x/10))+noise((x>>2)+j)%3;
      r(x,y,1,96-y,j?hill:haze);
    }
    function fir(x,y,h){
      r(x-1,y-h+3,2,h,ink);
      for(let j=1;j<=3;j++){
        const u=y-h+(j-1)*h/5,b=Math.floor(j*h/11),v=Math.round(u+h*.39);
        f([[x,Math.round(u)],[x-b,v],[x+b+1,v]],ink);
        if(snow)f([[x,Math.round(u)],[x-b+1,v-1],[x,v-4]],'#b2d5e6');
      }
    }
    if(town){
      for(let x=0;x<144;x+=12){
        const y=32+noise(x)%25;
        r(x,y,11,70-y,hill);r(x+3,y-4,4,4,hill);
        for(let i=0;i<7;i++)for(let k=0;k<2;k++)
          r(x+2+k*4,y+3+i*5,2,3,noise(x+3*i+k)%3?haze:sun);
      }
      r(59,27,14,49,hill);r(61,23,10,5,hill);r(64,14,3,10,hill);
      for(let i=0;i<3;i++)r(61+i*4,28,1,39,sun);
    }
    if(sea||town){
      r(0,62,144,34,hill);r(0,62,144,2,glow);
      for(let i=0;i<162;i++){
        const x=noise(i+10)%144,y=63+noise(i)%33;
        r(x,y,1+i%9,1,Math.abs(x-sx)<10?(i%2?sun:cream):i%3?haze:ink);
      }
    }
    if(sea){
      f([[0,59],[27,60],[43,72],[60,75],[71,83],[0,91]],ink);
      f([[28,31],[36,31],[41,72],[23,72]],ink);r(29,34,6,30,cream);
      r(28,47,8,7,glow);r(27,56,10,11,cream);
      r(24,27,16,8,ink);r(27,28,10,5,sun);r(25,25,14,2,ink);r(30,22,4,3,ink);
      f([[37,30],[100,20],[100,40]],cream+'36');
      f([[85,65],[94,53],[94,65]],cream);r(84,66,15,2,ink);
    }else if(!town){
      for(let i=0;i<22;i++)fir(i*7,69,8+noise(i+34)%22);
      f([[0,70],[33,63],[65,66],[130,89],[144,89],[144,96],[0,96]],ink);
      // A light through the kitchen window, a plume of smoke and a path.
      r(39,45,27,22,hill);r(38,52,30,16,ink);r(43,33,5,18,ink);
      for(let j=0;j<4;j++)e(45-j*2,30-j*3,2+j,1+j%2,cream+'85');
      f([[31,53],[52,35],[74,53]],ink);f([[40,51],[52,40],[65,51]],haze);
      r(50,45,5,5,sun);r(52,45,1,5,ink);
      for(const x of [41,58]){
        r(x,55,7,7,sun);r(x+1,56,5,5,cream);r(x+3,55,1,7,ink);r(x,58,7,1,ink);
      }
      r(50,55,6,13,glow);r(51,55,4,9,sun);
      f([[50,68],[57,68],[76,75],[62,81],[92,96],[57,96],[46,81],[67,75]],haze);
      for(let j=0;j<17;j++)r(52+noise(j)%39,71+noise(j+80)%23,2,1,sun+'99');
    }
    for(const x of [3,15,132,141])fir(x,96,31+noise(x)%36);
    for(let i=0;i<68;i++){
      const x=noise(i+234)%144,y=80+noise(i+72)%18;
      if(x<39||x>108){r(x,y,2,16,ink);r(x,y-1,2,2,i%3?haze:glow);}
    }
    if(snow)for(let j=0;j<160;j++)r(noise(j)%144,noise(j+7)%96,1,1,cream);
    return palette;
  }

  // A beat index is the scheduler's next note. Convert it to a listening
  // position using the actual audio clock, including the slowed cadences.
  function timeline(p){
    const points=[0];
    for(let i=0;i<48*p.meter;i++)points.push(points.at(-1)+beatLength(p,i));
    return points;
  }
  function listen(start){
    const fromPhone=start==='library';
    const ids=Object.keys(pieces);
    const records=FarmRecords.catalog,collection={...pieces,...records};
    const elIds=Object.keys(records),allIds=[...ids,...elIds];
    const liked=FarmLife.get('scoreLikes',[]);
    const hearts=new Set(Array.isArray(liked)?liked.filter(id=>allIds.includes(id)):[]);
    let current=pieces[route()]||pieces.road,points=timeline(current),hold=0;
    let favorites=false,queue=ids,library=false,moving=false,repeat=false,endRecord=null,recordId=null;
    const icon={
      play:'M6 3v18l15-9Z',pause:'M5 4h5v16H5zm9 0h5v16h-5z',
      prev:'M4 4h3v16H4zm16 0L7 12l13 8Z',next:'M20 4h-3v16h3zM4 4l13 8-13 8Z',
      heart:'M12 21 3 12Q-1 5 6 3Q10 2 12 6Q14 2 18 3Q25 5 21 12Z',
      quiet:'M3 9h4l6-5v16l-6-5H3Z M16 8q4 4 0 8',volume:'M3 9h4l6-5v16l-6-5H3Z M16 8q4 4 0 8M19 5q7 7 0 14',
      world:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M3 12h18M12 3q-8 9 0 18q8-9 0-18Z',
      list:'M3 4v16M8 4v16M13 4v16M17 4l4 16',
      loop:'M4 11V9q0-3 3-3h12l-3-3m3 3-3 3M20 13v2q0 3-3 3H5l3 3m-3-3 3-3',
      search:'M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0M15 15l6 6',
      notes:'M8 18a3 2 0 1 0-6 0a3 2 0 1 0 6 0V6l13-3v12a3 2 0 1 0-6 0a3 2 0 1 0 6 0',
      back:'M10 5l-7 7 7 7M4 12h17'
    };
    function glyph(id,fill=false){
      const solid=fill||['play','pause','prev','next'].includes(id);
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icon[id]+'" fill="'+(solid?'currentColor':'none')+
        '" stroke="currentColor" stroke-width="'+(solid?1:2)+'" stroke-linejoin="round" stroke-linecap="round"/></svg>';
    }
    const button=(action,label,shape,caption='')=>'<button type="button" data-choice="score-'+action+
      '" aria-label="'+label+'" title="'+label+'">'+glyph(shape)+caption+'</button>';
    const root=FarmPage.show('Tubes',
      '<div class="mix"><div class="mix-quote">“The internet is a series of tubes.”</div><div class="mix-find">'+glyph('search')+
      '<input type="search" enterkeyhint="search" autocapitalize="off" autocomplete="off" aria-label="Find music by title or place" placeholder="Song or artist">'+
      '<button type="button" class="mix-cover" aria-label="Edit cover">Cover</button></div>'+
      '<div class="mix-photo" hidden><input type="file" accept="image/*" hidden>'+
      '<button type="button" class="mix-choose">Pixelate photo</button><button type="button" class="mix-reset">Restore art</button></div>'+
      '<section class="mix-player">'+
      '<canvas width="144" height="96" class="mix-art" aria-hidden="true"></canvas>'+
      '<div class="mix-meta"><div aria-live="polite"><h3></h3><span></span></div>'+
      button('heart','Add to favorites','heart')+'</div>'+
      '<div class="mix-time"><span></span><input type="range" aria-label="Playback position" min="0" step="0.1"><span></span></div>'+
      '<div class="mix-transport">'+button('quiet','Quiet volume','volume')+
       button('previous','Previous track','prev')+button('switch','Play','play')+
       button('next','Next track','next')+button('repeat','Repeat track','loop')+'</div>'+
      '<div class="mix-modes">'+button('list','Open library','list','Library')+
      button('auto','Follow the world','world','Follow world')+'</div>'+
      '<div class="mix-status"></div></section>'+
      '<section class="mix-library" hidden>'+
      '<div class="mix-filters">'+button('all','All','notes','All')+
       button('liked','Favorites','heart','Favorites')+'</div>'+
       '<section class="mix-record" hidden><div class="mix-stage"></div>'+
        '<div class="mix-playing"><div aria-live="polite"><h3></h3><p></p></div>'+
        '<a target="_blank" rel="noopener" aria-label="Open original recording">'+
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5H5v14h14v-7M11 13 20 4m-7 0h7v7" fill="none" stroke="currentColor" stroke-width="2"/></svg></a>'+
        '<button type="button" class="mix-stop" aria-label="Close video" title="Close video">'+
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M5 19 19 5" stroke="currentColor" stroke-width="3"/></svg></button></div>'+
       '</section><div class="mix-list"></div>'+
       '<div class="mix-bar">'+button('back','Back to player','back')+
       '<button type="button" data-choice="score-now"><b></b><small></small></button>'+
       button('toggle','Play','play')+'</div></section></div>',[],'score');
    const find=s=>root.querySelector(s),choice=key=>find('[data-choice=score-'+key+']');
    const artwork=find('.mix-art'),seek=find('.mix-time input'),search=find('input[type=search]'),list=find('.mix-list');
    const secs=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
    const set=(key,action)=>choice(key).onclick=action;
    const label=(key,title)=>{choice(key).title=title;choice(key).setAttribute('aria-label',title);};
    const pressed=(key,value)=>choice(key).setAttribute('aria-pressed',String(value));
    const player=find('.mix-player'),shelf=find('.mix-library');
    const downloads=FarmTubes.attach(find('.mix'),records);
    const playingDownload=downloads.button();
    let playingEdition;
    if(playingDownload)find('.mix-playing a').before(playingDownload);
    const position=()=>{
      if(!performanceBus||performanceBus.piece!==current)return hold;
      const {next,index,wrapAt}=performanceBus;
      if(!index&&!wrapAt)return 0;
      return Math.min(points.at(-1),Math.max(0,(index?points[index]:points.at(-1))+ac.currentTime-next));
    };
    function meter(seconds){
      const elapsed=find('.mix-time span');
      if(elapsed.textContent!==secs(seconds))elapsed.textContent=secs(seconds);
      seek.value=seconds;seek.style.setProperty('--progress',100*seconds/points.at(-1)+'%');
      seek.setAttribute('aria-valuetext',secs(seconds)+' of '+secs(points.at(-1)));
    }
    function render(){
      const {enabled,quiet}=prefs();
      const [top,mid]=sleeve(artwork,current.id);
      FarmRecords.custom(artwork,current.id);
      modal.style.setProperty('--mix-sky',top);modal.style.setProperty('--mix-glow',mid);
      find('.mix-meta h3').textContent=find('.mix-bar b').textContent=current.title;
      find('.mix-meta span').textContent=find('.mix-bar small').textContent=current.where;
      find('.mix-time span:last-child').textContent=secs(points.at(-1));
      seek.max=points.at(-1);meter(position());
      for(const id of ['switch','toggle']){
        choice(id).innerHTML=glyph(enabled?'pause':'play');label(id,enabled?'Pause':'Play');
      }
      pressed('quiet',quiet);label('quiet',quiet?'Restore regular volume':'Quiet volume');
      choice('quiet').innerHTML=glyph(quiet?'quiet':'volume');
      pressed('auto',!preview);pressed('repeat',repeat);
      pressed('heart',hearts.has(current.id));
      choice('heart').innerHTML=glyph('heart',hearts.has(current.id));
      label('heart',hearts.has(current.id)?'Remove from favorites':'Add to favorites');
      find('.mix-status').textContent=!available?'Sound is unavailable on this device.':
        time.lightsOut?'Music resumes in the morning.':!route()?'A quiet moment.':
        preview?'Close to follow the world again.':'Music changes as you travel.';
      if(library)tracks();
    }
    function select(id,autoplay=true){
      window.FarmMediaDock?.stop();
      preview=id;
      current=pieces[id]||pieces[route()]||pieces.road;
      points=timeline(current);hold=0;
      if(autoplay&&!prefs().enabled)FarmLife.set('score',{...prefs(),enabled:true});
      if(performanceBus?.piece===current){
        release(performanceBus,true);performanceBus=null;
      }
      sync(true);render();
    }
    function skip(by){
      const at=queue.indexOf(current.id);
      select(queue[(Math.max(0,at)+by+queue.length)%queue.length]);
    }
    function toggle(){
      const {enabled}=prefs();
      if(enabled)hold=position();
      FarmLife.set('score',{...prefs(),enabled:!enabled});
      sync(true,beat(hold));render();
    }
    function favorite(id){
      if(hearts.has(id))hearts.delete(id);else hearts.add(id);
      FarmLife.set('scoreLikes',[...hearts]);render();
    }
    const beat=seconds=>Math.max(0,Math.min(points.length-2,points.findLastIndex(t=>t<=seconds)));
    seek.oninput=()=>{moving=true;meter(Number(seek.value));};
    seek.onchange=()=>{
      moving=false;hold=Number(seek.value);
      if(performanceBus){
        release(performanceBus,true);performanceBus=null;sync(true,beat(hold));
      }
    };
    seek.onpointercancel=()=>{moving=false;};
    set('switch',toggle);set('toggle',toggle);
    set('next',()=>skip(1));set('previous',()=>skip(-1));
    set('quiet',()=>{FarmLife.set('score',{...prefs(),quiet:!prefs().quiet});adjust();render();});
    set('auto',()=>{queue=ids;repeat=false;select('',false);});
    set('repeat',()=>{repeat=!repeat;if(repeat&&!preview)preview=current.id;render();});
    set('heart',()=>favorite(current.id));
    function libraryMode(show,keep=false){
      if(!show)endRecord?.();
      library=show;player.hidden=show;shelf.hidden=!show;
      find('.mix-cover').hidden=show;find('.mix-photo').hidden=true;
      modal.scrollTop=0;
      if(!keep){search.value='';favorites=false;}
      if(show){tracks();list.scrollTop=0;downloads.scan?.();}
      else list.replaceChildren();
    }
    const screens=[];
    function remember(){
      screens.push({library,favorites,q:search.value,y:list.scrollTop});
      if(screens.length>48)screens.shift();
    }
    function up(){
      if(downloads.back())return true;
      const shrink=find('.mix-stage .reel-theater [data-movie=size]');
      if(shrink){shrink.click();return true;}
      if(endRecord){endRecord();return true;}
      const cover=find('.mix-photo');
      if(!cover.hidden){cover.hidden=true;return true;}
      const prior=screens.pop();
      if(!prior&&(!library||fromPhone))return false;
      if(!prior){libraryMode(false);return true;}
      favorites=prior.favorites;search.value=prior.q;
      libraryMode(prior.library,true);list.scrollTop=prior.y;return true;
    }
    FarmNavigation.onBack(up,root);
    set('list',()=>{remember();libraryMode(true);});
    label('back','Back');set('back',()=>{if(!up())handleBack();});
    set('now',()=>{remember();libraryMode(false);});
    for(const filter of ['all','liked'])set(filter,()=>{
      if(favorites!==(filter==='liked'))remember();
      favorites=filter==='liked';tracks();list.scrollTop=0;
    });
    // Keep album art while browsing and searching. The whole cache leaves
    // with this sheet, including every offscreen row.
    const cache=new Map();
    const releaseCovers=FarmRecords.covers(root,()=>current.id,id=>{cache.delete(id);render();});
    function record(id,animated=false){
      // A second tap is a restart. Check again in case a download just finished.
      search.blur();
      // Keep the Library, its scroll position and the current filter mounted.
      endRecord?.(true);
      recordId=id;
      if(playingDownload)downloads.bind(playingDownload,records[id]);
      playingEdition=downloads.alternate(records[id],()=>record(id,true),playingEdition);
      if(playingEdition)find('.mix-playing a:not(.tube-animated)').before(playingEdition);
      shelf.classList.add('mix-live');
      modal.scrollTop=0;
      const row=cache.get(id)?.firstChild;
      row?.setAttribute('aria-current','true');
      cache.get(current.id)?.firstChild.setAttribute('aria-current','false');
      endRecord=FarmRecords.play(root,animated?{...records[id],animated:true}:records[id],replacing=>{
        recordId=null;endRecord=null;
        row?.setAttribute('aria-current','false');
        if(replacing)return;
        shelf.classList.remove('mix-live');
        cache.get(current.id)?.firstChild.setAttribute('aria-current','true');
        sync(true);
      },downloads.setLocal);
      sync();
    }
    function trackRow(id){
      if(cache.has(id))return cache.get(id);
      const {title,where,source}=collection[id],row=document.createElement('div');
      row.className='mix-row';
      row.innerHTML='<button type="button" class="mix-cue" data-choice="'+(source?'record-':'cue-')+id+'">'+
        '<canvas width="144" height="96" aria-hidden="true"></canvas><span><b>'+esc(title)+'</b><small>'+esc(where)+
        '</small></span></button><button type="button" class="mix-like"></button>';
      row.firstChild.onclick=()=>{
        if(source){record(id);return;}
        queue=favorites?ids.filter(key=>hearts.has(key)):ids;
        remember();libraryMode(false);select(id);
      };
      row.lastChild.onclick=()=>favorite(id);
      if(source){
        const save=downloads.button();
        if(save){
          downloads.bind(save,records[id]);row.lastChild.before(save);
          downloads.bindManage(row.firstChild,records[id]);
        }
        const alternate=downloads.alternate(records[id],()=>record(id,true));
        if(alternate)row.lastChild.before(alternate);
      }
      const cover=row.querySelector('canvas');
      if(source)FarmRecords.art(cover,records[id]);
      else{sleeve(cover,id);FarmRecords.custom(cover,id);}
      cache.set(id,row);
      return row;
    }
    const clean=value=>value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
    function tracks(){
      const query=clean(search.value),terms=query.split(' ');
      // Keep game music searchable and preserve previously saved favorites.
      const rows=(favorites||query?allIds:elIds).filter(id=>{
        const {title,where,voices=[]}=collection[id];
        const words=clean([title,where,...voices].join(' '));
        return (!favorites||hearts.has(id))&&terms.every(term=>words.includes(term));
      });
      if(query){
        const rank=id=>clean(collection[id].title)===query?0:clean(collection[id].title).startsWith(query)?1:
          clean(collection[id].where).startsWith(query)?2:3;
        rows.sort((a,b)=>rank(a)-rank(b));
      }
      pressed('all',!favorites);pressed('liked',favorites);
      const at=list.scrollTop;
      list.replaceChildren();
      for(const id of rows){
        const row=trackRow(id),saved=hearts.has(id),button=row.lastChild;
        row.firstChild.setAttribute('aria-current',String(id===(recordId||current.id)));
        if(button.getAttribute('aria-pressed')!==String(saved)){
          button.setAttribute('aria-label',(saved?'Remove from favorites':'Add to favorites')+' · '+collection[id].title);
          button.setAttribute('aria-pressed',String(saved));
          button.innerHTML=glyph('heart',saved);
        }
        list.append(row);
      }
      if(!rows.length){
        const clear=document.createElement('button');clear.type='button';clear.className='mix-none';
        clear.textContent=query?'No matches · Clear search':'Heart a track to save it here. See all tracks';
        clear.onclick=()=>{if(query)search.value='';else favorites=false;tracks();};
        list.append(clear);
      }
      list.scrollTop=at;
    }
    search.onfocus=()=>{if(!library){remember();libraryMode(true,true);}};
    search.oninput=()=>{if(!library)libraryMode(true,true);else tracks();list.scrollTop=0;};
    search.onkeydown=e=>{
      if(e.isComposing||!['Enter','ArrowDown'].includes(e.key))return;
      e.preventDefault();e.stopPropagation();
      const first=list.querySelector('.mix-cue');
      if(e.key==='ArrowDown')first?.focus();
      else if(first&&clean(search.value))first.click();
      else if(!first)toast('No matches. Try another title or artist.');
    };
    if(FarmLife.household&&window.FarmHomeSong){
      const song=document.createElement('button');song.type='button';song.dataset.choice='home-song';
      song.className='mix-home';song.innerHTML=glyph('notes')+'After the Oh · At the kitchen table';
      song.onclick=()=>FarmLife.open('home-song-table');
      player.append(song);
    }
    render();
    if(fromPhone)libraryMode(true);
    function tick(){
      if(!root.isConnected||!modal.open){downloads.dispose();releaseCovers();endRecord?.();return;}
      const song=performanceBus;
      if(!moving&&song&&song.piece===current){
        if(song.wrapAt&&ac.currentTime>=song.wrapAt){
          song.wrapAt=0;
          if(preview&&!repeat&&queue.length>1)skip(1);
        }
        if(!library)meter(position());
      }else if(!preview&&song&&song.piece!==current){
        current=song.piece;points=timeline(current);hold=0;render();
      }
      setTimeout(tick,250);
    }
    tick();
  }
  // A little wordless voice like the short sampled greetings on a cartridge.
  let lastLine=-1;
  // A soft two-part coo. Use the existing sound mix and its mute setting.
  function coo(){
    const bus=performanceBus;
    if(!bus||!active()||document.hidden||ac.state!=='running'||ac.currentTime-lastLine<.77)return;
    lastLine=ac.currentTime;
    for(const [delay,pitch,len] of [[.01,64,.26],[.34,68,.32]]){
      const t=ac.currentTime+delay,r=note(bus,'breath',pitch,t,len,.25,2),base=r.value;
      r.setValueAtTime(base,t);
      r.exponentialRampToValueAtTime(base*1.23,t+len*.4);
      r.exponentialRampToValueAtTime(base*.9,t+len);
    }
  }
  function murmur(){
    const bus=performanceBus;
    if(!bus||!active()||document.hidden||ac.state!=='running'||ac.currentTime-lastLine<.97)return;
    lastLine=ac.currentTime;
    const time=ac.currentTime+.013;
    const key=bus.piece.root;
    note(bus,'breath',key+4,time,.172,.095,2);
    note(bus,'breath',key+7,time+.195,.098,.083,2);
    note(bus,'breath',key+2,time+.38,.235,.058,2);
  }
  function phrase(row,early){
    const bus=performanceBus;
    // A first tap can still be waiting for AudioContext.resume(). Notes
    // scheduled on that clock start when playback is permitted.
    if(!bus||!active()||document.hidden||ac.state==='closed')return;
    const t=ac.currentTime+(bus.index<2?.18:.035);
    const pickup=early?[0,.34,.49,.87]:[.09,.27,.52,.87];
    for(let i=0;i<Math.min(row.length,4);i++){
      const pitch=[0,4,7,9,12][row[i]];if(!Number.isFinite(pitch))continue;
      const when=t+(row.length===1?0:pickup[i]);
      const at=bus.piece.root+pitch;
      note(bus,'flute',at,when,i===3?.41:early&&i===0?.31:.147,.36,2);
      note(bus,'celesta',at+12,when+.03,.149,.18,3);
    }
  }
  function choir(){
    const bus=performanceBus;
    if(!bus||!active()||document.hidden||ac.state==='closed')return;
    const t=ac.currentTime+(bus.index<2?.18:.035),key=bus.piece.root;
    for(const [i,n] of [7,4,7,0].entries()){
      const start=t+[0,.32,.59,1.06][i],len=[.31,.26,.46,.65][i];
      note(bus,'breath',key+n,start,len,.158,2);
      note(bus,'flute',key+12+n,start+.02,len,.088,0);
      note(bus,'strings',key+n-12,start,len,.116,4);
    }
    note(bus,'breath',key+2,t+1.11,1.73,.147,1);
  }
  // Forty arrivals in eight groups of five. Two footsteps, a latch,
  // a breath and the little thing going back on its shelf.
  function arrival(i){
    const b=performanceBus;
    if(!b||!active()||document.hidden||ac.state!=='running')return;
    const t=ac.currentTime+.02,j=i%5,z=Math.floor(i/5);
    const root=b.piece.root+[0,-3,-7,0,-3,-5,-7,0][z];
    const first=root+[0,4,7,12,4][j],voice=['reed','flute','breath','horn','strings'][j];
    const delay=.09+.017*((i*7)%5);
    for(let f=0;f<2;f++){
      note(b,'mallet',root-16+f*3,t+f*delay,.055,.11,f?j:4-j);
      note(b,'brush',60,t+.015+f*delay,.068,.066,f?j:4-j);
    }
    note(b,'china',root+7,t+delay+.048,.092,.076,j);
    note(b,voice,first,t+delay+.139,.185,.164,j);
    note(b,voice,first+[7,3,-3,-5,-4][j],t+delay+.317,j===4?.46:.207,.153,2);
    note(b,['pluck','celesta','mallet','piano'][z%4],first+12,t+delay+.548,.17,.135,4-j);
  }
  function chime(side=2){
    const bus=performanceBus;
    if(!bus||!active()||document.hidden||ac.state!=='running')return;
    const t=ac.currentTime+.015;
    note(bus,'bell',84,t,.17,.043,side);
    note(bus,'celesta',89,t+.059,.16,.046,side);
    note(bus,'bell',96,t+.121,.09,.024,side);
  }
  function repeat(id){
    if(performanceBus?.piece?.id!==id)return;
    release(performanceBus,true);performanceBus=null;
    sync(true);
  }
  function listenHere(){
    FarmLife.set('score',{...prefs(),enabled:true});sync(true);
  }
  function inspect(){
    return {scene,track:performanceBus?.piece.id||null,state:ac?.state||'idle',
      playing,enabled:prefs().enabled,quiet:prefs().quiet,played,
      position:performanceBus?.index||0,tracks:Object.keys(pieces).length};
  }
  FarmLife.register({score:listen});
  return {update,refresh:()=>sync(),duck,inspect,arrival,chime,phrase,choir,coo,murmur,repeat,listenHere};
})();
