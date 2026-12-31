"""Build offline pixel fonts and ABC House tracing outlines.

From the repository root run python3 tools/build-script-fonts.py. Use
--writing to rebuild just the World and Proto tracing fonts. Requires
fonttools, numpy, matplotlib>=3.10 and Debian fonts-noto-core/fonts-noto-cjk.
Set NOTO_DIR, NOTO_TELUGU and NOTO_CJK to equivalent paths on other systems.
"""
import argparse
import io
import math
import os
from pathlib import Path
import re

from fontTools import subset
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import parse_path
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
    if 'CFF ' in font:
        cff = font['CFF '].cff
        cff.fontNames[0] = title.replace(' ', '-')
        cff.topDictIndex[0].FamilyName = cff.topDictIndex[0].FullName = title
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


def world():
    # One CJK collection face also covers Russian, compatibility jamo and
    # both kana syllabaries. Keep the full set of modern jamo for practice.
    src = TTFont(HAN, fontNumber=0, recalcTimestamp=False)
    assert src['name'].getDebugName(1) == 'Noto Sans CJK JP'
    chars = set('Ёё')
    chars.update(re.findall('[가-힣]', (ASSETS / 'abc-alphabet.js').read_text()))
    for first, last in [('А', 'я'), ('ㄱ', 'ㅣ'), ('ぁ', 'ゖ'), ('ァ', 'ヺ')]:
        chars.update(map(chr, range(ord(first), ord(last) + 1)))
    opts = subset.Options(hinting=False)
    opts.name_IDs += [13, 14]
    opts.layout_features = []
    builder = subset.Subsetter(options=opts)
    builder.populate(text=''.join(sorted(chars)))
    builder.subset(src)
    assert set(src.getBestCmap()) == set(map(ord, chars))
    save(src, 'World')


