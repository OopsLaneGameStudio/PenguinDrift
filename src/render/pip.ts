import { type C, ink, white, gold, red, oval, box, poly, line, star, grad, transform } from './paint.ts'
export const colors = [red, '#29afdb', '#fa8248', '#9b66e9', '#f25392', '#23c492', '#ffbc27', '#53eac4']
export function fish(g: C, x: number, y: number, k = 1, t = 0) {
  transform(g, x, y, k, -0.22 + 0.14 * Math.sin(t * 3))
  poly(g, [-7, 0, -19, -9, -17, 0, -19, 9], gold, '#994529', 2.8)
  oval(g, 1, 0, 13, 9, grad(g, -8, 16, '#fff578', gold, '#ff922a'), '#994529', 2.8)
  line(g, [-3, -5, -5, -2, -4, 2], white, 2.6)
  oval(g, 7, -1, 1.9, 2.2, ink)
  g.restore()
}
export type Mood = 'idle' | 'aim' | 'slide' | 'hug' | 'oops'
export function pip(
  g: C,
  x: number,
  y: number,
  k = 1,
  t = 0,
  suit = 0,
  mood: Mood = 'idle',
  look = 0,
  buddy = false,
) {
  const fur = ['#9b6657', '#217b98', '#b24638', '#72508f', '#b94e87', '#14766a', '#85652e', '#414492'][
      suit
    ],
    color = colors[suit],
    wave = Math.sin(t * 5 + suit),
    hug = mood === 'hug',
    fly = mood === 'slide',
    aim = mood === 'aim',
    oops = mood === 'oops'
  transform(
    g,
    x,
    y,
    k,
    fly ? look * 0.36 : aim ? look * 0.15 : hug ? 0.13 * wave : oops ? -0.16 : 0.04 * wave,
  )
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.scale(aim ? 1.09 : 1, aim ? 0.83 : fly ? 0.94 : 1 + Math.sin(t * 3) * 0.025)
  const tail = fly ? 17 : 0
  if (!buddy) {
    poly(
      g,
      [
        -11,
        6,
        -24,
        5 + wave,
        -37 - tail,
        -2 + wave * 3,
        -35 - tail,
        5 + wave * 2,
        -41 - tail,
        11 + wave * 3,
        -25,
        15,
        -8,
        13,
      ],
      color,
      ink,
      2.6,
    )
    line(g, [-28 - tail, 2 + wave * 2, -32 - tail, 10 + wave * 2], white, 3)
  }
  for (const i of [-1, 1]) {
    transform(g, i * 19, 6)
    g.scale(i, 1)
    g.rotate(
      hug
        ? -0.95 + wave * 0.42
        : fly
          ? -0.82 + wave * 0.27
          : buddy
            ? -0.55 + wave * 0.3
            : aim
              ? 0.55
              : 0.35 + wave * 0.17,
    )
    oval(g, 4, 4, 6, 13, '#234366', ink, 2.6, -0.55)
    g.restore()
    oval(g, i * 11, fly ? 14 : 19, 9, 5.6, '#ffac2e', ink, 2.6, i * (fly ? 0.7 : 0.2))
  }
  oval(g, 0, 1, 20, 22, buddy ? fur : '#294467', ink, 3)
  oval(g, 0, 9, 14.7, 12, white)
  if (!buddy) {
    box(g, -21, 4, 42, 10, 5, color, ink, 2.7)
    line(g, [-12, 11, -4, 11, 8, 11], '#fff7', 2.5)
    if (suit === 7) for (let i = -1; i < 2; i++) star(g, 11 * i, 10, 4, white)
  }
  if (!buddy && suit === 0) poly(g, [-8, -26, -9, -34, -2, -30, 5, -35, 7, -25], ink, ink, 2)
  oval(g, 0, -10, 23, 19.7, buddy ? fur : '#203859', ink, 2.9)
  oval(g, 0, -7, 19, 13.2, white)
  for (const i of [-1, 1]) oval(g, i * 8, -12, 10, 10.3, white)
  for (const i of [-1, 1]) {
    const dx = i * 9 + look * 2
    oval(g, i * 14, -5, 4.1, 2.35, '#ffaca2')
    if (hug || t % 4 > 3.87 || (aim && suit % 3 === 1))
      line(g, [dx - 3, -10, dx, -12.5, dx + 3, -10], ink, 2.5)
    else if (oops) line(g, [dx - 3 * i, -13, dx + i, -10, dx - 3 * i, -7], ink, 2.3)
    else {
      oval(g, dx, -11, aim ? 3.6 : 3.25, fly ? 4.9 : 4.15, ink)
      oval(g, dx - 0.6, -12.5, 1, 1, white)
    }
  }
  if (hug || oops) oval(g, 0, -3, 4, 4, red, ink, 2)
  poly(g, [-5, -7, 0, -10, 5, -7, 0, -3], '#ffb429', ink, 1.8)
  if ((buddy && suit === 0) || suit === 2 || suit === 5) {
    const hat = buddy && suit === 0 ? '#ff8170' : color
    oval(g, -1, -26, 19, 10, hat, ink, 2.7)
    for (let i = -1; i < 2; i++) line(g, [i * 7, -34, i * 10, -25], '#fff6', 2)
    box(g, -22, -27, 44, 8, 4, hat, ink, 2.6)
    oval(g, -4, -37, 6.4, 6.4, white, ink, 2)
    if (suit === 5) star(g, 11, -24, 5, gold)
  } else if (suit === 1) {
    poly(g, [-18, -23, -23, -36, 1, -31, 20, -36, 17, -23], white, ink, 2.5)
    box(g, -19, -27, 38, 7, 3, color, ink)
    star(g, 0, -26, 6, gold, ink, 5)
  } else if (suit === 3) {
    for (const i of [-1, 1]) oval(g, i * 21, -13, 6, 10, color, ink)
    line(g, [-20, -20, -13, -29, 0, -32, 13, -29, 20, -20], color, 4)
  } else if (suit === 4) {
    for (let i = 0; i < 5; i++)
      oval(g, 15 + Math.cos(i * 1.257) * 6, -24 + Math.sin(i * 1.257) * 6, 5, 5, color, ink, 1.2)
    oval(g, 15, -24, 4, 4, gold)
  } else if (suit === 6) {
    poly(g, [-16, -23, -19, -36, -8, -30, 0, -41, 9, -30, 19, -36, 15, -23], gold, ink, 2.8)
    star(g, 0, -29, 5, red)
  } else if (suit === 7) {
    oval(g, 0, -35, 19, 4, '', color, 4)
    star(g, 13, -35, 8, white)
  }
  g.restore()
}
