import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { localContext, output, shot, url } from './harness.js'
import { graph } from '../../tools/mountain.js'
import { saved } from './lap.js'

export async function backup(browser, page) {
  const sectors = Object.keys(graph.catalog.sectors).sort()
  await page.keyboard.press('b')
  await page.locator('#passport[open]').waitFor()
  for (const id of ['postcards', 'tour', 'grand-tour', 'deux-arcs', 'rides']) {
    assert.equal(await page.locator('[data-badge="' + id + '"]').getAttribute('class'), 'earned')
  }
  await page.locator('[data-badge="deux-arcs"]').scrollIntoViewIfNeeded()
  await shot(page, 'earned')
  await page.click('#passport [data-page="photos"]')
  await page.locator('#photo-grid button').first().waitFor()
  assert.equal(await page.locator('#photo-grid button').count(), sectors.length)
  await shot(page, 'album')
  await page.clock.resume()
  await page.goto(url + 'passport/')
  await page.locator('#export:enabled').waitFor()
  assert.equal(await page.textContent('#count'), String(sectors.length))
  const download = page.waitForEvent('download')
  await page.click('#export')
  const file = await download
  assert.match(file.suggestedFilename(), /^les-arcs-passport-.*\.json$/)
  const path = output + '/passport.json'
  await file.saveAs(path)
  const data = JSON.parse(await readFile(path, 'utf8'))
  assert.equal(data.format, 'les-arcs-passport-and-photos/v1')
  assert.deepEqual(data.photos.map(p => p.sector).sort(), sectors)
  const clean = await localContext(browser)
  try {
    const next = await clean.context.newPage()
    await next.goto(url + 'passport/')
    await next.locator('#import:enabled').waitFor()
    assert.equal(await saved(next), null)
    // A foreign game ID cannot import into this browser.
    await next.setInputFiles('#file', {
      name: 'other.json', mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ ...data, format: 'other-passport-and-photos/v1' })),
    })
    await next.locator('#error:not(:empty)').waitFor()
    assert.match(await next.textContent('#error'), /Les Arcs/)
    assert.equal(await saved(next), null)
    await next.setInputFiles('#file', path)
    await next.locator('#review:not([hidden])').waitFor()
    assert.equal(await next.locator('#grid input:checked').count(), sectors.length)
    assert.match(await next.textContent('#badges'), /Deux Arcs/)
    await shot(next, 'import')
    await next.click('#apply')
    await next.locator('#status').filter({ hasText: 'Passport saved' }).waitFor()
    assert.equal(await next.textContent('#count'), String(sectors.length))
    const restored = await saved(next)
    assert.deepEqual(restored, JSON.parse(data.raw))
    assert.deepEqual(clean.errors, [])
    assert.deepEqual(clean.mocks, [])
    return { format: data.format, photos: data.photos.map(p => [p.sector, p.piste]), earned: await next.textContent('#earned') }
  } finally {
    await clean.context.close()
  }
}
