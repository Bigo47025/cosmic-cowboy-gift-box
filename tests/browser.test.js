// Headless Chromium checks. Run: node tests/browser.test.js (needs puppeteer-core and Chrome; set CHROME_PATH if needed)
const http = require('http'), fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const root = path.join(__dirname, '..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png' };
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.error('FAIL: ' + m); } else console.log('ok   ' + m); };
const server = () => new Promise(res => { const s = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, () => res(s)); });
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const s = await server(), base = process.env.LIVE_URL || ('http://localhost:' + s.address().port + '/');
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-gpu'] });
  for (const vp of [{ name: 'phone', width: 390, height: 844, mobile: true }, { name: 'desktop', width: 1280, height: 900 }]) {
    console.log('\n== ' + vp.name);
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: vp.mobile ? 2 : 1, isMobile: !!vp.mobile, hasTouch: !!vp.mobile });
    const errors = [], reqs = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('requestfailed', r => errors.push('reqfail ' + r.url())); page.on('request', r => reqs.push(r.url()));
    await page.evaluateOnNewDocument(() => { window.print = () => { window.__printCalled = true; }; });
    await page.goto(base, { waitUntil: 'networkidle0' });
    await page.waitForSelector('.jarbtn');
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), vp.name + ': no horizontal scroll');
    ok((await page.$$('.jarbtn')).length === 11, vp.name + ': 11 jars listed');
    ok(await page.$eval('#shareBtn', b => b.disabled), vp.name + ': outputs locked while box is empty');
    // box sizes
    for (const n of [4, 6, 3]) {
      await page.click('#sizeSeg [data-size="' + n + '"]');
      ok((await page.$$('#slots .slot')).length === n, vp.name + ': ' + n + '-slot box');
    }
    // manual fill: tap jars until full
    const ids = ['cornbread', 'country-gravy', 'sloppy-joe'];
    for (const id of ids) await page.click('.jarbtn[data-j="' + id + '"]');
    ok(await page.$eval('#status', e => /3 of 3/.test(e.textContent)), vp.name + ': 3 of 3 filled by tapping jars');
    ok(!(await page.$eval('#shareBtn', b => b.disabled)), vp.name + ': outputs unlock when full');
    // change a slot size and replace a jar
    await page.click('#slots [data-i="1"]');
    await page.select('#slotSize', '32 oz');
    ok(await page.evaluate(() => window.__gift.state().slots[1].size === '32 oz'), vp.name + ': slot size changed');
    await page.click('#slotRemove');
    ok(await page.evaluate(() => window.__gift.state().slots[1] === null), vp.name + ': jar removed');
    await page.click('.jarbtn[data-j="cream-of-everything"]');
    ok(await page.evaluate(() => window.__gift.state().slots[1].id === 'cream-of-everything'), vp.name + ': replacement jar lands in the empty slot');
    // presets
    await page.click('#presets [data-p="pantry-starter"]');
    ok((await page.$$('#slots .slot')).length === 6 && await page.$eval('#status', e => /6 of 6/.test(e.textContent)), vp.name + ': preset fills a 6-jar box');
    await page.click('#presets [data-p="sunday-breakfast"]');
    // personalise
    await page.type('#to', 'Sam'); await page.type('#from', 'Alex'); await page.type('#note', 'Happy holidays!\nEnjoy a cozy breakfast.');
    await page.click('#themeSeg [data-theme="orange"]');
    ok(await page.$eval('#box', b => b.classList.contains('orange')), vp.name + ': ribbon color changes');
    ok(await page.$eval('#noteCount', e => +e.textContent) > 10, vp.name + ': note counter');
    await wait(500);
    const note = await page.$eval('#orderNote', e => e.textContent);
    ok(/Buttermilk Biscuits/.test(note) && /To: Sam/.test(note) && /From: Alex/.test(note) && /Happy holidays!/.test(note) && /no payment or checkout/.test(note), vp.name + ': order note has jars, names, note, no-payment line');
    ok(!/\$\d|price/i.test(note), vp.name + ': order note has no prices');
    const info = await page.evaluate(() => { const c = document.querySelector('#cardCanvas'); return [c.width, c.height, c.toDataURL().length]; });
    ok(info[0] === 1080 && info[1] === 1350 && info[2] > 40000, vp.name + ': gift card PNG drawn (' + info[2] + ' chars)');
    // XSS check on names
    await page.$eval('#to', e => { e.value = '<img src=x onerror=alert(1)>'; e.dispatchEvent(new Event('input')); });
    await page.click('#printBtn');
    ok(await page.evaluate(() => window.__printCalled === true), vp.name + ': print dialog requested');
    ok(await page.$eval('#printArea', e => !e.querySelector('img') && e.textContent.includes('<img src=x')), vp.name + ': names are escaped in the print view');
    await page.emulateMediaType('print');
    const pv = await page.evaluate(() => ({ area: getComputedStyle(document.querySelector('#printArea')).display, sec: getComputedStyle(document.querySelector('main > section')).display, text: document.querySelector('#printArea').innerText }));
    ok(pv.area === 'block' && pv.sec === 'none' && /Buttermilk Biscuits/.test(pv.text) && /Order note/.test(pv.text), vp.name + ': print layout shows only the gift card and order note');
    await page.emulateMediaType('screen'); await wait(1700);
    if (process.env.SHOTS && vp.name === 'desktop') {
      await page.$eval('#to', e => { e.value = 'Sam'; e.dispatchEvent(new Event('input')); });
      await page.click('#printBtn'); await page.emulateMediaType('print'); await page.setViewport({ width: 900, height: 840 });
      await page.screenshot({ path: path.join(root, 'screenshots', 'print-view.png') });
      await page.emulateMediaType('screen'); await page.setViewport({ width: 1280, height: 900 }); await wait(1700);
    }
    ok(await page.evaluate(() => !document.body.classList.contains('printing')), vp.name + ': screen view restored after print');
    ok(reqs.every(u => u.startsWith(base) || u.startsWith('data:') || u.startsWith('blob:')), vp.name + ': no outside requests');
    ok(errors.length === 0, vp.name + ': no console errors ' + JSON.stringify(errors.slice(0, 3)));
    if (process.env.SHOTS) {
      await page.$eval('#to', e => { e.value = 'Sam'; e.dispatchEvent(new Event('input')); });
      await page.click('#presets [data-p="comfort-supper"]'); await wait(700);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: path.join(root, 'screenshots', vp.name + '-top.png') });
      await page.evaluate(() => document.querySelector('#s2').scrollIntoView());
      await page.screenshot({ path: path.join(root, 'screenshots', vp.name + '-box.png') });
      if (vp.name === 'phone') fs.writeFileSync(path.join(root, 'screenshots', 'gift-card.png'), Buffer.from((await page.evaluate(() => document.querySelector('#cardCanvas').toDataURL())).split(',')[1], 'base64'));
    }
    await page.close();
  }
  await browser.close(); s.close();
  console.log(fails ? '\n' + fails + ' FAILED' : '\nALL PASSED'); process.exit(fails ? 1 : 0);
})();
