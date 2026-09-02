const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 768 });
  await page.goto('http://localhost:5173/meow-pos', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1500));

  // Check the outlet select position
  const outletInfo = await page.evaluate(() => {
    const select = document.querySelector('.meow-pos-auth__select');
    const wrap = document.querySelector('.meow-pos-auth__field:has(select)') || select?.parentElement;
    const icon = wrap?.querySelector('.meow-pos-auth__input-icon');
    if (!select) return { error: 'select not found' };
    const sRect = select.getBoundingClientRect();
    const sStyle = getComputedStyle(select);
    const iRect = icon?.getBoundingClientRect();
    return {
      select: { rect: { x: sRect.x, y: sRect.y, w: sRect.width, h: sRect.height }, padding: sStyle.padding, lineHeight: sStyle.lineHeight, height: sStyle.height, display: sStyle.display, alignItems: sStyle.alignItems, paddingTop: sStyle.paddingTop, paddingBottom: sStyle.paddingBottom },
      icon: iRect ? { x: iRect.x, y: iRect.y, w: iRect.width, h: iRect.height } : null,
    };
  });
  console.log('Outlet select info:', JSON.stringify(outletInfo, null, 2));

  await page.screenshot({ path: '_meow_login_outlet.png' });
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
