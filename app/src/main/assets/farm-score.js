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
})();
