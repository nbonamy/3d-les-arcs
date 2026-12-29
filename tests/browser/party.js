import assert from 'node:assert/strict'
import { localContext, shot, url } from './harness.js'
import { station } from '../routes.js'

// The harness mocks the relay probe and refuses sockets. A static copy
// can still play between two tabs through its bundled SharedWorker.
export async function party(browser) {
  const local = await localContext(browser, { viewport: { width: 920, height: 630 } })
  const host = await local.context.newPage()
  const guest = await local.context.newPage()
  const both = fn => Promise.all([host, guest].map(fn))
  const state = value => both(p => p.waitForSelector('body[data-state="' + value + '"]', { timeout: 60000 }))
  const partner = (page, name) => page.waitForFunction(value =>
    document.querySelector('#duel-mark').textContent === value, name)
  try {
    await both(async page => {
      await page.goto(url + '?basic')
      await page.waitForSelector('#slopes[open]')
      if (await page.isVisible('#welcome-map')) await page.click('#welcome-map')
      await page.click('#multiplayer')
    })
    await host.click('#create-game')
    await host.waitForSelector('body[data-room=host]')
    assert.ok(await host.isDisabled('#start'))
    await guest.fill('#invite-code', await host.textContent('#room-code'))
    await guest.click('#join-game button')
    await guest.waitForSelector('body[data-room=guest]')
    await host.waitForSelector('#start:enabled')
    assert.ok(await guest.isDisabled('#start-search'))
    await host.fill('#start-search', 'Funiculaire')
    await host.click('#start-results [data-start="funiculaire"]')
    await guest.waitForFunction(() => document.querySelector('#selected-start b').textContent === 'Funiculaire')
    await host.click('#start')
    await state('riding')
    await host.locator('#board').filter({ hasText: 'Funiculaire downhill' }).click()
    await host.locator('#board').filter({ hasText: 'Funiculaire uphill' }).waitFor()
    await partner(guest, 'Off piste')
    await host.click('#board')
    await partner(guest, 'Bois de Saule')

    // Visit the final lift in the list. The partner HUD must follow
    // the guest while the host stays at Arc 1600.
    const lift = station('tapis-premiere-glisse')
    assert.equal(lift.number, 52)
    await guest.keyboard.press('l')
    await guest.click('#map-teleport')
    await guest.click('#show-lifts')
    await guest.click('[data-lift="' + lift.id + '"]')
    await partner(host, lift.exit.sign[1])
    await shot(host, 'partner')
    await guest.keyboard.press('Escape')
    await state('paused')
    assert.ok(await guest.isDisabled('#go'))
    await host.click('#slope')
    await state('welcome')
    await guest.click('#leave-lobby')
    await host.waitForSelector('body[data-room=host] #start:disabled')
    await host.click('#leave-lobby')
    await both(p => p.waitForSelector('body:not([data-room]) #multiplayer'))
    assert.equal(local.mocks.filter(request => request === 'HEAD /').length, 2)
    assert.ok(!local.mocks.includes('socket'))
    local.check()
    console.log('Shared local room, funicular both ways, partner at', lift.exit.sign[1])
    return { start: 'Funiculaire', partner: lift.exit.sign[1], lift: lift.number }
  } catch (error) {
    await shot(host, 'party-host')
    await shot(guest, 'party-guest')
    console.error(local.errors)
    throw error
  } finally {
    await local.context.close()
  }
}
