import { xy } from '../physics/ice.ts'
import type { Course, Patch, Rock } from '../physics/ice.ts'

export type Copy = [string, string]
export const islands: Copy[] = [
  ['First Snow', '初雪港'],
  ['Blue Narrows', '蓝冰峡'],
  ['Kite Bay', '风筝湾'],
  ['Seal Cove', '海豹滩'],
  ['Glass Lake', '薄冰湖'],
  ['Lantern Caves', '灯影洞'],
  ['Shooting Stars', '流星岛'],
  ['Northern Lights', '极光归港'],
]
type Setup = Partial<
  Pick<Course, 'walls' | 'patches' | 'gates' | 'bells' | 'portal' | 'rocks' | 'radius' | 'start'>
>
const courses: Course[] = []
function put(en: string, zh: string, x: number, y: number, skill: Course['skill'], setup: Setup = {}) {
  const island = Math.floor(courses.length / 11),
    num = (courses.length % 11) + 1
  courses.push({
    island,
    num,
    id: 'ice-' + (island + 1) + '-' + num,
    secret: num === 11,
    title: [en, zh],
    start: xy(210, 435),
    goal: xy(x, y),
    radius: num === 11 ? 39 : island === 0 ? 56 : 47,
    skill,
    walls: [],
    rocks: [],
    gates: [],
    patches: [],
    bells: [],
    ...setup,
  })
}
const rock = (x: number, y: number, r = 26): Rock => ({ x, y, r })
const line = (x: number, y: number, u: number, v: number) => ({ a: xy(x, y), b: xy(u, v) })
const gate = (x: number, y: number, w = 120) => line(x - w / 2, y, x + w / 2, y)
const snow = (x: number, y: number, w: number, h: number): Patch => ({ x, y, w, h, kind: 'snow' })
const wind = (x: number, y: number, w: number, h: number, force: number): Patch => ({
  x,
  y,
  w,
  h,
  kind: 'wind',
  force,
})
const water = (x: number, y: number, w: number, h: number): Patch => ({ x, y, w, h, kind: 'water' })
const thin = (x: number, y: number, w: number, h: number): Patch => ({ x, y, w, h, kind: 'thin' })
const seal = (x: number, y: number, r = 30, travel = 0): Rock => ({ x, y, r, seal: true, travel })
const portal = (
  x: number,
  y: number,
  u: number,
  v: number,
  turn = 0,
): [ReturnType<typeof xy>, ReturnType<typeof xy>, number] => [xy(x, y), xy(u, v), turn]

// First Snow
put('First Hug', '第一次拥抱', 210, 108, 'bull', { radius: 68 })
put('Easy Does It', '轻轻来', 175, 230, 'soft', { radius: 64, patches: [snow(210, 64, 330, 46)] })
put('Bank Buddies', '借墙转弯', 160, 105, 'right', { rocks: [rock(174, 264, 49)], radius: 70 })
put('Two Ways Home', '回家的两条路', 210, 102, 'right', { radius: 69, rocks: [rock(210, 269, 38)] })
put('Just Squeeze', '穿旗而过', 126, 103, 'bull', { gates: [gate(168, 242, 125)] })
put('Snow Socks', '雪袜子', 257, 89, 'snow', { patches: [snow(229, 263, 186, 75)] })
put('Skip the Drift', '绕开积雪', 276, 94, 'dry', { radius: 70, patches: [snow(239, 262, 218, 96)] })
put('The Long Way', '兜兜转转', 116, 114, 'twice', {
  radius: 66,
  rocks: [rock(171, 300), rock(272, 176, 19)],
})
put('Fish or Fame', '鱼与荣誉', 201, 86, 'right', {
  radius: 70,
  rocks: [rock(246, 230, 33), rock(166, 292, 24)],
})
put('Welcome Aboard', '欢迎登船', 252, 103, 'bank', {
  gates: [gate(331, 219, 130)],
  patches: [snow(285, 155, 140, 38)],
})
put('Backspin', '回旋航线', 118, 131, 'twice', { gates: [gate(92, 312, 142)], rocks: [rock(191, 226, 40)] })

