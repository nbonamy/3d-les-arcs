import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'

export const url = 'http://127.0.0.1:4196/'
export const output = '.check/browser'
export const launch = () => chromium.launch({ args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] })

// An observer in the browser test only. Capture the local rider the first
// time the ski-day log is created, then immediately remove the observer.
// Read scalar telemetry, never write rider state or change the built game.
function observe() {
  const set = WeakMap.prototype.set
  WeakMap.prototype.set = function (r, value) {
    const result = set.call(this, r, value)
    if (r?.course?.id === 'cachette-race' && r.ride === 'board' && !r.course.network) {
      // The board track is bound to the time-trial rider on the first frame.
      WeakMap.prototype.set = set
      window.readRace = () => {
        const { s, x, speed, heading, turn, air, blocked, hits, landings, points, finished } = r
        return { s, x, speed, heading, turn, air, blocked, hits, landings, points, finished }
      }
    }
    if (value?.boardings === 0 && value.lifts instanceof Set && r?.course?.network) {
      WeakMap.prototype.set = set
      const $ = id => document.querySelector(id)
      window.readRider = () => {
        const { x, s, y, heading, speed, turn, time, leg, exit, line, label, travelled, air } = r
        return {
          x, s, y, heading, speed, turn, time, leg, exit, line, label, travelled, air,
          boards: value.boardings, ground: r.course.ground(x, s),
          name: $('#piste').hidden ? null : $('#piste span:last-child').textContent,
          colour: $('#piste span').dataset.colour,
          prompt: $('#board').hidden ? '' : $('#board span').textContent,
          sector: $('#run-caption').textContent.replace(/ · $/, ''),
          gates: $('#run-stat').textContent,
        }
      }
    }
    return result
  }
}

export async function localContext(browser, options = {}) {
  mkdirSync(output, { recursive: true })
  const errors = [], mocks = []
  const context = await browser.newContext({
    serviceWorkers: 'block', viewport: { width: 1100, height: 700 }, acceptDownloads: true, ...options,
  })
  context.setDefaultTimeout(15000)
  context.on('weberror', err => errors.push(err.error().stack))
  context.on('response', r => { if (!r.ok() && r.status() !== 304) errors.push(r.status() + ' ' + r.url()) })
  await context.routeWebSocket('**/*', socket => {
    mocks.push('socket')
    socket.close()
  })
  await context.route('**/*', route => {
    const req = route.request()
    const { pathname, origin } = new URL(req.url())
    if (origin !== new URL(url).origin) {
      errors.push('Off-site request ' + req.url())
      return route.abort()
    }
    if (pathname === '/api/analytics.js') {
      mocks.push(pathname)
      return route.fulfill({
        contentType: 'text/javascript',
        body: 'export function analytics(id) { window.testGameId = id; return null }',
      })
    }
    if (req.method() === 'HEAD') {
      // A static host has no relay. Leave out the local room header so
      // multiplayer uses the packaged, same-browser SharedWorker.
      mocks.push('HEAD ' + pathname)
      return route.fulfill({ status: 200, body: '' })
    }
    if (req.method() !== 'GET' || /^(\/api\/|\/scores|\/les-arcs-room)/.test(pathname)) {
      mocks.push(pathname)
      return route.fulfill({ json: { scores: [] } })
    }
    return route.continue()
  })
  await context.addInitScript(observe)
  return {
    context, errors, mocks,
    check() {
      assert.deepEqual(errors, [])
      assert.ok(mocks.includes('/api/analytics.js'))
    },
  }
}

export const snapshot = page => page.evaluate(() => window.readRider())
export const shot = (page, name) => page.screenshot({ path: output + '/' + name + '.png' })
export async function tick(page, ms = 100) {
  await page.clock.fastForward(ms)
  return snapshot(page)
}
export async function begin(page, ride) {
  const tap = await page.evaluate(() => matchMedia('(pointer:coarse)').matches)
  const press = selector => tap ? page.tap(selector) : page.click(selector)
  await press('#rides [data-ride="' + ride + '"]')
  await press('#start')
  await page.waitForSelector('body[data-state="riding"]', { timeout: 90000 })
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 400))
  const state = await page.evaluate(() => ({ ...document.body.dataset, id: window.testGameId }))
  assert.equal(state.id, 'les-arcs')
  assert.equal(state.run, 'explore')
  assert.equal(state.ride, ride)
  return state
}
