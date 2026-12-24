// Facing materials of the high-rise quarter: [wall type, body, accent].
// Limestone and terracotta for the older stepped towers, coloured curtain
// wall for the newer ones, brick for whatever was left standing between.
// Bodies and accents are pushed well away from grey: the quarter reads
// saturated, terracotta, teal and violet rather than washed stone.
export const stone = {
  ivory:    ['deco', 0xe1c198, 0x2e8287],
  honey:    ['deco', 0xdf9d56, 0x3f7291],
  rosewood: ['deco', 0xba5f52, 0xf2b154],
  graphite: ['deco', 0x545577, 0xf8b13e],
  verdite:  ['deco', 0x428480, 0xfdbf61],
  clay:     ['deco', 0xd87541, 0x3f848d],
  mauve:    ['deco', 0x936185, 0xf8bb6b],
  slate:    ['deco', 0x374d78, 0xeaa042]
}
export const curtain = {
  lagoon:   ['glass', 0x198491, 0x9ddbc5],
  cobalt:   ['glass', 0x23509c, 0xc6bfdf],
  orchid:   ['glass', 0x8156a3, 0xf3bca4],
  ember:    ['glass', 0xab5950, 0xfec387],
  mist:     ['glass', 0x7ea6b1, 0xd4e2ca],
  night:    ['glass', 0x263a6b, 0xe9a562],
  moss:     ['glass', 0x407f67, 0xe1d58e],
  smoke:    ['glass', 0x6b6488, 0xefb497]
}
export const frame = {
  bronze:   ['office', 0x714c50, 0xe99749],
  pewter:   ['office', 0x7d84a0, 0xe8a86c],
  oxide:    ['office', 0xa4533f, 0xedb77c],
  harbor:   ['office', 0x3b6285, 0xd5b489],
  olive:    ['office', 0x607a59, 0xdec07c],
  plum:     ['office', 0x624271, 0xf2a561]
}
export const suite = {
  linen:    ['suite', 0xe1a473, 0x3f5779],
  coral:    ['suite', 0xe1785e, 0x366474],
  lilac:    ['suite', 0xa27694, 0xe48656],
  sage:     ['suite', 0x8a9d73, 0x874554]
}
export const arcade = {
  garnet:   ['arc', 0xba4349, 0xe7a168],
  marble:   ['arc', 0xd5a986, 0x8a4657],
  teal:     ['arc', 0x437e86, 0xf3b162]
}
export const brick = {
  claret:   ['home', 0x993748, 0x5b8692],
  umber:    ['home', 0xa15132, 0xdc8050],
  cherry:   ['home', 0xd85442, 0x336882],
  sand:     ['home', 0xd19766, 0x9b4b52],
  raisin:   ['home', 0x6e405e, 0xcc774b],
  iron:     ['mill', 0x745261, 0xc8944d],
  cinnabar: ['mill', 0xcd4f3e, 0x6d475a],
  ochre:    ['mill', 0xcc7c45, 0x2b6983],
  wheat:    ['stack', 0xd58c56, 0x763c59],
  maple:    ['stack', 0xc26749, 0x327583],
  dusk:     ['stack', 0x83506b, 0x985156]
}
export const tall = [stone, curtain, frame]
export const low = [...Object.values(brick), ...Object.values(suite), ...Object.values(arcade)]
export const pick = (set, random) => {
  const list = Array.isArray(set) ? set : Object.values(set)
  return list[Math.floor(random()*list.length) % list.length]
}
