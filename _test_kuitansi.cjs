const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();

  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(`CONSOLE: ${msg.text()}`); });

  await page.setViewport({ width: 1280, height: 800 });

  // Go to login
  await page.goto('http://localhost:5173/meow-pos', { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1000));

  // Login
  await page.click('.meow-pos-auth__btn');
  await new Promise(r => setTimeout(r, 1500));

  // Add 3 products
  await page.click('.meow-pos-product'); // Indomie Goreng
  await new Promise(r => setTimeout(r, 200));
  await page.click('.meow-pos-product'); // Indomie Goreng
  await new Promise(r => setTimeout(r, 200));
  await page.click('.meow-pos-product'); // Indomie Goreng
  await new Promise(r => setTimeout(r, 200));
  // Different product
  const products = await page.$$('.meow-pos-product');
  await products[2].click(); // Indomie Kuah Soto
  await new Promise(r => setTimeout(r, 200));
  await products[2].click(); // +1
  await new Promise(r => setTimeout(r, 200));

  // Pay
  await page.click('.meow-pos-cart__pay');
  await new Promise(r => setTimeout(r, 800));

  // Click quick cash 50000
  const quickBtns = await page.$$('.meow-pos-modal__quick-btn');
  if (quickBtns.length > 0) {
    await quickBtns[1].click(); // 100.000
    await new Promise(r => setTimeout(r, 200));
  }

  // Confirm payment
  await page.click('.meow-pos-modal__confirm');
  await new Promise(r => setTimeout(r, 1200));

  // Now we should be at receipt modal
  const receiptInfo = await page.evaluate(() => {
    return {
      hasReceipt: !!document.querySelector('.meow-pos-receipt'),
      hasKuitansi: !!document.querySelector('.meow-pos-kuitansi'),
      kuitansiText: document.querySelector('.meow-pos-kuitansi')?.innerText?.substring(0, 800) || 'NO KUITANSI',
      hasKuitansiItem: document.querySelectorAll('.meow-pos-kuitansi__item').length,
      hasBarcode: !!document.querySelector('.meow-pos-kuitansi__barcode-strip'),
    };
  });
  console.log('=== RECEIPT MODAL ===');
  console.log('Has receipt modal:', receiptInfo.hasReceipt);
  console.log('Has kuitansi (hidden):', receiptInfo.hasKuitansi);
  console.log('Kuitansi items:', receiptInfo.hasKuitansiItem);
  console.log('Has barcode:', receiptInfo.hasBarcode);
  console.log('\nKuitansi content:');
  console.log(receiptInfo.kuitansiText);

  // Take screenshot of receipt modal
  await page.screenshot({ path: '_meow_receipt_modal.png' });

  // Now generate PDF to simulate print
  await page.pdf({
    path: '_meow_kuitansi_print.pdf',
    width: '80mm',
    printBackground: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
  });
  console.log('\n=== PDF generated: _meow_kuitansi_print.pdf ===');

  // Also try emulateMedia print and screenshot
  await page.emulateMediaType('print');
  await new Promise(r => setTimeout(r, 300));
  await page.screenshot({ path: '_meow_kuitansi_emulated.png', fullPage: true });
  console.log('=== Print-emulated screenshot: _meow_kuitansi_emulated.png ===');

  console.log('\n=== ERRORS ===');
  if (errors.length === 0) console.log('NO ERRORS');
  else errors.forEach(e => console.log(e));

  await browser.close();
})().catch(e => { console.error('Test error:', e); process.exit(1); });