// Blue Narrows
put('Blue Ramp', '蓝色斜坡', 323, 131, 'bank', { walls: [line(58, 136, 222, 240)] })
put('Round the Buoy', '浮标弧线', 190, 100, 'bank', { rocks: [rock(203, 238, 42), rock(88, 170, 26)] })
put('Ice Wings', '冰翼', 92, 105, 'bank', { walls: [line(52, 281, 127, 225), line(350, 306, 286, 190)] })
put('Back Door', '后门', 303, 151, 'twice', { walls: [line(205, 228, 352, 228)] })
put('Pinball', '碰碰冰', 142, 91, 'bank', { rocks: [rock(98, 311), rock(237, 228), rock(328, 348)] })
put('V for Victory', '胜利峡谷', 205, 104, 'bull', {
  walls: [line(77, 137, 194, 249), line(228, 249, 343, 137)],
})
put('Under the Arch', '拱桥', 318, 110, 'bank', {
  gates: [gate(316, 214)],
  walls: [line(95, 260, 244, 332)],
})
put('Narrow Escape', '擦肩而过', 104, 210, 'twice', {
  rocks: [rock(203, 218, 31), rock(321, 265, 44)],
  walls: [line(70, 315, 141, 315)],
})
put('Icy Echo', '冰谷回声', 273, 93, 'twice', {
  walls: [line(70, 207, 209, 333)],
  patches: [snow(201, 145, 122, 51)],
})
put('The Blue Band', '蓝冰乐队', 152, 93, 'bank', {
  gates: [gate(302, 266, 140)],
  rocks: [rock(99, 258, 31)],
  walls: [line(155, 292, 207, 199)],
})
put('Pinball Pro', '弹射高手', 96, 117, 'twice', {
  rocks: [rock(197, 143), rock(138, 326), rock(312, 206), rock(240, 280)],
})

// Kite Bay
put('A Little Help', '微风相助', 274, 95, 'wind', { patches: [wind(210, 279, 246, 112, 460)] })
put('Left Turn', '左转弯', 109, 86, 'bull', { patches: [wind(210, 275, 360, 87, -690)] })
put('Kite Tail', '风筝尾巴', 319, 172, 'wind', {
  patches: [wind(211, 330, 222, 74, 960)],
  rocks: [rock(263, 248, 23)],
})
put('Trade Winds', '信风', 127, 106, 'wind', {
  patches: [wind(260, 332, 224, 64, 780), wind(170, 210, 227, 62, -800)],
})
put('Sideways', '横着飞', 302, 121, 'bank', { patches: [wind(213, 296, 372, 128, -880)] })
put('Snow Flurry', '飞雪', 186, 95, 'wind', {
  patches: [wind(106, 270, 157, 116, 630), snow(270, 260, 146, 80)],
})
put('Thread the Wind', '穿风而过', 256, 109, 'wind', {
  patches: [wind(173, 311, 210, 80, 650)],
  gates: [gate(214, 194)],
})
put('Windmill', '风车', 180, 98, 'bank', {
  walls: [line(115, 219, 285, 242)],
  patches: [wind(312, 350, 163, 57, -720)],
})
put('Cross Breeze', '横风', 90, 123, 'wind', {
  rocks: [rock(172, 251, 38)],
  patches: [wind(235, 338, 346, 64, 980)],
})
put('Flying Fish', '飞鱼风筝', 270, 91, 'wind', {
  patches: [wind(137, 290, 231, 119, 760)],
  gates: [gate(219, 190, 152)],
  rocks: [rock(326, 259)],
})
put('Two Kites', '双鱼风筝', 125, 126, 'bank', {
  patches: [wind(202, 317, 326, 85, -770), wind(201, 201, 318, 79, 550)],
  gates: [gate(84, 257, 131)],
})

// Seal Cove
put('Belly Bump', '肚皮弹弹', 290, 105, 'seal', { rocks: [seal(190, 268, 51)] })
put('Twins', '双胞胎', 181, 91, 'seal', { rocks: [seal(91, 272), seal(333, 272)] })
put('Peekaboo', '躲猫猫', 209, 109, 'bull', { rocks: [seal(210, 244, 33, 58)] })
put('In a Spin', '转圈圈', 115, 121, 'seal', {
  rocks: [seal(276, 216, 41, 39)],
  walls: [line(37, 231, 145, 321)],
})
put('Beach Ball', '沙滩球', 291, 130, 'seal', { rocks: [seal(326, 298, 32, 35), rock(87, 251, 32)] })
put('Nose to Nose', '鼻尖相碰', 220, 154, 'bank', {
  rocks: [seal(109, 242, 24, 35), seal(310, 342, 29, -43)],
})
put('Slipstream', '滑入气流', 110, 100, 'seal', {
  rocks: [seal(258, 313, 32)],
  patches: [wind(194, 195, 221, 85, -490)],
})
put('Over Here', '来这里', 155, 107, 'seal', {
  rocks: [seal(105, 302, 36), seal(304, 186, 38)],
  gates: [gate(216, 238, 218)],
})
put('Seal Shuffle', '海豹舞步', 248, 91, 'twice', {
  rocks: [seal(290, 181, 22, 71), seal(136, 300, 40, 62)],
})
put('The Relay', '接力赛', 314, 102, 'seal', {
  rocks: [seal(82, 282, 32), seal(201, 157, 32), seal(312, 312, 32)],
  patches: [snow(196, 243, 146, 42)],
})
put('Encore', '加演', 197, 78, 'seal', {
  rocks: [seal(199, 328, 37, 64), seal(196, 190, 32, -48)],
  gates: [gate(300, 253, 180)],
})

