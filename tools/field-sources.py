"""Build offline reference lists for Fish, Trees and Rocks from the research tables."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'app/src/main/assets'
OUTPUT = ASSETS / 'farm-field-sources.js'
LINK = re.compile(r'\[([^\]]+)\]\((https://[^)\s]+)\)')
# Most game IDs are simply the lowercased place name without spaces.
ALIASES = {
    'Austin and Pflugerville': 'austin',
    'Santa Barbara and Isla Vista': 'santabarbara',
    'Bodega Bay': 'bodega',
    'Salt Lake City': 'saltlake',
    'Chapel Hill': 'chapel',
    'Woodstock, Virginia': 'woodstock',
    'Pyongyang and the border': 'pyongyang',
    'Ilam, Christchurch': 'alumni-ilam',
    'George Washington University, Washington DC': 'alumni-gw',
    'Washington, DC': 'alumni-gw',
    'Johns Hopkins, Baltimore': 'alumni-hopkins',
    'Baltimore': 'alumni-hopkins',
    'University of Miami, Coral Gables': 'alumni-miami',
    'Coral Gables': 'alumni-miami',
    'Sonoma State, Rohnert Park': 'alumni-sonoma',
    'Rohnert Park': 'alumni-sonoma',
}


def place(name):
    return ALIASES.get(name, name.lower().replace(' ', ''))


def rows(text):
    for line in text.splitlines():
        if line.startswith('|') and 'https://' in line:
            yield [cell.strip() for cell in line.strip('|').split('|')]


def sources():
    field = (ROOT / 'docs/field.md').read_text(encoding='utf-8')
    waters = (ROOT / 'docs/fish.md').read_text(encoding='utf-8')
    trees, rocks, fish = {}, {}, {}
    for paragraph in field.split('\n\n'):
        if paragraph.startswith('A **hardwood**'):
            trees['intro'] = LINK.findall(paragraph)
        if paragraph.startswith('**Breaking rock**'):
            rocks['intro'] = LINK.findall(paragraph)
    for name, _, botany, geology in rows(field):
        trees[place(name)] = LINK.findall(botany)
        rocks[place(name)] = LINK.findall(geology)

    # Split shared rows without giving inland fishing spots marine references.
    for name, evidence in rows(waters):
        links = LINK.findall(evidence)
        if name == 'Los Angeles and Pasadena':
            fish['losangeles'], fish['pasadena'] = links.copy(), links.copy()
        elif name == 'Escondido, Carlsbad, La Jolla and San Diego':
            by_label = dict(links)
            for town, extras in {
                'escondido': ['Escondido lakes'],
                'carlsbad': [],
                'lajolla': ['La Jolla kelp beds', 'yellowtail habitat'],
                'sandiego': ['Mission Bay sand flats', 'eelgrass'],
            }.items():
                fish[town] = [(k, by_label[k]) for k in ['County reservoirs', *extras]]
        else:
            fish[place(name)] = links
    surf = next(link for link in fish['santabarbara'] if link[0] == 'Southern California surf')
    for town in ('losangeles', 'carlsbad', 'lajolla', 'sandiego'):
        fish[town].append(surf)

    # Fail loudly on a new place, a misplaced link or a changed table format.
    catalogs = {'fish': fish, 'trees': trees, 'rocks': rocks}
    ids = set(re.findall(r"place\('([^']+)'", (ASSETS / 'farm-field.js').read_text()))
    for app, entries in catalogs.items():
        expected = ids if app == 'fish' else ids | {'intro'}
        missing = (expected ^ entries.keys()) | {k for k, v in entries.items() if not v}
        if missing:
            raise ValueError(f'Check {app} sources for {sorted(missing)}')
    found = {link for entries in catalogs.values() for links in entries.values() for link in links}
    if found != set(LINK.findall(waters + field)):
        raise ValueError('Some research links did not reach the guides')
    return catalogs


def render():
    lines = ['// Generated from docs/fish.md and docs/field.md by tools/field-sources.py.',
             "'use strict';", 'window.FarmFieldSources={']
    for app, entries in sources().items():
        lines.append('  ' + app + ':{')
        for town, links in entries.items():
            data = json.dumps(links, ensure_ascii=False, separators=(',', ':'))
            lines.append(f'    "{town}":{data},')
        lines.append('  },')
    return '\n'.join(lines) + '\n};\n'


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--check', action='store_true', help='Verify the committed reference lists')
    script = render()
    if cli.parse_args().check:
        if not OUTPUT.exists() or OUTPUT.read_text(encoding='utf-8') != script:
            raise SystemExit('Run python3 tools/field-sources.py to regenerate the reference lists.')
        print('PASS Fish, Trees and Rocks sources match the research tables.')
    else:
        OUTPUT.write_text(script, encoding='utf-8')
