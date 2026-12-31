const fs=require('fs'),vm=require('vm');
const base=process.cwd()+'/app/src/main/assets/';
const ctx={window:{},FarmMall:{route:[],stores:{}}};
for(const file of ['farm-towns.js','farm-flight-times.js']) vm.runInNewContext(fs.readFileSync(base+file,'utf8'),ctx);
const {FarmTowns,FarmFlightTimes:f}=ctx.window,ids=FarmTowns.all.map(t=>t.id);
const rows=[];
// All four San Diego County destinations use SAN. Boone uses CLT.
const shuttles=[['boone','charlotte'],['escondido','sandiego','carlsbad','lajolla']];
for(const from of ids)for(const to of ids){
 const {hours,ms,via}=f.plan({from,to});
 if(from===to){if(ms!==0)throw Error('Invalid same city');continue}
 if(shuttles.some(group=>group.includes(from)&&group.includes(to))){if(ms!==2600)throw Error('Coach changed');continue}
 if(ms!==hours*60000||!Number.isInteger(hours)||hours<1||typeof via!=='string')throw Error('Invalid time '+from+'/'+to);
 if(from==='pyongyang'||to==='pyongyang'){
  if(from==='beijing'||to==='beijing'){if(hours!==2||via)throw Error('Unexpected FNJ–PEK leg');}
  else if(!via.includes('Beijing'))throw Error('Missing Beijing connection for '+from+'/'+to);
 }
 rows.push({from,to,hours,via});
}
console.log(ids.length,rows.length,'valid flight directions');
