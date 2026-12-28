/* The Window Between Pages. The reference numbers are signposts for a
   reader who wants the longer story. These imagined encounters were written
   for Axiom S. The recurring section marks are a modern editorial device.
   A spoken Mandarin word and a reading of an ancient scene are kept apart. */
'use strict';
window.FarmWindowStory=(()=>{
  // Character, pinyin, short sense here, optional simplified form. A card
  // carries one reading. Whole phrases sometimes change tone or use a
  // character as a grammatical particle.
  const signs={
    日:['rì','sun or day'],出:['chū','go out'],生:['shēng','be born'],快:['kuài','quick'],樂:['lè','joy','乐'],
    衣:['yī','clothing'],服:['fú','clothes'],穿:['chuān','put on'],
    工:['gōng','work'],人:['rén','person'],作:['zuò','do or make'],我:['wǒ','I or me'],在:['zài','at or doing'],
    口:['kǒu','mouth, opening'],入:['rù','enter'],門:['mén','door','门'],
    看:['kàn','look'],見:['jiàn','see','见'],聽:['tīng','listen','听'],
    田:['tián','field'],地:['dì','land'],水:['shuǐ','water'],裡:['lǐ','inside','里'],有:['yǒu','have, there is'],
    中:['zhōng','middle, China'],文:['wén','writing'],字:['zì','written character'],名:['míng','name'],的:['de','marks possession'],
    回:['huí','return'],家:['jiā','home or family'],們:['men','plural ending','们'],一:['yī','one'],起:['qǐ','rise'],
    今:['jīn','now, this'],天:['tiān','sky or day'],是:['shì','am, is, are'],
    目:['mù','eye'],耳:['ěr','ear'],存:['cún','keep, survive']
  };
  const words={
    日出:['rìchū','sunrise'],生日:['shēngrì','birthday'],生日快樂:['shēngrì kuàilè','Happy birthday!'],
    衣服:['yīfu','clothes'],穿衣:['chuān yī','get dressed'],穿衣服:['chuān yīfu','put on clothes'],
    工人:['gōngrén','worker'],工作:['gōngzuò','work'],我在工作:['wǒ zài gōngzuò','I’m working.'],
    出口:['chūkǒu','exit'],入口:['rùkǒu','entrance'],我在門口:['wǒ zài ménkǒu','I’m at the door.'],
    看見:['kànjiàn','see'],聽見:['tīngjiàn','hear'],我看見日出:['wǒ kànjiàn rìchū','I see the sunrise.'],
    田地:['tiándì','fields'],水田:['shuǐtián','paddy field'],田裡有水:['tián lǐ yǒu shuǐ','There’s water in the field.'],
    中文:['Zhōngwén','Chinese language'],文字:['wénzì','written language'],我的名字:['wǒ de míngzi','my name'],
    回家:['huí jiā','go home'],家人:['jiārén','family members'],我們一起回家:['wǒmen yìqǐ huí jiā','Let’s go home together.'],
    今天:['jīntiān','today'],門口:['ménkǒu','doorway'],一起:['yìqǐ','together'],名字:['míngzi','name'],
    我在家:['wǒ zài jiā','I’m at home.'],我在田裡:['wǒ zài tián lǐ','I’m in the field.'],
    我看見家人:['wǒ kànjiàn jiārén','I see my family.'],我看見水田:['wǒ kànjiàn shuǐtián','I see a paddy field.'],
    我們一起工作:['wǒmen yìqǐ gōngzuò','We work together.'],門口有人:['ménkǒu yǒu rén','Someone is at the door.'],
    我們在家:['wǒmen zài jiā','We’re at home.'],我們在門口:['wǒmen zài ménkǒu','We’re at the door.'],
    今天是我的生日:['jīntiān shì wǒ de shēngrì','Today is my birthday.'],
    我聽見我的名字:['wǒ tīngjiàn wǒ de míngzi','I hear my name.'],
  };
  const chapters=[
    {
      title:'The day with no number',mark:'日',frame:['sunrise','a birthday'],game:'sky',tune:'orange',
      plates:[
        ['Genesis 1–2','First light','日出',
          'A woman with wet sleeves is cutting the day away from the night. Birds will go in later. She wants a slit just wide enough for the first one to fly through.',
          'The bird goes through sideways. It comes back with its shadow and the day is twice as full.',
          'You already have a sun, 日. Let it come out, 出, and you get a sunrise.'],
        ['Leviticus 23–24','Keep this day','生日',
          'A boy in the storeroom has a list of feasts. He wants to mark one more day. His sister was born just before the sun came up. Which side of the line should he put her on?',
          'He makes a new line. It goes all the way round the page and comes back to her name.',
          'This time put 生, birth, first. The very same 日 can be a day.']
      ],
      family:[
        'Mei has written Luna’s birthday on a square of the calendar so small that the last letter has to stand in tomorrow. Ramya gets the scissors.',
        'The mark for Luna’s birthday slides across the sky. “If it goes all the way around again do I get a second cake?” Luna asks. Ramya gets the scissors.'
      ],
      task:'生日快樂',extra:'快樂',request:'Make a birthday card. In Chinese the birthday comes before the wish for happiness.',
      result:'Luna cuts out the little square, taking a bit of tomorrow with it. She tapes it on the window. Now it’s her birthday for two minutes every morning.',
      answers:[
        ['Mark the glass','Jason puts a pencil line on the frame where the first ray falls. “What if the sun forgets?” “We’ll go get it.”'],
        ['Mark the table','Ramya chalks a square on the table. There’s a good chance that by next year somebody will be tall enough to reach it.']
      ],
      echo:['a thin pencil line on the window frame','a chalk square just within reach']
    },
    {
      title:'An empty sleeve',mark:'衣',frame:['a piece of evidence','a hand-me-down'],game:'cloth',tune:'letter',
      plates:[
        ['Genesis 37','The coat that arrived alone','衣服',
          'A boy brings the dyer a coat with a tear in it. “Could his father tell who it belonged to?” The dyer says he could mend the tear. The boy asks him to leave it.',
          'The father knows the coat. He believes it tells him what happened to his son. We have seen the empty sleeve, and we have also seen the boy walking south.',
          '衣 and 服 can each refer to garments. Put them together for the ordinary word for clothes. The second syllable goes quiet.'],
        ['2 Kings 2','On the bank','穿衣',
          'There’s a mantle on the ground where Elijah stood. A man has come to the river with a question about what he can do by himself. He stoops to pick it up.',
          'The cloth is wet. Elisha comes to the other side alone, carrying the thing by which everyone knows his teacher.',
          '穿 is the doing. You can put on a coat, shoes or a hat. Here all we give you to wear is 衣.']
      ],
      family:[
        '“Whose sweater?” Mei calls from the hall. There are three answers. The smallest claimant demonstrates by pulling it over her entire body.',
        'In the window the sweater stays still and a procession of people grows into it. At some point Jason’s arm appears where Luna’s leg was a moment ago.'
      ],
      task:'穿衣服',extra:'',request:'A little instruction on the laundry basket. Put the action first, followed by the whole word for clothes.',
      result:'There’s a patch inside the collar in three kinds of thread. Ramya holds it up. “I recognize everybody’s mistakes.”',
      answers:[
        ['Leave the sleeves long','For the next half hour the sweater has two long ears and is fed bits of carrot.'],
        ['Turn back the cuffs','Mei turns the cuffs back twice. Between the folds she finds a ticket for a trip nobody can remember taking.']
      ],
      echo:['one carrot stain on the longest sleeve','a ticket between two folds of wool']
    },
    {
      title:'Who asked for the work?',mark:'工',frame:['bricks','a portable room'],game:'boxes',tune:'gear',
      plates:[
        ['Exodus 1','The count at dusk','工人',
          'At dusk the clerk counts bricks. A woman has put two empty spaces in the row. Her brother hurt his hands. Help her move the last loads before the men with sticks return.',
          'The clerk counts the bricks again and marks the row complete. On the back she writes down the name of the man whose hands hurt.',
          '工 points to work. Add 人, a person, for a worker. In the picture the person matters a great deal.'],
        ['Exodus 35–36','Enough thread','工作',
          'Here the builders can accept or decline. A weaver is sending a boy through the camp to tell everybody to stop bringing things. She has enough wool to roof the entire mountain.',
          'They take down the table where the gifts came in. For the rest of the afternoon it belongs to the boy and his friends.',
          'Here 工 and 作 make 工作, work. It can be the thing itself or the act of doing it. The Chinese word doesn’t tell you who had a choice.']
      ],
      family:[
        'A note is going up on the office door. “When this is up,” Jason says, “it means I’m working.”\n\n“Are you working now?” Luna asks.\n\n“Yes.”\n\n“On my sign?”',
        'The moon runs through half the sky while Jason tries to finish one sentence. Luna sits under the desk with a crayon and finishes seventeen.'
      ],
      task:'我在工作',extra:'我在',request:'Make the office sign. Use 我 for I. Before an action, 在 can say it’s happening now.',
      result:'Mei finds a smaller sign stuck on the underside of the desk. It says precisely the same thing.',
      answers:[
        ['Knock on the small office','“Come in.” There isn’t room. Jason gets down on the floor and discusses the contract through a gap between two shoes.'],
        ['Ask when she gets off','“When you do.” Jason saves the document with the sentence unfinished. For once it’s easy to find his place the next day.']
      ],
      echo:['two small knocks just below the desk','a sentence that finally got its ending']
    },
    {
      title:'Two sides of a door',mark:'門',frame:['the way out','the way in'],game:'gates',tune:'west',
      plates:[
        ['Exodus 12–13','The door you leave through','出口',
          'Nobody slept. Through the wall a neighbor is weeping. At the threshold a child looks back, trying to remember which room will be darkest when they take the lamp.',
          'The last to leave draws the door shut very gently. The road is full of people carrying the things that would fit into one night.',
          'The first sign is the one in sunrise. 出 is out. 口, a mouth or opening, makes this the exit.'],
        ['Joshua 3–4','A road under the river','入口',
          'At the other end of a generation the children walk in. Twelve people go back for stones. There’s a boy on the bank already planning what to ask when the heap is finished.',
          'He asks why this place. Someone begins with a door their own mother told them about.',
          '入 means enter. Notice the long right stroke. 人, person, has a long stroke coming down the other way. Keep the opening at the end.']
      ],
      family:[
        'A package has arrived. Ramya says the door opens in. Luna says it opens out. Jason checks the hinges, then notices Luna is outside.',
        'For a few seconds the whole house swings on a pair of brass hinges. The door stays where it is. “I think I did that,” says Luna.'
      ],
      task:'我在門口',extra:'門',request:'Leave a note that says where I am. Start with 我在. This time 在 is followed by a place, the opening of the door.',
      result:'A small piece of paper comes under the door from the other side. Exactly the same sentence.',
      answers:[
        ['Go out and meet her','The latch catches. They have to knock. Ramya makes them show their notes through the window before letting them in.'],
        ['Sit with your back to the door','There’s a small thump as Luna sits on the other side. They stay like that for a while, leaning against each other through two inches of wood.']
      ],
      echo:['two notes held up to the same window','a warm place on the other side of a door']
    },
    {
      title:'A hill in two voices',mark:'目',frame:['what I saw','what I heard'],game:'call',tune:'else',
      plates:[
        ['Numbers 13–14','From a high place','看見',
          'Two scouts come down the hill with a cluster of grapes on a pole. One says he’s seen the finest land there ever was. The other has seen a place no one should enter. Put down what both men saw.',
          'On the clerk’s tablet are the ridge, the fruit and the wall. The men stand on opposite sides of the tablet, arguing bitterly in perfect agreement about all three.',
          '看 is to look. 見 tells us that looking got a result. See the little 目, eye, sitting on two legs in the traditional character 見.'],
        ['1 Samuel 3','A second voice','聽見',
          'A child wakes in a room lit by a low flame. Someone has said his name. The old man in the next room says he hasn’t called. A lamp, a footfall, a voice. Listen for the order.',
          'The third time the boy comes, the old man sits up. This time he has something to tell him about listening.',
          'Try 聽, listen, in place of 看. You can still use 見 to signal a result. 聽見 means hear. Look for 耳, ear, on the left of 聽.']
      ],
      family:[
        '“I saw it!” Luna is at the east window. Jason was looking at her face when it happened.\n\n“You didn’t see the sun?”\n\n“No.”\n\n“Then why are you smiling?”',
        'The roof dips a little. The whole family rises into the light. From her chair Luna can see four faces change at once.'
      ],
      task:'我看見日出',extra:'',request:'Write down Luna’s account. I, the result of looking, then the first thing you learned to read here.',
      result:'“I saw you see it,” says Jason. For the next few minutes she makes him stand in her place while she waits to see him see something.',
      answers:[
        ['Wait for a bird','A sparrow puts one foot on the sill and changes its mind. “I think I got it,” whispers Luna.'],
        ['Wait for a familiar face','Mei’s reflection comes up behind them. “That’s a good one,” says Luna. “You did it twice.”']
      ],
      echo:['one almost invisible footprint on the sill','Mei reflected in the morning glass']
    },
    {
      title:'A field with a name',mark:'田',frame:['a year of rest','a year of names'],game:'water',tune:'west',
      plates:[
        ['Leviticus 25','The unplanted year','田地',
          'The field has been released from its work. Near the path some grain has come up by itself. A woman sets a jar in the shade for the people who will stop to pick it.',
          'By evening someone has filled the jar again. The woman goes home with a handful of grain she never planted.',
          '田 is a field, 地 is land. Together, fields or farmland. A picture of one plot can name many.'],
        ['Numbers 27','Five sisters','水田',
          'Five sisters have brought a question about the land their father would have received. The man with the map has nowhere to write their names. He turns the sheet over.',
          'He has come back with an answer. The names will go on the front. They make room by drawing the river a little narrower.',
          'Add 水, water, in front of 田. Now it’s a paddy field. We’re looking at the picture the sisters made on our glass, not the crops of the ancient story.']
      ],
      family:[
        'A leak has reached the window box. Ramya asks who watered the little farm. Everybody says yes. Nobody had thought of checking with anybody else.',
        'The floor tips toward the sky. A very small sea collects at the edge of the window box. “I thought it was my turn,” say three people.'
      ],
      task:'田裡有水',extra:'裡有',request:'Report the flood. Write the place first, 田裡, in the field. Then 有, there is, and tell us what’s there.',
      result:'There are four names on the new watering chart, each clearly entitled to one turn. Solomon gets a fifth square for reasons he won’t explain.',
      answers:[
        ['Make one person the rain','The person who last watered the plants gets a cloud to wear on their shirt. By lunch it’s on the cat.'],
        ['Ask the plant','Mei shows Luna how to put a fingertip into the soil. “What did it say?” “It says I need to wash my hands.”']
      ],
      echo:['a paper rain cloud with a single orange hair','a little brown fingerprint by the watering chart']
    },
    {
      title:'The missing letter',mark:'文',frame:['a text entrusted','a text found'],game:'paper',tune:'ink',
      plates:[
        ['Deuteronomy 31–32','The song on the shelf','中文',
          'There’s a song to learn before the old man goes. At the edge of the crowd, two children are making a copy. One writes it down. The other moves her mouth in time.',
          'A gust lifts the top sheet and takes it. Without looking up, the younger child supplies the missing line.',
          'This is the modern margin of our book. 文 can point to writing. 中文 is Chinese. The old song was in another language.'],
        ['2 Kings 22','In the middle of a repair','文字',
          'They’ve found a book in the building. A clerk mentions the book after the accounts for the repairs. The king asks to have it read to him.',
          'At first they thought it was the roof that needed mending. Now even the king has taken hold of his own clothes and torn them.',
          '文 followed by 字 gives 文字, writing or written characters. 字 appears in another word you might already know.']
      ],
      family:[
        'Mei asks how to spell Luna’s name. Luna is delighted. She has been waiting all her life for her mother to need help with this.',
        'The words on the old page drift past the frame like clouds. Luna catches the corner of the page and holds it still. She recognizes something.'
      ],
      task:'我的名字',extra:'的名',request:'Make a label for the bottom of a drawing. 我 plus 的 means my. 名字 means name.',
      result:'Under the heading Luna writes her name. Then she labels everyone else in the drawing. “When you get old you might forget which one was you.”',
      answers:[
        ['Ask about the little dot','“That’s who took the picture.” The family spends the next few minutes considering a point of view the size of a pin.'],
        ['Ask about the empty space','“That’s room.”\n\n“For who?”\n\nLuna looks at the drawing. “I can’t tell until they get here.”']
      ],
      echo:['a photographer the size of a pin','a clean space on the right of the picture']
    },
    {
      title:'One more place',mark:'回',frame:['a return','a place to live'],game:'circle',tune:'letter',
      plates:[
        ['Genesis 32–33','Across the stream','回家',
          'A man stands on a bank arranging his household for a meeting he’s dreaded for years. His brother is on the far side. Now he can see him running.',
          'The brother runs all the way to him. For a moment the two men stand there holding on to each other as though the water might come up between them again.',
          '回 means return. With 家 you have a little journey, going home.'],
        ['2 Kings 25','At someone else’s table','家人',
          'Many years later, in a foreign city, an old prisoner is given fresh clothes and a place at the king’s table. The clerk brings the ledger to mark how long the food should last.',
          'Every day for the rest of his life. That is where this long part of the book stops. Beside a plate that will be filled again tomorrow.',
          'Put 人 after 家. A family member, or the people at home. The editor leaves 存 in the margin for surviving. We leave our glasses on the table.']
      ],
      family:[
        'The room is going gold. Someone has turned off the lamp, but there are still two perfect pictures of the table, one inside and one out in the trees.',
        'It’s a wonderful thing to see a house turn slowly around four people. The stars at the east window are paling now. Somebody is still outside.'
      ],
      task:'我們一起回家',extra:'們一起',request:'Leave a six-character invitation. Add 們 to 我 to make we, then 一起, together, and the little journey.',
      result:'“I know where we are,” says Luna. “I wrote the sign for the person in the trees.” The reflection lifts a hand exactly when she does.',
      answers:[
        ['Open the window','The other table vanishes. Cool air comes in, along with the very ordinary voice of someone calling from the yard.'],
        ['Set one more place','The extra plate goes on the table and its twin appears among the branches. “See?” says Luna. “It worked.”']
      ],
      echo:['the smell of the yard at sunrise','a round white plate high in the branches']
    }
  ];
  // The first side of the glass each player opened shapes the question
  // they carry back to breakfast.
  const both=[
    ['“You saw the first day,” Luna says. “Do you think it got a birthday too?”','“That boy had the right idea,” says Ramya. “She can have the whole calendar if she wants.”'],
    ['Mei keeps hold of one sleeve. “If this turned up in the mail I’d know the sweater. I wouldn’t know which of you to worry about.”','“He got the teacher’s coat,” says Luna. “Did he get his pockets?” She puts both hands in.'],
    ['“If the little office is closed,” says Jason, “nobody’s allowed to make her open it.”','Mei turns the sign over. “You’ll need one for when you’ve done enough.”'],
    ['Jason asks Luna for one thing she’d remember about the house if they moved. “The sound of this.” She leans on the hinge.','Luna has saved a stone from the yard. “Where do we put it so somebody will ask?”'],
    ['Two people watched the same bird. Luna asks for two pencils.','“I could tell it was you coming,” says Luna. “Your left foot’s louder.”'],
    ['Luna wants a square for the day when nobody waters. The squares are getting quite small.','Mei writes her name carefully. Luna is watching to make sure everybody gets exactly the same amount of room.'],
    ['Jason covers the names with his hand. Luna can say every one of them in order.','Luna takes the paper back. “That isn’t how you spell Solomon.” Jason gets the eraser.'],
    ['The dark shape in the garden seems to be running toward them. Luna runs too.','Mei looks at the extra cup. “Leave it out. They might want it tomorrow.”']
  ];
  chapters.forEach((ch,i)=>{ch.both=both[i];});
  return {signs,words,chapters};
})();
