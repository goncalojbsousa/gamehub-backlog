"""Tách nét chữ cho wordmark ChipFox và Chip từ font SIL OFL (không commit font).

    pip install fonttools
    # tải font OFL từ github.com/google/fonts: ofl/baloo2/Baloo2[wght].ttf
    python3 tools/brand/chipfox-brand/glyphs.py <thư-mục-font>

Ghi tools/brand/chipfox-brand/glyphs.json (chữ ChipFox và Chip): Baloo 2 ở độ đậm 800 (ExtraBold), đã tách sẵn
thành đường SVG theo hệ toạ độ font (y hướng lên). Giấy phép: SIL Open Font License 1.1.
"""
import json, os, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen

src = sys.argv[1] if len(sys.argv) > 1 else 'fonts'
font = TTFont(os.path.join(src, 'Baloo2[wght].ttf'))
font = instantiateVariableFont(font, {'wght': 800})
gs = font.getGlyphSet(); cmap = font.getBestCmap()
os2 = font['OS/2']
out = {'font': 'Baloo 2 ExtraBold (wght 800), SIL OFL 1.1', 'upm': font['head'].unitsPerEm,
       'cap': os2.sCapHeight, 'xh': os2.sxHeight, 'g': {}}
for ch in sorted(set('ChipFox')):
    g = gs[cmap[ord(ch)]]
    pen = SVGPathPen(gs); g.draw(pen)
    bp = BoundsPen(gs); g.draw(bp)
    out['g'][ch] = {'d': pen.getCommands(), 'adv': g.width, 'bounds': bp.bounds}
here = os.path.dirname(os.path.abspath(__file__))
json.dump(out, open(os.path.join(here, 'glyphs.json'), 'w'))
print(out['upm'], out['cap'], out['xh'], {k: v['adv'] for k, v in out['g'].items()})
