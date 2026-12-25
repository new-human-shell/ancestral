"""Keep pets recognizable, portable, and reachable through the normal family and farm screens."""
import os
from playwright.sync_api import expect, sync_playwright
import farm


def add(page, name, species, breed):
    page.click('[data-act=add-pet]')
    editor = page.locator('#editor')
    editor.locator('[name=name]').fill(name)
    editor.locator('[name=species]').select_option(species)
    editor.locator('[name=breed]').select_option(breed)
    expect(editor.locator('.pet-portrait')).to_have_attribute('src', 'art/pet-' + breed + '.png')
    editor.get_by_role('button', name='Add to family').click()
    expect(page.get_by_role('heading', name=name, exact=True)).to_be_visible()
    expect(page.locator('[data-act=open-chat]')).to_have_count(0)
    page.click('[data-act=all-family]')


def art_check(page):
    page.evaluate("""() => {
      const images = new Set();
      for (const [species, options] of Object.entries(PetArt.breeds)) {
        for (const [breed] of options) {
          const p = {pet:{species, breed}};
          const directions = new Set();
          for (const direction of ['down','up','right','left']) {
            const poses = Array.from({length:5}, (_,i) => PetArt.frame(p,direction,i));
            if (poses.some(f => !f || f.width !== 24 || f.height !== 32)) throw Error('Missing pet sprite ' + breed);
            const bytes = poses.map(f => f.toDataURL());
            if (new Set(bytes).size < 3) throw Error('Missing gait ' + breed + '/' + direction);
            directions.add(bytes[0]);
          }
          if (directions.size !== 4) throw Error('Missing facing ' + breed);
          images.add(PetArt.frame(p,'down').toDataURL());
        }
      }
      if (images.size !== 9) throw Error('Missing breed artwork');
    }""")


def run():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'),
                                    args=['--allow-file-access-from-files'])
        page, ops = farm.connect(browser)
        page.clock.install()
        faults = []
        page.on('pageerror', lambda exc: faults.append(str(exc)))
        page.goto((farm.ASSETS / 'index.html').as_uri())
        farm.show_settings(page)
        page.click('nav [data-tab=family]')
        add(page, 'Clover', 'dog', 'jack-russell')
        add(page, 'Cinder', 'cat', 'black')
        add(page, 'Pebble', 'rabbit', 'holland-lop')
        art_check(page)
        ids = page.evaluate('Object.fromEntries(state.members.filter(p=>p.pet).map(p=>[p.name,p.id]))')
        page.click('[data-act=open-person][data-id="' + ids['Cinder'] + '"]')
        page.click('[data-act=edit-pet]')
        page.select_option('#editor [name=breed]', 'white')
        page.select_option('#editor [name=residence]', 'kin:ellis')
        page.click('#editor button[type=submit]')
        expect(page.locator('main')).to_contain_text('Ellis’s house')
        exported = page.evaluate('JSON.stringify(state)')
        page.evaluate('raw => receiveBackup(raw)', exported)
        page.get_by_role('button', name='Restore', exact=True).click()
        page.reload()
        expect(page.locator('#farm-settings')).to_be_visible()
        breeds = page.evaluate('Object.fromEntries(state.members.filter(p=>p.pet).map(p=>[p.name,p.pet.breed]))')
        assert breeds == {'Clover':'jack-russell', 'Cinder':'white', 'Pebble':'holland-lop'}, breeds
        farm.interact(page, 'door', 'home')
        at_home = {p['id'] for p in farm.scene(page)['actors']}
        assert ids['Clover'] in at_home and ids['Pebble'] in at_home and ids['Cinder'] not in at_home
        farm.interact(page, 'person', ids['Clover'])
        expect(page.locator('#modal')).to_contain_text('Clover leans into your hand')
        page.get_by_role('button', name='Pet again').click()
        expect(page.locator('#modal')).to_contain_text('well-loved toy')
        page.get_by_role('button', name='Done').click()
        farm.interact(page, 'phone')
        assert page.locator('[data-act=farm-phone-person]').count() == 1
        assert page.locator('[data-act=farm-phone-person]').get_attribute('data-id') == 'ellis'
        assert not faults, faults
        browser.close()
    print('PASS nine distinct breeds, directional gaits, pet profiles, backups, housing, petting and telephone')


if __name__ == '__main__':
    run()
