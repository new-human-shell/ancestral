"""Build offline pixel fonts and ABC House tracing outlines.

From the repository root run python3 tools/build-script-fonts.py. Requires
fonttools, numpy, matplotlib>=3.10 and Debian fonts-noto-core/fonts-noto-cjk.
Set NOTO_DIR, NOTO_TELUGU and NOTO_CJK to equivalent paths on other systems.
"""
import io
import math
import os
from pathlib import Path
import re

from fontTools import subset
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from matplotlib.ft2font import FT2Font, FT2Image, LoadFlags
import numpy as np

ASSETS = Path(__file__).resolve().parents[1] / 'app/src/main/assets'
NOTO = Path(os.getenv('NOTO_DIR', '/usr/share/fonts/truetype/noto'))
TELUGU = os.getenv('NOTO_TELUGU', str(NOTO / 'NotoSansTelugu-Regular.ttf'))
HAN = os.getenv('NOTO_CJK', '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc')


def tile(face, glyph_id, scale):
    # One monochrome outline on a square grid. Work per *glyph*, not per
    # letter. OpenType is still responsible for marks, ligatures and clusters.
    glyph = face.load_glyph(glyph_id, flags=LoadFlags.NO_HINTING)
    em = face.units_per_EM / scale
    image = FT2Image(5 * scale, 4 * scale)
    face.draw_glyph_to_bitmap(image, 2 * scale, 0, glyph)
    top = math.ceil(glyph.horiBearingY / 64)
    a = np.asarray(image)
    mask = a >= min(102, int(a.max()) or 1)
    pen = TTGlyphPen(None)
    for y, row in enumerate(mask):
        edges = np.flatnonzero(np.diff(row, prepend=False, append=False))
        bottom, upper = (round((top - y - d) * em) for d in (1, 0))
        for start, end in edges.reshape(-1, 2):
            x1, x2 = (round((int(x) - 2 * scale) * em) for x in (start, end))
            pen.moveTo((x1, upper))
            pen.lineTo((x2, upper))
            pen.lineTo((x2, bottom))
            pen.lineTo((x1, bottom))
            pen.closePath()
    return pen.glyph()


def save(font, script):
    # The changed faces have their own names. Keep the source copyrights
    # and Open Font License in the name table and next to the fonts.
    names = font['name']
    title = 'Ancestral ' + script
    for key in (1, 2, 3, 4, 6, 16, 17, 18, 21, 22):
        names.removeNames(nameID=key)
    for key, value in {1: title, 2: 'Regular', 3: title + ' 1.0', 4: title,
                       6: title.replace(' ', '-')}.items():
        names.setName(value, key, 3, 1, 0x409)
    font.flavor = 'woff'
    font.recalcTimestamp = False
    font['head'].created = font['head'].modified = 3800000000
    path = ASSETS / 'fonts' / ('Ancestral-' + script + '.woff')
    font.save(path)
    print(path.name, len(font.getBestCmap()), 'characters,', path.stat().st_size, 'bytes')


def telugu():
    src = TTFont(TELUGU)
    opts = subset.Options(hinting=False)
    opts.name_IDs += [13, 14]
    builder = subset.Subsetter(options=opts)
    builder.populate(unicodes=[*range(0x0c00, 0x0c80), 0x200c, 0x200d])
    ids = {g: src.getGlyphID(g) for g in src.getGlyphOrder()}
    builder.subset(src)
    face = FT2Font(TELUGU, hinting_factor=1)
    scale = 23
    face.set_size(scale, 72)
    for name in src.getGlyphOrder():
        if not ids[name]:
            continue
        glyph = tile(face, ids[name], scale)
        src['glyf'][name] = glyph
        glyph.recalcBounds(src['glyf'])
        src['hmtx'][name] = src['hmtx'][name][0], glyph.xMin
    save(src, 'Telugu')


def alphabets():
    # Retain smooth outlines for large tracing guides. Include the marks,
    # accented vowels and final forms needed for reading letter names.
    for script, suffix, ranges in [
        ('Alphabet', '', [(0x20, 0x17F), (0x300, 0x3FF), (0x1F00, 0x1FFF)]),
        ('Hebrew', 'Hebrew', [(0x590, 0x5FF), (0xFB1D, 0xFB4F)]),
        ('Phoenician', 'Phoenician', [(0x10900, 0x1091F)]),
    ]:
        src = TTFont(NOTO / ('NotoSans' + suffix + '-Regular.ttf'))
        opts = subset.Options(hinting=False)
        opts.name_IDs += [13, 14]
        builder = subset.Subsetter(options=opts)
        builder.populate(unicodes=[code for lo, hi in ranges for code in range(lo, hi + 1)])
        builder.subset(src)
        save(src, script)


def han():
    # Include the game's complete current vocabulary. Unseen names in user
    # content can still fall back to the device's native CJK font.
    files = sorted([*ASSETS.glob('*.js'), *ASSETS.glob('*.html')])
    chars = set(re.findall('[\u3400-\u9fff]', ''.join(p.read_text() for p in files)))
    # Shared printed punctuation and common variants of place and family names.
    chars.update('、。！？：；，（）「」《》北京天安门广场紫禁城单元门公寓四合院故宫颐和园长城天坛王府井钟立民梅松林梅玫中国普通话')
    src = TTFont(HAN, fontNumber=2, recalcTimestamp=False)
    assert src['name'].getDebugName(1) == 'Noto Sans CJK SC'
    data = io.BytesIO()
    src.save(data)
    data.seek(0)
    face = FT2Font(data, hinting_factor=1)
    scale = 19
    face.set_size(scale, 72)
    cmap = {ord(c): 'uni%04X' % ord(c) for c in sorted(chars)}
    glyphs = {'.notdef': TTGlyphPen(None).glyph()}
    metrics = {'.notdef': (1000, 0)}
    for code, name in cmap.items():
        glyph_id = face.get_char_index(code)
        assert glyph_id, chr(code)
        g = glyphs[name] = tile(face, glyph_id, scale)
        g.recalcBounds(None)
        metrics[name] = (1000, g.xMin)
    f = FontBuilder(1000, isTTF=True)
    f.setupGlyphOrder(list(glyphs))
    f.setupCharacterMap(cmap)
    f.setupGlyf(glyphs)
    f.setupHorizontalMetrics(metrics)
    f.setupHorizontalHeader(ascent=880, descent=-120)
    f.setupNameTable({i: src['name'].getDebugName(i) for i in (0, 13, 14)})
    f.setupOS2(sTypoAscender=880, sTypoDescender=-120, usWinAscent=950, usWinDescent=180)
    f.setupPost()
    save(f.font, 'Han')


if __name__ == '__main__':
    telugu()
    han()
    alphabets()
