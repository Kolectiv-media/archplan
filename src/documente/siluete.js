// Siluete originale pentru profilele stradale, în centimetri, cu originea la sol. Fără importuri.
export const MASINI = { compacta: 'Compactă', sedan: 'Sedan', limuzina: 'Limuzină', suv: 'SUV' }
const r1 = n => Math.round(n * 10) / 10, og = d => `<g>${d}</g><g transform="scale(-1 1)">${d}</g>`
// w: jumătatea lățimii, h: înălțimea, b: baza geamului, r: jumătatea plafonului, p: jumătatea bazei geamului, g: garda la sol
const TIP = { compacta: { w: 89.5, h: 146, b: 91, r: 55, p: 72, g: 17 }, sedan: { w: 89, h: 143, b: 89, r: 53, p: 71, g: 16 }, limuzina: { w: 96, h: 150, b: 94, r: 58, p: 77, g: 15 }, suv: { w: 92, h: 163, b: 106, r: 60, p: 75, g: 22 } }

export function masina(tip, spate, D, d) { // D: grosimea conturului, d: a detaliilor
  const { w, h, b, r, p, g } = TIP[tip] || TIP.compacta, L = (q, s = d, x = '') => `<path d="${q}" fill="none" stroke-width="${s}" ${x}/>`, F = (q, f, s = d) => `<path d="${q}" fill="${f}" stroke-width="${s}"/>`
  const B = spate ? b + 6 : b, S = [], M = (q, f, s) => `<path d="${q}Z" fill="${f}" stroke="none"/>` + L(q, s), lum = '#fff', gri = '#e9ebed', inch = '#c8ccd0'
  S.push(og(`<path d="M${w - 25} -34V-3Q${w - 25} 0 ${w - 22} 0H${w - 5}Q${w - 2} 0 ${w - 2} -3V-34Z" fill="#6d7277" stroke-width="${d}"/>` + L(`M${w - 19} -30V-1M${w - 13.5} -30V-1M${w - 8} -30V-1`, d, 'stroke="#d5d8db"')))
  // caroserie
  const car = `C${r1(r * .62)} ${-h} ${r1(r * .9)} ${-h + 1.2} ${r} ${-h + 6.5}C${r + 5} ${-h + 15} ${p - 3} ${-B - 12} ${p + 1} ${-B}C${r1(p + (w - p) * .55)} ${-B + 2} ${w - 3} ${-B + 6} ${w - 1.5} ${-B + 15}C${w + .5} ${-B + 28} ${w + .5} -48 ${w - 1} -36C${w - 1.5} ${-g - 7} ${w - 5} ${-g - 1} ${w - 12} ${-g}H0`
  S.push(`<g fill="#fff" stroke="none"><path d="M0 ${-h}${car}Z"/><path transform="scale(-1 1)" d="M0 ${-h}${car}Z"/></g>`, og(L(`M0 ${-h}${car}`, D)))
  // geam și interior
  const gj = spate ? B + 6 : B + 3, gs = spate ? 9 : 6.5, gm = `M0 ${-h + gs}C${r1(r * .6)} ${-h + gs} ${r1(r * .84)} ${-h + gs + 1} ${r - 5} ${-h + gs + 5}C${r} ${-h + 20} ${p - 9} ${-gj - 9} ${p - 7} ${-gj}C${r1(p * .6)} ${-gj - 4.5} ${r1(p * .3)} ${-gj - 5.5} 0 ${-gj - 5.5}`
  S.push(`<g fill="#eef2f5" stroke="none"><path d="${gm}Z"/><path transform="scale(-1 1)" d="${gm}Z"/></g>`)
  S.push(og(L(`M24 ${-gj - 5}C22 ${-gj - 16} 24 ${-gj - 25} 28 ${-gj - 26}H39C43 ${-gj - 25} 45 ${-gj - 16} 44 ${-gj - 3}M29 ${-gj - 26}C28 ${-gj - 35} 39 ${-gj - 35} 38 ${-gj - 26}`, d, 'stroke-opacity=".45"')))
  if (!spate) S.push(L(`M-48 ${-gj - 3}C-46 ${-gj - 17} -20 ${-gj - 17} -19 ${-gj - 5}`, d, 'stroke-opacity=".45"'), L(`M-7 ${-h + 9}H7L5 ${-h + 14}H-5Z`))
  S.push(og(L(gm, d * 1.5)))
  // oglinzi
  S.push(og(F(`M${p + 2} ${-B - 3}L${w + 1} ${-B - 5}C${w + 1} ${-B - 13} ${w + 5} ${-B - 15} ${w + 11} ${-B - 14}C${w + 17} ${-B - 13} ${w + 17} ${-B - 2} ${w + 12} ${-B}C${w + 6} ${-B + 1.5} ${w} ${-B} ${p + 3} ${-B}Z`, '#fff', d * 1.4)))
  const k = B - g, y = t => r1(-g - k * t)
  if (!spate) {
    S.push(L(`M${-p + 6} ${-gj + 1}C-30 ${-gj - 6} 30 ${-gj - 6} ${p - 6} ${-gj + 1}`), L(`M-46 ${-gj - 2}L-8 ${-gj - 7}M4 ${-gj - 5}L44 ${-gj - 4}`))
    const cp = { compacta: .78, sedan: .76, limuzina: .8, suv: .82 }[tip]
    S.push(og(L(`M${p - 2} ${-B + 1}C${p + 1} ${y(.9)} ${p + 3} ${y(cp + .04)} ${p + 2} ${y(cp)}C${p * .7} ${y(cp + .07)} ${p * .3} ${y(cp + .09)} 0 ${y(cp + .09)}`) + L(`M${p * .62} ${-B - 1}C${p * .6} ${y(.92)} ${p * .5} ${y(cp + .14)} ${p * .46} ${y(cp + .09)}`)))
    const G = { // farul, grila și prizele fiecărui tip
      compacta: [`M46 ${y(.67)}L${w - 5} ${y(.76)}C${w - 2} ${y(.72)} ${w - 2} ${y(.64)} ${w - 5} ${y(.59)}L55 ${y(.58)}Z`, `M0 ${y(.66)}H42L44 ${y(.61)}H0`, `M0 ${y(.42)}H50L58 ${y(.18)}H0`, `M0 ${y(.34)}H52M0 ${y(.26)}H55`],
      sedan: [`M50 ${y(.62)}L${w - 5} ${y(.73)}L${w - 2} ${y(.66)}L${w - 8} ${y(.6)}L56 ${y(.54)}Z`, `M0 ${y(.62)}H46L50 ${y(.57)}H0`, `M0 ${y(.48)}H40L62 ${y(.14)}H0`, `M0 ${y(.4)}H45M0 ${y(.32)}H50M0 ${y(.24)}H56`],
      limuzina: [`M56 ${y(.72)}C66 ${y(.78)} ${w - 10} ${y(.78)} ${w - 5} ${y(.73)}C${w - 3} ${y(.66)} ${w - 6} ${y(.6)} ${w - 12} ${y(.57)}C70 ${y(.55)} 60 ${y(.58)} 56 ${y(.72)}Z`, `M0 ${y(.78)}H32C38 ${y(.78)} 42 ${y(.72)} 43 ${y(.64)}L41 ${y(.46)}H0`, `M0 ${y(.3)}H44L52 ${y(.12)}H0`, `M0 ${y(.7)}H41M0 ${y(.62)}H43M0 ${y(.54)}H42`],
      suv: [`M54 ${y(.72)}L${w - 5} ${y(.79)}L${w - 2} ${y(.72)}L${w - 6} ${y(.66)}L60 ${y(.65)}Z`, `M0 ${y(.77)}H46L52 ${y(.7)}L46 ${y(.46)}H0`, `M0 ${y(.28)}H50L56 ${y(.1)}H0`, `M9 ${y(.77)}V${y(.46)}M18 ${y(.77)}V${y(.46)}M27 ${y(.77)}V${y(.46)}M36 ${y(.77)}V${y(.46)}`] }[tip]
    S.push(og(F(G[0], lum, d * 1.4) + M(G[1], gri, d * 1.3) + M(G[2], inch, d) + L(G[3]) + L(`M60 ${y(.62)}C${w - 22} ${y(.6)} ${w - 16} ${y(.66)} ${w - 10} ${y(.68)}`) + F(`M${w - 24} ${y(.36)}L${w - 5} ${y(.44)}L${w - 4} ${y(.24)}L${w - 20} ${y(.2)}Z`, gri) + L(`M0 ${y(.08)}C40 ${y(.08)} 60 ${y(.1)} ${w - 6} ${y(.14)}`)))
    S.push(F(`M-26 ${y(.46)}H26V${r1(-g - k * .46 + 11)}H-26Z`, '#fff'))
  } else {
    const G = { // stop, linia portbagajului, detaliu
      compacta: [`M50 ${y(.78)}L${w - 4} ${y(.82)}L${w - 2} ${y(.66)}L52 ${y(.63)}Z`, `M${p - 4} ${-gj}C${p + 1} ${y(.8)} 60 ${y(.6)} 58 ${y(.4)}H0`, `M0 ${y(.6)}H48`],
      sedan: [`M42 ${y(.75)}L${w - 4} ${y(.81)}L${w - 2} ${y(.68)}L${w - 12} ${y(.62)}L46 ${y(.64)}Z`, `M${p + 2} ${y(.94)}C62 ${y(.96)} 30 ${y(.98)} 0 ${y(.98)}M${p - 6} ${y(.94)}C${p - 6} ${y(.8)} 56 ${y(.6)} 54 ${y(.4)}H0`, `M0 ${y(.72)}H40`],
      limuzina: [`M48 ${y(.76)}C60 ${y(.8)} ${w - 14} ${y(.82)} ${w - 4} ${y(.78)}L${w - 3} ${y(.66)}C${w - 18} ${y(.62)} 62 ${y(.62)} 50 ${y(.64)}Z`, `M${p + 3} ${y(.94)}C66 ${y(.97)} 32 ${y(.99)} 0 ${y(.99)}M${p - 6} ${y(.94)}C${p - 6} ${y(.8)} 60 ${y(.58)} 58 ${y(.38)}H0`, `M0 ${y(.73)}H46M0 ${y(.7)}H46`],
      suv: [`M${w - 22} ${y(.9)}L${w - 4} ${y(.86)}L${w - 2} ${y(.6)}L${w - 26} ${y(.58)}Z`, `M${p - 4} ${-gj}C${p} ${y(.8)} 62 ${y(.6)} 60 ${y(.34)}H0`, `M0 ${y(.7)}H${w - 25}M0 ${y(.64)}H${w - 25}`] }[tip]
    S.push(og(L(G[1]) + F(G[0], '#f3d9d7', d * 1.4) + L(G[2]) + L(`M0 ${y(.34)}C40 ${y(.34)} 70 ${y(.36)} ${w - 2} ${y(.42)}`) + M(`M0 ${y(.2)}H52L58 ${y(.02)}H0`, inch, d) + F(`M${w - 26} ${y(.24)}H${w - 8}V${y(.19)}H${w - 27}Z`, gri) + F(`M36 ${y(.09)}H50V${y(.03)}H37Z`, '#fff')))
    S.push(F(`M-26 ${y(.57)}H26V${r1(-g - k * .57 + 11)}H-26Z`, '#fff'), L(`M-14 ${-h + 7}H14`), tip === 'compacta' || tip === 'suv' ? L(`M0 ${-gj - 5}L-24 ${-gj - 11}`) : '')
  }
  return S.join('')
}

