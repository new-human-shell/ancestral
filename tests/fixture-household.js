/* Installed only in disposable emulator APKs, before app.js.
 * Seed the same local, synthetic returning household as farm-day.py.
 * Do not assign an online account, seed real phone numbers, bypass a server
 * check, or change the production sign-in code. Preserve cold restart state.
 */
(() => {
  const native = window.AncestralNative;
  if (!native?.load || !native?.save) throw Error('Fixture native store missing');
  // This disposable test build has no online account. Exercise the saved
  // story through the regular offline path, with no real credential.
  if (!localStorage.getItem('ancestral.family-device.v1')) {
    localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
    localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.jason');
  }
  let prior = null;
  try { prior = JSON.parse(native.load() || 'null'); } catch {}
  if (prior?.profile?.name === 'Jason' && prior.members?.some(p => p.id === 'fixture-mei')) return;
  const make = (name, sex, id) => ({id, name, sex, appearance:AvatarMaker.namedPreset(name.toLowerCase(),sex)});
  const household = {version:1,profile:make('Jason','Male','self'),members:[
    make('Mei','Female','fixture-mei'),make('Ramya','Female','fixture-ramya'),make('Luna','Female','fixture-luna')
  ],projects:[]};
  if (!native.save(JSON.stringify(household))) throw Error('Fixture household could not be seeded');
})();
