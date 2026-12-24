// How a building is painted, from its family, its data and its id: wall
// and trim colours, the kind of surface, the window rhythm the facade
// shader draws (the same lit rooms as the rest of the city), cornice,
// parapet, setbacks and what stands on the roof. Rules only: nothing here
// knows any one building.
import {WALKUP,PREWAR,SETBACK,MODERN,SUPERTALL,LOFT,CIVIC,HOUSING,SMALL} from './classify.js'
import {skin} from './facade/curtain.js'

// Window types of the facade shader: atlas row, bay width, storey height,
// aperture across and up, and the wall's surface kind.
export const openings = {
  home:   [0,2.87,3.21,.49,.614,'brick'],
  mill:   [1,4.38,4.02,.71,.615,'brick'],
  deco:   [2,2.83,3.65,.57,.673,'stone'],
  glass:  [3,2.33,3.94,.954,.853,'zinc'],
  office: [4,4.36,3.89,.91,.588,'stone'],
  suite:  [5,3.62,3.38,.672,.663,'sand']
}

// Walls by family, in the city's own deeply saturated dusk palette: every
// colour is pushed away from its grey, so brick, terracotta and slate stay
// chromatic in shade and after dark. The stone
// and buff of the prewar, setback and civic blocks lean to the old city's
// own terracotta, ochre and salmon (the blocks of world/blocks and the parade
// district of world/uptown/plan.js) rather than grey. A few pale creams,
// taupes and a lavender stay: in shade and at night they read violet, where
// a buff would read grey.
const walls = {
  [WALKUP]: [0xa6443a,0xb94d4b,0x9e4054,0x8b473e,0xbe6447,0x975643,0xd2a27f,0xe37853,0x7e506c,0xc8874f,
    0x7b3635,0xdbb37d,0x5e5974,0xa67a4f,0xca603f,0x8b5c70,0xd5a256,0x4c5a6b],
  [PREWAR]: [0xc58253,0xcf8d66,0xb58661,0xf0a863,0xc47c58,0xa68071,0xe37853,0xd6996b,0xa55438,0xd59553,
    0xeed6ad,0xd6915b,0x956852,0xc1a26c,0xdf9154,0xd0653a,0x89574c,0xca944d,0xb26749],
  [SETBACK]: [0xd88250,0xc58253,0xca944d,0xb85c4b,0xe0823d,0xb87c55,0xbd7746,0xe8d3aa,0x94778d,0xcb6a4d,0xc47148],
  // The old city's exchange district (world/uptown/plan.js).
  [MODERN]: [0x3a677e,0x867fa1,0xa06a66,0x46556f,0xb4877f,0x437a87,0x5a7590,0xafa5a1],
  [SUPERTALL]: [0x437a87,0x5a7590,0x867fa1,0x3a677e],
  [LOFT]: [0xa6443a,0x7e4154,0xa55438,0xb87c55,0x927475,0xc57344,0x6e4f66,0xaf926e,0xd0a66f,0x826a57,0xdab388,0x64494e],
  [CIVIC]: [0xdf9154,0xd88250,0xca944d,0x945e6a,0xb85c4b,0xd59553,0xd0653a,0xbf7656],
  [HOUSING]: [0xa94956,0xa6443a,0xb94d4b,0xb87c55,0x9e4054,0xbe9f81,0x7e6873,0xcf865b],
  [SMALL]: [0x907275,0x7a5267,0x987272]
}
// Common brick for the lot-line walls: the walk-ups' own reds.
const commons = [0xa6443a,0xb94d4b,0x9e4054,0x8b473e,0x7b3635,0xca603f]
const roofs = [0x645060,0x585573,0x746174,0x59546a,0x795367,0x635d7a]
// Transmitted colour and silvering for curtain walls.
const coats = [[1.36,.917,.979,.087],[.67,1.229,1.364,.139],[.665,1.363,1.071,.082],[.819,.878,1.191,-.096],
  [1.371,1.084,.755,.117],[.697,1.139,1.217,-.096],[1.24,.858,1.283,.067]]

// The glass coat, moved off the blue and green coats two times in three
// onto the rose and amber ones.
const warmCoat = (c,id) => {
  const k = Math.floor(c*coats.length)
  return k === 0 || k === 4 || k === 6 || (id >>> 9)%3 === 0 ? coats[k] : coats[(id >>> 11)%2 ? 0 : 4]
}

export const dye = (color,gain=1) => [
  Math.min(1,(color >> 16)*gain/255),
  Math.min(1,((color >> 8) & 255)*gain/255),
  Math.min(1,(color & 255)*gain/255)
]

// A small deterministic generator from a 32-bit seed.
export function random(seed) {
  let s = seed | 0
  return () => {
    s = (s+0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15),s | 1)
    t ^= t+Math.imul(t ^ (t >>> 7),t | 61)
    return ((t ^ (t >>> 14)) >>> 0)/4294967296
  }
}

