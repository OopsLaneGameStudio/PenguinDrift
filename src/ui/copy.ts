import type { Course } from '../physics/ice.ts'
import type { Copy } from '../levels/courses.ts'
export const tricks: Record<Course['skill'], Copy> = {
  bull: ['Stop in the inner ring', '停在内圈'],
  bank: ['Bounce at least once', '反弹一次'],
  right: ['Bounce off the right wall', '撞到右侧冰壁'],
  twice: ['Bounce twice or more', '反弹至少两次'],
  dry: ['Avoid the powder', '避开白色积雪'],
  soft: ['Use 47% power or less', '力度不超过 47%'],
  seal: ['Bounce off a seal', '用海豹借力'],
  warp: ['Use the tunnel', '穿越冰洞'],
  wind: ['Ride the wind', '经过风带'],
  snow: ['Cross the powder', '滑过积雪'],
}
export const misses: Record<string, Copy> = {
  water: ['Brrr! Steer clear of open water.', '好冷！绕开深水。'],
  long: ['A little less power.', '滑过了，轻一点。'],
  locked: ['Light every flag and bell first.', '先点亮所有旗门和铃铛。'],
  side: ['So close! Adjust the angle.', '差一点！改一下角度。'],
  short: ['Pull a little farther.', '再拉远一点。'],
}
export const story: Copy[] = [
  ['One little sail. A whole sea to cross!', '一片小小的帆，装着整片海的梦。'],
  ['An echo answers Pip. A drummer joins the crew.', '冰峡传回鼓点，小鼓手也来登船了。'],
  ['A fish takes flight and leads us to the coast.', '小鱼飞上了天，领着大家去海滩。'],
  ['A round of applause from the seals!', '海豹们用肚皮拍出了一串掌声！'],
  ['A fish shines inside the frozen lake.', '冰湖深处，一条小鱼在发光。'],
  ['The lanterns know the way home.', '一盏接一盏的灯，照亮了回家的路。'],
  ['One last note and the sky wakes up.', '最后一个音符落下，夜空醒来了。'],
  ['Home at last. Eight friends saved you a spot.', '终于回家了。八位朋友一直给你留着位置。'],
  ['Every stamp becomes a note. The ice band plays for you!', '每一枚印章都是音符。冰上乐队，为你开演！'],
  ['240 stars woven into one aurora scarf.', '240 颗星星，织成一条极光围巾。'],
]
export const outfits: Copy[] = [
  ['Pip', '噗噗'],
  ['Captain', '小船长'],
  ['Kite chaser', '追风者'],
  ['DJ Ice', '冰上 DJ'],
  ['Blossom', '春日花'],
  ['Mint', '薄荷糖'],
  ['Royal', '冰雪王冠'],
  ['Aurora', '极光围巾'],
]
const intro: Copy[] = [
  ['Pull Pip back. Release to stop in the ring!', '按住噗噗向后拉，松手停在圈里！'],
  ['Just a tiny tug this time.', '这次轻轻一拉。'],
  ['Bounce off the striped wall!', '借右侧条纹冰壁反弹！'],
  ['Try either side of the iceberg.', '冰山左右两边都能走。'],
  ['Slide between the flags.', '从两面小旗之间滑过。'],
  ['Powder slows Pip down.', '白色积雪会让噗噗减速。'],
  ['Bank around the snow.', '借墙绕开积雪。'],
  ['Two bounces for a trick star!', '反弹两次，拿技巧星！'],
  ['Stars carry over between wins.', '不同次通关拿到的星星可以合并。'],
  ['Through the flags and onto the boat!', '穿过旗门，登船出海！'],
]
export function clue(c: Course): Copy {
  if (!c.island && !c.secret) return intro[c.num - 1]
  if (c.bells.length)
    return [
      'Ring the bells in order' + (c.gates.length ? ' and cross the flags!' : '!'),
      '按顺序敲铃' + (c.gates.length ? '，还要穿旗！' : '！'),
    ]
  if (c.gates.length) return ['Cross every flag line to open the ring.', '穿过所有旗门才能打开雪窝。']
  if (c.portal) return ['Enter IN. Fly out of OUT.', '从 IN 进入，从 OUT 飞出。']
  if (c.patches.some((p) => p.kind === 'thin'))
    return ['Thin ice breaks on your return.', '薄冰只能经过一次。']
  if (c.patches.some((p) => p.kind === 'water')) return ['Keep out of the dark water.', '别掉进深水区。']
  if (c.rocks.some((r) => r.seal)) return ['Seals give you an extra bounce.', '海豹肚皮会给你额外弹力。']
  if (c.patches.some((p) => p.kind === 'wind')) return ['Follow the wind arrows.', '留意风吹的方向。']
  return tricks[c.skill]
}
