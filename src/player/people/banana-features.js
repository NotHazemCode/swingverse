// Peely's face, inked the same way as Rook's (see ../features.js): big
// round eyes under raised brows, an open grin with its tongue out and
// pink cheeks, all painted on the banana's front in anatomical space
// (millimetres, eyes near y=1618). Below the portrait, the clothes and
// limbs the banana body (banana.js) is dressed with: a white shirt and
// red tie, a gold belt, yellow arms in white gloves and yellow legs in
// dark shoes. `dress` is handed the body's own surface so the shirt and
// belt hug the peel instead of guessing at it.
import {V, PI, TAU, abs, max, min, mix, smooth, sin, cos, ribbon,
  CLOTH, INK, METAL, LEATHER} from '../atelier.js'

export const portrait=/* glsl */`
float lineAA(float dist,float radius,float aa){
  return ss(radius+aa,radius-aa,abs(dist))*sat(radius/aa*1.4);
}
float spot(vec2 p,vec2 centre,vec2 size){
  return ss(1.,.18,length((p-centre)/size));
}
float flick(vec2 p,vec2 a,vec2 b,float w,float aa){
  vec2 ab=b-a;
  float u=sat(dot(p-a,ab)/dot(ab,ab));
  return lineAA(length(p-a-ab*u),w*(1.-.85*u),aa);
}
vec3 portrait(vec3 c,vec2 p,float lamp,float sky){
  float x=abs(p.x), y=p.y, s=sign(p.x);
  float expression=.65*look.w+.12*sin(time*.83)-.51*ss(1.56,3.1,motion.w);
  float smile=recognition.y;
  vec2 a=vec2(x,y);
  float aa=clamp(.45*max(fwidth(p.x),fwidth(p.y)),.075,5.);
  float light=sat(lamp*1.15+.12*sky+(1.-paint)*.7);
  vec3 ink=vec3(.10,.05,.02);
  vec3 pink=vec3(.99,.42,.52);

  // A soft blush high on each cheek, brighter when she is recognised.
  c=mix(c,pink,.5*spot(a,vec2(66.,1574.),vec2(30.,20.)));
  c=mix(c,pink,.35*smile*spot(a,vec2(58.,1586.),vec2(20.,12.)));
  c+=vec3(.10,.07,.01)*spot(a,vec2(40.,1668.),vec2(52.,26.))*light;

  // Raised, cheerful brows: thick arcs well above the eyes.
  if(y>1636.&&y<1712.){
    float q=sat((x-6.)/58.);
    float arch=4.*q*(1.-q);
    float by=y-1674.-13.*arch-4.*expression+2.*look.z;
    float brow=lineAA(by,4.6-1.4*q,aa)*ss(4.-aa,4.+aa,x)*ss(66.+aa,62.,x);
    c=mix(c,ink,brow*.92);
  }

  // Big round eyes. The blink squashes the whole eye to a crescent;
  // the gaze wanders inside it on the look uniform, as Rook's does.
  if(y>1568.&&y<1684.&&x<84.){
    float blink=look.z;
    vec2 r=p-vec2(s*34.+look.x*8.,1618.+look.y*6.);
    vec2 squashed=vec2(r.x,r.y/max(.10,1.-blink));
    float d=length(squashed/vec2(24.,30.));
    vec3 white=mix(vec3(.92,.90,.84),vec3(1.,.99,.96),light);
    float irisD=length(r-vec2(look.x*3.,look.y*2.));
    vec3 iris=mix(vec3(.42,.20,.05),vec3(.16,.07,.02),ss(6.,13.,irisD));
    vec3 eyeball=mix(white,iris,ss(13.5+aa,13.5-aa,irisD));
    eyeball=mix(eyeball,ink,ss(6.6+aa,6.6-aa,irisD));
    eyeball+=vec3(1.,.97,.9)*lineAA(length(r-vec2(4.5,6.)),3.4,aa);
    eyeball+=vec3(1.,.97,.9)*.8*lineAA(length(r-vec2(-5.,-4.)),1.7,aa);
    c=mix(c,eyeball,ss(1.02,.96,d));
    c=mix(c,ink,.9*ss(.10,.015,abs(d-1.))*ss(.0,.25,1.-blink));
    // Two short lashes flicking off the outer top corner.
    c=mix(c,ink,.85*flick(a,vec2(52.,1638.),vec2(63.,1649.),2.2,aa));
    c=mix(c,ink,.7*flick(a,vec2(56.,1628.),vec2(68.,1634.),1.8,aa));
  }

  // A tiny nose: one small arc between and below the eyes.
  c=mix(c,ink,.55*lineAA(length(p-vec2(0.,1596.))-7.,1.5,aa)*ss(1598.,1592.,y));

  // The open grin: dark mouth, white teeth along the top, tongue out
  // over the lower lip. It widens with a smile and with speed.
  float grin=34.+7.*smile+4.*max(0.,expression);
  vec2 m=vec2(p.x/grin,(y-1546.)/27.);
  float mouth=length(m);
  float inside=ss(1.03,.97,mouth);
  vec3 throat=mix(vec3(.30,.04,.05),vec3(.45,.08,.08),light);
  c=mix(c,throat,inside);
  c=mix(c,vec3(1.,.98,.94),inside*ss(1558.,1564.,y)*ss(1.6,.4,abs(p.x)/grin));
  float tongue=length(vec2(p.x/19.,(y-1530.)/13.));
  c=mix(c,vec3(.98,.38,.48),inside*ss(1.05,.9,tongue));
  c=mix(c,vec3(.75,.16,.28),inside*ss(1.05,.9,tongue)*lineAA(p.x,1.3,aa)*ss(1542.,1534.,y));
  c=mix(c,ink,.9*ss(.09,.015,abs(mouth-1.)));
  c=mix(c,ink,.6*flick(a,vec2(grin-2.,1552.),vec2(grin+9.,1559.+5.*smile),2.,aa));
  return c;
}
`

