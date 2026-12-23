"""Trace a short sign through the system typeface, keeping curves intact."""
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
import json, sys
font = TTFont(sys.argv[1])
cmap = font.getBestCmap()
glyphs = font.getGlyphSet()
out = []
class Trace(BasePen):
    def point(self, p):
        return [p[0]+self.cursor, p[1]]
    def _moveTo(self,p): out.append(['moveTo',*self.point(p)])
    def _lineTo(self,p): out.append(['lineTo',*self.point(p)])
    def _qCurveToOne(self,q,p): out.append(['quadraticCurveTo',*self.point(q),*self.point(p)])
    def _curveToOne(self,q,t,p): out.append(['bezierCurveTo',*self.point(q),*self.point(t),*self.point(p)])
    def _closePath(self): pass
trace=Trace(glyphs)
trace.cursor=0
for c in sys.argv[2]:
    g=glyphs[cmap[ord(c)]]
    g.draw(trace)
    trace.cursor += g.width + float(sys.argv[3])*font['head'].unitsPerEm
print(json.dumps(out))