def proto():
    # Original, simplified tracing shapes on a 100 by 100 square. Follow
    # the 22 pictures and teaching order used by WeBoard (the early forms
    # in The Alphabet, after Yoram Gnat's Proto-Canaanite). These are local
    # indices in the Private Use Area, never Egyptian characters or text.
    def dot(x, y, r):
        return (f'M{x} {y-r} q{r} 0 {r} {r} q0 {r} {-r} {r} '
                f'q{-r} 0 {-r} {-r} q0 {-r} {r} {-r} Z')

    paths = {
        'Alef': ('M39 6 Q43 6 43 11 Q43 28 66 31 Q85 30 85 11 Q85 6 90 6 Q95 6 95 11 '
                 'Q95 36 70 40 L66 73 Q65 77 61 78 L17 94 Q13 95 10 91 L5 85 Q3 82 '
                 '6 78 L23 47 L42 32 Q34 25 34 11 Q34 6 39 6 Z '
                 'M50 37 L30 54 L15 82 L16 84 L56 70 L60 40 Z ' + dot(40, 55, 5)),
        'Bet': ('M12 7 H88 Q94 7 94 13 V87 Q94 93 88 93 H11 Q6 93 6 88 Q6 83 11 83 '
                'H83 V17 H17 V56 Q17 61 12 61 Q6 61 6 56 V13 Q6 7 12 7 Z'),
        'Gimel': ('M10 15 Q15 14 16 20 L22 72 L88 65 Q94 64 95 70 Q96 75 90 76 '
                  'L18 84 Q12 85 11 78 L5 21 Q4 16 10 15 Z'),
        'Dalet': ('M10 32 H90 Q95 32 95 37 Q95 42 90 42 H81 V63 Q81 68 76 68 H24 '
                  'Q19 68 19 63 V42 H10 Q5 42 5 37 Q5 32 10 32 Z M29 42 V58 H71 V42 Z'),
        'He': (dot(50, 15, 10) + ' M45 19 H55 V39 H75 V18 Q75 13 80 13 Q85 13 85 18 '
               'V43 Q85 49 79 49 H55 V66 L75 78 Q78 80 78 83 V90 Q78 95 73 95 Q68 95 68 90 '
               'V85 L48 73 Q45 71 45 68 V49 H21 Q15 49 15 43 V18 Q15 13 20 13 Q25 13 '
               '25 18 V39 H45 Z'),
        'Vav': ('M50 5 Q72 5 72 27 Q72 46 55 49 V90 Q55 95 50 95 Q45 95 45 90 V49 '
                'Q28 46 28 27 Q28 5 50 5 Z M50 14 Q37 14 37 27 Q37 40 50 40 Q63 40 '
                '63 27 Q63 14 50 14 Z'),
        'Zayin': ('M11 29 H89 Q95 29 95 35 Q95 41 89 41 H11 Q5 41 5 35 Q5 29 11 29 Z '
                  'M11 59 H89 Q95 59 95 65 Q95 71 89 71 H11 Q5 71 5 65 Q5 59 11 59 Z'),
        'Het': ('M23 5 Q28 5 28 10 V13 L76 6 Q82 5 82 11 V82 Q82 87 77 88 L24 95 '
                'Q18 96 18 90 V10 Q18 5 23 5 Z M28 23 V37 L72 31 V16 Z '
                'M28 47 V61 L72 55 V41 Z M28 71 V84 L72 78 V65 Z'),
        'Tet': ('M50 5 Q69 5 82 18 Q95 31 95 50 Q95 69 82 82 Q69 95 50 95 Q31 95 18 82 '
                'Q5 69 5 50 Q5 31 18 18 Q31 5 50 5 Z M45 15 Q19 19 15 45 H45 Z '
                'M55 15 V45 H85 Q81 19 55 15 Z M55 55 V85 Q81 81 85 55 Z '
                'M45 55 H15 Q19 81 45 85 Z'),
        'Yod': ('M10 56 H33 Q25 47 13 44 Q8 43 9 38 Q10 33 15 34 Q33 38 46 56 H78 '
                'Q83 49 85 38 Q86 33 91 34 Q96 35 95 40 Q92 56 84 64 Q82 66 79 66 H10 '
                'Q5 66 5 61 Q5 56 10 56 Z'),
        'Kaf': ('M14 5 Q19 5 19 10 V41 Q19 81 42 85 Q47 86 46 91 Q45 96 40 95 Q9 90 '
                '9 41 V10 Q9 5 14 5 Z M38 11 Q43 11 43 16 V68 Q43 73 38 73 Q33 73 33 68 '
                'V16 Q33 11 38 11 Z M62 11 Q67 11 67 16 V68 Q67 73 62 73 Q57 73 57 68 '
                'V16 Q57 11 62 11 Z M86 5 Q91 5 91 10 V41 Q91 90 60 95 Q55 96 54 91 '
                'Q53 86 58 85 Q81 81 81 41 V10 Q81 5 86 5 Z'),
        'Lamed': ('M90 69 Q95 69 95 74 Q95 79 90 79 Q39 77 14 56 Q-1 43 9 28 '
                  'Q18 15 33 22 Q48 30 39 47 Q37 51 32 49 Q28 47 30 42 Q35 33 28 31 '
                  'Q21 27 17 34 Q12 41 21 49 Q44 67 90 69 Z'),
        'Mem': ('M6 53 L21 37 Q25 33 29 37 L38 47 L47 37 Q51 33 55 37 L64 47 L73 37 '
                'Q77 33 81 37 L94 53 Q97 57 93 61 Q89 64 85 60 L77 50 L68 60 Q64 64 60 60 '
                'L51 50 L42 60 Q38 64 34 60 L25 50 L14 61 Q10 65 6 61 Q2 57 6 53 Z'),
        'Nun': ('M10 15 Q22 15 25 26 Q28 39 43 39 Q73 39 82 61 L94 83 Q96 88 91 90 '
                'Q87 92 84 87 L73 65 Q66 49 43 49 Q20 49 16 30 Q15 25 10 25 Q5 25 5 20 '
                'Q5 15 10 15 Z'),
        'Samekh': ('M34 27 L42 22 L83 85 Q86 90 82 93 Q78 96 74 91 Z '
                   'M11 35 L65 5 Q70 2 72 7 Q75 11 70 14 L16 44 Q11 47 9 42 Q6 38 11 35 Z '
                   'M21 53 L75 23 Q80 20 82 25 Q85 29 80 32 L26 62 Q21 65 19 60 Q16 56 21 53 Z '
                   'M31 71 L85 41 Q90 38 92 43 Q95 47 90 50 L36 80 Q31 83 29 78 Q26 74 31 71 Z'),
        'Ayin': ('M6 46 Q50 -2 94 46 Q98 50 94 54 Q50 102 6 54 Q2 50 6 46 Z '
                 'M17 50 Q50 82 83 50 Q50 18 17 50 Z ' + dot(50, 50, 9)),
        'Pe': ('M6 60 Q50 0 94 60 Q99 68 89 68 H11 Q1 68 6 60 Z M21 58 H79 Q50 23 21 58 Z'),
        'Tsadi': ('M45 10 Q45 5 50 5 Q55 5 55 10 V44 Q71 16 91 23 Q96 25 94 30 Q92 34 '
                  '87 32 Q70 28 55 65 V90 Q55 95 50 95 Q45 95 45 90 V65 Q30 28 13 32 Q8 34 '
                  '6 30 Q4 25 9 23 Q29 16 45 44 Z'),
        'Qof': ('M10 45 H90 Q95 45 95 50 Q95 55 90 55 H10 Q5 55 5 50 Q5 45 10 45 Z '
                'M50 29 Q73 29 73 50 Q73 71 50 71 Q27 71 27 50 Q27 29 50 29 Z '
                'M50 37 Q36 37 36 50 Q36 63 50 63 Q64 63 64 50 Q64 37 50 37 Z'),
        'Resh': ('M67 67 Q87 43 73 24 Q56 4 33 21 Q28 26 30 34 Q55 25 61 58 Z '
                 'M21 39 Q16 22 27 13 Q57 -8 81 18 Q99 43 77 72 L82 88 Q83 93 78 94 '
                 'Q73 95 72 90 L67 76 L55 67 Q53 66 52 62 Q47 38 31 44 L20 61 L42 74 '
                 'Q48 78 49 89 Q50 94 45 95 Q40 96 39 91 L36 82 L10 67 Q6 64 9 59 Z '
                 + dot(36, 55, 5)),
        'Shin': ('M21 26 Q26 23 29 28 Q31 32 27 35 Q8 47 19 63 Q26 72 34 58 Q50 33 66 58 '
                 'Q74 72 81 63 Q92 47 73 35 Q69 32 71 28 Q74 23 79 26 Q106 43 89 69 Q74 88 '
                 '58 64 Q50 50 42 64 Q26 88 11 69 Q-6 43 21 26 Z'),
        'Tav': ('M44 11 Q44 5 50 5 Q56 5 56 11 V44 H89 Q95 44 95 50 Q95 56 89 56 H56 V89 '
                'Q56 95 50 95 Q44 95 44 89 V56 H11 Q5 56 5 50 Q5 44 11 44 H44 Z'),
    }
    assert len(paths) == 22
    cmap = {0xE000 + i: name for i, name in enumerate(paths)}
    glyphs = {'.notdef': TTGlyphPen(None).glyph()}
    metrics = {'.notdef': (1000, 0)}
    for name, path in paths.items():
        pen = TTGlyphPen(None)
        parse_path(path, TransformPen(pen, (10, 0, 0, -10, 0, 880)))
        glyph = glyphs[name] = pen.glyph()
        glyph.recalcBounds(None)
        metrics[name] = (1000, glyph.xMin)
    f = FontBuilder(1000, isTTF=True)
    f.setupGlyphOrder(list(glyphs))
    f.setupCharacterMap(cmap)
    f.setupGlyf(glyphs)
    f.setupHorizontalMetrics(metrics)
    f.setupHorizontalHeader(ascent=880, descent=-120)
    f.setupNameTable({10: 'Early alphabet tracing guides for ABC House.'})
    f.setupOS2(sTypoAscender=880, sTypoDescender=-120, usWinAscent=880, usWinDescent=120)
    f.setupPost()
    save(f.font, 'Proto')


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
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--writing', action='store_true')
    if not parser.parse_args().writing:
        telugu()
        han()
        alphabets()
    world()
    proto()