// Glass Lake
put('One Way Ice', '单程薄冰', 142, 89, 'bull', { patches: [thin(182, 264, 198, 76)] })
put('Open Water', '小心落水', 215, 99, 'bank', { patches: [water(208, 236, 154, 89)] })
put('Stepping Stones', '碎冰小路', 308, 91, 'bull', {
  patches: [thin(142, 306, 240, 60), water(97, 190, 174, 74)],
})
put('On the Edge', '冰湖边缘', 112, 192, 'bank', {
  patches: [water(114, 292, 156, 74), thin(294, 210, 116, 174)],
})
put('Glass Bridge', '玻璃桥', 203, 99, 'bull', {
  patches: [water(64, 260, 128, 110), water(349, 260, 142, 110), thin(203, 260, 150, 110)],
  gates: [gate(203, 193, 142)],
})
put('Ripple', '冰下涟漪', 309, 149, 'seal', {
  patches: [thin(208, 252, 344, 70)],
  rocks: [seal(102, 141, 39)],
})
put('Diagonal', '斜穿湖心', 132, 117, 'bank', {
  patches: [thin(214, 350, 212, 55), water(240, 196, 193, 73)],
  walls: [line(65, 244, 113, 293)],
})
put('Mind the Gap', '留意缝隙', 265, 83, 'wind', {
  patches: [wind(133, 287, 218, 77, 654), water(299, 206, 148, 68), thin(125, 159, 135, 68)],
})
put('Long Detour', '长长的弯路', 191, 172, 'twice', {
  patches: [water(198, 282, 236, 50), thin(78, 192, 65, 127)],
})
put('Fish in Glass', '冰雕鱼', 108, 118, 'bank', {
  patches: [thin(205, 333, 260, 62), water(180, 226, 166, 79)],
  gates: [gate(296, 168, 207)],
})
put('Shattered', '冰花', 285, 98, 'twice', {
  patches: [water(128, 327, 136, 54), thin(262, 207, 225, 62)],
  rocks: [rock(111, 155, 38)],
})

// Lantern Caves
put('Through the Ice', '穿过冰洞', 307, 88, 'warp', { portal: portal(210, 307, 307, 210) })
put('East Exit', '向东出口', 322, 144, 'warp', { portal: portal(188, 312, 82, 151, 90) })
put('West Exit', '向西出口', 96, 148, 'warp', {
  portal: portal(215, 296, 333, 161, -90),
  rocks: [rock(123, 300, 34)],
})
put('Lantern Hook', '灯笼钩', 297, 274, 'warp', { portal: portal(147, 264, 245, 84, 180) })
put('Half Moon', '半月', 163, 95, 'warp', {
  portal: portal(312, 314, 78, 211, 0),
  patches: [water(195, 212, 97, 125)],
})
put('Ice Ribbon', '冰丝带', 134, 90, 'warp', {
  portal: portal(267, 308, 332, 217, -85),
  gates: [gate(227, 153, 190)],
})
put('Snow Tunnel', '雪隧道', 239, 86, 'warp', {
  portal: portal(199, 324, 112, 274, 40),
  patches: [snow(188, 183, 161, 64)],
})
put('Seal Express', '海豹快线', 100, 107, 'warp', {
  portal: portal(128, 319, 293, 268, -17),
  rocks: [seal(304, 141)],
})
put('Hidden Bend', '暗弯', 92, 143, 'bank', {
  portal: portal(272, 344, 294, 102, 125),
  walls: [line(133, 257, 297, 214)],
})
put('Light Parade', '灯火游行', 296, 112, 'warp', {
  portal: portal(154, 270, 68, 128, 101),
  gates: [line(201, 54, 201, 202)],
  patches: [thin(265, 271, 122, 85)],
})
put('Twilight', '暮色', 223, 95, 'warp', {
  portal: portal(315, 286, 89, 264, 7),
  rocks: [rock(250, 259)],
  patches: [wind(173, 188, 235, 65, 488)],
})

