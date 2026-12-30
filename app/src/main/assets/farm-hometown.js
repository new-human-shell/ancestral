/* The street and the campus share a cast key. Names are for conversation
   only. In particular, these aren't Jeff from Boone or Jason the traveler. */
'use strict';
window.FarmHometown=(()=>{
  // The student, the Tilt manager and the guest are the same Jason.
  const mullis={faceShape:5,stature:'tall',hair:28,hairColor:'#392929',facial:15,
    skin:'#efc2b1',eyes:'#59757c',brows:6,eyeShape:4,glasses:0,hat:0,shirt:15,shirtColor:'#713556',
    pants:0,pantsColor:'#334577',shoes:1,shoeColor:'#ddd8c1'};
  const path=(x,y,u)=>({x,y,path:[{x,y},{x:u,y}]});
  function locals(id,t,local){
    if(!['newyork-street','food-riverwalk','cfcc'].includes(id))return [];
    const list=[],date=FarmDogs.day(t),minutes=t.minutes??720;
    function add(key,sex,preset,style,seat){
      const name=FarmPeople.profile(key).first,age=FarmPeople.age(key,date);
      const person=local(key,name,age,sex,preset,{hat:0,facial:0,glasses:0,...style});
      list.push({...person,hometown:id,historyId:key,cardKey:key,studentSeat:seat});
    }
    const bryan=()=>({...FarmStudents.friends.brian,...(date<20100101?{hair:21,facial:1,shirtColor:'#8ebce7'}:{hair:5,facial:7,shirtColor:'#23344c'})});
    if(id==='cfcc'){
      // The estimated enrollment windows live with the dates in FarmPeople.
      // The last student leaves before the first Riverwalk set.
      if(minutes<480||minutes>=1020)return list;
      if(FarmPeople.student('sheila',date))add('sheila','Female','sheila',{
        hair:9,hairColor:'#e0b86a',skin:'#f2c2a0'
      },path(123,239,196));
      if(FarmPeople.student('mullis',date))add('mullis','Male',5,mullis,path(225,161,294));
      if(FarmPeople.student('brian',date))add('brian','Male',0,bryan(),path(146,239,208));
      if(FarmPeople.student('jarrod',date))add('jarrod','Male',2,FarmStudents.friends.jarrod,
        {x:111,y:237,face:'right',fixed:true});
      return list;
    }
    // Current residences do not place these adults in the streets on
    // earlier trips, including years when they're still at school.
    if(date<20260101||minutes<420||minutes>=1320)return list;
    if(id==='newyork-street'){
      add('brian','Male',0,bryan(),path(94,161,153));
      add('cynthia-clegg','Female',0,{hair:9,hairColor:'#883d2d',skin:'#efbe9f',eyes:'#5a3d32',
        shirt:11,shirtColor:'#386971',pants:6,pantsColor:'#35354a',shoes:2},path(262,204,328));
    }else add('jeff-keller','Male',3,{hair:1,hairColor:'#251f27',facial:1,skin:'#e0ad8d',
      shirt:2,shirtColor:'#ad4539',pants:0,pantsColor:'#30354d',shoes:1,shoeColor:'#ece5ce'},
      path(250,235,320));
    return list;
  }
  function meet(p,t){
    const left=['See you around',closeModal,'leave'];
    const say=(line,choices=[])=>FarmPage.show(p.name,'<div class="life-speaker">'+
      avatar(p,'life-portrait')+FarmPage.text('“'+line+'”')+'</div>',[...choices,left],'talk');
    const ask=(label,line)=>[label,()=>say(line),'ask'];
    function play(){
      const m=FarmHomeMusic,q=m.piece(12,.22,'Cape Fear');
      // The phrase on Bryan's college tape, E G G E G E G.
      [2,5,5,2,5,2,5].forEach((note,i)=>m.put(q,i+Math.floor(i/2),note,'guitar',2,.45));
      const card=say('Right there. That pause after the second note. Jarrod always comes in there.',[
        ['Play it again',play,'play']]);
      m.play(card,q,{external:true});
    }
    switch(p.historyId){
      case 'brian':
        if(p.hometown==='cfcc')return say('You’ve got a minute before my next music class. Want to hear what Jarrod and I have so far?',[
          ['Let’s hear it',play,'play']]);
        return say('Hold on. I’m cutting a video and I need about two seconds of New York. Here comes the train.',[
          ask('Are you still at Il Buco?','No, I used to work there. I make videos now.'),
          ['Still playing guitar?',play,'play']]);
      case 'cynthia-clegg':return say('Can I read you a sentence? I’m editing this piece and I can’t tell if I’ve made it worse.',[
        ['Go ahead',()=>say('“After leaving Waxhaw, she went on to attend the University of Miami.” That’s me. What would you cut?',[
          ask('“Went on to.”','“After leaving Waxhaw, she attended the University of Miami.” Better. Thanks.'),
          ['Whose piece is this?',()=>say('Mine. I’m a freelance editor. Apparently I need one, too.'),'editor']]),'read']]);
      case 'jeff-keller':return say('Did you see that? I finally landed it. Please tell me I hit record.',[
        ['Let’s check',()=>say('My thumb. Then about eight seconds of the river. Okay. Will you film the next one?',[
          ['Hand me the camera',()=>say('Did you get the board in it? Oh, man. That’s going in the video.'),'film']]),'check'],
        ask('How long have you been skating?','I was skating back when I was at East Carolina. I still forget to check the camera.')]);
      case 'jarrod':return say('We’re supposed to record eight bars for music class. We’ve got seven we like.',[
        ask('Can I hear it?','Bryan’s got the tape. He’s right over there.')]);
      case 'sheila':return say('I keep thinking I’ve got time to walk down to the water between classes.',[
        ask('Do you?','If I walk fast enough. Come on.')]);
      case 'mullis':return say('Hey, I’m Jason. Is this the line for the bookstore?',[
        ask('It’s the café.','Oh, good. I was going to have to get in this one, too.')]);
    }
  }
  return {locals,meet,mullis};
})();
