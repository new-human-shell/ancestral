/* The theatre is seven bays across and three shelves high. Bottom left
   is 0, top right is 20. Each strip has one different physical premise.
   A paw or a call happens before the scenery advances a single notch. */
'use strict';
window.FarmPawStages=(()=>{
  const xs=p=>p%7,level=p=>Math.floor(p/7);
  const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
  const ground=range(0,6),middle=range(7,13),roof=range(14,20),all=[...ground,...middle,...roof];
  const f=()=>false;
  const kitchen=b=>{
    const spare=b?5:1;
    return {
      floor:[...ground,...middle,...range(15,19)],stairs:[0,6,8,12],
      seed:{c:3,taken:0},spare,exit:10,secret:[17,'m'],
      icon:b?'red':'blue',
      paw:s=>s.c===10&&s.taken?'Set cup':!s.taken&&[1,5].includes(s.c)?'Test rim':'',
      press(s){
        if(s.c===10){s.done=1;return 'The second saucer slips a little. Doctor puts both paws on it.';}
        if(s.c===spare){s.taken=1;return 'Cold. Doctor hooks the handle. Up to the starred shelf.';}
        return 'Still warm. Leave this one for whoever was here a minute ago.';
      },
      call:s=>s.c===10?'A hand appears round the door and straightens the cloth.':
        s.taken?'Doctor can sing through the handle.':'A spoon rattles against the warm cup.',
      caption:s=>s.done?'Two cups on the sill':s.taken?'Carry it to the middle shelf':(b?'Red on the right':'Blue on the left')+' is spare',
      feel(s){
        if(!s.taken&&s.c===spare)return 'Nothing smells quite as clean as an empty cup. Use Paw.';
        if(!s.taken&&[1,5].includes(s.c))return 'A wet rim with a small trace of orange oil.';
        if(s.c===10)return s.taken?'The cloth is warm from the sun. Paw to put the cup down.':'An empty space on a gingham cloth.';
        if(s.c===17)return 'This vent gives a voice a second, much deeper voice.';
        if(s.taken&&s.c<7)return 'The steps are at the outside edges of the kitchen.';
        return 'Tea, wet wool, and something that may once have been a fish.';
      },
      points:s=>s.taken?[10]:[spare],
      help:['Left and right pad along a shelf. Up and down climb the ladders at the ends.',
        'Paw the cold cup. Leave the warm cup alone. Then carry the cold one up to the star on the middle shelf and Paw again.'],
      tooth:'Call into the vent directly above the table.'
    };
  };

  function bell(b){
    const horn=p=>b?6-xs(p):xs(p);
    return {
      floor:[...middle,...roof],stairs:[7,13],seed:{c:10,x:3,aim:3,latched:0},exit:17,secret:[14,'m'],horn,
      block:(s,a,d)=>!s.latched&&(a===17||d===17),
      paw:s=>s.c===17?'Pull cord':'',
      press(s){s.done=1;return 'A bell rings by the hospital cart. Ruth, still in her slippers, makes a note.';},
      call(s){
        if(s.latched)return 'Eli holds the door with his heel and sings the last note back.';
        s.aim=horn(s.c);
        return s.aim===1?'Eli turns toward the brass mat. Give him time to reach it.':
          'The call comes out of pipe '+(s.aim+1)+'. Eli goes to listen.';
      },
      tick(s){
        if(s.latched)return;
        s.x+=Math.sign(s.aim-s.x);
        if(s.x===1&&s.aim===1){
          s.latched=1;return 'The mat sinks an inch. Eli holds the upper gate for you.';
        }
      },
      caption:s=>s.done?'Ruth answers':s.latched?'Gate open · climb to bell':s.aim===1?'Eli is on his way':'Call goes to pipe '+(horn(s.c)+1),
      feel(s){
        if(s.c===17)return 'A small patch of the cord is perfectly clean. People have pulled it before.';
        if(s.latched)return 'A little breeze through the top gate smells of rain.';
        if(horn(s.c)===1)return 'The brass underneath his feet will open the gate. Call here.';
        return 'Call goes '+(b?'across the room to':'straight down to')+' pipe '+(horn(s.c)+1)+'. He needs pipe 2.';
      },
      points:s=>s.latched?[17]:[b?12:8],
      help:['Eli walks to the foot of the pipe he hears. Call over the brass mat at pipe 2 and give him time to walk there.',
        b?'These pipes cross. Try the second bay from the right.':'These pipes go straight down. Try the second bay from the left.',
        'When he holds the door, climb at either end. Paw the bell in the middle of the top floor.'],
      tooth:'At the top left, sing into the giant ear.'
    };
  }

  function library(b){
    const pace=b?-1:1;
    return {
      floor:[...middle,...range(15,19)],stairs:[8,10,12],seed:{c:17,x:3,loaded:0,brake:0},
      pace,exit:12,secret:[10,'w'],
      sequence:s=>s.c===(s.loaded?12:8)?(s.x===(s.loaded?5:1)?(s.loaded?'m':'p'):'w'):
        s.c>=14?([15,17,19].includes(s.c)?'d':s.loaded?'r':'l'):s.c<(s.loaded?12:8)?'r':'l',
      paw:s=>s.c===8&&!s.loaded?'Drop book':'',
      press(s){
        if(s.x!==1)return 'Keep your grip until the roof of the bus is right under the hatch.';
        s.loaded=1;return 'A paperback falls open on the empty seat and rides off with the bus.';
      },
      call(s){
        if(s.c===12&&s.loaded&&s.x===5){
          s.done=1;return 'The window slides. Tracy lifts a book into the light with both hands.';
        }
        s.brake=1;
        if(s.c===12&&!s.loaded)return 'No book yet. Kira holds it out through the blue hatch on the left.';
        return 'The driver hears Doctor and stops for one turn.';
      },
      tick(s){
        if(s.brake){s.brake=0;return;}
        s.x=(s.x+pace+7)%7;
        if(s.c===8&&s.x===1&&!s.loaded)return 'Bus below the hatch. Paw now.';
        if(s.c===12&&s.x===5&&s.loaded)return 'A book directly under Tracy. Call now.';
      },
      caption:s=>s.done?'The book has a reader':s.loaded?'Call at right hatch over bus':'Paw at left hatch over bus',
      feel(s){
        if(!s.loaded&&s.c===8)return s.x===1?'A draft at your paws. Drop the book now.':'Wait here until the bus is under you.';
        if(s.loaded&&s.c===12)return s.x===5?'Call now. There’s a sound of pages turning below.':'Wait until the bus is directly beneath you.';
        return 'A little bus moves '+(b?'left':'right')+' one stop per turn. It’s at stop '+(s.x+1)+'.';
      },
      points:s=>s.loaded?[12]:[8],
      help:['Kira has left the book at the blue hatch on the left. Come down from the roof and Wait until the bus is under the hatch. Use Paw.',
        'Go to the right hatch and Wait until the book passes directly underneath. Call so Tracy can catch it.',
        'The bus loops around the ends. A call holds it still for one turn. There is always another bus.'],
      tooth:'Wait on the middle landing below the roof. Look down through the floorboards.'
    };
  }

  // N E S W. A rising diagonal exchanges N and E, S and W. A falling
  // one exchanges N and W, E and S. The origin is at the bottom left.
  function glass(b){
    const mirrors=[1,8,10,12,5];
    const up=(s,i)=>!!(s.bits&(1<<i));
    function jog(pos,d){
      const x=xs(pos)+(d===1?1:d===3?-1:0),y=level(pos)+(d===0?1:d===2?-1:0);
      return x<0||x>6||y<0||y>2?-1:y*7+x;
    }
    function beam(s){
      const path=[],visited=new Set();
      let pos=b?6:0,dir=b?3:1;
      while(pos>=0&&!visited.has(pos*4+dir)){
        visited.add(pos*4+dir);
        const i=mirrors.indexOf(pos);
        if(i>=0)dir^=up(s,i)?1:3;
        path.push({pos,dir});
        if(pos===17)break;
        pos=jog(pos,dir);
      }
      return path;
    }
    const first=s=>{
      const trace=beam(s);
      const last=trace[trace.length-1].pos;
      if(last===17)return 17;
      const side=b?[5,12,10]:[1,8,10];
      return side.find(v=>up(s,mirrors.indexOf(v))===!!b)??10;
    };
    return {
      floor:all,stairs:[0,3,6,8,12],seed:{c:3,bits:24},exit:17,secret:[17,'w'],mirrors,up,beam,
      paw:s=>mirrors.includes(s.c)?'Tip glass':'',
      press(s){
        s.bits^=1<<mirrors.indexOf(s.c);
        const path=beam(s);
        if(path[path.length-1].pos===17){s.done=1;return 'In the viewer a cloud opens at the edges. Someone’s hand goes up to point.';}
        return path.some(p=>p.pos===s.c)?'The light slips across the wall.':'This mirror is still in the dark.';
      },
      call:s=>beam(s).some(a=>a.pos===s.c)?'For a moment there’s the shadow of a whisker on the wall.':'The little mirrors tremble in their frames.',
      caption:s=>s.done?'Light at the viewer':'Tip a mirror on the gold line',
      feel(s){
        const i=mirrors.indexOf(s.c);
        if(i>=0)return (up(s,i)?'Rising':'Falling')+' glass. '+
          (beam(s).some(a=>a.pos===s.c)?'The light is touching it now.':'A cold patch. The light has yet to reach it.');
        if(s.c===17)return 'From up here you can see through both panes at once.';
        return 'Warm air at the '+(b?'right':'left')+' edge of the floor. The lamp is over there.';
      },
      points:s=>[first(s)],
      help:['Paw a mirror to change its slant. Follow the gold line from the lamp in the '+(b?'right':'left')+' corner.',
        'Turn the light up from the floor to the shelf, then across to the centre glass. Turn it up again to the viewer on the roof.',
        'The two outer ladders sit in the corners. There’s also one in the middle.'],
      tooth:'Wait at the high viewer while it’s dark.'
    };
  }

  function car(b){
    const platform=s=>1+Math.min(s.x,8-s.x);
    const aboard=s=>level(s.c)===1;
    return {
      floor:[...ground,...range(15,19)],stairs:[],seed:{c:3,x:2,hold:0,lamp:0},exit:17,secret:[18,'m'],
      platform,aboard,
      move(s,k){
        const y=level(s.c),x=platform(s);
        if(y===1){
          if(k==='u'&&(x===2||x===4))return x+14;
          if(k==='d'&&(x===1||x===5))return x;
          return -1;
        }
        if(y===0&&k==='u'&&(x===1||x===5)&&xs(s.c)===x)return x+7;
        if(y===2&&k==='d'&&(x===2||x===4)&&xs(s.c)===x)return x+7;
      },
      paw:s=>aboard(s)&&!s.lamp&&platform(s)===3?'Take light':s.lamp&&s.c===17?'Hang light':'',
      press(s){
        if(s.c===17){s.done=1;return 'One small red light over the chimney. The driver raises a hand.';}
        s.lamp=1;return 'A paper lantern swings from Doctor’s collar. Climb at the next yellow post.';
      },
      call(s){s.hold=1;return 'The driver waits a beat for a passenger.';},
      tick(s){
        if(s.hold){s.hold=0;return;}
        s.x=(s.x+(b?7:1))%8;
        if(aboard(s))s.c=7+platform(s);
        if(aboard(s)&&platform(s)===3&&!s.lamp)return 'Paw now for the lantern.';
      },
      caption(s){
        if(s.done)return 'A red spark above the tiles';
        if(level(s.c)===0)return 'Up at a blue post as car arrives';
        if(aboard(s))return s.lamp?'Up at either yellow post':'Paw under the red lantern';
        return s.lamp?'Hang light on the chimney':'Ride back to the red lantern';
      },
      feel(s){
        const x=platform(s),under=xs(s.c)===x;
        if(aboard(s))return x===3?'A hot wire overhead.':x%2?'The doors line up with a blue ladder below.':'You can climb up to the roof here.';
        if(!level(s.c)&&[1,5].includes(xs(s.c)))return under?'Climb Up now.':'One small blue ladder is missing its top. Wait here.';
        if(level(s.c)===2&&!s.lamp)return 'Come down at a yellow post when the car comes past.';
        return 'The car passes bay '+(x+1)+' of the seven.';
      },
      points:s=>level(s.c)===0?[1,5]:!s.lamp?[10]:aboard(s)?[16,18]:[17],
      help:['Walk to either blue post on the ground. Wait there until the little car is directly above you. Go Up.',
        'Inside, Wait until the lantern is directly above you in the middle bay. Paw it. The car moves on after each action except Call.',
        'Climb Up to the roof when you pass one of the two yellow posts. Paw at the chimney. Missed the lantern? Go back Down at a yellow post.'],
      tooth:'Call from the yellow post on the right side of the roof.'
    };
  }

  function hush(b){
    const cover=[0,1,5,6,9,11,16,17,18];
    const spot=s=>Math.min(s.x,12-s.x);
    const future=s=>spot({x:(s.x+(b?11:1))%12});
    const bright=(p,x)=>!cover.includes(p)&&Math.abs(xs(p)-x)<=1;
    return {
      floor:[0,1,5,6,8,9,10,11,12,16,17,18],stairs:[1,5,9,11],
      seed:{c:0,x:3,call:0},exit:6,secret:[17,'w'],cover,spot,future,bright,
      paw:s=>s.c===6?'Draw shade':'',
      press(s){s.done=1;return 'The shade rolls down. On one side dawn comes in. On the other somebody sleeps.';},
      call(s){
        s.x=xs(s.c)<3?0:6;s.call=1;
        return 'The usher swings the light to the '+(s.x?'right':'left')+' wall.';
      },
      tick(s){
        if(s.call)s.call=0;
        else s.x=(s.x+(b?11:1))%12;
        if(bright(s.c,spot(s))){
          s.c=0;return 'Spotted. The usher, delighted, carries Doctor back to his cushion. Try the dark archways.';
        }
      },
      caption:s=>s.done?'Two kinds of morning':s.c===6?'Draw the blue shade':cover.includes(s.c)?'Hidden · cross between beams':'In the open · find a canopy',
      feel(s){
        const v=spot(s),u=future(s);
        return (cover.includes(s.c)?'Safe in shade. ':'You’re out in the open. ')+'The light covers bays '+
          Math.max(1,v)+'–'+Math.min(7,v+2)+', then '+Math.max(1,u)+'–'+Math.min(7,u+2)+'.';
      },
      points:()=>[6],
      help:['Reach the bottom right shade and Paw. The usher’s lamp moves one bay each turn. Three bays are lit. Dots at the top show the next position.',
        'You’re always safe under a blue arch, even inside the light. Wait in cover for it to pass. There is a route over the top.',
        'A call sends the lamp to the nearest end, or right from the middle. Try it from a sheltered bay. If the usher finds you, you get a ride back.'],
      tooth:'Nap at the high arch in the middle of the roof.'
    };
  }

  function seats(b){
    const mark=b?5:1;
    const tug=s=>s.c<7&&Math.abs(s.x-s.c)===1&&xs(s.c)>0&&xs(s.c)<6;
    return {
      floor:all,stairs:[0,2,4,6,7,13],
      seed:{c:10,x:3},exit:17,secret:[20,'w'],mark,
      block:(s,a,d)=>s.x!==mark&&(d===17||a===17),
      move(s,k){
        const delta=k==='l'?-1:k==='r'?1:0;
        if(k==='d'&&s.c-7===s.x)return -1;
        if(s.c<7&&delta&&s.c+delta===s.x&&(s.x+delta<0||s.x+delta>6))return -1;
      },
      enter(s,from){
        if(s.c!==s.x)return;
        s.x+=s.c-from;
        return s.x===mark?'A spring gives. The doors over the reading room slide apart.':'A small squeak. The chair rolls one bay down the aisle.';
      },
      paw:s=>s.c===17?'Pull blind':tug(s)?'Tug chair':'',
      press(s){
        if(s.c===17){s.done=1;return 'Daylight reaches the floor. There is room for a person and a coat.';}
        const step=s.c-s.x;
        s.x=s.c;s.c+=step;
        return s.x===mark?'The catch clicks. Up to the roof.':'Doctor walks backward holding a tassel between his teeth.';
      },
      call:s=>s.x===mark?'Two voices from behind the blind.':'A small boy in the front row meows back.',
      caption:s=>s.done?'A place by the aisle':s.x===mark?'Climb to the middle blind':'Roll chair to '+(b?'right':'left')+' mat',
      feel(s){
        if(s.x===mark)return 'The air above you moves. Both sides of the roof lead to the blind.';
        if(tug(s))return 'Walk into the chair to push it. Paw pulls it one bay after you.';
        return 'The chair is in bay '+(s.x+1)+'. A brass catch under mat '+(mark+1)+' smells faintly of oil.';
      },
      points:s=>s.x===mark?[17]:[mark],
      help:['There is one chair on wheels. Walk into it to roll it along the lower aisle. Get it onto the brass mat.',
        'If it’s against a wall, stand beside it and Paw to pull it toward you. You can get to either side by going up and over.',
        'When the chair sits on the mat the roof door opens. Climb up at an end, then Paw the blind.'],
      tooth:'Wait in the little velvet balcony at top right.'
    };
  }

  function camera(b){
    const shade=p=>level(p)===1?(b?20-p:p):-1;
    return {
      floor:[...ground,...middle,...range(15,19)],stairs:[0,6,9,11],
      seed:{c:10,tape:[-1,-1,-1,-1],ghost:-1,lit:0},exit:3,secret:[17,'m'],shade,
      sequence:s=>b&&!s.lit&&(s.c===8||s.c===12)?'wplrudm':'plrudwm',
      block:(s,a,d)=>!s.lit&&(a===3||d===3),
      paw:s=>s.c===3?'Click':'',
      press(s){s.done=1;return 'In the little square of ground glass, a paw at the very edge of a photograph.';},
      call:s=>s.lit?'The red bulb makes a noise as it cools.':'On the soundtrack four moments later, there will be a cat.',
      tick(s,before){
        if(s.lit)return;
        const [a,j,k,l]=s.tape;
        s.tape=[j,k,l,shade(before.c)];
        s.ghost=s.tape[0];
        if((s.c===8&&s.ghost===12)||(s.c===12&&s.ghost===8)){
          s.lit=1;return 'Two feet on the pedals. The red light over the camera comes on.';
        }
      },
      caption:s=>s.done?'One impossible picture':s.lit?'Go down and press the camera':'Cat and echo on opposite pedals',
      feel(s){
        if(s.lit)return 'There’s heat in the black box. Climb down to the centre of the ground floor.';
        if(s.c===8||s.c===12)return b?'On this strip an echo will appear across from you if you stay still.':'It takes four steps to cross to the opposite pedal. Leave your echo here.';
        return 'On the middle floor your '+(b?'reflected ':'')+'shadow follows four turns later.';
      },
      points:s=>s.lit?[3]:[8,12],
      help:['The two pedals are near the ends of the middle floor. Put a real cat at one and a cat of light at the other.',
        'On this strip, after four turns your shadow appears '+(b?'on the opposite side of the same shelf. Try waiting on a pedal.':'exactly where you were. Try walking from one pedal to the other.'),
        'Once the pedals light up, go down at either end and Paw the camera. The circles above the floor show the next echoes.'],
      tooth:'Call out where the extension of the bellows touches the sky.'
    };
  }

  const scenes=[kitchen,bell,library,glass,car,hush,seats,camera];
  const titles=['The warm rim','A bell in transit','Open on Sundays','Inside the glass',
    'The red spark','The night after work','A place by the aisle','An empty photograph'];
  const stamps=['4:00','4:07','4:13','4:21','4:35','4:48','5:06','5:17'];
  const stops=['Kitchen','Speaking tubes','Library bus','Two windows','Chimney','Picture house','Assembly room','Camera'];
  const spec=(i,b=0)=>({i,b,title:titles[i],at:stamps[i],stop:stops[i],...scenes[i](b)});
  return {all,ground,middle,roof,level,xs,spec,titles,stamps,stops};
})();
