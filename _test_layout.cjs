// Test cashier layout - verify search bar & pay button are sticky/visible
const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 768 }); // common laptop size

  await page.goto('http://localhost:5173/meow-pos', { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1000));
  await page.click('.meow-pos-auth__btn');
  await new Promise(r => setTimeout(r, 1500));

  // Check layout structure
  const layout = await page.evaluate(() => {
    const app = document.querySelector('.meow-pos-app');
    const cashier = document.querySelector('.meow-pos-cashier');
    const left = document.querySelector('.meow-pos-cashier__left');
    const grid = document.querySelector('.meow-pos-cashier__grid');
    const search = document.querySelector('.meow-pos-cashier__search');
    const pay = document.querySelector('.meow-pos-cart__pay');
    const cart = document.querySelector('.meow-pos-cart');
    const cartItems = document.querySelector('.meow-pos-cart__items');
    const cartFooter = document.querySelector('.meow-pos-cart__footer');

    const r = (el) => el ? el.getBoundingClientRect() : null;
    const s = (el) => el ? window.getComputedStyle(el) : null;

    return {
      app: { rect: r(app), height: s(app)?.height, overflow: s(app)?.overflow },
      cashier: { rect: r(cashier), height: s(cashier)?.height },
      left: { rect: r(left), height: s(left)?.height, overflowY: s(left)?.overflowY },
      grid: { rect: r(grid), height: s(grid)?.height, overflowY: s(grid)?.overflowY, clientHeight: grid?.clientHeight, scrollHeight: grid?.scrollHeight },
      search: { rect: r(search), top: r(search)?.top, bottom: r(search)?.bottom },
      pay: { rect: r(pay), top: r(pay)?.top, bottom: r(pay)?.bottom },
      cart: { rect: r(cart), height: s(cart)?.height },
      cartItems: { rect: r(cartItems), height: s(cartItems)?.height, overflowY: s(cartItems)?.overflowY, clientHeight: cartItems?.clientHeight, scrollHeight: cartItems?.scrollHeight },
      cartFooter: { rect: r(cartFooter), top: r(cartFooter)?.top, bottom: r(cartFooter)?.bottom },
      window: { width: window.innerWidth, height: window.innerHeight, scrollY: window.scrollY, docHeight: document.documentElement.scrollHeight, bodyHeight: document.body.scrollHeight },
    };
  });

  console.log('=== LAYOUT STATE (1366x768 viewport) ===');
  console.log('Window:', JSON.stringify(layout.window));
  console.log('\n.app:', JSON.stringify(layout.app));
  console.log('\n.cashier:', JSON.stringify(layout.cashier));
  console.log('\n.left:', JSON.stringify(layout.left));
  console.log('\n.grid:', JSON.stringify(layout.grid));
  console.log('\n.search:', JSON.stringify(layout.search));
  console.log('\n.pay:', JSON.stringify(layout.pay));
  console.log('\n.cart:', JSON.stringify(layout.cart));
  console.log('\n.cartItems:', JSON.stringify(layout.cartItems));
  console.log('\n.cartFooter:', JSON.stringify(layout.cartFooter));

  console.log('\n=== VISIBILITY CHECKS ===');
  console.log('Search bar visible (in viewport):', layout.search.top >= 0 && layout.search.bottom <= 768);
  console.log('Pay button visible (in viewport):', layout.pay.top >= 0 && layout.pay.bottom <= 768);
  console.log('Pay button NOT below screen:', layout.pay.bottom <= 768);
  console.log('Body height equals window (no body scroll):', layout.window.bodyHeight === layout.window.height);
  console.log('Grid scrolls internally:', layout.grid.scrollHeight > layout.grid.clientHeight);

  // Take screenshot
  await page.screenshot({ path: '_meow_layout_fix.png' });

  // Add a product, then check again
  await page.click('.meow-pos-product');
  await new Promise(r => setTimeout(r, 300));

  // Now scroll the grid
  const scrollResult = await page.evaluate(() => {
    const grid = document.querySelector('.meow-pos-cashier__grid');
    grid.scrollTop = 200;
    return {
      gridScrollTop: grid.scrollTop,
      windowScrollY: window.scrollY,
    };
  });
  console.log('\n=== AFTER SCROLLING GRID BY 200px ===');
  console.log(JSON.stringify(scrollResult));
  console.log('Window should NOT have scrolled:', scrollResult.windowScrollY === 0);

  await page.screenshot({ path: '_meow_layout_fix_scrolled.png' });

  await browser.close();
})().catch(e => { console.error('Test error:', e); process.exit(1); });
