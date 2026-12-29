import { writeFileSync } from 'node:fs'
import { chantel, frettes, arpette, montBlancToArpette, clairBlanc } from './routes.js'
import { launch, localContext, output, shot } from './browser/harness.js'
import { lap, fullCircuit } from './browser/lap.js'
import { activities, parks, stadium } from './browser/activities.js'
import { inventory } from './browser/inventory.js'
import { competition } from './browser/competition.js'
import { backup } from './browser/backup.js'
import { phone } from './browser/phone.js'
import { party } from './browser/party.js'

const browser = await launch()
const local = await localContext(browser)
const report = { chromium: browser.version(), laps: [] }
try {
  const page = await local.context.newPage()
  page.on('pageerror', e => console.error(e))
  await page.clock.install()
  for (const run of [
    { ride: 'skis', start: 'cachette', routes: [chantel, frettes], photos: true },
    { ride: 'board', start: 'carreley', routes: [arpette, chantel], basic: true, collect: true },
    { ride: 'skis', start: 'mont-blanc', routes: [montBlancToArpette, clairBlanc], pin: true },
  ]) {
    if (report.laps.length) await page.clock.resume()
    console.log('Starting', run.ride, run.start)
    report.laps.push(await lap(page, run))
    local.check()
  }
  await page.clock.resume()
  report.circuit = await fullCircuit(page)
  local.check()
  await page.clock.resume()
  report.activities = await activities(page)
  local.check()
  report.passport = await backup(browser, page)
  local.check()
  report.parks = await parks(page)
  local.check()
  await page.clock.resume()
  report.stadium = await stadium(page)
  local.check()
  report.inventory = await inventory(browser)
  report.phone = await phone(browser)
  report.party = await party(browser)
  report.competition = await competition(browser)
  report.mocks = local.mocks
  console.log(report.passport, report.phone)
  writeFileSync(output + '/result.json', JSON.stringify(report, null, 2) + '\n')
} catch (error) {
  console.error(local.errors)
  await shot(local.context.pages().at(-1), 'failure')
  throw error
} finally {
  await browser.close()
}