// Shooting Stars
put('Do Re', '叮咚', 210, 92, 'bull', { bells: [xy(212, 327), xy(209, 205)] })
put('Little Dipper', '小北斗', 85, 88, 'bull', { bells: [xy(173, 317), xy(126, 197)] })
put('Ring the Wall', '回声铃', 167, 102, 'bank', { bells: [xy(347, 329), xy(321, 202)] })
put('Offbeat', '切分音', 302, 118, 'bank', { bells: [xy(70, 335), xy(165, 191)] })
put('Three Notes', '三音阶', 274, 87, 'bull', { bells: [xy(231, 351), xy(243, 264), xy(260, 176)] })
put('Wind Chimes', '风铃', 310, 97, 'wind', {
  bells: [xy(191, 324), xy(231, 178)],
  patches: [wind(190, 257, 243, 90, 1190)],
})
put('Echo Chamber', '洞中回音', 131, 109, 'warp', {
  portal: portal(294, 287, 77, 274, -8),
  bells: [xy(253, 362), xy(104, 187)],
})
put('Frost Bells', '霜铃', 286, 117, 'bank', {
  bells: [xy(113, 360), xy(86, 245), xy(212, 160)],
  patches: [water(246, 266, 124, 70)],
})
put('Resonance', '共鸣', 113, 91, 'bank', {
  bells: [xy(333, 347), xy(360, 255), xy(227, 161)],
  rocks: [rock(192, 282, 26)],
})
put('Star Orchestra', '星光乐队', 197, 95, 'bank', {
  bells: [xy(113, 350), xy(46, 239), xy(148, 138)],
  gates: [gate(90, 186, 121)],
})
put('Meteor Shower', '流星雨', 290, 92, 'warp', {
  bells: [xy(152, 326), xy(159, 124), xy(237, 108)],
  portal: portal(107, 239, 79, 122, 117),
})

// Northern Lights
put('Snow Lantern', '雪灯', 137, 101, 'warp', {
  portal: portal(211, 290, 312, 237, -52),
  patches: [snow(221, 157, 130, 48)],
})
put('Northern Wind', '北风', 286, 116, 'bank', {
  patches: [wind(221, 294, 256, 85, 487), water(217, 179, 103, 69)],
  rocks: [rock(116, 112, 22)],
})
put('Blue Shadow', '蓝色影子', 214, 115, 'seal', {
  rocks: [seal(111, 289, 34, 30), rock(235, 256, 26)],
  patches: [thin(222, 194, 303, 56)],
})
put('Leap of Faith', '纵身一跃', 303, 115, 'warp', {
  portal: portal(130, 318, 218, 291, 52),
  gates: [gate(274, 210, 118)],
  patches: [water(307, 337, 130, 72)],
})
put('Ribbon Dance', '彩带舞', 165, 85, 'bank', {
  bells: [xy(303, 356), xy(363, 232)],
  patches: [thin(209, 278, 200, 80)],
})
put('Cold Snap', '寒潮', 117, 114, 'twice', {
  radius: 55,
  rocks: [seal(307, 264, 32)],
  patches: [water(153, 261, 125, 54)],
  walls: [line(193, 194, 215, 245)],
})
put('Night Train', '夜车', 289, 89, 'warp', {
  portal: portal(247, 326, 116, 187, 44),
  bells: [xy(215, 124)],
  patches: [thin(325, 226, 98, 190)],
})
put('Catch a Star', '追星', 240, 86, 'wind', {
  bells: [xy(160, 321), xy(179, 177)],
  patches: [wind(146, 269, 197, 83, 1150)],
  gates: [gate(221, 136, 143)],
})
put('Last Waltz', '最后的华尔兹', 165, 125, 'seal', {
  rocks: [seal(119, 285, 36), seal(308, 246, 30)],
  patches: [water(222, 202, 96, 48)],
  gates: [gate(187, 327, 300)],
})
put('Home at Last', '终于回家', 210, 108, 'warp', {
  portal: portal(314, 263, 99, 282, 0),
  bells: [xy(261, 356), xy(156, 192)],
  gates: [gate(180, 144, 132)],
  radius: 62,
})
put('Polar Crown', '极光之冠', 117, 99, 'warp', {
  portal: portal(122, 231, 318, 207, -40),
  bells: [xy(167, 340), xy(234, 165)],
  patches: [thin(245, 285, 179, 54)],
})
export { courses }
