// Two people in two browsers go through a whole call: number, consent, voice, screen, stop.   node test.mjs [address of a copy that's online]
import { fileURLToPath } from 'node:url'; import http from 'node:http'; import { readFileSync, mkdirSync } from 'node:fs'; import assert from 'node:assert'
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright-core')  // npm i playwright-core; uses the Edge that comes with Windows
const here = new URL('.', import.meta.url), srv = http.createServer((q, r) => { const f = q.url === '/' ? 'index.html' : q.url.slice(1); try { r.setHeader('content-type', f.endsWith('js') ? 'text/javascript' : 'text/html'); r.end(readFileSync(new URL(f, here))) } catch { r.statusCode = 404; r.end() } }).listen(0)
const url = process.argv[2] || `http://localhost:${srv.address().port}/`; mkdirSync(new URL('shots', here), { recursive: true })
const b = await chromium.launch({ channel: 'msedge', args: ['--disable-gpu', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--auto-select-desktop-capture-source=Entire screen'] })
const open = async (w, h) => { const c = await b.newContext({ viewport: { width: w, height: h }, permissions: ['microphone', 'camera'] }), p = await c.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message)); await p.goto(url); return p }
const shot = (p, n) => p.screenshot({ path: fileURLToPath(new URL(`shots/${n}.png`, here)) }), see = (p, t) => p.getByText(t, { exact: false }).first().waitFor({ timeout: 20000 })
try {
  const old = await open(1280, 800), help = await open(1280, 800)
  await shot(old, '1-start'); await old.getByText('I need help').click(); await old.locator('#number').waitFor({ timeout: 20000 }); await shot(old, '2-number')
  const code = (await old.locator('#number').innerText()).trim(); assert.match(code, /^\d{3} \d{3}$/)
  await help.getByText('I want to help somebody').click(); await help.fill('#name', '<b>Sam</b>'); await help.fill('#code', '000000'); await help.getByText('Connect', { exact: true }).click(); await see(help, "isn't waiting"); console.log('ok   a wrong number is refused')
  await help.fill('#name', 'Sam'); await help.fill('#code', code); await shot(help, '3-helper'); await help.getByText('Connect', { exact: true }).click()
  await see(old, 'Sam wants to help you'); await see(help, 'Waiting for them'); await shot(old, '4-consent'); console.log('ok   nobody gets in without a Yes')
  const third = await open(900, 700); await third.getByText('I want to help somebody').click(); await third.fill('#name', 'Mallory'); await third.fill('#code', code); await third.getByText('Connect', { exact: true }).click(); await third.waitForTimeout(4000)
  assert(await old.getByText('Sam wants to help you').isVisible()); console.log('ok   a second caller is turned away'); await third.close()
  await old.getByText('Yes, let Sam in').click(); await see(help, "You're connected"); await shot(old, '5-show')
  for (const [p, w] of [[old, 'old person'], [help, 'helper']]) { await p.waitForFunction(() => { const s = document.getElementById('voice').srcObject; return s && s.getAudioTracks().some(t => t.readyState === 'live') }, null, { timeout: 20000 }); console.log('ok   voice arrives at the', w) }
  await old.getByText('Show my screen').click(); await help.waitForFunction(() => { const v = document.getElementById('picture'); return v && v.videoWidth > 100 && v.currentTime > .5 }, null, { timeout: 25000 })
  console.log('ok   the helper sees the screen,', await help.evaluate(() => { const v = document.getElementById('picture'); return v.videoWidth + 'x' + v.videoHeight })); await shot(old, '6-sharing'); await shot(help, '7-helper-sees')
  await old.getByText('Stop showing').click(); await see(help, 'As soon as they show you something'); console.log('ok   the picture is gone when they stop')
  await old.locator('#hang').click(); await see(help, 'The call has ended'); await see(old, 'Nobody can see your screen'); console.log('ok   Stop ends it on both sides')
  const phone = await open(390, 800); await phone.evaluate(() => { Object.defineProperty(navigator.mediaDevices, 'getDisplayMedia', { value: undefined, configurable: true }) }); await shot(phone, '8-phone'); assert(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); console.log('ok   fits on a phone')
  console.log('all good')
} finally { await b.close(); srv.close() }
