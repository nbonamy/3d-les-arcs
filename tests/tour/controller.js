// Look less than one second ahead. Aim through successive gates or ease over
// the offset kickers. Only left, right, neutral and grab reach the simulator.
export function drive(r) {
  const c = r.course
  const next = r.s + .64 * r.speed
  let aim = c.centre(next)
  if (c.gates.length) {
    const a = c.gates.findLast(g => g.s <= next) ?? { s: 0, x: 0 }
    const b = c.gates.find(g => g.s > next) ?? { s: c.finish, x: 0 }
    const t = Math.min(1, (next - a.s) / (b.s - a.s))
    aim = a.x + (b.x - a.x) * (.5 - .5 * Math.cos(Math.PI * t))
  }
  if (c.park) {
    for (const j of c.jumps) if (!j.roller) aim += j.x * Math.max(0, 1 - Math.abs(next - j.s) / 90)
  }
  const p = c.world(r.x, r.s)
  const q = c.world(aim, next)
  const yaw = Math.atan2(q.e - p.e, q.n - p.n) - p.bearing - r.heading
  const correction = yaw * 3.1 - .3 * r.turn
  return {
    turn: Math.abs(correction) > .3 ? Math.sign(correction) : 0,
    grab: c.park && r.air > .14 && r.air < .66,
  }
}
