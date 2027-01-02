"""Exercise the file picker offline. No family audio is needed in source control."""
import ast
import json
import os
import re
from pathlib import Path

from playwright.sync_api import expect


ASSETS = Path(__file__).resolve().parents[1] / 'app/src/main/assets'
SAVED = 'Daddy and Mommy are saved on this device.'


def fixture():
    if os.getenv('FAMILY_VOICES'):
        return Path(os.environ['FAMILY_VOICES']).read_bytes()
    # Use distinct public English word clips so swapping people or lines is detectable.
    source = (ASSETS / 'abc-english.js').read_text()
    sounds = json.loads(source[source.index('{'):source.rindex('}') + 1])
    clips = iter(clip for clip in sounds.values() if len(clip) >= 4800)
    porch = (ASSETS / 'abc-porch.js').read_text()
    family = (ASSETS / 'abc-family.js').read_text()
    ideas = json.loads(re.search(r'const ideas=(\{.*?\});', family, re.S)[1]).values()
    shelf = (ASSETS / 'lutube/app.js').read_text()
    prompts = ast.literal_eval(re.search(r'const prompts = (\[.*?\]);', shelf, re.S)[1])
    pack = {'format': 'family-voices-v1', 'abc': {}, 'lutube': {}}
    for index, (who, name) in enumerate([('jason', 'Daddy'), ('mei', 'Mommy')]):
        cards = re.search(rf"{who}:\['{name}',(\[.*?\])\]", porch, re.S)[1]
        lines = [*ideas, *ast.literal_eval(cards), name, name + ' is home.', name + ' is away.']
        pack['abc'][who] = {line: next(clips) for line in lines}
        pack['lutube'][who] = {line: next(clips) for line in prompts[index]}
    return json.dumps(pack).encode()


def import_voices(page):
    """Import through the visible picker, then reject a broken replacement atomically."""
    page.evaluate('FamilyVoices.ready')
    picker = page.locator('input[data-family-pack]')
    assert not page.evaluate("FamilyVoices.clip('abc','jason','Daddy')")
    with page.expect_file_chooser() as opening:
        page.get_by_role('button', name='Import voices', exact=True).click()
    data = fixture()
    opening.value.set_files({'name': 'Family-Voices.json', 'mimeType': 'application/json', 'buffer': data})
    expect(page.get_by_text(SAVED, exact=True)).to_be_visible(timeout=20000)
    assert page.evaluate("""() => {
        const clip = FamilyVoices.clip;
        return !!clip('abc','jason','Daddy') && !!clip('abc','mei','Mommy') &&
            !clip('abc','mei','Daddy') && !clip('abc','jason','Daddy?') &&
            !!clip('lutube','jason','Can you give Daddy a high five?');
    }""")
    bad = json.loads(data)
    bad['abc']['jason']['Daddy'] = 'SUQzAAAA'
    picker.set_input_files({'name': 'broken.json', 'mimeType': 'application/json',
                            'buffer': json.dumps(bad).encode()})
    expect(page.get_by_text('Couldn’t save these voices.', exact=False)).to_be_visible(timeout=20000)
    assert page.evaluate("FamilyVoices.clip('abc','jason','Daddy').length > 8")
    expect(page.get_by_role('button', name='Remove voices')).to_be_visible()


def remove_voices(page):
    page.get_by_role('button', name='Remove voices').click()
    expect(page.get_by_role('button', name='Import voices')).to_be_enabled()
    assert not page.evaluate("FamilyVoices.clip('abc','jason','Daddy')")
