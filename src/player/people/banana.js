// Peely: a banana where Rook was. One tapered, gently curved body does
// for torso and head together — ridged peel with stripes and brown
// spots, a brown stem and a green leaf on top, peel flaps hanging below
// the belt, and a round sticker on the chest. The face is painted on
// the peel's front (banana-features.js, which also dresses the body);
// the limbs are the rig's own, so every swing, dance and climb the
// motor already knows moves the banana unchanged. `body` replaces the
// whole figure in cut.js: no scan, no jacket, no hair.
import {V, PI, TAU, abs, max, min, mix, smooth, sat, signed, rng, sin, cos,
  CLOTH, FACE, INK} from '../atelier.js'
import {portrait, dress} from './banana-features.js'

const skin = 0xffc914
const peelLight = 0xffe14d, peelDeep = 0xf59e06, peelGreen = 0xb7c93a
const spotBrown = 0x8a5a18, stemBrown = 0x6e4517, stemDark = 0x4c2d0e
const leafGreen = 0x3fae2a, leafDeep = 0x247a18, leafPale = 0x7ed957
const blend = (a, b, t) => [16,8,0].reduce((c,k) => c | Math.round(mix(a>>k&255,b>>k&255,t))<<k, 0)

// The peel's profile, bottom tip to top: height, half-width, half-depth
// and where the centre sits front-to-back. The centre wandering is the
// banana's curve: belly forward, crown leaning back under the stem.
const profile = [
  [640,24,22,28],[700,92,78,18],[800,140,114,4],[920,170,134,-8],
  [1050,190,150,-16],[1180,184,146,-14],[1300,174,138,-8],[1420,164,130,0],
  [1520,158,126,6],[1620,150,120,8],[1700,120,98,2],[1760,72,60,-8],
  [1802,24,20,-16],
]
function section(y) {
  let k = 1
  while (k < profile.length-1 && y > profile[k][0]) k++
  const [y0,...a] = profile[k-1], [y1,...b] = profile[k]
  const t = smooth(y0,y1,y)
  return a.map((v,i) => mix(v,b[i],t))
}
// A point on the peel at azimuth `a` (0 at the front) and height `y`,
// pushed `out` millimetres clear of it. Five soft ridges run its length.
function surface(a, y, out = 0) {
  const [rx,rz,cz] = section(y)
  const ridge = 1+.038*cos(5*a+.5)+.012*cos(10*a+1)
  return V(signed(sin(a),.92)*(rx+out)*ridge, y,
    cz+signed(cos(a),.92)*(rz+out)*ridge)
}
// The peel's front at a given x, for the face patch, tie and sticker.
function frontZ(x, y, out = 0) {
  const [rx,rz,cz] = section(y)
  const t = min(1,abs(x)/max(1,rx))
  return cz+rz*Math.sqrt(max(0,1-t*t))+out
}
// Skinning by height alone, the way the jacket's bodySkin does it: the
// banana is one piece, so it bends where the spine and neck bend.
function weights(y) {
  const pair = (a,b,t) => [a,1-t,b,t]
  if (y < 1000) return pair('hip','spine_02',smooth(880,1000,y))
  if (y < 1240) return pair('spine_02','spine_03',smooth(1120,1240,y))
  if (y < 1460) return pair('spine_03','neck',smooth(1340,1460,y))
  if (y < 1560) return pair('neck','head',smooth(1460,1560,y))
  return 'head'
}

// Brown spots scattered over the peel, kept off the face and the shirt.
const random = rng(90210)
const spots = []
while (spots.length < 30) {
  const a = (random()-.5)*TAU, y = 700+random()*1060
  if (y > 990 && y < 1440) continue              // under the shirt
  if (y > 1470 && abs(a) < 1.15) continue        // on the face
  spots.push([a,y,14+random()*30])
}
function peelColour(a, y) {
  const ridge = .5+.5*cos(5*a+.5)
  let col = blend(peelDeep,peelLight,.35+.55*ridge)
  col = blend(col,skin,.45*smooth(.9,.2,abs(a)))            // paler front
  col = blend(col,peelGreen,.55*smooth(1740,1802,y))        // green crown
  col = blend(col,peelGreen,.4*smooth(760,640,y))           // green tip
  col = blend(col,peelDeep,.5*smooth(.82,1,.5+.5*sin(a*15))) // stripes
  const [rx] = section(y)
  for (const [sa,sy,r] of spots) {
    let da = a-sa
    if (da > PI) da -= TAU; if (da < -PI) da += TAU
    const d = Math.hypot(da*rx,y-sy)
    if (d < r) col = blend(col,spotBrown,.75*smooth(r,r*.35,d))
  }
  return col
}

