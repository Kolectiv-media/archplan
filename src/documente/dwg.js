// Scrie profilul ca fișier DWG (AutoCAD 2000, deschis de orice versiune mai nouă). Se încarcă doar la descărcare.
import { CadDocument, DwgWriter, ACadVersion, Layer, LineType, LineTypeSegment, TextStyle, TextEntity, TextHorizontalAlignment, LwPolyline, Hatch, HatchPattern, HatchPatternLine, HatchPatternType, HatchBoundaryPath, HatchBoundaryPathPolyline, Color, XY, XYZ, UnitsType, PlotFlags } from '@node-projects/acad-ts'
import { entitati } from './desen-cad.js'

// layer: [culoare ACI, descriere]
export const LAYERE = { TEREN: 3, STRATURI: 7, BORDURI: 7, SILUETE: 8, STALPI: 7, COTE: 7, NOTE: 7, AX: 1, CHENAR: 7, HASURI: 252 }
const GROSIMI = [5, 9, 13, 15, 18, 20, 25, 30, 35, 40, 50, 53, 60, 70, 80, 90, 100]
export function cad(R, v = 'AC1015') {
  const E = entitati(R), doc = new CadDocument(), k = R.k, M = doc.modelSpace, G = Math.PI / 180, strat = {}
  doc.header.version = ACadVersion[v]; doc.header.insUnits = UnitsType.Meters
  const lt = new LineType('SK_AX'); lt.description = 'Ax strada'; for (const q of [7, -1.6, 1.4, -1.6]) { const s = new LineTypeSegment(); s.length = q / k; lt.addSegment(s) } doc.lineTypes.add(lt)
  for (const [n, c] of Object.entries(LAYERE)) { const l = new Layer('SK_' + n); l.color = new Color(c); if (n === 'AX') l.lineType = lt; doc.layers.add(l); strat[n] = l }
  const st = new TextStyle('SK_TEXT'); st.filename = 'arial.ttf'; doc.textStyles.add(st); const sb = new TextStyle('SK_TITLU'); sb.filename = 'arialbd.ttf'; doc.textStyles.add(sb)
  // hașurile au mărimea de pe hârtie, trecută în metri
  const linie = (gr, bx, by, dx, dy, ...li) => { const l = new HatchPatternLine(), u = gr * G, c = Math.cos(u), s = Math.sin(u); l.angle = u; l.basePoint = new XY(bx / k, by / k); l.offset = new XY((dx * c - dy * s) / k, (dx * s + dy * c) / k); l.dashLengths = li.map(q => q / k); return l }
  const model = (n, ...L) => () => { const p = new HatchPattern(n); p.description = n; p.lines = L.map(q => linie(...q)); return p }, Z = 6.4
  const MOD = { psol: [model('SK_TEREN', [45, 0, 0, 0, 1.13], [135, 0, 0, 0, 1.13]), 3], psc: [model('SK_BETON', [45, 0, 0, 0, 1.06]), 252], psb: [model('SK_BALAST', [0, 0, 0, .85, .85, 0, -1.7]), 252], psn: [model('SK_NISIP', [0, 0, 0, .5, .5, 0, -1]), 252], psv: [model('SK_PAMANT', [0, 0, 0, .9, 1, .7, -1.1]), 34],
    psp: [model('SK_PIATRA', [0, 0, 0, .1875 * Z, .108253 * Z, .125 * Z, -.25 * Z], [120, 0, 0, .1875 * Z, .108253 * Z, .125 * Z, -.25 * Z], [60, .125 * Z, 0, .1875 * Z, .108253 * Z, .125 * Z, -.25 * Z]), 252], asfalt: [null, 250], bordura: [null, 8], pavele: [null, 254], plin: [null, 7] }
  for (const h of E.hasuri) { const [fa, c] = MOD[h.model] || [null, 252]
    for (const pol of h.g) { const H = new Hatch(); H.layer = strat[h.model === 'plin' ? h.l : 'HASURI']; H.color = new Color(c); H.isSolid = !fa; H.pattern = fa ? fa() : HatchPattern.solid; H.patternScale = 1; H.patternType = fa ? HatchPatternType.Custom : HatchPatternType.PatternFill
      for (const inel of pol) { const b = new HatchBoundaryPathPolyline(); b.isClosed = true; b.vertices = inel.slice(0, -1).map(([x, y]) => new XYZ(x, y, 0)); H.paths.push(new HatchBoundaryPath([b])) } M.entities.add(H) } }
  for (const l of E.linii) { const v = l.p.filter((q, i) => !i || Math.hypot(q[0] - l.p[i - 1][0], q[1] - l.p[i - 1][1]) > 1e-6); if (v.length < 2) continue
    const e = new LwPolyline(v.map(([x, y]) => new XY(x, y))); e.isClosed = l.c && v.length > 2; e.layer = strat[l.l] || strat.CHENAR; e.lineWeight = GROSIMI.reduce((a, b) => Math.abs(b - l.w * 100) < Math.abs(a - l.w * 100) ? b : a); M.entities.add(e) }
  for (const t of E.texte) { const e = new TextEntity(t.t), p = new XYZ(t.x, t.y, 0); e.height = t.h; e.rotation = t.r; e.widthFactor = .88; e.style = t.g ? sb : st; e.layer = strat[t.l] || strat.NOTE; e.insertPoint = p; if (t.a !== 'start') { e.horizontalAlignment = t.a === 'end' ? TextHorizontalAlignment.Right : TextHorizontalAlignment.Center; e.alignmentPoint = p } M.entities.add(e) }
  // fișierul se deschide în Model, cu tot desenul în ecran; altfel programele CAD arată foaia goală „Layout”
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const l of E.linii) for (const [x, y] of l.p) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y) }
  const h = doc.header, lung = c - a, inalt = d - b; h.showModelSpace = true; h.modelSpaceExtMin = new XYZ(a, b, 0); h.modelSpaceExtMax = new XYZ(c, d, 0); h.modelSpaceLimitsMin = new XY(a, b); h.modelSpaceLimitsMax = new XY(c, d)
  for (const v of doc.vPorts) { v.center = new XY((a + c) / 2, (b + d) / 2); v.aspectRatio = 1.8; v.viewHeight = Math.max(inalt, lung / 1.8) * 1.08; v.showGrid = false }
  // biblioteca nu înscrie singură foile „Model” și „Layout1” în dicționarul fișierului
  doc.updateCollections(true, true); [M, doc.paperSpace].forEach((q, i) => { const l = q.layout; l.tabOrder = i; if (!i) l.flags |= PlotFlags.ModelType; if (![...doc.layouts].some(z => z.name === l.name)) doc.layouts.add(l) })
  for (const l of doc.layouts) if (l.name === 'Model') { l.minExtents = new XYZ(a, b, 0); l.maxExtents = new XYZ(c, d, 0); l.minLimits = new XY(a, b); l.maxLimits = new XY(c, d) }
  return doc
}
export const dwg = R => new Blob([DwgWriter.writeToBuffer(cad(R))], { type: 'image/vnd.dwg' })
