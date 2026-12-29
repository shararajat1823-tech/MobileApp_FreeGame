// Optional test preloader for a Linux host with distro Chromium and Mesa.
// Use only with the Playwright QA commands documented in the Phase 02 QA guide.
const {chromium} = require('playwright')
const launch = chromium.launch.bind(chromium)
chromium.launch = async options => {
  const browser = await launch({
    ...options, executablePath: '/usr/bin/chromium',
    env: {...process.env, EGL_PLATFORM: 'surfaceless', LIBGL_ALWAYS_SOFTWARE: '1', LP_NUM_THREADS: '2'},
    args: ['--enable-precise-memory-info', '--use-gl=angle', '--use-angle=gl-egl',
      '--disable-software-rasterizer', '--ignore-gpu-blocklist', '--enable-webgl',
      '--ozone-platform=headless', '--enable-gpu']
  })
  // Isolate each trial from earlier localStorage and give software GL time to compile.
  const newPage = browser.newPage.bind(browser)
  browser.newPage = async options => {
    const page = await newPage(options)
    page.setDefaultTimeout(240000)
    const wait = page.waitForSelector.bind(page)
    page.waitForSelector = (selector,options) => wait(selector, {...options, timeout:240000})
    if (process.env.MOTO_LOW === '1') {
      await page.addInitScript(() => localStorage.setItem('gameweplay.velocity.v1', JSON.stringify({
        cash:1500, owned:[0], model:0, stage:0, best:{}, mods:{}, cup:0, points:[0,0,0,0],
        settings:{render:1,auto:true}
      })))
    }
    return page
  }
  return browser
}
