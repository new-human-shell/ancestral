/* Student hours from the three schools' NHCS About Us pages. The street
   and campus stay accessible when the students have gone home. */
'use strict';
window.FarmSchoolDays=(()=>{
  const schools={
    'winter-park':{first:0,last:5,start:7*60+40,end:14*60+35},
    'roland-grise':{first:6,last:8,start:8*60+25,end:15*60+40},
    hoggard:{first:9,last:12,start:8*60+30,end:15*60+30}
  };
  const ids=Object.keys(schools);
  // NHCS Traditional calendars at https://www.nhcs.net/about-us/calendar/print-calendars
  // Each row spans August through June. Dates are MMDD, including teacher
  // workdays. The final school day is a half day (approximate last bell).
  const terms={
    2025:{first:826,last:605,breaks:[[1126,1128],[1219,1231],[101,102],[403,410]],
      off:[901,1002,1031,1111,119,120,209,303,320,504,525]},
    2026:{first:824,last:604,breaks:[[1125,1127],[1221,1231],[325,402]],
      off:[907,1026,1103,1111,101,118,119,215,531]}
  };
  const weekday=(year,month,day)=>new Date(Date.UTC(year,month-1,day)).getUTCDay();
  // Gregorian Easter as a day in March (April 1 = 32). Use Good Friday
  // and the following week for spring break on visits without a calendar.
  function easter(y){
    const a=y%19,b=Math.floor(y/100),c=y%100;
    const h=(19*a+b-Math.floor(b/4)-Math.floor((8*b+13)/25)+15)%30;
    const l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7;
    return 22+h+l-7*Math.floor((a+11*h+22*l)/451);
  }
  // Time travel uses an estimated late-August to early-June term, modern
  // hours and recurring breaks. Exact historical workdays are unknown.
  function estimate(year){
    const next=year+1;
    const first=824+(8-weekday(year,8,24))%7;
    const last=601+(12-weekday(next,6,1))%7;
    const thanksgiving=1122+(11-weekday(year,11,22))%7;
    const veterans=weekday(year,11,11);
    const sunday=easter(next),spring=d=>d>31?400+d-31:300+d;
    return {first,last,breaks:[[thanksgiving-1,thanksgiving+1],[1220,1231],[101,102],
      [spring(sunday-2),spring(sunday+5)]],
      off:[901+(8-weekday(year,9,1))%7,1111+(veterans===6?-1:veterans===0?1:0),
        115+(8-weekday(next,1,15))%7,525+(8-weekday(next,5,25))%7]};
  }
  function at(id,t=FarmDay.time()){
    const y=t.year+FarmYears.age()-3,m=t.month+1,day=100*m+t.day;
    const year=m>=8?y:y-1,term=terms[year]||estimate(year);
    const {first,last,start,end:regular}=schools[id];
    const inTerm=day>=term.first||day<=term.last;
    const dow=weekday(y,m,t.day);
    const end=day===term.last?start+210:regular;
    const open=inTerm&&dow>0&&dow<6&&t.minutes>=start&&t.minutes<end&&
      !term.off.includes(day)&&!term.breaks.some(([a,b])=>day>=a&&day<=b);
    // Five in January 1992. Promotion is at the next fall semester,
    // never at his January birthday or the change of calendar year.
    const level=year-1992;
    const grade=inTerm&&level>=first&&level<=last?level:null;
    return {open,grade,year,start,end};
  }
  function jasonAge(t){
    const year=t.year+FarmYears.age()-3;
    return year-1987-Number(t.month===0&&t.day<14);
  }
  function atWinterPark(t){
    const {open,grade}=at('winter-park',t);
    return open&&grade!==null;
  }
  return {ids,at,jasonAge,atWinterPark};
})();
