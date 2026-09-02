// Test: verify login form layout on mobile viewport
const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();
  // iPhone-like viewport (similar to user's screenshot)
  await page.setViewport({ width: 414, height: 896, isMobile: true });

  await page.goto('http://localhost:5173/meow-pos', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1200));

  // Trigger password error to show alert (matches user's screenshot)
  await page.evaluate(() => {
    const pw = document.querySelector('input[type="password"]');
    pw.value = 'short';
    pw.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.evaluate(() => {
    const form = document.querySelector('form.meow-pos-auth__form');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
  await new Promise(r => setTimeout(r, 500));

  // Check layout
  const layout = await page.evaluate(() => {
    const auth = document.querySelector('.meow-pos-auth');
    const card = document.querySelector('.meow-pos-auth__card');
    const form = document.querySelector('.meow-pos-auth__form');
    const outlet = document.querySelector('.meow-pos-auth__field:nth-child(3)');
    const r = (el) => el ? el.getBoundingClientRect() : null;
    return {
      window: { width: window.innerWidth, height: window.innerHeight, scrollY: window.scrollY, docHeight: document.documentElement.scrollHeight },
      auth: { rect: r(auth), height: auth ? window.getComputedStyle(auth).height : null, overflow: auth ? window.getComputedStyle(auth).overflow : null },
      card: { rect: r(card), top: r(card)?.top, bottom: r(card)?.bottom, height: r(card)?.height, maxHeight: card ? window.getComputedStyle(card).maxHeight : null, overflow: card ? window.getComputedStyle(card).overflowY : null },
      form: { rect: r(form), top: r(form)?.top, bottom: r(form)?.bottom },
    };
  });

  console.log('=== Layout (414x896 iPhone-like) ===');
  console.log('Window:', JSON.stringify(layout.window));
  console.log('Auth:', JSON.stringify(layout.auth));
  console.log('Card top:', layout.card.top, 'bottom:', layout.card.bottom, 'height:', layout.card.height, 'max-height:', layout.card.maxHeight);
  console.log('Card centered (top space == bottom space):', (layout.window.height - layout.card.bottom) === Math.round(layout.card.top));
  console.log('Form top:', layout.form.top, 'bottom:', layout.form.bottom);

  await page.screenshot({ path: '_meow_login_mobile.png', fullPage: true });

  // Also test on small Android (360x800)
  await page.setViewport({ width: 360, height: 800, isMobile: true });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: '_meow_login_small.png', fullPage: true });

  // Desktop test (1366x768)
  await page.setViewport({ width: 1366, height: 768, isMobile: false });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: '_meow_login_desktop.png' });

  await browser.close();
  console.log('Done.');
})().catch(e => { console.error(e); process.exit(1); });
