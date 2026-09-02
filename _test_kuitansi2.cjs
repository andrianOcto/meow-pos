// Test print - generate PDF langsung dari puppeteer
const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  // Go directly to login → cashier → receipt flow
  await page.goto('http://localhost:5173/meow-pos', { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1000));
  await page.click('.meow-pos-auth__btn');
  await new Promise(r => setTimeout(r, 1500));

  // Add 2 products
  await page.click('.meow-pos-product');
  await new Promise(r => setTimeout(r, 200));
  await page.click('.meow-pos-product');
  await new Promise(r => setTimeout(r, 200));
  await page.click('.meow-pos-cart__pay');
  await new Promise(r => setTimeout(r, 800));

  // Click 100.000 quick
  const quickBtns = await page.$$('.meow-pos-modal__quick-btn');
  if (quickBtns.length > 0) {
    await quickBtns[1].click();
    await new Promise(r => setTimeout(r, 200));
  }
  await page.click('.meow-pos-modal__confirm');
  await new Promise(r => setTimeout(r, 1200));

  // Now in receipt state. Inspect what's actually visible when emulating print
  await page.emulateMediaType('print');
  await new Promise(r => setTimeout(r, 300));

  const printState = await page.evaluate(() => {
    const kuitansi = document.querySelector('.meow-pos-kuitansi');
    const computed = kuitansi ? window.getComputedStyle(kuitansi) : null;
    return {
      kuitansiExists: !!kuitansi,
      kuitansiPosition: computed?.position,
      kuitansiLeft: computed?.left,
      kuitansiVisibility: computed?.visibility,
      kuitansiZIndex: computed?.zIndex,
      kuitansiWidth: computed?.width,
      kuitansiText: kuitansi?.innerText?.substring(0, 300) || 'NO KUITANSI',
      // Check what CSS rules are applied
      kuitansiClasses: kuitansi?.className,
      bodyChildrenVisibility: Array.from(document.body.children).map(c => ({
        tag: c.tagName,
        cls: c.className?.toString().substring(0, 50),
        visibility: window.getComputedStyle(c).visibility,
        display: window.getComputedStyle(c).display,
      })).slice(0, 8),
    };
  });
  console.log('=== PRINT-EMULATED STATE ===');
  console.log(JSON.stringify(printState, null, 2));

  // Generate PDF
  await page.pdf({
    path: '_meow_kuitansi_print_v2.pdf',
    width: '80mm',
    printBackground: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
  });
  console.log('\nPDF: _meow_kuitansi_print_v2.pdf');

  // Also try emulate with full html, see what's visible
  await page.emulateMediaType('screen');
  await new Promise(r => setTimeout(r, 200));
  await page.screenshot({ path: '_meow_screen_view.png' });

  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