// The same sculpting contract as Tam's face(), for any path that still
// cuts Peely from the scan: widen the skull, dome the eye sockets.
function face(p, n, w) {
  const {x,y,z} = p
  const skull = smooth(1500,1555,y)
  p.x *= mix(.98,1.12,smooth(1512,1605,y))
  p.y += .08*(y-1512)*skull
  const nape = -44-31*smooth(1510,1635,y)
  p.z = (z < nape ? mix(nape,z,smooth(1545,1600,y)) : z)*(1+.05*skull)
  const ex = abs(x)-34, ey = y-1618
  const eye = smooth(34,16,abs(ey))*smooth(34,18,abs(ex))*smooth(74,92,z)
  const dome = 104.4-.18*ex-.016*ex*ex-.025*ey*ey
  p.z = mix(p.z,dome*1.063,eye)
  n.lerp(V(Math.sign(x)*(.18+.032*ex),.043*ey,1).normalize(),eye).normalize()
  if (eye > .3) { w.length = 0; w.push('head',1) }
  const throat = smooth(1506,1488,y)
  p.z = mix(p.z,min(p.z,10+.2*(p.z-10)),throat)
  p.x *= 1-.2*throat
}
const shade = p => peelColour(Math.atan2(p.x,max(1,p.z)),p.y)

// The stem and leaf, where the hair would be: a bent brown stalk out of
// the crown and one broad green leaf arcing off it, vein and all.
function hair(table) {
  const {put, panel, cord, ellipsoid} = table
  cord([V(0,1778,-14),V(4,1842,-26),V(20,1892,-44),V(46,1922,-62)],
    [31,26,20,13],'head',stemBrown,CLOTH,{n:12,flat:.9})
  ellipsoid(V(48,1924,-63),[17,13,17],'head',stemDark,CLOTH,{n:12,m:8})
  const spine = t => V(14+318*t,1866+118*sin(PI*t*.78)-96*t*t,-34-72*t)
  panel(10,22,(u,v) => {
    const c = spine(v), across = 2*u-1
    const width = 86*Math.pow(sin(PI*sat(v*1.04)),.7)
    const p = c.add(V(-.22*across*width,-30*across*across*sin(PI*v),across*width))
    const col = blend(leafDeep,leafPale,.25+.6*v-.35*abs(across))
    return put(p,'head',col,CLOTH,[u,v])
  })
  cord(Array.from({length:13},(_,i) => spine(i/12).add(V(0,3,0))),
    3.4,'head',leafDeep,INK,{n:5,flat:.5})
}

// Peel flaps hanging below the belt, curling away from the legs.
function peelFlaps(table) {
  const {put, panel} = table
  for (let k = 0; k < 6; k++) {
    const a0 = k*TAU/6+.26
    panel(8,14,(u,v) => {
      const a = a0+(u-.5)*.8*(1-.58*v)
      const y = mix(972,688,v)
      const p = surface(a,max(706,y),9+102*Math.pow(v,1.6))
      p.y = y-26*sin(PI*v)
      const col = blend(0xfff3b0,skin,.25+.65*v-.3*abs(2*u-1))
      return put(p,weights(940),col,CLOTH,[u,v])
    })
  }
}

// The round produce sticker on the chest: red ring, white ring, green
// heart, sitting proud of the peel above the shirt's V.
function sticker(table) {
  const {put, panel} = table
  const centre = V(88,1458,frontZ(88,1458,5))
  const normal = V(.55,.08,1).normalize()
  const across = V(1,0,-.55).normalize()
  const up = normal.clone().cross(across).normalize()
  const disc = (radius,lift,col) => panel(28,4,(u,v) => {
    const a = u*TAU, r = v*radius
    const p = centre.clone().addScaledVector(normal,lift)
      .addScaledVector(across,cos(a)*r).addScaledVector(up,sin(a)*r)
    return put(p,weights(1458),col,CLOTH,[u,v],undefined,normal)
  },{closed:true})
  disc(45,0,0xe8322a)
  disc(35,2,0xfbfaf6)
  disc(25,4,0x2e9e3f)
  disc(11,6,0xffe14d)
}

// The whole banana, cut in place of the scanned figure (cut.js). The
// face patch carries FACE paint and anatomical marks so the portrait
// shader inks it exactly as it inks a person's face.
function body(table) {
  const {put, panel} = table
  panel(72,64,(u,v) => {
    const a = (u-.5)*TAU, y = mix(640,1802,v)
    return put(surface(a,y),weights(y),peelColour(a,y),CLOTH,[u,v])
  },{closed:true})
  panel(28,24,(u,v) => {
    const x = mix(-104,104,u), y = mix(1496,1704,v)
    return put(V(x,y,frontZ(x,y,3)),'head',blend(skin,peelLight,.5),
      FACE,[u,v],[x,y])
  })
  peelFlaps(table)
  sticker(table)
  hair(table)
  dress(table,{surface,weights,frontZ})
}

export const look = {face, hair, skin, shade, portrait, height:1, banana:true, body}
