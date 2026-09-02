const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();

  const consoleMsgs = [];
  const pageErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      consoleMsgs.push(`[${msg.type()}] ${msg.text()}`);
    }
  });
  page.on('pageerror', err => {
    pageErrors.push(`${err.message}\n${err.stack || ''}`);
  });

  // Test /meow-pos
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto('http://localhost:5173/meow-pos', { waitUntil: 'networkidle0', timeout: 30000 });

  await new Promise(r => setTimeout(r, 2000));

  // Take screenshot of login
  await page.screenshot({ path: '_meow_pos_login.png' });

  // Get page info
  const info = await page.evaluate(() => {
    return {
      title: document.title,
      hasLoginCard: !!document.querySelector('.meow-pos-auth__card'),
      hasBrand: !!document.querySelector('.meow-pos-auth__brand-name'),
      hasForm: !!document.querySelector('.meow-pos-auth__form'),
      bodyText: document.body.innerText.substring(0, 500),
    };
  });
  console.log('=== /meow-pos LOGIN PAGE ===');
  console.log('Title:', info.title);
  console.log('Has login card:', info.hasLoginCard);
  console.log('Has brand:', info.hasBrand);
  console.log('Has form:', info.hasForm);
  console.log('Body text:', info.bodyText);

  // Click login button
  await page.click('.meow-pos-auth__btn');
  await new Promise(r => setTimeout(r, 1500));

  await page.screenshot({ path: '_meow_pos_cashier.png' });

  const cashierInfo = await page.evaluate(() => {
    return {
      hasCashier: !!document.querySelector('.meow-pos-cashier'),
      hasProducts: document.querySelectorAll('.meow-pos-product').length,
      hasCategories: document.querySelectorAll('.meow-pos-cat').length,
      hasCart: !!document.querySelector('.meow-pos-cart'),
      bodyText: document.body.innerText.substring(0, 500),
    };
  });
  console.log('\n=== AFTER LOGIN - CASHIER PAGE ===');
  console.log('Has cashier:', cashierInfo.hasCashier);
  console.log('Has products:', cashierInfo.hasProducts);
  console.log('Has categories:', cashierInfo.hasCategories);
  console.log('Has cart:', cashierInfo.hasCart);
  console.log('Body text:', cashierInfo.bodyText);

  // Click a product
  await page.click('.meow-pos-product');
  await new Promise(r => setTimeout(r, 500));
  await page.click('.meow-pos-product');
  await new Promise(r => setTimeout(r, 500));

  await page.screenshot({ path: '_meow_pos_cashier_with_cart.png' });

  const cartInfo = await page.evaluate(() => {
    return {
      cartItems: document.querySelectorAll('.meow-pos-cart__item').length,
      cartTotal: document.querySelector('.meow-pos-cart__row--total')?.textContent,
    };
  });
  console.log('\n=== AFTER ADDING 2 PRODUCTS ===');
  console.log('Cart items:', cartInfo.cartItems);
  console.log('Cart total:', cartInfo.cartTotal);

  // Click pay button
  await page.click('.meow-pos-cart__pay');
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: '_meow_pos_payment.png' });

  console.log('\n=== ERRORS ===');
  if (pageErrors.length === 0) console.log('NO PAGE ERRORS');
  else pageErrors.forEach(e => console.log(e));
  if (consoleMsgs.length === 0) console.log('NO CONSOLE ERRORS/WARNINGS');
  else consoleMsgs.forEach(m => console.log(m));

  await browser.close();
})().catch(e => { console.error('Test error:', e); process.exit(1); });
