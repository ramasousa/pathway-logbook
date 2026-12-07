// UI check: node scripts/check.js http://localhost:8765/index.html [output-dir]
// Needs Playwright for Node. Writes PNGs to output-dir (default: current directory).
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const url = process.argv[2], out = process.argv[3] || '.';
  if (!url) { console.error('usage: node scripts/check.js <url> [output-dir]'); process.exit(2); }
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), errs = [], fails = [];
  const expect = (ok, what) => { if (!ok) fails.push(what); };
  for (const [name, w, h, scheme] of [['m', 390, 844, 'light'], ['d', 1200, 900, 'dark']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 1 });
    const pg = await ctx.newPage();
    const shot = (n, full) => pg.screenshot({ path: path.join(out, `${name}-${n}.png`), fullPage: full });
    pg.on('pageerror', e => errs.push(String(e)));
    pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await pg.goto(url); await pg.waitForTimeout(1200);
    await shot('today-empty', true);
    await pg.click('[data-act="mins"][data-v="60"]');
    await pg.fill('#note', 'Porter: advantage is a choice of what not to do.\nIs our platform a position or just scale?');
    await pg.locator('#note').blur(); await pg.waitForTimeout(600);
    await shot('today', true);
    await pg.click('[data-tab="route"]'); await shot('route', true);
    await pg.click('[data-act="leg"] >> nth=0'); await pg.click('.box >> nth=0');
    await pg.click('details >> nth=0'); await shot('leg', true);
    await pg.click('[data-act="edit"]'); await shot('edit', false); await pg.click('[data-act="edit"]');
    await pg.click('[data-tab="log"]'); await shot('log', true);
    await pg.reload(); await pg.waitForTimeout(500);
    const saved = await pg.evaluate(() => JSON.parse(localStorage.getItem('pathway.logbook.v1')));
    expect(Object.values(saved.log).some(e => e.mins === 60 && e.note), `${name}: session did not persist`);
    expect(saved.modules[0].items[0].done, `${name}: ticked item did not persist`);

    // Import over existing progress must ask first, and "Keep this device" must change nothing.
    await pg.click('[data-tab="settings"]');
    const empty = await pg.evaluate(() => { const s = defaults(); delete s.forums; return JSON.stringify(s); });
    const file = { name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(empty) };
    await pg.setInputFiles('#file', file);
    await pg.waitForSelector('#confirmImport'); await shot('import', false);
    await pg.click('[data-act="importNo"]');
    expect(await pg.evaluate(() => tally(S).hours) === 1, `${name}: declining the import changed the state`);
    await pg.setInputFiles('#file', file); await pg.click('[data-act="importYes"]');
    expect(await pg.evaluate(() => tally(S).hours === 0 && S.forums.length === 5), `${name}: import or migration failed`);
    await pg.setInputFiles('#file', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') });
    await pg.waitForTimeout(200);
    expect((await pg.innerText('#toast')).includes('not a Pathway backup'), `${name}: bad file was not rejected`);
    expect(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: page scrolls sideways`);
    await ctx.close();
  }
  await b.close();
  console.log('console errors:', errs.length ? errs : 'none');
  console.log('failed checks:', fails.length ? fails : 'none');
  process.exit(errs.length || fails.length ? 1 : 0);
})();