const yellow = 0xffc914, deepYellow = 0xf2a007
const shirtWhite = 0xf7f4ec, shirtShade = 0xd9d5c9, shirtLine = 0xb9c4d6
const tieRed = 0xc81e2e, tieDark = 0x8f1220
const gold = 0xffc21c, goldDark = 0xd98a06
const gloveWhite = 0xfbfaf6
const shoeDark = 0x23202e, shoeSole = 0x14121c, shoeToe = 0x3a3648

// A tube along a limb: the joints subdivided so the cord bends where the
// limb does, its width and skinning following the same stations.
function limb(table, joints, bones, widths, colour) {
  const points = [], skins = [], girth = []
  for (let k = 0; k < joints.length-1; k++) {
    const steps = 4
    for (let i = k ? 1 : 0; i <= steps; i++) {
      const t = i/steps
      points.push(joints[k].clone().lerp(joints[k+1],t))
      skins.push(ribbon(bones[k],bones[k+1],smooth(.15,.85,t)))
      girth.push(mix(widths[k],widths[k+1],t))
    }
  }
  table.cord(points,girth,(p,v,j) => skins[j],colour,CLOTH,{n:14,flat:.92})
  return points.at(-1)
}

function arm(table, side) {
  const suffix = side > 0 ? '_l' : '_r'
  const shoulder = table.joint('upperarm'+suffix)
  const elbow = table.joint('lowerarm'+suffix)
  const wrist = table.joint('hand'+suffix)
  const beyond = wrist.clone().sub(elbow).normalize()
  const gloveAt = wrist.clone().addScaledVector(beyond,56)
  limb(table,[shoulder,elbow,wrist],['upperarm'+suffix,'lowerarm'+suffix,'hand'+suffix],
    [47,40,34],yellow)
  // The white glove: a cuff at the wrist, a round mitten and a thumb.
  const cuff = []
  const across = V(0,0,1), up = beyond.clone().cross(across).normalize()
  const side2 = up.clone().cross(beyond).normalize()
  for (let i = 0; i <= 16; i++) {
    const a = i/16*TAU
    cuff.push(wrist.clone().addScaledVector(beyond,14)
      .addScaledVector(side2,cos(a)*40).addScaledVector(up,sin(a)*40))
  }
  table.cord(cuff,13,'hand'+suffix,gloveWhite,CLOTH,{n:8})
  table.ellipsoid(gloveAt,[50,62,40],'hand'+suffix,gloveWhite,CLOTH,{n:20,m:14})
  const thumb = gloveAt.clone().add(V(-side*34,-16,30))
  table.ellipsoid(thumb,[25,40,25],'hand'+suffix,gloveWhite,CLOTH,{n:14,m:10})
  // Two stitched lines across the back of the glove.
  for (const dx of [-16,14]) {
    const line = [-34,-12,12,34].map(dy =>
      gloveAt.clone().add(V(dx,dy,40-.012*dy*dy)))
    table.cord(line,2.2,'hand'+suffix,0xcfc9ba,INK,{n:5,flat:.5})
  }
}

