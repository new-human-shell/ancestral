'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
let age=3;
const env={FarmYears:{age:()=>age},FarmMall:{route:[],stores:{}},
  FarmLife:{get:()=> 'wilmington'},FarmGame:{note:()=>{}},modal:{open:false}};
env.window=env;
for(const part of ['wilmington-school-days','towns','town-coordinates','town-streets']){
  const file=path.join(__dirname,'../app/src/main/assets','farm-'+part+'.js');
  vm.runInNewContext(fs.readFileSync(file,'utf8'),env,{filename:file});
}
const {FarmSchoolDays:days,FarmTowns:towns,FarmTownStreets:streets}=env;
const ids=['winter-park','roland-grise','hoggard'];
assert.deepEqual([...days.ids],ids);
function at(id,date,minutes=600){
  const [year,month,day]=date.split('-').map(Number);
  return days.at(id,{year,month:month-1,day,minutes});
}
for(const [i,id] of ids.entries()){
  const [start,end]=[[460,875],[505,940],[510,930]][i];
  for(const [mins,open] of [[start-1,false],[start,true],[end-1,true],[end,false]]){
    assert.equal(at(id,'2026-12-14',mins).open,open,id+' '+mins);
  }
  for(const date of ['2026-04-10','2026-06-06','2026-08-21','2026-09-07','2026-10-26','2026-11-03',
    '2026-11-11','2026-11-25','2026-12-19','2026-12-29','2027-01-01','2027-01-19','2027-02-15',
    '2027-03-25','2027-03-31','2027-04-02','2027-05-31','2027-06-07','2000-01-17','2001-04-16',
    '2002-11-28','2003-12-24','2004-07-07','2005-05-30']){
    assert.equal(at(id,date).open,false,id+' '+date);
  }
  for(const date of ['2026-08-24','2026-12-18','2027-01-04','2027-03-24','2027-04-05','2027-06-04']){
    assert.equal(at(id,date).open,true,id+' '+date);
  }
  assert.equal(at(id,'2027-06-04',780).open,false);
  for(const date of ['1992-05-01','1998-07-01','2005-09-01','2027-01-04']){
    assert.equal(at(id,date).grade,null);
  }
}
// Check both sides of New Year's, including two transitions between schools.
for(let grade=0;grade<=12;grade++){
  const year=1992+grade;
  const school=ids[grade<6?0:grade<9?1:2];
  for(const date of [year+'-10-08',(year+1)+'-01-15',(year+1)+'-05-08']){
    for(const id of ids){
      const visit=at(id,date);
      assert.equal(visit.year,year);
      assert.equal(visit.grade,id===school?grade:null,id+' '+date);
    }
  }
}
// A family-year offset changes the weekday as well as the grade.
age=5;
assert.equal(at('roland-grise','1996-09-09').grade,6);
assert.equal(at('roland-grise','1996-09-09').open,true);
assert.equal(at('roland-grise','1996-09-12').open,false);
age=3;
const {sites}=streets.plan(towns.here(),[]);
const site=id=>sites.find(s=>s.id===id);
const [elementary,middle,high]=ids.map(site);
assert(elementary.x>middle.x&&middle.x>high.x&&high.x>site('food-mall').x);
assert(elementary.y<middle.y&&middle.y<high.y&&high.y<site('food-pine-valley').y);
assert.equal(new Set(sites.map(s=>[s.u,s.v].join())).size,sites.length);
for(const id of ids){
  assert.equal(towns.cityFor(id),'wilmington');
  assert(towns.routable(id));
  towns.guide('wilmington',id);
  assert.equal(towns.waypoint(sites,'crossroads').to,id);
}
console.log('PASS Wilmington school calendars, grades K–12, street locations and walking directions');
