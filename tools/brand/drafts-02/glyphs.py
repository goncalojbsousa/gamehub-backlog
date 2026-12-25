import json, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
out = {}
for name, f in [('black','BeVietnamPro-Black.ttf'),('blackit','BeVietnamPro-BlackItalic.ttf')]:
    font = TTFont('tools/brand/font/'+f)
    gs = font.getGlyphSet(); cmap = font.getBestCmap()
    upm = font['head'].unitsPerEm
    d = {'upm': upm, 'cap': font['OS/2'].sCapHeight, 'g': {}}
    for ch in 'Game9K':
        gn = cmap[ord(ch)]; g = gs[gn]
        pen = SVGPathPen(gs); g.draw(pen)
        bp = BoundsPen(gs); g.draw(bp)
        d['g'][ch] = {'d': pen.getCommands(), 'adv': g.width, 'bounds': bp.bounds}
    # kerning ignored (simple layout)
    out[name] = d
json.dump(out, open('tools/brand/drafts-02/glyphs.json','w'))
print({k:(v['upm'],v['cap']) for k,v in out.items()})
