"""Check the actual city cast, calendars and conversations without adding contacts."""
import runpy
from pathlib import Path

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page,errors=day['household'](browser,10,30,vacation=True)
    page.context.set_offline(True)
    page.evaluate("""()=>{
      const time=date=>({year:Math.floor(date/10000),month:Math.floor(date/100)%100-1,day:date%100,
        minutes:630,night:false,preview:true});
      const cast=(id,date)=>FarmElsewhere.locals(id,time(date));
      const find=(id,date,key)=>cast(id,date).find(p=>p.historyId===key||p.student===key);
      const check=(ok,line)=>{if(!ok)throw Error(line);};
      const talk=(p,date,option,answer)=>{
        check(FarmElsewhere.talk({id:p.id,person:p},time(date)),p.name);
        const choice=modal.querySelector('[data-choice='+option+']');
        check(choice,'No '+option+' in '+modal.innerText);choice.click();
        check(modal.innerText.includes(answer),modal.innerText);
        check(!/Keller|Mullis|Staub|Clegg|Hirst|Drobot/.test(modal.innerText),'Surname leaked');
        closeModal();
      };
      const city='newyork-street',river='food-riverwalk',now=20261230;
      const bryan=find(city,now,'brian'),cynthia=find(city,now,'cynthia-clegg'),jeff=find(river,now,'jeff-keller');
      check(bryan?.name==='Bryan'&&bryan.age===40&&bryan.cardKey==='brian','Bryan');
      check(cynthia?.name==='Cynthia'&&cynthia.cardKey==='cynthia-clegg'&&cynthia.appearance.hair===9,'Cynthia');
      check(jeff?.name==='Jeff'&&jeff.cardKey==='jeff-keller'&&jeff.appearance.facial===1&&jeff.appearance.shirt===2,'Jeff');
      check(find(river,20261225,'jeff-keller').age===38&&jeff.age===39,'Jeff birthday');
      check(!find(city,20021120,'brian')&&!find(river,20041120,'jeff-keller'),'Modern street in an earlier year');
      talk(bryan,now,'ask','make videos');talk(jeff,now,'ask','East Carolina');talk(cynthia,now,'read','Miami');
      const middle=find('roland-grise',20001004,'brian'),high=find('hoggard',20021009,'brian');
      check(middle?.age===13&&high?.age===15&&!middle.appearance.facial&&high.appearance.facial,'Aging');
      check(middle.appearance.hairColor===bryan.appearance.hairColor,'Hair');
      talk(middle,20001004,'band','binder');talk(high,20021009,'band','school');
      check(!find('hoggard',20011004,'judy'),'Too early');
      for(const date of [20021009,20031008,20041006,20051005,20060505]){
        const everyone=cast('hoggard',date);
        check(everyone.filter(p=>p.student==='judy').length===1,'Judy '+date);
        check(everyone.filter(p=>p.student==='nero').length===1,'Nero '+date);
        check(!!find('hoggard',date,'brian')===(date<20050601),'Wrong class '+date);
      }
      check(find('hoggard',20060505,'judy').age===18&&!find('hoggard',20061004,'judy'),'Graduation');
      for(const [date,key,age,answer] of [[19801013,'sheila',18,'walk fast'],[19991130,'mullis',19,'Oh, good.'],
          [20061002,'brian',19,'Jarrod'],[20061002,'jarrod',19,'Bryan']]){
        const p=find('cfcc',date,key);check(p?.age===age&&p.studentSeat&&p.cardKey===key,'Enrollment '+key);
        talk(p,date,key==='brian'?'play':'ask',answer);
      }
      for(const date of [19791002,19821002,19981002,20011002,20041002,20071002,now])
        check(!cast('cfcc',date).some(p=>p.hometown),'Stale students '+date);
    }""")
    for place,date,expect in [('newyork-street','2026-12-30',['Cynthia','Bryan']),
                              ('food-riverwalk','2026-12-30',['Jeff']),
                              ('roland-grise','2000-10-04',['Bryan']),
                              ('hoggard','2005-10-05',['Judy','Nero']),
                              ('cfcc','2006-10-02',['Bryan','Jarrod']),
                              ('cfcc','1981-09-29',['Sheila']),('cfcc','2000-10-04',['Jason'])]:
        day['preview_date'](page,date)
        page.evaluate('place=>FarmGame.visitPlace(place)',place)
        current=day['data'](page)
        assert current['area']==place,(date,current['area'])
        names=[a['label'] for a in current['actors']]
        assert all(who in names for who in expect),(place,date,names)
    assert not errors,errors
    page.close()
