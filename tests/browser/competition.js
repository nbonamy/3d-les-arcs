import assert from 'node:assert/strict'
import '../../src/setup.js'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { buildTour, decode } from '@nbonamy/3d-snow-sim/tour/course.js'
import { tour } from '../../src/tour/runs.js'
import { drive } from '../tour/controller.js'
import { localContext, shot, url } from './harness.js'

export async function competition(browser) {
  const local = await localContext(browser)
  const page = await local.context.newPage()
  const results = {}
  const settings = tour['cachette-race']
  const data = decode(gunzipSync(readFileSync(new URL('../../public/' + settings.terrain, import.meta.url))))
  try {
    await page.clock.install()
    for (const mode of ['race', 'freestyle', 'freeride']) {
      if (mode !== 'race') await page.clock.resume()
      await page.goto(url + '?basic')
      await page.waitForSelector('#start')
      if (await page.isVisible('#welcome-map')) await page.click('#welcome-map')
      await page.click('[data-run="' + mode + '"]')
      await shot(page, mode + '-map')
      await page.click('[data-ride="board"]')
      await page.click('#start')
      await page.waitForSelector('body[data-state="riding"]', { timeout: 90000 })
      await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 400))
      const state = await page.evaluate(() => ({ ...document.body.dataset }))
      assert.equal(state.run, mode)
      assert.equal(state.slope, 'cachette-race')
      await shot(page, mode + '-start')
      const course = buildTour(data, mode, settings)
      const keys = new Set()
      const sample = () => page.evaluate(() => window.readRace())
      let r = await sample()
      for (let i = 0; i < 1250 && !r.finished; i++) {
        assert.ok(!r.blocked, mode + ' stopped at ' + r.s)
        const input = drive({ ...r, course })
        // Airborne arrow keys spin the board. Set the line before the lip.
        const airborne = course.park && (r.air || settings.park.some(([s]) => Math.abs(r.s - s) < 4))
        const turn = airborne ? 0 : input.turn
        const { grab } = input
        for (const [key, active] of [['ArrowLeft', turn < 0], ['ArrowRight', turn > 0], ['g', grab]]) {
          if (active && !keys.has(key)) {
            await page.keyboard.down(key)
            keys.add(key)
          } else if (!active && keys.delete(key)) await page.keyboard.up(key)
        }
        await page.clock.fastForward(100)
        r = await sample()
        if (i === 240) await shot(page, mode + '-middle')
      }
      for (const key of keys) await page.keyboard.up(key)
      if (mode === 'race') assert.equal(r.hits, course.gates.length)
      if (mode === 'freestyle') assert.ok(r.landings === settings.park.length && r.points > 0, JSON.stringify(r))
      assert.equal(await page.getAttribute('body', 'data-state'), 'finished')
      await shot(page, mode + '-finish')
      results[mode] = await page.textContent('#result')
      console.log(mode, results[mode])
      local.check()
    }
    return results
  } catch (e) {
    await shot(page, 'competition-failure')
    console.error(local.errors)
    throw e
  } finally {
    await local.context.close()
  }
}
