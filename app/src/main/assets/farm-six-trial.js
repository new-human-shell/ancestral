/* The Hall Pass reads the official transcript. The kids were actually there. */
'use strict';
window.FarmSixTrial=(()=>{
  const exhibits=['Attendance file','Sign-out sheet','Three sets of footprints','Cartridge'];
  const hearing=[
    {
      witness:[
        'clock ROLAND-GRISE  ·  All three students deny being absent.',
        'luna I will be the judge. I have a hammer.',
        'mei That’s a juice box.',
        'luna Order.',
        'clock The students claim they were on the basketball court.'
      ],
      question:'What did the three of you leave on the court?',
      answer:2,
      objections:[
        'molly That tells you who was in class. It doesn’t say where you went afterward.',
        'sarah I’ve got the sheet right here. It never left my locker.',
        null,
        'brian I found that under the tree.'
      ],
      finding:[
        'stokes They painted the lines today. Look at their shoes.',
        'luna Daddy. Show me your feet.'
      ]
    },
    {
      witness:[
        'clock The students could have left school and returned after the final bell.',
        'sarah Not without a parent signing them out.'
      ],
      question:'Where would a parent have signed?',
      answer:1,
      objections:[
        'molly That’s the morning roll. We need the one Sarah brought.',
        null,
        'stokes You don’t have to step in paint to go home.',
        'jarrod That’s my signature. My mom’s looks a lot better.'
      ],
      finding:[
        'sarah See? Nobody signed them out.',
        'clock Then why does the computer say they were absent?'
      ]
    },
    {
      witness:['molly It didn’t when I took attendance.'],
      question:'Which copy did Molly save before anyone changed it?',
      answer:0,
      objections:[
        null,
        'sarah I’ve got that one. You need Molly’s.',
        'stokes I don’t think those’ll fit in the computer.',
        'jarrod Wrong save. Try the floppy.'
      ],
      finding:[
        'molly There. All three. Present.',
        'clock CORRECTION  ·  Forty-three minutes unaccounted for under the oak.',
        'brian What do you mean, unaccounted for? We were talking.',
        'clock About what?',
        '~450 jarrod How much time have you got?'
      ]
    }
  ];
  function start({say,choose,done}){
    function call(i){
      const round=hearing[i];
      function present(){
        choose('Hall Pass  ·  '+(i+1)+' of 3',round.question,exhibits.map((label,index)=>[label,()=>{
          if(index!==round.answer)return say([round.objections[index]],present);
          say(round.finding,()=>i+1<hearing.length?call(i+1):done());
        }]));
      }
      say(round.witness,present);
    }
    call(0);
  }
  return {start};
})();
