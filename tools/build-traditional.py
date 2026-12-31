"""Make offline guide outlines for the ABC House Chinese switch."""
import os
import re
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1] / 'app/src/main/assets'
cards = (root/'abc-cards.js').read_text()
forms = (root/'abc-traditional.js').read_text()
chars = set(re.findall(r'["](.)["], "',cards)) | set(re.findall('[\u3400-\u9fff]',forms))
src = os.environ.get('NOTO_CJK', '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc')
for index, label, dest in [(3,'TC','Traditional'),(2,'SC','Practice')]:
    font=TTFont(src, fontNumber=index, recalcTimestamp=False)
    assert font['name'].getDebugName(1) == 'Noto Sans CJK '+label
    needs=chars if index==3 else set('户见贝车长门页风飞马鱼鸟麦黄齐齿龙龟韦卤黾青零')
    if index==2:
        old=TTFont(root/'fonts/Ancestral-Practice.woff')
        needs |= set(map(chr, old.getBestCmap()))
        if all(ord(ch) in old.getBestCmap() for ch in needs):
            continue
    opts=subset.Options(hinting=False)
    opts.name_IDs += [13,14]
    opts.layout_features=[]
    sub=subset.Subsetter(options=opts)
    sub.populate(text=''.join(sorted(needs)))
    sub.subset(font)
    assert all(ord(ch) in font.getBestCmap() for ch in needs)
    names=font['name']
    title='Ancestral '+dest
    for key in (1,2,3,4,6,16,17,18,21,22):
        names.removeNames(nameID=key)
    for key,value in {1:title,2:'Regular',3:title+' 1.0',4:title,6:title.replace(' ','-')}.items():
        names.setName(value,key,3,1,0x409)
    font.flavor='woff'
    font.save(root/('fonts/Ancestral-'+dest+'.woff'))
    print(dest,len(needs))
