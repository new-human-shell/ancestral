// Export the game's own characters, from a clean profile, never the player's phone.
// Keep installed OS slots 1–9 bound to the same people. The cabin is always 0.
const {chromium}=require('playwright-core');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assets=path.resolve(__dirname,'../app/src/main/assets');

async function render(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const page=await browser.newPage();
    await page.goto(pathToFileURL(path.join(assets,'index.html')).href);
    const people=await page.evaluate(()=>{
      const midweek={year:2016,month:4,day:4,minutes:725,dayOfWeek:3};
      const cast=[
        ...['mei','ramya'].map(k=>AvatarMaker.namedPreset(k)),
        ...['debbie','erin','bagel','avery'].map(k=>FarmIV.actor(k,midweek).appearance),
        FarmCEPPeople.actor('john',2016).appearance,
        FarmJing.person().appearance,
        FarmRow.person('isha',3).appearance,
        AvatarMaker.namedPreset('luna'),AvatarMaker.namedPreset('kite')
      ];
      return cast.map(a=>({icon:AvatarMaker.image(a,'icon'),standing:AvatarMaker.image(a,'full')}));
    });
    people.forEach(({icon,standing},i)=>{
      const bytes=s=>Buffer.from(s.split(',')[1],'base64');
      fs.writeFileSync(path.join(assets,'art','icon'+(i+1)+'.png'),bytes(icon));
      if(process.argv[2])fs.writeFileSync(path.join(process.argv[2],(i+1)+'.png'),bytes(standing));
    });
  }finally{await browser.close();}
}
render().catch(e=>{console.error(e);process.exitCode=1;});
