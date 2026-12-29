import assert from 'node:assert/strict'
import { course, graph } from '../../tools/mountain.js'
import { begin, localContext, shot, tick, url } from './harness.js'
import { saved } from './lap.js'

// Use a separate Passport. A map jump to every listed departure must give
// the correct piste label without awarding any lift or piste stamps.
export async function inventory(browser) {
  const local = await localContext(browser)
  const page = await local.context.newPage()
  try {
    await page.clock.install()
    await page.goto(url + '?basic')
    await page.click('#welcome-map')
    await begin(page, 'skis')
    const result = {}
    for (const kind of ['lift', 'piste']) {
      const items = course.travel[kind + 's']
      for (const [i, item] of items.entries()) {
        await page.keyboard.press('l')
        await tick(page)
        await page.click('#map-teleport')
        await page.click('#show-' + kind + 's')
        const rows = page.locator('#lift-list button')
        if (!i) assert.equal(await rows.count(), items.length)
        const button = page.locator('#lift-list [data-' + kind + '="' + item.id + '"]')
        assert.equal(await button.count(), 1, item.id)
        assert.ok((await button.textContent()).includes(item.name), item.id)
        await button.click()
        const r = await tick(page, 34)
        const edge = course.travel.destination(item.teleport).edge
        assert.equal(r.boards, 0)
        assert.equal(r.exit, edge.id, item.id)
        assert.ok(Math.hypot(r.x - item.from.point[0], r.s - item.from.point[1]) < 1, item.id)
        assert.equal(r.name, edge.sign?.[1] ?? null, item.id)
        if (kind === 'piste') {
          assert.equal(r.name, graph.pistes[item.id].name, item.id)
          assert.equal(r.colour, item.colour, item.id)
        }
        if (['arc-2000/tc-cabriolet', 'villaroger/tc-villaroger', 'peisey-vallandry/tc-vallandry',
          'arc-1600/funiculaire', 'arc-1800/tetras'].includes(item.id)) await shot(page, item.id.split('/')[1])
      }
      result[kind + 's'] = items.length
      console.log('Map departures', kind, items.length)
      local.check()
    }
    await tick(page, 300)
    const book = await saved(page)
    assert.deepEqual(book?.lifts ?? [], [])
    assert.deepEqual(book?.pistes ?? [], [])
    return result
  } catch (error) {
    await shot(page, 'inventory-failure')
    console.error(local.errors)
    throw error
  } finally {
    await local.context.close()
  }
}
