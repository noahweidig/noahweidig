# Outlines text in the site font (README SVGs can't load web fonts).
# pip install fonttools brotli uharfbuzz
# python scripts/text-paths.py bricolage-latin.woff2   (from noahweidig.com/fonts/)
import io, json, os, sys
import uharfbuzz as hb
from fontTools.ttLib import TTFont

font = TTFont(sys.argv[1])
font.flavor = None
buf = io.BytesIO()
font.save(buf)
face = hb.Face(buf.getvalue())

# key: (text, size, weight, letter-spacing em)
TEXT = {
    'hero1': ('Spatial analysis.', 76, 600, -0.025),
    'hero2a': ('Real ', 76, 600, -0.025),
    'hero2b': ('insights', 76, 600, -0.025),
    'hero2c': ('.', 76, 600, -0.025),
    'lede1': ('Remote sensing, GIS, and modeling, built to support real', 19, 400, 0),
    'lede2': ('decisions about land, risk, and infrastructure.', 19, 400, 0),
    'first': ('Noah', 20, 600, -0.022),
    'last': ('Weidig', 20, 500, -0.022),
    'meet': ('Meet with me', 14, 600, -0.005),
    'coffee': ('Buy me a coffee', 14, 600, -0.005),
    'site': ('Case studies, maps, publications', 14, 600, -0.005),
}

out = {}
for key, (text, size, wght, ls) in TEXT.items():
    f = hb.Font(face)
    f.set_variations({'wght': wght, 'opsz': max(12, min(96, size))})
    b = hb.Buffer()
    b.add_str(text)
    b.guess_segment_properties()
    hb.shape(f, b)
    k = size / face.upem
    x, d = 0.0, []
    for info, pos in zip(b.glyph_infos, b.glyph_positions):
        ox = x + pos.x_offset * k
        cmds = []
        draw = hb.DrawFuncs()
        pt = lambda px, py: f'{round(ox + px * k, 2):g} {round(-py * k, 2):g}'
        draw.set_move_to_func(lambda px, py, u: cmds.append('M' + pt(px, py)))
        draw.set_line_to_func(lambda px, py, u: cmds.append('L' + pt(px, py)))
        draw.set_quadratic_to_func(lambda a, b_, c, d_, u: cmds.append(f'Q{pt(a, b_)} {pt(c, d_)}'))
        draw.set_cubic_to_func(lambda a, b_, c, d_, e, g, u: cmds.append(f'C{pt(a, b_)} {pt(c, d_)} {pt(e, g)}'))
        draw.set_close_path_func(lambda u: cmds.append('Z'))
        f.draw_glyph(info.codepoint, draw, None)
        d += cmds
        x += pos.x_advance * k + ls * size
    out[key] = {'d': ''.join(d), 'w': round(x, 2)}

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'text-paths.json'), 'w') as fh:
    json.dump(out, fh, indent=1)
