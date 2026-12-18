const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME = '/usr/bin/google-chrome';
const URL = process.env.TARGET_URL || 'file://' + path.resolve('/downloads/frame-meter/index.html');
const UA_PIXEL6 = 'Mozilla/5.0 (Linux; Android 14; Pixel 6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36';

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function readCard(page){
  return page.evaluate(() => ({
    kicker: document.getElementById('rKicker').textContent,
    fps: document.getElementById('rFps').textContent,
    median: document.getElementById('rMedian').textContent,
    p05: document.getElementById('rP05').textContent,
    p95: document.getElementById('rP95').textContent,
    jank: document.getElementById('rJank').textContent,
    frames: document.getElementById('rFrames').textContent,
    traceNote: document.getElementById('rTraceNote').textContent,
    view: document.getElementById('rView').textContent,
    ua: document.getElementById('rUa').textContent,
    log: document.getElementById('log').hidden ? '' : document.getElementById('log').innerText
  }));
}

async function overflow(page){
  return page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight
  }));
}

async function run(){
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new',
    args: ['--no-sandbox','--disable-dev-shm-usage','--use-gl=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars']
  });
  const page = await browser.newPage();
  const logs = [];
  page.on('console', m => logs.push(m.type() + ': ' + m.text()));
  page.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));

  await page.setUserAgent(UA_PIXEL6);
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true });
  await page.goto(URL, { waitUntil: 'load' });
  await sleep(700);
  await page.screenshot({ path: '/downloads/frame-meter/shot-idle-412.png' });
  const idleOverflow412 = await overflow(page);

  const small = {};
  for (const w of [320, 390]) {
    await page.setViewport({ width: w, height: w === 320 ? 700 : 844, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true });
    await sleep(350);
    small['idle_' + w] = await overflow(page);
    await page.screenshot({ path: `/downloads/frame-meter/shot-idle-${w}.png` });
  }

  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true });
  await sleep(350);
  const cta = await page.evaluate(() => { const r = document.getElementById('start').getBoundingClientRect(); return { w: r.width, h: r.height }; });
  const fontSizeFloor = await page.evaluate(() => {
    const all = [...document.querySelectorAll('body *')];
    let min = 99;
    for (const n of all) {
      if (!n.textContent.trim()) continue;
      const fs = parseFloat(getComputedStyle(n).fontSize);
      if (fs && fs < min) min = fs;
    }
    return min;
  });

  await page.click('#start');
  await sleep(1500);
  await page.screenshot({ path: '/downloads/frame-meter/shot-running-412.png' });

  await page.waitForFunction(() => document.body.getAttribute('data-state') === 'result', { timeout: 120000, polling: 400 });
  await sleep(800);
  await page.screenshot({ path: '/downloads/frame-meter/shot-result-412.png' });
  const pass1 = await readCard(page);
  const resultOverflow412 = await overflow(page);

  const resultSmall = {};
  for (const w of [320, 390]) {
    await page.setViewport({ width: w, height: w === 320 ? 700 : 844, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true });
    await sleep(350);
    resultSmall[w] = await overflow(page);
    await page.screenshot({ path: `/downloads/frame-meter/shot-result-${w}.png` });
  }
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true });
  await sleep(300);

  // second, heavier pass
  await page.click('#heavy');
  await page.waitForFunction(() => document.body.getAttribute('data-state') === 'result' &&
    document.getElementById('rKicker').textContent.indexOf('Pass 2') === 0, { timeout: 120000, polling: 400 });
  await sleep(800);
  await page.screenshot({ path: '/downloads/frame-meter/shot-result-heavy-412.png' });
  const pass2 = await readCard(page);

  // re-run without reload
  await page.click('#again');
  await page.waitForFunction(() => document.body.getAttribute('data-state') === 'result' &&
    document.getElementById('rKicker').textContent.indexOf('Pass 3') === 0, { timeout: 120000, polling: 400 });
  const pass3 = await readCard(page);
  await page.screenshot({ path: '/downloads/frame-meter/shot-result-pass3-412.png' });

  console.log(JSON.stringify({ cta, fontSizeFloor, idleOverflow412, small, resultOverflow412, resultSmall, pass1, pass2, pass3, logs: logs.filter(l => l.startsWith('PAGEERROR') || l.startsWith('error')) }, null, 2));
  await browser.close();
}

run().catch(e => { console.error('FAIL', e); process.exit(1); });
