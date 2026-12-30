"""The historical town, college and cartridge use the same campus geography."""
from pathlib import Path
import runpy

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page,errors=day['household'](browser,10,30,vacation=True)
    page.context.set_offline(True)
    page.evaluate("""()=>{
      const check=(ok,line)=>{if(!ok)throw Error(line);};
      const at=(year,month=9,minutes=630)=>({year,month:month-1,day:16,minutes,night:false,preview:true});
      const click=key=>{
        const b=modal.querySelector('[data-choice='+key+']');
        check(b,'Missing '+key+' in '+modal.innerText);b.click();
      };
      for(const [city,key,start] of [['chapel','susie',1980],['chapel','judy',2006],['greenville','jeff-keller',2006]]){
        const find=(date,where='campus')=>FarmElsewhere.locals(city+'-'+where,date).find(p=>p.historyId===key);
        check(!find(at(start,7))&&!find(at(start+4,7)),key+' dates');
        check(find(at(start,8))&&find(at(start+4,6)),key+' enrollment');
        check(!find(at(start),'street')&&!find(at(start,9,1030))&&find(at(start,9,1030),'street'),key+' schedule');
        const seen=new Set;
        for(let j=0;j<4;j++){
          const t=at(start+j),p=find(t);
          check(p?.cardKey===key&&p.age===18+j&&p.line[0]===find(at(start+j+1,4)).line[0],key+' year '+j);
          check(FarmElsewhere.talk({id:p.id,person:p},t),p.name);
          check(modal.innerText.includes(p.line[0]),p.name+' opening');
          click('answer');check(modal.innerText.includes(p.line[2]),p.name+' reply');
          seen.add(p.line[0]);closeModal();
        }
        check(seen.size===4,key+' repeated year');
      }
      for(const [city,code,school] of [['chapel','chapel','Lenoir'],['greenville','ecu','Todd']]){
        const campus=city+'-campus',street=city+'-street',t=at(2008);
        const map=FarmElsewhere.make(campus,t),town=FarmElsewhere.make(street,t);
        for(const [field,other] of [[map,street],[town,campus]]){
          check(field.targets.some(o=>o.to==='crossroads'),'junction missing');
          check(field.targets.some(o=>o.to===other),other+' door missing');
        }
        const cart=FarmCarolina.build(code,'jason',t.year);
        for(let x=16;x<cart.w-15;x++)check(cart.walk(x,169),code+' patrol '+x);
        const [sx,sy]=cart.spawn,seen=new Set,queue=[[sx,sy]];
        for(let i=0;i<queue.length;i++){
          const [x,y]=queue[i];
          for(const [u,v] of [[x-4,y],[x+4,y],[x,y-4],[x,y+4]]){
            const k=v*cart.w+u;
            if(!seen.has(k)&&cart.walk(u,v)){seen.add(k);queue.push([u,v]);}
          }
        }
        for(const [px,py] of cart.points){
          check(queue.some(([x,y])=>Math.hypot(px-x,py-y)<5),code+' blocked destination '+px+' '+py);
          check(map.targets.some(o=>Math.hypot(px-o.x,py-o.y)<5),code+' moved target '+px+' '+py);
        }
        check(map.targets.some(o=>o.label.includes(school)),code+' dining');
        function use(key,date=t){
          const target=[...map.targets,...town.targets].find(o=>o.carolinaCampus&&o.id===key);
          check(target&&FarmElsewhere.use(target,date)&&modal.open,city+' use '+key);
        }
        for(const target of [...map.targets,...town.targets].filter(o=>o.carolinaCampus)){
          use(target.id);
          const path={lunch:['soup','swap','seat'],dining:['sandwich','swap','seat'],well:['drink'],
            shop:city==='chapel'?['proof','correct']:['spin'],music:['sound'],sound:['sound'],pit:['join'],
            stars:['right','right','again']}[target.id]||[];
          for(const key of path)click(key);
          closeModal();
        }
        if(city==='greenville')for(const [year,line] of [[2006,'Wright Fountain'],[2008,'barrier'],[2010,'Trustees Fountain']]){
          use('circle',at(year));check(modal.innerText.includes(line),modal.innerText);closeModal();
        }
        use('records');click('sleeve');click('take');click('play');closeModal();
        use('board');check(modal.innerText.includes('to return'),modal.innerText);closeModal();
        use('stacks');click('return');click('play');closeModal();
        use('board');check(modal.innerText.includes('Found it'),modal.innerText);closeModal();
      }
    }""")
    for place,date,name in [('chapel-campus','1980-10-06','Susie'),('chapel-campus','2006-10-06','Judy'),
                            ('greenville-campus','2008-09-15','Jeff')]:
        day['preview_date'](page,date)
        page.evaluate('id=>FarmGame.visitPlace(id)',place)
        current=day['data'](page)
        assert current['area']==place,(date,current['area'])
        assert name in [p['label'] for p in current['actors']],(place,current['actors'])
        if name!='Susie':
            town=place.replace('-campus','-street')
            day['walk'](page,'portal',town,town)
            day['walk'](page,'portal',place,place)
    assert not errors,errors
    page.close()
