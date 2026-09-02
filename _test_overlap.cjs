// Test: verify no overlap between product card rows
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

  // Click "Semua" category (all products)
  await page.evaluate(() => {
    const cat = document.querySelectorAll('.meow-pos-cat')[0];
    cat.click();
  });
  await new Promise(r => setTimeout(r, 300));

  // Measure card positions to detect overlap
  const overlapCheck = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.meow-pos-product'));
    const positions = cards.map((el, i) => {
      const r = el.getBoundingClientRect();
      return { idx: i, name: el.querySelector('.meow-pos-product__name')?.textContent?.trim(), top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), height: Math.round(r.height) };
    });
    
    // Group by row (by top)
    const rows = {};
    positions.forEach(p => {
      const rowKey = Math.round(p.top / 10) * 10; // group by 10px buckets
      if (!rows[rowKey]) rows[rowKey] = [];
      rows[rowKey].push(p);
    });
    
    // Check overlaps: any two cards in different rows that overlap vertically
    const sortedKeys = Object.keys(rows).map(Number).sort((a,b) => a-b);
    const overlap = [];
    for (let i = 0; i < sortedKeys.length - 1; i++) {
      const topRow = rows[sortedKeys[i]];
      const botRow = rows[sortedKeys[i+1]];
      const topRowBottom = Math.max(...topRow.map(c => c.bottom));
      const botRowTop = Math.min(...botRow.map(c => c.top));
      if (topRowBottom > botRowTop) {
        overlap.push({ row1: sortedKeys[i], row2: sortedKeys[i+1], bottom1: topRowBottom, top2: botRowTop });
      }
    }
    
    return { totalCards: cards.length, rowCount: sortedKeys.length, overlaps: overlap, samplePositions: positions.slice(0, 5) };
  });

  console.log('=== Layout check: "Semua" category ===');
  console.log('Total cards:', overlapCheck.totalCards);
  console.log('Row count:', overlapCheck.rowCount);
  console.log('Overlaps detected:', overlapCheck.overlaps.length);
  if (overlapCheck.overlaps.length > 0) {
    console.log('  PROBLEM!', JSON.stringify(overlapCheck.overlaps));
  } else {
    console.log('  ✓ No row overlap');
  }
  console.log('Sample positions (first 5):');
  overlapCheck.samplePositions.forEach(p => console.log(`  [${p.idx}] ${p.name}: top=${p.top}, bottom=${p.bottom}, h=${p.height}`));

  await page.screenshot({ path: '_meow_no_overlap.png' });

  // Also test "Minuman" category
  await page.evaluate(() => {
    const cat = document.querySelectorAll('.meow-pos-cat')[2];
    cat.click();
  });
  await new Promise(r => setTimeout(r, 300));
  await page.screenshot({ path: '_meow_minuman_no_overlap.png' });

  await browser.close();
  console.log('Done.');
})().catch(e => { console.error(e); process.exit(1); });
