export const restaurant = {
  id: 'peisey-vallandry/restaurant',
  owner: 'peisey-vallandry', name: 'Aux Enfants Terribles', type: 'restaurant',
  model: 'enfants', at: [-1839, -2166], front: 343, clearance: 15,
  exit: 'peisey-vallandry/foret-2-608c29-46',
  approaches: ['peisey-vallandry/premiere-glisse-3c3fda-4', 'peisey-vallandry/foret-2-608c29-44'],
  dishes: [
    'Soupe du jour', 'Tartiflette', 'Omelette au Beaufort',
    'Côte de bœuf', 'Tarte aux framboises', 'Chocolat chaud',
  ],
  links: [],
}

// Seat at the eastern picnic table, facing the Ponturin valley. Match the
// foundation under the chalet, including the uphill side of the terrace.
export function tableView(course, camera) {
  const { at: [e, n], front } = restaurant
  const a = (180 - front) * Math.PI / 180
  const x = (u, v) => e + u * Math.cos(a) + v * Math.sin(a)
  const y = (u, v) => n + u * Math.sin(a) - v * Math.cos(a)
  const corners = [-10, 10].flatMap(u => [-7.55, 2.85].map(v => course.ground(x(u, v), y(u, v))))
  const floor = Math.max(course.ground(e, n), ...corners) + .18
  camera.position.set(x(-6.4, 4.43), floor + 1.33, -y(-6.4, 4.43))
  camera.rotation.set(-.31, a + Math.PI, 0, 'YXZ')
}
