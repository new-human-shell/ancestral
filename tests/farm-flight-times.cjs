const fs=require('fs'),vm=require('vm');
const base=process.cwd()+'/app/src/main/assets/';
const ctx={window:{},FarmMall:{route:[],stores:{}}};
for(const file of ['farm-towns.js','farm-flight-times.js']) vm.runInNewContext(fs.readFileSync(base+file,'utf8'),ctx);
const {FarmTowns,FarmFlightTimes:f}=ctx.window,ids=FarmTowns.all.map(t=>t.id);
const rows=[];
for(const from of ids)for(const to of ids){
 const {hours,ms,via}=f.plan({from,to});
 if(from===to){if(ms!==0)throw Error('Invalid same city');continue}
 if(['boone,charlotte','escondido,sandiego'].includes([from,to].sort().join())){if(ms!==2600)throw Error('Coach changed');continue}
 if(ms!==hours*60000||!Number.isInteger(hours)||hours<1||typeof via!=='string')throw Error('Invalid time '+from+'/'+to);
 rows.push({from,to,hours,via});
}
console.log(ids.length,rows.length,'valid flight directions');
