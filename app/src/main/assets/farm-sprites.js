/* Field figures are drawn at walking resolution. A 16 × 32 cell sits between
   four transparent pixels on each side for swinging hands, hair and hats.
   All four views share a heel line. Portraits never get sampled here. */
'use strict';
window.FarmSprites = (() => {
  const mix = (a,b,t) => AvatarMaker.mix(a,b,t);

  // Cool, near-black edges, a saturated local colour and a warm sunward rim.
  function ramp(hex) {
    const rgb = [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
    const avg = (rgb[0]+rgb[1]*2+rgb[2])/4;
    const mid = '#'+rgb.map(v=>Math.max(0,Math.min(255,Math.round(v+(v-avg)*.37)))
      .toString(16).padStart(2,'0')).join('');
    return [mix(mid,'#170b24',.84),mix(mid,'#230e30',.56),
      mix(mid,'#380e34',.28), mid, mix(mid,avg<72?'#9d88b5':'#ffdf98',.35),
      mix(mid,avg<72?'#c2b2dc':'#fff5ba',.58)];
  }

  function palette(a) {
    const skin=a.skin, hair=ramp(a.hairColor), top=ramp(a.shirtColor),
      leg=ramp(a.pantsColor), shoe=ramp(a.shoes===5?skin:a.shoeColor), hat=ramp(a.hatColor);
    return {
      // Lower case for skin, hair and details. The same ramps shade front and back.
      o:'#210f22', q:mix(skin,'#430e24',.8), d:mix(skin,'#820e2e',.51),
      s:mix(skin,'#bc3441',.26), f:mix(skin,'#ffb463',.1), l:mix(skin,'#ffeab0',.26),
      h:mix(skin,'#fff3d1',.54), r:mix(skin,'#f35360',.55),
      w:'#fff5de', e:mix(a.eyes,'#12071e',.7), i:mix(a.eyes,'#1f122a',.15),
      g:mix(a.glassesColor,'#1c0d24',.45), v:mix(a.glassesColor,skin,.49),
      n:'#74718a', a:'#aca4a4', b:'#e6d4bd', y:'#ffbd36', u:'#ffee8e',
      z:'#9a243f', p:'#f43c57', j:'#3d853d', k:'#8fc74b',
      [0]:hair[0],[1]:hair[1],[2]:hair[2],[3]:hair[3],[4]:hair[4],[5]:hair[5],
      O:top[0],D:top[1],S:top[2],M:top[3],L:top[4],H:top[5],
      A:leg[0],B:leg[1],C:leg[2],P:leg[3],Q:leg[4],R:leg[5],
      X:shoe[0],Y:shoe[1],T:shoe[2],V:shoe[3],W:shoe[4],
      I:hat[0],J:hat[1],K:hat[2],F:hat[3],G:hat[4],U:hat[5],
      t:'#248ec2',c:'#66d9e2'
    };
  }

  // One character in a row is one map pixel. Dots leave earlier layers visible.
  function pen(ctx,colors) {
    return function draw(x,y,rows,mirror=false) {
      if(typeof rows==='string')rows=[rows];
      rows.forEach((row,j)=>{
        for(let i=0;i<row.length;){
          const key=row[i],start=i++;
          while(row[i]===key)i++;
          if(colors[key]){
            ctx.fillStyle=colors[key];
            ctx.fillRect(mirror?16-x-i:x+start,y+j,i-start,1);
          }
        }
      });
    };
  }

  // Native head shapes, including a separate profile with a single visible eye.
  const front=[
    '...qqqqqq...', '..qshhhlsq..', '.qshhlllfsq.', '.qllllllfsq.',
    '.qllfffffsq.', '.qlfffffssq.', '.qflllllfsq.', 'qsfllllllfsq',
    'qflfllllffsq', '.qsflfflfsq.', '..qsffffdq..', '...qdsddq...'
  ];
  const profile=[
    '....qqqqq....','..qqshhhsqq..','.qshhhlllfsq.','.qhlllllllsq.',
    'qfllllllllfq.','qsffffllllsq.','qsssffllllfq.','qdsqsfllflfq.',
    'qssqflffllffq','.qdssfffffsq.','..qqdsffffdq.','....qqdsddq..'
  ];
  // One extra row above the brows leaves the eyes and jaw on their usual rows.
  const highFront=[...front.slice(0,3),'.qhlllllfsq.',...front.slice(3)];
  const highProfile=[...profile.slice(0,3),'.qhllllllfsq.',...profile.slice(3)];
  const slenderFront=[...front.slice(0,10),'...qsffsq...', '....qddq....'];
  const slenderProfile=[...profile.slice(0,9),'.qdssfffffsq.','...qdsfffsq..','.....qdsdq...'];
  const crown=[
    '....00000....','..003444300..','.03455443330.','.04333333220.',
    '0344333222220','0433322222110','0332222111110','0322221111210',
    '.02221111210.','.01221111110.','..011111110..','...0001100...'
  ];
  const part=[
    '.....00000....','...003443300..','..03455343330.','.034443233220.',
    '.043321d232210','03221dsfs12210','0321s....s1210','021.......0110',
    '.01........10.','.01........10.'
  ];
  const sideTuck=[
    '....000000....','..0033334300..','.033444332320.','.034432123220.',
    '03321sllfs1210','032sllffffs210','021........110','01..........10',
    '.0..........0.'
  ];
  const sweptBack=[
    '....000000....','..0034433300..','.034433333220.','.04321ss12220.',
    '0321sllffss210','021sllllffss10','01..........10','.0..........0.'
  ];
  const sweep=[
    '....00000....','..003444300..','.03455433330.','0344433322210',
    '0433222111220','03211dsfss1210','021.......0110','.01........10.'
  ];
  const bangs=[
    '....000000....','..0034443300..','.034554433220.','.043343332210.',
    '03323322322210','03212221122110','021.11...1.110','.01........10.'
  ];
  const curls=[
    '..00.000.00...', '.03405440430..','0344543443320.','04323433232210',
    '.0323232112210','03211d11s.120.','021........110','.01........10.'
  ];
  const temple=[
    '.....0000.....','...00344300...','..03454433300.','.0344432222n0.',
    '.0322211dsnna0','.0nn1s...s1an0','.0a1......1n0.','.0n........n0.'
  ];
  const sideSweep=[
    '....000000...','..0034443300.','.034554433330','.044433332210',
    '0333322111ds0','03222111s...0','0322111......','03221........',
    '.0211........','.0111........','..010........'
  ];
  const sidePart=[
    '....000000...','..0034443300.','.034554433330','.044433323210',
    '033332211d110','0322221s..s10','032211s......','02111........',
    '0211.........','.011.........','..01.........'
  ];
  const locks=[
    '0230','0320','0320','0420','0320','0220','0120','0210','010.','.0..'
  ];
  const plait=['.00.','0430','0320','.230','0320','.220','0210','.120','.pp.','.10.','.0..'];
  const tail=['..000.','.03430','043220','032210','03210.','02110.','0210..','0120..','0210..','010...','0.....'];
  const lowTail=['..00.','.0320','03420','04320','03210','0310.','0210.','0120.','.010.','.010.','..0..'];
  const bunch=['.00.','0430','0320','0320','0220','0120','0210','010.','0...'];

  function longHair(draw,a,side,rear,short,pose) {
    const hair=a.hair, pair=hair===14||hair===22, pony=[10,20,25].includes(hair);
    const cut=rows=>short?rows.slice(0,-4).concat(rows.slice(-2)):rows;
    // The tie moves with the head. Only the loose ends trail the step.
    function drape(x,y,rows,flip=false){
      const split=Math.max(11-y,rows.length-4);
      const sway=side?(pose===1||pose===3?-1:0):pose===1?1:pose===3?-1:0;
      draw(x,y,rows.slice(0,split),flip);
      draw(x+(flip?-sway:sway),y+split,rows.slice(split),flip);
    }
    if(hair===28){
      // Curl around each ear, with just the ends moving at the collar.
      const nape=cut(['.020','0430','0320','0230','.021','0320','0430','.020','..0.']);
      if(!side)draw(3,8,['0222222220','0322132210','0223211120','0322123210','0211202110','.000.0010.']);
      drape(side?0:1,6,nape);
      if(side)drape(3,6,nape);else drape(1,6,nape,true);
    }else if(pony||pair){
      const high=hair===10||hair===14, y=high?4:hair===25?7:8;
      const band=hair===22?'yy':hair===25?'MS':hair===20?'z2':'22';
      const loose=hair===25?lowTail:tail;
      if(side) {
        drape(-1,y-1,cut(pair?bunch:loose));
        draw(1,y-1,[band,band]);
      }else if(pair) {
        for(const flip of [false,true]){
          drape(-1,y-1,cut(bunch),flip);draw(1,y-1,band,flip);
          if(hair===22)draw(0,y+2,'pz',flip);
        }
      }else if(rear) {
        drape(5,y+1,cut(loose));draw(6,y,['0'+band+'0','1'+band+'1']);
      }else if(hair===20){
        // Tucked behind the ear on one side, falling over the opposite shoulder.
        draw(2,y,['.02','.03','021','010','0..']);
        drape(1,y+1,cut(tail),true);
      }else if(hair===25)drape(1,y+1,cut(locks));
    }else if([7,8,9,12,13,17,18,19,21,24].includes(hair)){
      const braid=hair===12||hair===13, bob=hair===7;
      const rows=braid?plait:bob?['0320','0320','0220','0210','010.','.0..']:
        hair===9||hair===18||hair===21?['.030','.230','0430','0320','.230','.120','0320','0210','010.','.0..']:locks;
      if(!braid&&!side)draw(3,7,['0222222210','0322212110','0222122210','0212121210','0111211110',
        ...(bob?[]:['0221212210','0112121110','0101111010']),'.0.0000.0.']);
      drape(side?1:2,7,cut(rows));
      if(!side)drape(2,7,cut(rows),true);
      else if(!braid)drape(4,7,cut(rows));
    }
  }

  function hairline(draw,a,side,rear) {
    const h=a.hair;
    if(!h||h===23){
      if(h===23)draw(3,3,side?['d','s','d','d','s']:['d........d','s........s','d........d']);
      return;
    }
    if(h===28){
      // Bare skin at the center, just two dark wisps high on the forehead.
      draw(6,1,['..3..','3..4.']);
      if(rear){
        draw(1,2,['..00......00..','.031......130.','.0421....1230.',
          '03233221123220','04323232321210','03232222122110',
          '.022322112320.','03221233222210','.012123211210.','.001120122100.']);
      }else if(side){
        draw(1,2,['..00...','.0342..','03232..','043210.','03211..',
          '03211qsf','02311qfs','.03211d.','..0210..']);
      }else{
        for(const flip of [false,true])draw(1,2,['..00','.032','0431','032.','021.','.1.'],flip);
      }
      return;
    }
    if(h===27){
      if(rear)draw(2,0,crown);
      draw(1,0,['..0.0000.0....','.0435442320.0.','03443332322320']);
      if(side)draw(1,2,['.0433322220.','.0322121ds..','032221s.....','.0221.......',
         '.0211.......','.0121qsf....','..011qfs....','..0011d.....','....00......']);
      else if(!rear)draw(1,3,['.021dssssd1210','032s......d210','.01........10.',
          '.11........11.','.12........21.','..1........1..']);
      return;
    }
    if(h===26){
      const wave=['..00000..00..','.03455400340.','0344333443320','0433222322210'];
      if(rear){
        draw(2,0,crown);draw(2,0,wave);
        draw(2,8,['021121111210','.0211122110.','001211112100','.0011111100.','...000000...']);
      }else if(side){
        draw(2,0,['....00000.00.','..00344330340','.034554433320','034433222110.',
          '04332221d..s.','0322211......','032211.......','02111........',
          '0211qsf......','.012qfs......','00111d.......','.00110.......']);
      }else{
        draw(2,0,wave);draw(1,4,['.0321dsssd120.','0321......s120',
          '021........110','01..........10','.0..........0.']);
      }
      return;
    }
    if(rear) {
      draw(2,0,crown);
      if(h===20)draw(3,2,['.344433322','3433322221','3322221121','.22111121.']);
      if(h===25)draw(3,2,['.344333322','3433322222','4332221123','.33221122.','..221112..']);
      if(h===16||h===18)draw(2,4,['.n........n','na........an','an........na','n..........n']);
      if(h===5||h===6)draw(1,0,curls.slice(0,5));
      if(h===2||h===15)draw(3,8,['0111111110','.01111110.','..000000..']);
    }else if(side){
      draw(2,0,[1,2,3,4,15,16].includes(h)?sideSweep:sidePart);
      if(h===16)draw(3,4,['..nnan','.naaa1','nnan','nn','n']);
      if(h===18)draw(3,2,['...aa','..n..a','.n','n','n']);
      if(h===22||h===7)draw(9,4,['232210','11.110']);
      if(h===20)draw(3,2,['.334443332','3433332221','43332221ss','332221sllf','22211.....']);
      if(h===25)draw(3,2,['.345433321','34433211ss','433321s...','33221s....','22111.....']);
      if(h===2||h===15)draw(3,5,['1111','11d','1']);
      if(h===5||h===6)draw(1,0,curls.slice(0,5));
      draw(6,7,['qsf','qfs','.d.']);
    }else{
      const style=h===20?sideTuck:h===25?sweptBack:h===16?temple:[1,2,3,4,15,21].includes(h)?sweep:
        [7,12,14,22].includes(h)?bangs:[5,6].includes(h)?curls:part;
      draw(1,0,style);
      if(h===18)draw(2,1,['....a..n','...a....a','..an.....n','.n.......n','n']);
      if(h===3||h===21)draw(2,1,['...344431','..45532d','..431ds','.21ds']);
      if(h===2||h===15)draw(3,4,['2211111112','1s......s1']);
    }
    if(a.hat===AvatarMaker.santa.id)return; // Tuck the spikes or top bun inside the cap.
    if(h===4)draw(2,-1,['..0..0...0','.030040.030','03434304320','03223322210']);
    if(h===11)draw(side?1:5,-1,['.0000.','045430','032210','.0110.']);
  }

  function face(draw,a,side) {
    // Two skin-coloured gaps separate the eyes. Lenses are suggested by rim
    // corners and a bridge so dark glasses never obscure both pupils.
    const glasses=a.glasses, rounded=[1,10,11].includes(glasses);
    if(a.facial){
      const beard=a.facial, full=[4,7,8,9,12,13,14].includes(beard);
      if(full){
        draw(side?7:3,9,side?['2....s1','12..s21','0123220','.00100.']:
          ['2........2','12.sdds.21','.12333321.','..001100..']);
        if(beard===13)draw(side?9:4,11,side?['n3a1','1230']:['n23an32n','.012210.']);
        if([4,9,12].includes(beard))draw(side?8:5,12,['123321','.0110.']);
      }else if(beard===5)draw(side?5:3,8,side?['1','1']:['1........1','1........1']);
      else if(beard===1||beard===6)draw(side?9:5,11,beard===1?'dsdsd':'23232');
      if(beard===15)draw(side?7:3,9,side?['3.....','2d..d2','d123d1','.0110.']:
        ['3........3','d3.2dd2.3d','.2d3dd2d1.','..012210..']);
      if(beard===14)draw(side?11:6,10,side?'3w2':'3ww3');
      if([2,3,4,8,9,11,12,13].includes(beard))draw(side?12:6,10,side?'21':'2112');
      if(full&&a.expression===1)draw(side?11:5,10,side?['21w','1ww']:['211112','12ww21','.2332.']);
      if([3,10,11].includes(beard))draw(side?10:6,11,['2332','.11.']);
    }
    if(a.detail===2||a.detail===5){
      draw(side?6:2,9,a.detail===5?['b','w']:'y');
      if(!side)draw(13,9,a.detail===5?['b','w']:'y');
    }
    if(a.detail===1||a.detail===3)draw(side?9:4,9,side?'rr':a.detail===3?'rr....rr':'d.d..d.d');
    if(a.detail===4&&!side)draw(10,9,'q');
    if(glasses===6){
      draw(side?7:2,6,side?['gggggggg','..gvoog','...ggg']:['gggggggggggg','gvoooggoovog','.gggg..gggg.']);
      return;
    }
    const grin=a.eyeShape===9&&a.expression===1, smile=a.eyeShape===10&&a.expression===0;
    if(!a.facial&&(grin||smile)){
      draw(side?9:4,9,side?['rr..',smile?'..dw':'.dww']:['rr....rr',smile?'...wwd..':'..dwwd..','...ss...']);
    }
    const heavy=[2,3,9].includes(glasses), up=a.eyeShape===5||a.eyeShape===9;
    for(const flip of side?[false]:[false,true]){
      const lens=glasses&&(glasses!==7||!flip);
      if(lens){
        if(glasses===8){
          if(side)draw(6,6,['.gggvggg','....b..v','....v..v','.....hl.']);
          else draw(2,6,['.vgggv','gb...v','..v...','...hl.'],flip);
        }else if(side)draw(6,6,[rounded?'....vvg.':'....gggg','.gggv..v','....v..v','.....vv.']);
        else{
          draw(2,6,heavy?['..gggg','gvv...','..v...','...vv.']:
            [rounded?'...vv.':'..vvv.','.gv..v','..v...',rounded?'...vv.':'......'],flip);
        }
      }else if(smile)draw(side?10:4,6,'101',flip);
      else draw(side?11:5,6,up||a.brows===5?'01':a.brows===3?'111':'12',flip);
      if(a.asleep)draw(side?11:5,8,'ee',flip);
      else draw(side?11:5,7,['we','wi'],flip);
    }
  }

  function headwear(draw,a,side,rear) {
    const h=a.hat;
    if(!h)return;
    if(a.bandSuit){
      draw(2,-1,['...IIIIII...','..IGGIIFFKI.','.IGGGFFFFKI.','.IKKKKKKKKI.']);
      draw(0,3,['.IIGGGFFFFKKKII.','IJKKKKKKKKKKKKJI','.IIIIIIIIIIIIII.']);
      return;
    }
    if(h===AvatarMaker.santa.id){
      draw(1,-1,AvatarMaker.santa.rows,side||rear);
      return;
    }
    if(h===14){
      draw(side?1:2,0,['II...II','IGIJIFI','IFFyFKI','II...II']);
      return;
    }
    if(h===8){
      draw(1,2,['.k..k..k..k..','jypjpbjpyjpbj','.p..p..p..p..']);
      return;
    }
    if(h===7){
      draw(2,2,['.IGGFFFFFFI.','IGGFFFFFFFKI','IKKKKKKKKKJI']);
      draw(side?0:1,4,['IFI','IK','.I']);
      return;
    }
    if(h===11)draw(3,-1,['IIIIIIIIII','IGGFFFFFKI','IGFFFFFKKI','IFFFKKKKJI','IzzzzzzzzI']);
    else if(h===13||h===4)draw(1,0,['....IIIIIII..','..IIGGGFFFKI.','.IGGUFFFKKKJI','IGFFKKKKKJJJI','.IIIIIIIIIII.']);
    else if(h!==12)draw(2,-1,['...IIIIII...','..IGGGGFFI..','.IGGFFFKKKI.','IGGFFFFFFKKI','IFFFFFFKKKJI','IKKKKKKKKKJI']);
    if([1,5,6,9,11,16].includes(h)){
      if(h!==11)draw(2,3,h===6?'IFFFFKKKKKJI':'IzzzzzzzzzzI');
      const wide=[1,5,9].includes(h);
      draw(wide?-1:1,4,wide?['.IIGGGGGGFFFFKKII.','IJKKKKKKKKKKKKKJJI','.IIIIIIIIIIIIIIII.']:
        ['IGGGFFFFKKKKJI','IIIIIIIIIIIIII']);
      if(h===9)draw(-1,3,['II..............II','IGI............IKI']);
    }else if(h===2||h===12||h===13||h===17){
      if(h===12)draw(2,3,'IGGFFFFFFKKI');
      if(!rear)draw(side?9:2,4,side?['GGFFFFKKI','IIIIIIIII']:['IGGGFFFFKKKI','.IIIIIIIIII.']);
      else draw(5,3,['IKKKKI','II..II']);
      if(h===17&&!rear)draw(side?11:7,1,['.cc','tt.','t..']);
    }else if(h===3||h===15){
      draw(2,3,['IGFGFGFGFGKI','IKKKKKKKKKJI','IIIIIIIIIIII']);
      if(h===15)draw(6,-2,['.II.','IGFI','IKKI']);
    }
    if(h===10||h===16) {
      draw(1,4,['IGI','IGI','IFI','IKI','IKI','IKKI','.IJI','..II']);
      if(!side)draw(1,4,['IFI','IFI','IKI','IKI','IJI','IKJI','.IJI','..II'],true);
    }
  }

  function head(draw,a,side,rear,short,pose){
    const slim=a.faceShape===5&&!rear;
    if(a.highCrown)draw(2,-1,side?highProfile:highFront);
    else draw(2,0,slim?(side?slenderProfile:slenderFront):(side?profile:front));
    if(rear) {
      if(!a.hair||a.hair===23)draw(3,6,['sfffffffss','sflllfffsd','sffffffssd','dsffffssdd','.ddssssdd.']);
    }else if(a.faceShape===1||a.faceShape===3){
      if(!side)draw(3,9,['qsffffffsq','.qsffffsq.']);
    }else if(a.faceShape===4&&!side)draw(4,10,['.dsffsd.','..qddq..']);
    hairline(draw,a,side,rear);
    // A shift of the grain at the crown, still entirely in hair tones.
    if(rear&&a.hair===3){
      if(a.whorl===1)draw(8,4,'4');
      if(a.whorl===2)draw(7,3,['.4.','323','.3.']);
      if(a.whorl===3)draw(6,3,['.434.','43233','.323.','..3..']);
    }
    if(rear&&[10,14,20,22,25].includes(a.hair))longHair(draw,a,false,true,short,pose);
    if(!rear){
      face(draw,a,side);
      if(a.noseShape===5){
        if(side)draw(13,8,['hd','d.']);
        else draw(7,8,['hs','sd']);
      }else if(side)draw(13,8,'fd');
    }
    headwear(draw,a,side,rear);
  }

  // All the age groups have their own leg and torso lengths. A toddler uses
  // fewer rows in the same coordinate system rather than a reduced image.
  function proportions(years,stature) {
    if(years<3)return {top:12,waist:28,small:true};
    if(years<6)return {top:11,waist:27,small:true};
    if(years<13)return {top:8,waist:26,small:true};
    if(stature==='tall')return {top:1,waist:22,small:false};
    if(years<18||stature==='short')return {top:4,waist:24,small:false};
    return {top:2,waist:23,small:false};
  }

  function shoe(draw,a,x,y,side,rear,flip,far) {
    const shoes=a.shoes;
    const foot=far?['.XTYX','XTTYX','XXXXX']:['.XTTX','XWVTX','XXXXX'];
    if(shoes===5)foot.splice(0,3,'.qfsq','qlfsq','qqqqq');
    if(shoes===3)foot.splice(0,2,'.qfsq','qVfsX');
    if(shoes===2)foot[0]='.APCA';
    if(shoes===4)foot[0]='.XyTX';
    if(shoes===1){foot[1]=far?'XTVYX':'XWVTX';foot[2]='XbbbX';}
    if(rear&&shoes!==3&&shoes!==5)foot[1]='.XVTX';
    if(shoes===6)foot.splice(0,3,'.XWVT','XWWVX','.YTTX');
    if(side)draw(x,y,foot.map(s=>s.split('').reverse().join('')));
    else draw(x-1,y,foot,flip);
  }

  function legs(draw,a,side,rear,pose,waist,small) {
    const passing=pose===2||pose===4, walk=pose!==0, step=pose===1||pose===2?1:-1;
    const stride=small?2:4, skirt=a.pants===3||a.pants===7;
    function leg(x,to,lift,flip,far) {
      const ankle=29-lift, length=Math.max(1,ankle-waist);
      for(let y=waist;y<ankle;y++) {
        const t=(y-waist+1)/length;
        // Let the knee travel in front of the ankle in profile.
        const bend=side&&walk&&length>3?Math.sin(t*Math.PI)*.95:0;
        const at=Math.round(x+(to-x)*t+bend);
        const broad=!side&&!small&&t<.48;
        const bare=skirt||a.pants===2&&t>.45;
        let row=bare?'qfsq':far?'ACBA':t<.5?'APCA':t<.75?'AQPA':'ACBA';
        if(!bare&&a.pants===4&&t<.5)row='AQCA';
        if(a.pants===5&&!small)row='AQPCA';
        if(a.pants===6)row='ACPA';
        if(a.pants===8){
          const offset=(y-waist+(flip?1:0))%4;
          if(offset===0)row='APbA';
          if(offset===2)row='AwCA';
        }
        draw(at,y,broad?row.slice(0,3)+'CA':row,flip);
      }
      shoe(draw,a,to,ankle,side,rear,flip,far);
    }
    if(side) {
      const spread=walk?(passing?1:stride):0;
      const front=6+spread,back=6-spread;
      leg(5,step>0?back:front,passing&&step>0?(small?1:3):0,false,true);
      leg(6,step>0?front:back,passing&&step<0?(small?1:3):0,false,false);
      draw(4,waist,['ACPPPCBA','.PCCCBA']);
    }else{
      for(const flip of [false,true]){
        const away=walk&&(flip===(step>0));
        const lift=away?(passing?2:1):0;
        const foot=small?4:3+(away&&passing?1:0);
        leg(small?4:3,foot,lift,flip,away!==rear);
      }
      draw(4,waist,[rear?'CQPPPPPC':'PPCCPPCP',rear?'BCCBBCPB':'PCBBBBPC']);
    }
    if(skirt) {
      const length=a.pants===7?30-waist:Math.min(3,29-waist);
      for(let j=0;j<length;j++){
        const hem=j===length-1;
        const row=hem?'AABCCCCCCBAA':j<2?'.AQPQPPPCBA.':'APQPRQPQPCBA';
        const swish=walk&&j>2?(passing?step:0):0;
        if(side){
          const flare=walk&&!passing&&j>2;
          draw(3+(flare?-1:swish),waist+j,flare?row:hem?'ABCCCCCCBA':'APQRPQPCBA');
        }else draw(2+swish,waist+j,row);
      }
      if(a.shirt===12&&length>=5)draw(side?8:4,waist+2,side?['.j','rz']:['.j...r.','rz....k','....j..']);
    }
  }

  function shirt(draw,a,side,rear,start,waist) {
    const length=waist-start, style=a.shirt;
    if(style===15){
      const knit=side?['OqsdqO','OLssMO','OHLDSO','OLMMSO','OMLMSO','OMMMSO','OSMMDO','OSMLSO','ODSSDO','ODDDDO']:
        ['.OqddqO.','OLMssMSO','OHLDDSMO','OLMLLMSO','OLMMMMSO','OMMLMMSO','OSLMMMSO','ODSMLMSO','ODSSSSDO','ODDDDDDO'];
      for(let j=0;j<length;j++)draw(side?5:4,start+j,knit[j>=length-2?10-length+j:j]);
      if(rear)draw(5,start+1,['SDDDDS','MLLLMM']);
      return;
    }
    const rows=side?[
      '.OqqdqO.','OLMsfsDO','OHLLMMSO','OLLLLMMO','OMLLLMMO','OMMLMMSO','OSMMMMSO','OSSLMMSO','ODSSSSDO','ODDDDDDO'
    ]:[
      '..OqddqO..','.OLMssMSO.','OHHLDDLLMO','OLLLMLLMSO','OLLMMMMSDO','OMMMLMMSDO','OSMLMMMSSO','ODSMMLMSDO','ODSSSSSSDO','OODDDDDDOO'
    ];
    const x=side?4:3;
    for(let j=0;j<length;j++){
      const idx=j===length-1?9:j===length-2?8:j;
      draw(x,start+j,rows[idx]);
      if(j<2||j===length-1)continue;
      if(style===8&&j%3===0)draw(x+1,start+j,side?'wwwwwS':'wwwwwwwS');
      if(style===2)draw(x+1,start+j,j%3===0?(side?'SSSDSS':'SSSDSSSD'):(side?'MSMMSM':'MSMMSMMS'));
      if(style===4)draw(x+1,start+j,side?'CCPCCA':j===2?'PC....CP':'CPQQPPPC');
      if(!rear&&[1,5,9,11,14].includes(style))draw(side?10:7,start+j,style===14?'SD':style===1?'SM':'Dw');
    }
    if(rear){
      draw(5,start+1,['SDDDDS','MLLLMM']);
      if([7,14].includes(style))draw(4,start+1,['DMMMMSSD','DSLLMMSD','.DSSSSD.','..DDDD..'].slice(0,length-1));
    }else if(style===14){
      // A striped tee, folded collar and a glint on the half-zip pull.
      draw(side?8:4,start+1,(side?['LswD','HLaD','SMwD','.Lbn']:['LswbbwsM','HLaaaaLM','SMHwwLMS','.SSbnSS.','...wS...']).slice(0,length-1));
    }else if(style===7){
      draw(side?8:5,start+1,(side?['LswD','HLwD','.HSD']:['LswwsL','HLwwLH','.HSSM.']).slice(0,length-1));
    }else if(style===1||style===5||style===9||style===11){
      draw(side?8:5,start+1,side?'HSSD':'HHssHH');
    }else if(style===6&&!side)draw(5,start+1,'HwwwwH');
    if(style===13)draw(side?9:6,start+1,(side?['j.','pz']:['j..k','pz.p']).slice(0,length-1));
    if(style===12&&!rear&&length>5)draw(side?9:5,start+2,side?['.j','rz']:['fssssf','..j..k','.rz..r','k.....','p..j..']);
    if(style===3||style===10)draw(x+1,waist-2,side?'SSSSSS':'SSSSSSSS');
    if(style===4||style===9||style===12||a.pants===1)draw(x+1,waist-1,side?'BYTTTY':rear?'BTTTTTTB':'BTTyuTTB');
    if(a.pear){
      const hem=side?['OLMMLMMSO','OLMMMLMSSO','OOSMMMSSDO','ABCCPPPCCA','.ACPPPBCA']:
        ['OHLMLMMSMSO','OLLMMMMMSSDO','OOSMMMMSSSDO','ABCCPPPPPCCA','.ACPPCPPCBA'];
      draw(side?3:2,waist-3,hem);
    }
    if(a.bandSuit&&!rear){
      const tie=side?['wwO','wOw','.Ow','.O.']:['wwww','wOOw','.OO.','.OO.'];
      tie.slice(0,Math.max(1,length-2)).forEach((line,j)=>draw(side?9:6,start+1+j,line));
    }
    if(a.suspenders){
      if(side)draw(10,start+1,['C','Q','Q','C','Q','Q','C','Q','B']);
      else if(rear)draw(4,start+1,['CQ....QC','CQ....QC','.CQ..QC.','..CQQC..','...CC...','...QQ...','...CQ...','...CQ...','...BB...']);
      else for(const flip of [false,true])draw(4,start+1,['CQ','CQ','CQ','CQ','CQ','CQ','Bu','CQ','BB'],flip);
    }
    if(a.pendant==='chai'&&!rear){
      if(side)draw(11,start+3,['u','y','u']);
      else draw(5,start+2,['y....y','.y..y.','u.uyy.','y.y.y.','..y.y.']);
    }
  }

  function arm(draw,a,x,start,end,swing,flip,far,side) {
    const sleeve=[3,5,7,10,11,14,15].includes(a.shirt), tank=a.shirt===12;
    const n=end-start;
    for(let j=0;j<n;j++){
      const elbow=side&&swing>0&&j>1&&j<n-1?-1:0;
      const at=x+Math.round(swing*j/n)+elbow;
      const bare=tank||(!sleeve&&j>=Math.min(4,Math.ceil(n/2)));
      let row=bare?(far?'qsdq':'qlfq'):far?'OSMD':j<3?'OLMS':'OMSD';
      if(j===0)row=side?'.OO.':tank?'..qq':'..OO';
      else if(j===1)row=tank?'.qfl':far?'.OSM':'.OHL';
      else if(j===n-1&&!bare)row='ODDO';
      if(side&&j>0)row=row.slice(0,3)+(bare?'q':'O');
      if(j===2&&!bare&&!sleeve)row=far?'OSSD':'OLMD';
      if(j===3&&!bare&&!sleeve)row='ODDO';
      if(bare&&j>2)row=far?'qsdq':'qfsq';
      if(!side&&j===2&&!swing)row='.'+row.slice(0,3);
      if(!side&&j>=4&&swing===0&&n>=6)row=row.slice(0,2)+(bare?'q':'D');
      draw(at,start+j,row,flip);
    }
    draw(x+swing,end,far?['qflq','qfsq','.qq.']:['qhlq','qlsq','.qq.'],flip);
  }

  function body(draw,a,side,rear,pose,size,bob,toolHand) {
    const {top,small}=size, waist=size.waist+bob, start=top+11+bob;
    const swing=[0,-3,-1,3,1][pose], shift=Math.sign(swing);
    const end=waist-(small?1:2);
    if(a.seated){
      // Fixed front-row chairs. The knees turn out under resting hands.
      shirt(draw,a,false,false,start,waist);
      for(const flip of [false,true]){
        draw(2,waist,['.AQQPA','ARPQPA','AQPPCA','.ACBBA','.APCA.'],flip);
        shoe(draw,a,3,29,false,false,flip,false);
        arm(draw,a,1,start+1,end,1,flip,false,false);
      }
      return;
    }
    // Walking with both hands in a jacket. The cuffs follow the waist while
    // the ordinary foot cycle keeps the stride, shadow and ground contact.
    if(a.pockets&&!small&&!toolHand){
      legs(draw,a,side,rear,pose,waist,false);
      shirt(draw,a,side,rear,start,waist);
      if(side)draw(4,waist-8,['.OOO...','OHLMO..','OLMSO..','OLMSO..','OMSDSO.','.OMSDDO','..ODDDO','...OOSO']);
      else for(const flip of [false,true])draw(1,waist-8,rear?
        ['..OO.','.OMSO','OMMSO','OMMSO','OSSDO','ODSO.','.OO..']:
        ['..OO.','.OHLS','OLMMS','OLMDS','OMSDS','OSMSO','.ODOO','..ODD'],flip);
      return;
    }
    if(side) {
      const dx=small?shift:swing;
      if(!toolHand)arm(draw,a,a.shirt===15?7:8,start+1,end-(dx<0?1:0),-dx,false,true,true);
      legs(draw,a,true,false,pose,waist,small);
      shirt(draw,a,true,false,start,waist);
      arm(draw,a,5,start+1,end-(dx>0?1:0),dx,false,false,true);
    }else{
      legs(draw,a,false,rear,pose,waist,small);
      shirt(draw,a,false,rear,start,waist);
      for(const flip of [false,true]){
        // FarmHands draws the moving arm from shoulder to grip.
        if(toolHand===(flip?1:-1))continue;
        const lead=(flip?-shift:shift)*(rear?-1:1);
        arm(draw,a,small||a.shirt===15?2:1,start+1,end-(small?0:lead),small?0:lead>0?2:0,flip,flip,false);
      }
    }
  }

  function create(raw,legacy=0,age=null,asleep=false,whorl=0) {
    if(raw?.nameless&&window.FarmNameless?.active)return FarmNameless;
    const a=AvatarMaker.normalize(raw,legacy),size=proportions(AvatarMaker.visualAge(a,age),a.stature);
    if(a.swaddled&&AvatarMaker.visualAge(a,age)===0){
      const baby=AvatarMaker.swaddle(a);
      return {frame:()=>baby,headOffset:13};
    }
    a.whorl=whorl;
    if(a.seated){size.top+=25-size.waist;size.waist=25;}
    if(asleep)a.asleep=true;
    const colors=palette(a),frames=new Map();
    if(a.hat===AvatarMaker.santa.id)Object.assign(colors,AvatarMaker.santa.colors);
    function frame(direction='down',pose=0,toolHand=0) {
      if(a.seated){direction='down';pose=0;}
      const key=direction+pose+':'+toolHand;
      if(frames.has(key))return frames.get(key);
      const canvas=document.createElement('canvas');
      canvas.width=24;canvas.height=32;
      const ctx=canvas.getContext('2d');
      ctx.imageSmoothingEnabled=false;
      if(direction==='left'){
        ctx.translate(24,0);ctx.scale(-1,1);ctx.drawImage(frame('right',pose,-toolHand),0,0);
      }else{
        const side=direction==='right',rear=direction==='up',bob=pose===2||pose===4?-1:0;
        const draw=pen(ctx,colors);
        ctx.translate(4,0);
        ctx.save();ctx.translate(0,size.top+bob);
        if(!rear)longHair(draw,a,side,false,size.small,pose);
        ctx.restore();
        body(draw,a,side,rear,pose,size,bob,toolHand);
        ctx.translate(0,size.top+bob);
        if(rear&&![10,14,20,22,25].includes(a.hair))longHair(draw,a,false,true,size.small,pose);
        head(draw,a,side,rear,size.small,pose);
      }
      frames.set(key,canvas);
      return canvas;
    }
    // Turn in profile so the palms and the nod read at walking scale.
    // Keep the shoes on the original heel line. Rotate the shirt at the
    // hips and the head at the neck, sampling each layer on the pixel grid.
    function prayer(direction,phase){
      const step=Math.round(phase*20),key='prayer:'+direction+step;
      if(frames.has(key))return frames.get(key);
      if(a.seated||a.asleep)return frame();
      const canvas=document.createElement('canvas');
      canvas.width=40;canvas.height=36;
      const d=canvas.getContext('2d');
      d.imageSmoothingEnabled=false;
      if(direction==='left'){
        d.translate(40,0);d.scale(-1,1);d.drawImage(prayer('right',phase),0,0);
      }else{
        const ease=(from,to)=>{
          const t=Math.max(0,Math.min(1,(step-from)/(to-from)));
          return t*t*(3-2*t);
        };
        const raise=ease(1,6)-ease(17,20),bow=ease(7,12)-ease(14,18);
        const chin=ease(0,3)-ease(6,10);
        const {top,waist,small}=size,neck=top+11;
        const part=document.createElement('canvas');
        part.width=40;part.height=36;
        const ink=part.getContext('2d'),draw=pen(ink,colors);
        ink.translate(12,4);
        d.translate(12,4);
        legs(pen(d,colors),a,true,false,0,waist,small);
        function tilt(y,degrees){
          d.translate(8,y);d.rotate(degrees*Math.PI/180);d.translate(-8,-y);
        }
        function stamp(){
          d.drawImage(part,-12,-4);
          ink.clearRect(-12,-4,40,36);
        }
        tilt(waist,22*bow);
        ink.save();ink.translate(0,top);
        longHair(draw,a,true,false,small,0);ink.restore();
        shirt(draw,a,true,false,neck,waist);
        stamp();
        d.save();tilt(neck,5*bow-22*chin);
        ink.save();ink.translate(0,top);
        head(draw,bow>.35?{...a,asleep:true}:a,true,false,small,0);
        ink.restore();stamp();d.restore();
        // Fold both elbows inward. The near sleeve crosses the far cuff.
        const elbow=waist-(small?1:3),wrist=Math.round(waist-1-raise*(waist-neck-3));
        for(const far of [true,false]){
          const x=far?9:6,hand=Math.round(x+raise*(14-x));
          const joint=Math.round(x+raise*2);
          for(let y=neck+1;y<=elbow;y++){
            const at=Math.round(x+(joint-x)*(y-neck)/(elbow-neck));
            draw(at-1,y,far?'OSDO':a.shirt===12?'qlfq':y===neck+1?'.OO.':'OLMO');
          }
          for(let i=0;i<=hand-joint;i++){
            const y=Math.round(elbow+(wrist-elbow)*i/Math.max(1,hand-joint));
            draw(joint+i,y-1,far?['D','S','O']:['O','L','M','O']);
          }
          if(raise<.5)draw(hand-1,wrist,['qflq','qfsq','.qq.']);
        }
        if(raise>=.5)draw(12,wrist-4,['.qq.','qlfq','qhfq','qlsq','qfsdq','.qqq.']);
        stamp();
      }
      frames.set(key,canvas);
      return canvas;
    }
    return {frame,prayer,headOffset:size.top-2};
  }
  // The doorstep and the close-up share one pose. Both pairs of shoes stay
  // on the floor. Dad folds one knee before Luna steps under his arm.
  function familyHug(parent,child,age){
    const dad=AvatarMaker.normalize(parent),kid=AvatarMaker.normalize(child);
    const adult=proportions(40,dad.stature),little=proportions(age,kid.stature);
    const palettes=[palette(dad),palette(kid)],frames=new Map();
    return function pose(progress,pat=0,space=27){
      const step=Math.round(Math.max(0,Math.min(1,progress))*16),key=[step,pat,space].join();
      if(frames.has(key))return frames.get(key);
      const canvas=document.createElement('canvas');
      canvas.width=64;canvas.height=36;
      const d=canvas.getContext('2d');
      d.translate(0,4);
      const ease=(a,b)=>{
        const t=Math.min(1,Math.max(0,(step-a)/(b-a)));
        return t*t*(3-2*t);
      };
      const crouch=ease(0,8),approach=ease(4,15),hold=ease(9,16),close=hold>.55;
      const drop=Math.round(crouch*Math.max(0,little.top-adult.top-4));
      const gap=Math.round(space+(11-space)*approach);
      const x=32-Math.ceil(gap/2),y=adult.top+drop,w=adult.waist+drop;
      const u=x+gap,v=little.top,walking=step>4&&step<14;
      const a=pen(d,palettes[0]),b=pen(d,palettes[1]);
      // Shade each limb around a shoulder, elbow and wrist. Put the far
      // arm behind the child and leave the little hand on Dad's shoulder.
      function reach(draw,sx,sy,ex,ey,wx,wy,back=false){
        const points=[];
        function segment(x0,y0,x1,y1,sleeve){
          const n=Math.max(1,Math.abs(x1-x0),Math.abs(y1-y0));
          for(let i=0;i<=n;i++)points.push([Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),sleeve]);
        }
        segment(sx,sy,ex,ey,true);segment(ex,ey,wx,wy,false);
        for(const [px,py] of points)draw(px-1,py-1,['ooo','ooo','ooo']);
        for(const [px,py,sleeve] of points)draw(px-1,py-1,sleeve?(back?['SS','DD']:['LL','MS']):(back?['fs','sd']:['lf','fs']));
        draw(wx-1,wy-1,['.qq.','qhlq','qfsq','.qq.']);
      }
      const hand=Math.round(x+3+9*crouch+2*hold);
      reach(a,x+3,y+13,x+5+Math.round(4*crouch),y+16,hand,
        Math.round(y+19-5*crouch),true);
      function faceAt(person,draw,cx,top,small,facingRight){
        d.save();d.translate(cx,top);
        if(!facingRight&&!close)d.scale(-1,1);
        d.translate(-8,0);
        const smiling=close?{...person,asleep:true,expression:1}:person;
        longHair(draw,smiling,!close,false,small,0);
        head(draw,smiling,!close,false,small,0);
        d.restore();
      }
      d.save();d.translate(x-8,0);
      if(drop<2)legs(a,dad,true,false,0,w,false);
      else{
        const knee=w-2;
        a(4,knee,['.AAQQPPPPCA','AQQPPPPCCCA','APPCCCCCBBA','ACCCCCBAACA']);
        a(1,28,['..AQQPPPCA','.ACPPCCCBA','ABCCCCCBA.','AAAAAAAA..']);
        shoe(a,dad,-2,29,true,false,false,true);
        shoe(a,dad,11,29,true,false,false,false);
      }
      shirt(a,dad,!close,false,y+11,w);
      d.restore();
      faceAt(dad,a,x+Math.round(hold),y,false,true);
      d.save();d.translate(u+8,0);d.scale(-1,1);
      legs(b,kid,!close,false,walking?(step<9?1:3):0,little.waist,little.small);
      shirt(b,kid,!close,false,v+11,little.waist);
      d.restore();
      if(close)reach(b,u-3,v+12,u-7,v+12,x-2,y+13-(pat===2?1:0));
      else reach(b,u-2,v+12,u-3,v+14,u-3-Math.round(6*approach),v+15-Math.round(4*approach));
      faceAt(kid,b,u,v,little.small,false);
      const wristX=Math.round(x-2+5*crouch+9*hold);
      const wristY=Math.round((y+19-2*crouch)*(1-hold)+(v+14)*hold)-(pat===1?1:0);
      reach(a,x-4,y+13,x-4+Math.round(6*hold),y+17+Math.round(2*hold),wristX,wristY);
      frames.set(key,canvas);
      return canvas;
    };
  }
  return {create,familyHug};
})();

