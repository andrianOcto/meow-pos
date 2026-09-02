// Test: verify product cards don't stretch in category view
const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 768 });

  await page.goto('http://localhost:5173/meow-pos', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await new Promise(r => setTimeout(r, 800));
  await page.click('.meow-pos-auth__btn');
  await new Promise(r => setTimeout(r, 1500));

  // Click "Minuman" category
  await page.evaluate(() => {
    const cat = document.querySelectorAll('.meow-pos-cat')[2]; // 0=Semua 1=Makanan 2=Minuman
    cat.click();
  });
  await new Promise(r => setTimeout(r, 300));

  // Measure all product card heights
  const cards = await page.evaluate(() => {
    const cardEls = document.querySelectorAll('.meow-pos-product');
    return Array.from(cardEls).map((el, i) => {
      const r = el.getBoundingClientRect();
      return {
        idx: i,
        name: el.querySelector('.meow-pos-product__name')?.textContent,
        height: Math.round(r.height),
        width: Math.round(r.width),
      };
    });
  });
  console.log('=== Product cards in "Minuman" category ===');
  cards.forEach(c => {
    console.log(`  [${c.idx}] ${c.name}: ${c.width}x${c.height}px`);
  });

  const heights = cards.map(c => c.height);
  const minH = Math.min(...heights);
  const maxH = Math.max(...heights);
  console.log(`\nMin: ${minH}px, Max: ${maxH}px, Variance: ${maxH - minH}px`);

  await page.screenshot({ path: '_meow_category_fix.png' });

  // Try other category too
  await page.evaluate(() => {
    const cat = document.querySelectorAll('.meow-pos-cat')[5]; // 5=ATK
    cat.click();
  });
  await new Promise(r => setTimeout(r, 300));
  await page.screenshot({ path: '_meow_category_atk.png' });

  await browser.close();
  console.log('\nDone.');
})().catch(e => { console.error(e); process.exit(1); });
