// Run npm run build and npm run preview -- --host 127.0.0.1 first. Add --trace for a DevTools recording.
import { cpus, platform, arch } from 'node:os'
import { chromium } from '@playwright/test'

const url = 'http://127.0.0.1:4173/colorways/'
const viewport = { width: 1280, height: 800 }
const cpuSlowdown = 4
const trace = process.argv.includes('--trace') ? 'test-results/performance.json' : null
const browser = await chromium.launch({ channel: 'chromium' })

try {
  const page = await browser.newPage({ viewport, reducedMotion: 'no-preference' })
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpuSlowdown })
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })

  // Chrome reports bytes received, including response headers and compressed bodies.
  const responses = new Map()
  cdp.on('Network.responseReceived', ({ requestId, response }) => {
    if (response.url.startsWith('http')) {
      responses.set(requestId, { url: response.url, status: response.status })
    }
  })
  cdp.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
    const response = responses.get(requestId)
    if (response) response.bytes = encodedDataLength
  })

  await page.addInitScript(() => {
    const lab = (window.lab = { cls: 0, lcpMs: null, events: [], longTasks: [] })
    function watch(type, record, options = {}) {
      new PerformanceObserver((list) => list.getEntries().forEach(record)).observe({
        type,
        buffered: true,
        ...options,
      })
    }
    watch('largest-contentful-paint', (e) => {
      lab.lcpMs = e.startTime
    })
    let start = 0,
      previous = -Infinity,
      sum = 0
    watch('layout-shift', ({ hadRecentInput, startTime, value }) => {
      if (hadRecentInput) return
      if (startTime - previous >= 1000 || startTime - start >= 5000) {
        start = startTime
        sum = 0
      }
      previous = startTime
      sum += value
      lab.cls = Math.max(sum, lab.cls)
    })
    watch('longtask', ({ startTime, duration }) => {
      lab.longTasks.push({ startMs: Math.round(startTime), durationMs: duration })
    })
    watch(
      'event',
      ({ interactionId, duration }) => {
        if (interactionId) lab.events.push(duration)
      },
      { durationThreshold: 16 },
    )
  })

  if (trace) await browser.startTracing(page, { path: trace })
  await page.goto(url)
  await page.getByRole('button', { name: /^Inspect Hermosa Pink/i }).waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForLoadState('networkidle')
  await page.waitForFunction(() => window.lab.lcpMs !== null)

  const resources = [...responses.values()]
  if (resources.some((r) => r.bytes == null || r.status >= 400)) {
    throw new Error('Incomplete cold load: ' + JSON.stringify(resources))
  }
  const coldLoad = await page.evaluate(() => ({
    loadMs: Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),
    lcpMs: window.lab.lcpMs,
    cls: window.lab.cls,
    longTasks: window.lab.longTasks.splice(0),
  }))
  coldLoad.transferBytes = resources.reduce((total, r) => total + r.bytes, 0)
  coldLoad.resources = resources

  const interactions = []
  for (const name of ['Next page', 'Next page', 'Previous page', 'Index']) {
    await page.evaluate((name) => performance.mark(name), name)
    await page.getByRole('button', { name, exact: true }).click()
    // Space inputs so animations and asynchronous performance entries settle.
    await page.waitForTimeout(700)
    const sample = await page.evaluate(() => {
      const events = window.lab.events.splice(0)
      return {
        maxEventMs: events.length ? Math.max(...events) : null,
        longTasks: window.lab.longTasks.splice(0),
      }
    })
    interactions.push({ name, ...sample })
  }
  await page.getByLabel('Search palettes').waitFor()
  if (trace) await browser.stopTracing()
  console.log(
    JSON.stringify(
      {
        chromium: browser.version(),
        platform: platform(),
        arch: arch(),
        cpu: cpus()[0].model,
        viewport,
        cpuSlowdown,
        network: 'Unthrottled loopback, cache disabled',
        trace,
        coldLoad,
        eventTiming: 'Rounded to 8 ms. Null means no event reported at the 16 ms threshold.',
        interactions,
        clsThroughIndex: await page.evaluate(() => window.lab.cls),
      },
      null,
      2,
    ),
  )
} finally {
  await browser.close()
}
