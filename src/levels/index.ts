import { routes } from './routes.ts'
import { courses } from './courses.ts'
import { xy, shot } from '../physics/ice.ts'
import type { Course } from '../physics/ice.ts'
export { islands } from './courses.ts'
const branches: Record<string, number[]> = { 'ice-1-4': [-50, 61, 88, 333], 'ice-1-9': [-39, 67, 99, 298] }
export const levels: Course[] = courses.map((c) => {
  const [, , x, y] = branches[c.id] || routes[c.id]
  return { ...c, fish: xy(x, y) }
})
export const guide = (c: Course, easy = false) => {
  const r = routes[c.id],
    i = easy ? 4 : 0
  return shot(r[i], r[i + 1])
}
export const number = (c: Course) => (c.secret ? '✦' : String(10 * c.island + c.num).padStart(2, '0'))
export function fishGuide(c: Course) {
  const b = branches[c.id]
  return b ? shot(b[0], b[1]) : guide(c)
}
export const content = 1