// Oameni: figuri simplificate, în mers, fără trăsături
const O = { u: '#e3e6e8', v: '#cfd4d8', p: '#f4f5f6' }, P = (d, f, s) => `<path d="${d}" fill="${f}" stroke-width="${s}"/>`, cap = (x, y, s, par) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="9.400" fill="${O.p}" stroke-width="${s}"/>` + (par || '')
export const OAMENI = [
  s => P('M-10-80C-12-54-11-32-9-13L-12-8C-11-6-6-6-3-7L-2-14C0-38 1-60 1-80Z', O.v, s) + P('M-1-80C1-54 3-28 4-7L3-1C5 1 11 1 13-1L12-8C15-32 15-58 12-80Z', O.p, s) + P('M-20-143C-26-128-29-112-30-98L-28-84C-26-81-23-82-23-85L-22-97C-20-110-16-124-15-134Z', O.v, s) + P('M20-143C25-129 27-114 26-100L29-87C28-84 25-84 24-87L20-99C19-111 16-124 15-134Z', O.u, s) + P('M-6-155C-13-152-19-150-21-144-22-128-18-112-17-100-18-88-19-76-18-62L18-60C19-76 18-88 17-100 18-112 22-128 21-144 19-150 13-152 6-155L0-150Z', O.u, s) + `<path d="M-6-155L0-124 6-155M0-124L1-61M-15-98L-9-97M15-98L9-97" fill="none" stroke-width="${s}"/>` + cap(0, -165, s, `<path d="M-7-166C-8-177 8-177 7-166 3-170-3-170-7-166Z" fill="${O.v}" stroke-width="${s}"/>`),
  s => P('M-7-58C-9-40-8-24-6-12L-8-6-3-5-2-13C0-30 1-44 1-58Z', O.p, s) + P('M0-58C1-38 2-20 3-7L2 0 8 0 8-8C10-24 10-42 8-58Z', O.p, s) + P('M-15-136C-20-122-23-108-22-96L-18-82C-16-80-14-82-15-84L-17-97C-16-108-13-118-11-126Z', O.v, s) + P('M15-136C20-124 23-112 22-100L17-90 14-93 17-102C16-111 13-120 11-127Z', O.v, s) + P('M-5-147C-10-145-14-143-16-138-16-124-12-114-10-106-13-90-17-72-19-52L-6-49 7-51 19-49C18-72 13-90 10-106 12-114 16-124 16-138 14-143 10-145 5-147L0-141Z', O.u, s) + `<path d="M-10-106H10M-3-104C-4-84-6-66-6-49M5-104C6-86 7-68 7-51M-14-138L20-92" fill="none" stroke-width="${s}"/>` + P('M15-94L28-92 27-72 13-74Z', O.v, s) + cap(0, -157, s, `<path d="M-7-152C-12-160-10-170 0-170S12-160 8-146L5-150C8-158 5-163 1-163-4-163-6-158-7-152Z" fill="${O.v}" stroke-width="${s}"/>`),
  s => P('M-9-84C-10-58-9-34-7-9L-9-3C-7-1-1-1 1-3L1-10C1-36 1-60 1-84Z', O.p, s) + P('M0-84C2-58 4-36 5-16L4-11C6-9 11-9 13-11L12-17C13-40 13-62 11-84Z', O.v, s) + P('M-18-140C-23-126-25-112-24-98L-22-88-18-89-18-99C-18-111-15-122-13-130Z', O.v, s) + P('M18-140C23-126 26-112 26-99L26-88 22-88 20-99C19-111 15-122 13-130Z', O.v, s) + P('M-6-151C-12-149-17-147-19-141-20-124-16-108-14-82L14-82C16-108 20-124 19-141 17-147 12-149 6-151Z', O.u, s) + P('M-12-146C-14-140-14-112-12-104H12C14-112 14-140 12-146 8-149-8-149-12-146Z', O.p, s) + `<path d="M-9-124H9V-109H-9ZM-5-148C-5-153 5-153 5-148" fill="none" stroke-width="${s}"/>` + cap(0, -161, s, `<path d="M-7-158C-9-174 9-174 7-158 4-152-4-152-7-158Z" fill="${O.v}" stroke-width="${s}"/>`),
  s => P('M-6-50C-7-34-6-20-5-6L-7-1H0L0-7C1-22 1-36 0-50Z', O.p, s) + P('M0-50C1-34 2-22 3-10L2-6H8L8-11C9-24 9-38 8-50Z', O.v, s) + P('M-12-90C-16-80-17-70-16-62L-12-60-11-70C-10-76-9-80-8-84ZM12-90C18-96 22-104 24-112L21-114C17-106 13-100 8-97Z', O.v, s) + P('M-4-97C-9-96-12-94-13-90-13-76-11-62-10-48H11C12-62 14-76 13-90 12-94 9-96 4-97Z', O.u, s) + `<ellipse cx="0" cy="-107" rx="7.500" ry="8.800" fill="${O.p}" stroke-width="${s}"/><path d="M-7.500-108C-8-119 8-119 7.500-108 3-112-3-112-7.500-108Z" fill="${O.v}" stroke-width="${s}"/>` ]
export const biciclist = (s, spate) => `<path d="M-3-34C-3-54-2-68 0-68S3-54 3-34 2 0 0 0-3-14-3-34Z" fill="#6d7277" stroke-width="${s}"/><path d="M-5-34L-4-74M5-34L4-74M0-68V-102M-30-104C-27-109-18-106-10-103H10C18-106 27-109 30-104" fill="none" stroke-width="${s * 2}"/><path d="M-14-30H-6M6-46H15" fill="none" stroke-width="${s * 2.4}"/>` +
  P('M-15-100C-20-84-19-66-15-52L-15-34C-17-29-16-27-13-27L-7-29-8-52C-7-66-4-80-1-96Z', O.v, s) + P('M15-100C22-90 23-78 17-66L15-50C17-46 16-43 13-43L7-45 8-66C8-76 5-86 1-96Z', O.p, s) + P('M-17-141C-27-132-33-120-31-109L-25-105-23-110C-23-118-18-126-13-131ZM17-141C27-132 33-120 31-109L25-105 23-110C23-118 18-126 13-131Z', O.v, s) + P('M-6-150C-12-148-17-146-18-140-18-124-14-112-15-96 -8-92 8-92 15-96 14-112 18-124 18-140 17-146 12-148 6-150Z', O.u, s) + (spate ? P('M-11-144C-13-138-13-116-11-108H11C13-116 13-138 11-144 6-147-6-147-11-144Z', O.p, s) : `<path d="M-6-150L0-143 6-150M0-143V-94" fill="none" stroke-width="${s}"/>`) + cap(0, -159, s) + P('M-9-161C-10-174-5-179 0-179S10-174 9-161C4-165-4-165-9-161Z', O.v, s) + `<path d="M-4-177C-5-172-5-168-5-164M4-177C5-172 5-168 5-164" fill="none" stroke-width="${s}"/>`

// Arbore: ramuri generate, coroană în contur fin
export function arbore(inalt, raza, s, sem = 1) {
  let z = sem * 9301 + 49297; const al = () => (z = (z * 9301 + 49297) % 233280) / 233280, R = [[], [], [], []], cy = -(inalt - raza), F = []
  const ram = (x, y, u, l, n) => { const X = x + Math.sin(u) * l, Y = y - Math.cos(u) * l, c = al() * .3 - .15; R[Math.min(3, n)].push(`M${r1(x)} ${r1(y)}Q${r1((x + X) / 2 + l * c)} ${r1((y + Y) / 2)} ${r1(X)} ${r1(Y)}`); if (n >= 6 || Math.hypot(X, Y - cy) > raza * .97) { F.push([X, Y]); return } const k = n < 2 ? 3 : 2; for (let i = 0; i < k; i++) ram(X, Y, u + (i - (k - 1) / 2) * (.62 + al() * .3) + (al() - .5) * .25, l * (.7 + al() * .14), n + 1) }
  const tr = inalt - raza * 1.78; for (const [u, q] of [[-1.05, .97], [-.45, 1], [.08, 1], [.55, .99], [1.12, .95]]) ram(0, -tr * q, u, raza * .42, 1)
  let C = ''; const N = 22; for (let i = 0; i <= N; i++) { const t = i / N * 6.2832, q = raza * (i % N ? .93 + al() * .12 : 1), X = Math.cos(t) * q, Y = cy + Math.sin(t) * q; C += i ? `A${r1(raza * .17)} ${r1(raza * .17)} 0 0 1 ${r1(X)} ${r1(Y)}` : `M${r1(X)} ${r1(Y)}` }
  const fr = F.filter((_, i) => i % 2 === 0).map(([x, y]) => `M${r1(x)} ${r1(y)}q${r1(3 + al() * 3)} ${r1(-4 - al() * 3)} ${r1(7 + al() * 3)} ${r1(-al() * 3)}`).join('')
  return `<path d="${C}Z" fill="#eaf3e6" fill-opacity=".75" stroke="#7fae78" stroke-width="${s}"/><path d="M-7 0C-4-6-4.500-30-1.200 ${r1(-tr)}M7 0C4-6 4.500-30 1.200 ${r1(-tr)}" fill="none" stroke-width="${s * 1.3}"/>` + R.map((q, i) => q.length ? `<path d="${q.join('')}" fill="none" stroke-width="${r1(s * (i === 1 ? 1.8 : i === 2 ? 1.2 : .7) * 100) / 100}"/>` : '').join('') + `<path d="${fr}" fill="none" stroke="#7fae78" stroke-width="${s * .8}"/>`
}