// b: {id,height,floors,year,family,cls,area,real}; band: index of the island
// band (0 the Financial District ... 7 the far north). height is as built
// (scale.js), real the data's own height (height when not given): what a
// building is (a house or an apartment house, a setback tower, a spire) is
// read from its real height, so the island's mix of kinds stays the city's
// however tall it is built; what it is built of, from the built one.
export function style(b,band=4) {
  const rnd = random(b.id)
  const real = b.real ?? b.height
  const f = b.family, year = b.year
  let type = 'home'
  if (f === LOFT) type = year && year < 1935 ? 'mill' : rnd() < .5 ? 'mill' : 'office'
  else if (f === SETBACK) type = 'deco'
  else if (f === MODERN) {
    type = year && year < 1982 ? (rnd() < .6 ? 'office' : 'glass') : rnd() < .8 ? 'glass' : 'office'
    // As in the old city, glass is the exception: of the towers that
    // would be glass, most apartment towers are brick and sand and many
    // offices stone and metal panel.
    const use = (b.cls || ' ')[0], roll = (b.id >>> 7)%10
    if (type === 'glass') {
      if (use === 'D' || use === 'R' || use === 'C' || use === 'H') type = roll < 4 ? 'office' : roll < 6 ? 'suite' : type
      else if (roll < 4) type = 'office'
    }
  }
  else if (f === SUPERTALL) type = 'glass'
  else if (f === CIVIC) type = rnd() < .6 ? 'suite' : 'deco'
  else if (f === PREWAR) {
    // The tax class tells hotels and offices from apartment houses.
    const use = (b.cls || ' ')[0], pick = rnd()
    type = use === 'H' ? 'deco' : use === 'O' ? (real > 31 || pick < .3 ? 'deco' : 'mill') :
      real > 31 ? (pick < .5 ? 'suite' : 'deco') : pick < .75 ? 'home' : 'suite'
  }
  else if (f === HOUSING) type = 'home'
  const [atlas,pitch,storey,xFill,yFill,kind] = openings[type]
  // Modern apartment towers in the walk-ups' and housing's own brick.
  // The sheds and kiosks are built up to the walk-ups' height as the island
  // is (scale.js lifts its lowest most): one built over 12 m is drawn as a
  // walk-up, in its brick with its windows, not as a blank painted block.
  const grown = f === SMALL && b.height > 12
  const list = f === MODERN && type === 'suite' ? walls[HOUSING] : grown ? walls[WALKUP] : walls[f]
  // Neighbourhood leans: warmer brick downtown and in the Village, paler
  // stone along the park and in Midtown.
  let pick = Math.floor(rnd()*list.length)
  if ((band === 2 || band === 1) && f === PREWAR && rnd() < .5) pick = Math.floor(rnd()*3)+7
  const color = list[pick]
  const shade = .84+.3*rnd()
  // Storeys from the data when it is plausible, else from the window type.
  let floor = b.floors > 1 ? b.height/b.floors : storey
  if (!(floor > 2.6 && floor < 6)) floor = storey*(.94+.12*rnd())
  // The data's storeys are spread over the built height, so a storey over
  // 4.6 m is a lift, not a lofty floor: the type's own storey is kept
  // (its jitter from the id, leaving the rest of the building's draws).
  else if (floor >= 4.6) floor = storey*(.94+.12*random(b.id ^ 0x5eed)())
  const glassy = type === 'glass' || type === 'office'
  // Fronts in another material than the window type's own: limestone and
  // brownstone among the brick houses, brick among the stone hotels.
  const cut = rnd()
  const face = f === SMALL ? (grown ? 'brick' : 'paint') : type === 'home' && f === PREWAR && cut < .3 ? 'stone' :
    type === 'home' && cut < .12 ? 'sand' : type === 'suite' && cut < .4 ? 'brick' :
    type === 'deco' && cut < .3 ? 'brick' : kind
  // Curtain walls in a dozen skins (facade/curtain.js).
  const sk = skin(type,b.id)
  // Lot-line walls are common brick, whatever the front is made of: the
  // house's own brick, or a builder's red, brown or soot-dark one.
  const brick = face === 'brick' ? dye(color,shade) : dye(commons[b.id%commons.length],shade)
  const st = {
    type,atlas:sk?.atlas ?? atlas,floor,skin:sk,party:f === SMALL && !grown ? null : {color:brick,kind:'brick'},windows:f !== SMALL || grown,
    pitch:pitch*(.9+.2*rnd()),
    xFill:Math.min(.956,xFill*(1+.04*(rnd()-.5))),
    yFill:yFill*(1+.05*(rnd()-.5)),
    kind:face,wall:sk?.spandrel != null ? dye(sk.spandrel) : dye(color,shade),
    trim:dye(glassy ? 0x8c9298 : color,glassy ? 1 : 1.14),
    roof:dye(roofs[b.id%6]),roofKind:glassy && rnd() < .4 ? 'zinc' : 'tar',
    coat:glassy ? warmCoat(rnd(),b.id) : [1,1,1,0],
    key:[b.id%17,b.id%31],seed:b.id%2371,
    cornice:(f === PREWAR || f === SETBACK || f === CIVIC || (f === WALKUP || grown) && b.height > 9 || f === LOFT && year && year < 1930) && rnd() < .92,
    parapet:!glassy && (f !== SMALL || grown),
    penthouse:(f === MODERN || f === SUPERTALL || f === HOUSING) && b.area > 300,
    setback:(f === SETBACK && real > 85 || f === SUPERTALL || f === MODERN && real > 170 && rnd() < .35),
    spire:(f === SETBACK && real > 160 && rnd() < .6) || f === SUPERTALL && rnd() < .5,
    // How much taller it is built than it stands (for the facades' choices).
    lift:real > 0 ? Math.max(1,b.height/real) : 1,
    rnd
  }
  if (sk) Object.assign(st,{pitch:sk.pitch,xFill:sk.xFill,yFill:sk.yFill})
  return st
}
