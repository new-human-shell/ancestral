"""Select small browser checks from git diff --name-only --no-renames | python3 tests/focused.py."""
from fnmatch import fnmatchcase
import sys

# Only these test names can be emitted. Keep full traversals and device tests
# behind their explicit workflow flags, even if shared test helpers change.
CASES = {
    'farm-history-dog': 'farm-history-* history-dog-data.js art/dog-* art/dynasty-*',
    'farm-drawer-back': 'farm-bowl.js farm-rollcall.js',
    'farm-exits': 'farm-navigation.js farm-devices.js app.js style.css',
    'farm-invite-expiry': 'farm-join.js',
    'farm-boarding': 'farm-return-* farm-flights.js',
    'farm-cabin': 'farm-return-* farm-flights.js',
    'farm-return-trip': 'farm-return-* farm-spacetime.js',
    'farm-return-tablet': 'farm-return-*',
    'farm-phone-returns': 'farm-air-pass.js farm-flights.js farm-save.js farm-tty.js farm-recorder.js',
    'farm-navigation': 'farm-navigation.js farm-devices.js',
    'farm-system': 'farm-system.* farm-kit.js',
    'farm-admin-back': 'farm-admin.js',
    'farm-admin-questions': 'farm-review.* farm-admin-questions.js',
    'farm-family-ideas': 'farm-family-ideas.js farm-bts-ideas* art/project-*.png',
    'farm-cloudflare': 'farm-cloudflare*',
    'farm-telepathy': 'farm-telepathy*',
    'farm-media-back': 'farm-images.js farm-videos.js farm-notes.js',
    'abc-band': 'abc-band.js abc-korean.js abc-porch.* abc-angry.js abc-play.js abc-music.js abc-dress.js abc-picnic.js abc-puppies.js abc-build.js abc-garden.js abc-sudoku.js abc-cats*.js abc-duel.js abc-family.js abc-scripts.js',
    'abc-soundtrack': 'abc-angry.js abc-porch.js',
    'farm-images-android': '',
    'abc-angry': 'abc-angry* abc-matter.js art/abc-angry.webp farm-kit.js',
    'abc-home': 'abc-porch.* abc-house.js',
    'abc-back': 'abc-house.js abc-porch.* abc-family.*',
    'abc-sudoku': 'abc-sudoku* abc-cats-art.js art/abc-sudoku.webp',
    'abc-handwriting': 'abc-house.js abc-house.css abc-korean.js',
    'abc-korean': 'abc-korean.js',
    'abc-numbers': 'abc-play.js abc-house.js abc-porch.js abc-korean.js abc-discover.css',
    'abc-digit-writing': 'abc-play.js abc-house.* abc-discover.css',
    'release-sync': '',
    'farm-updates': 'farm-updates.js',
    'farm-nameless': 'farm-nameless.js farm-updates.js farm-devices.js farm-system.js',
    'six-opening': 'farm-six-quest.js',
    'abc-recovery': 'abc-dress.* abc-garden.*',
    'farm-narrative': 'farm-narrative.js farm-spacetime.* farm-space-icons.js farm-six-quest.js',
    'farm-sunrise': 'farm-sunrise.* farm-palimpsest.js farm-totality.js art/sunrise-*',
    'farm-field-guides': 'farm-field-*.js farm-field-guides.css farm-field.js farm-fish.js farm-life.js',
    'farm-field': 'farm-field*.js farm-fish.js farm-banks.js farm-forage.js farm-junction.js farm-yard.js',
    'farm-yard': 'farm-angling.* farm-yard*.js',
    'farm-materials': 'farm-materials.js farm-soils.js farm-yard-map.js farm-yard.js farm-china-south.js farm-towns.js',
    'farm-pyongyang': 'farm-pyongyang*.js farm-china-south.js',
    'farm-climate': 'farm-climate.js farm-towns.js farm-weather.js farm-yard.js',
    'farm-weather-phone': 'farm-climate.js farm-yahweh.js',
    'farm-passing': 'farm-climate.js farm-passing*.js',
    'farm-cloud-faces': 'avatar.js farm-old-portraits.js farm-album-portraits.js farm-weather.js',
    'farm-faces': 'farm-faces.* farm-people.js farm-face-grug.js',
    'farm-face-edit': 'farm-face-edit.js farm-faces.* farm-people.js',
    'farm-switch': 'farm-faces.* farm-devices.js farm-six-church.js farm-family-keys.js farm-robert.js',
    'farm-robert': 'farm-robert.js farm-cards.js',
    'farm-carlsbad': 'farm-carlsbad.js farm-robert.js',
    'farm-san-diego': 'farm-san-diego*.js farm-san-diego.css',
    'farm-la-jolla': 'farm-la-jolla*.js farm-missionaries.js',
    'farm-panera-elders': 'farm-missionaries.js farm-cafe-art.js farm-regulars.js farm-town.js farm-day.js',
    'farm-wasatch-elders': 'farm-missionaries.js farm-visits.js',
    'farm-hayes': 'avatar.js farm-family-history.js',
    'farm-calendar': 'farm-family-history.js farm-day.js farm-years.js',
    'farm-alumni': 'farm-alumni.js',
    'farm-postmarks': 'farm-friends.js farm-cards.js',
    'farm-contact-tabs': 'farm-directory.js farm-contact-import.js',
    'farm-contact-import': 'farm-contact-import.js',
    'farm-joined-emails': 'farm-cards.js',
    'farm-email': 'farm-email.* farm-inbox.js',
    'farm-sms': 'farm-sms.* farm-inbox.js farm-email.css',
    'farm-gpt': 'farm-gpt.*',
    'farm-what': 'farm-what.*',
    'what-reactions': 'farm-what.* farm-together.js',
    'farm-what-export': 'farm-what.js farm-recorder.js',
    'farm-wobot': 'farm-wobot*.js farm-wobot.css farm-gpt.js farm-voice.js',
    'abc-yard': 'abc-yard.* abc-everly.js abc-dress.* abc-garden.* abc-music.* abc-picnic.*',
    'six-real-ui': 'farm-six-world.js farm-six-quest.js farm-six-story.js farm-six-reveal.js farm-six-mall.js art/six-*.webp',
    'six-philes': 'farm-six-philes.js farm-six-battle.js',
    'six-deans': 'farm-six-deans.js farm-six-guests.js farm-six-college.js',
    'six-void': 'farm-six-void.js farm-six-college.js',
    'six-robot': 'farm-six-robot.js farm-six-art.js',
    # Only opt into the real-time download when the live test itself changes.
    'six-live': '',
    'six-admin': 'farm-six-deans.js farm-six-quest.js',
    'farm-update-position': 'farm-updates.js',
    'six-pause': 'farm-six-battle.js',
    'six-skirmishes': 'farm-six-battle.js farm-six-walk.js',
    'six-octet': 'farm-six-ascension.js farm-six-final.js farm-six-college.js',
    'six-coda': 'farm-six-coda.js farm-six-music.js farm-six-synth.js',
    'six-gift': 'farm-six-final.js farm-six-gift.js farm-six-mantle.js farm-six-celebration.js',
    'six-regent': 'farm-six-regent.js farm-six-ascension.js art/side-b-regent.webp art/regent-face.webp',
    'six-invocations': 'farm-six-tableaux.js farm-six-invocations.js farm-six-forge.js farm-six-revenant.js art/side-b-gurion.webp',
    'six-party-resume': 'farm-six-final.js farm-six-battle.js',
    'six-resume': 'farm-six-final.js farm-six-nameless.js farm-six-quest.js',
    'six-print': 'farm-six-outside.js farm-six-college-art.js',
    'six-callback': 'farm-six-final.js farm-six-nameless.js',
    'six-score-sync': 'farm-six-music.js farm-six-nameless.js farm-six-ascension.js',
    'six-sleeve': 'farm-six-music.js farm-six-outside.js farm-jarrod-audio.js',
    'six-duet': 'farm-six-duet.*',
}


def select(paths):
    paths = set(paths)
    assets = [p.removeprefix('app/src/main/assets/') for p in paths if p.startswith('app/src/main/assets/')]
    if 'app/src/main/java/org/rootenterprise/ancestral/MediaChooser.java' in paths:
        paths.add('tests/farm-images-android.py')
    if paths.intersection({'ios-web/sw.template.js', 'ios-web/build.py'}):
        paths.add('tests/farm-updates.py')
    if paths.intersection({'release/sync.py', 'release/bump.py'}):
        paths.add('tests/release-sync.py')
    for name, patterns in CASES.items():
        test = 'tests/' + name + '.py'
        if test in paths or any(fnmatchcase(p, pattern) for pattern in patterns.split() for p in assets):
            yield test


if __name__ == '__main__':
    print(' '.join(select(sys.stdin.read().splitlines())))