function leg(table, side) {
  const suffix = side > 0 ? '_l' : '_r'
  const hip = table.joint('upperleg'+suffix)
  const knee = table.joint('lowerleg'+suffix)
  const ankle = table.joint('foot'+suffix)
  limb(table,[hip,knee,ankle],['upperleg'+suffix,'lowerleg'+suffix,'foot'+suffix],
    [62,48,38],yellow)
  // The dark shoe: a long rounded body over the foot, a flat sole and a
  // paler toe cap. The ankle sits 96mm above the floor (shoes.js).
  const foot = 'foot'+suffix
  table.ellipsoid(V(ankle.x,52,ankle.z+48),[64,54,152],foot,shoeDark,LEATHER,{n:22,m:14})
  table.ellipsoid(V(ankle.x,16,ankle.z+50),[68,20,158],foot,shoeSole,LEATHER,{n:22,m:10})
  table.ellipsoid(V(ankle.x,58,ankle.z+168),[52,40,52],foot,shoeToe,LEATHER,{n:18,m:12})
  table.ellipsoid(V(ankle.x,96,ankle.z+6),[46,30,58],foot,gloveWhite,CLOTH,{n:16,m:10})
}

// The shirt, tie and belt wrapped on the peel's own surface, then the
// arms and legs. Everything is cut in the NONE part (cut.js), so an
// outfit change never repaints Peely.
export function dress(table, peel) {
  const {put, panel} = table
  const {surface, weights, frontZ} = peel

  // The white shirt: a shell over the belly, its top edge dipping into
  // a V at the front, faint pinstripes running down it.
  panel(64,26,(u,v) => {
    const a = u*TAU
    const front = smooth(.45,1,cos(a))*(1-abs(sin(a)))
    const y = mix(1006,1418-138*front,v)
    const stripe = .5+.5*sin(a*36)
    const col = v < .045 ? shirtShade : stripe > .86 ? shirtLine : shirtWhite
    return put(surface(a,y,8),weights(y),col,CLOTH,[u,v])
  },{closed:true})
  // Collar wings along the V, edged in ink.
  for (const side of [-1,1]) {
    panel(1,14,(u,v) => {
      const x = side*mix(92,10,v)+(u-.5)*26
      const y = mix(1408,1282,v)
      return put(V(x,y,frontZ(x,y,20)),weights(y),shirtWhite,CLOTH,[u,v])
    })
    panel(1,14,(u,v) => {
      const x = side*mix(104,20,v)+(u-.5)*5
      const y = mix(1408,1282,v)
      return put(V(x,y,frontZ(x,y,19)),weights(y),0x2a2438,INK,[u,v])
    })
  }
  // The tie: a knot at the throat and a striped blade down the shirt,
  // pointed where it meets the belt.
  panel(6,22,(u,v) => {
    const y = mix(1396,1046,v)
    const half = (16+15*sin(PI*min(1,v*1.12)))*(1-.92*smooth(.9,1,v))
    const x = (2*u-1)*half
    const band = Math.floor((y+x*1.6)/46)%2 === 0
    return put(V(x,y,frontZ(x,y,19+5*(1-(2*u-1)**2))),weights(y),
      band ? tieRed : tieDark,CLOTH,[u,v])
  })
  table.ellipsoid(V(0,1408,frontZ(0,1408,20)),[27,31,17],weights(1408),tieRed,CLOTH,{n:16,m:12})

  // The gold belt under the shirt, with a broad buckle at the front.
  panel(64,6,(u,v) => {
    const a = u*TAU, y = mix(950,1010,v)
    const col = v < .16 || v > .84 ? goldDark : gold
    return put(surface(a,y,11),weights(y),col,METAL,[u,v])
  },{closed:true})
  table.ellipsoid(V(0,980,frontZ(0,980,16)),[54,35,19],weights(980),gold,METAL,{n:20,m:12})
  table.ellipsoid(V(0,980,frontZ(0,980,30)),[35,21,11],weights(980),goldDark,METAL,{n:18,m:10})

  for (const side of [-1,1]) { arm(table,side); leg(table,side) }
}

export {yellow, deepYellow}
