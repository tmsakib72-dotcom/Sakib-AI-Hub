import * as puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  
  page.on('console', msg => {
    console.log(`[BROWSER CONSOLE ${msg.type().toUpperCase()}]: ${msg.text()}`);
  });
  page.on('pageerror', error => console.log('BROWSER PAGE ERROR:', error.stack || error.message));
  
  page.on('response', response => {
    if (!response.ok()) {
      console.log(`[REQUEST FAILED]: ${response.url()} - Status: ${response.status()}`);
    }
  });

  await page.evaluateOnNewDocument(() => {
    window.addEventListener('error', (event) => {
      console.log('BROWSER UNCAUGHT ERROR:', event.message || event.error.message);
    });
    window.addEventListener('unhandledrejection', (event) => {
      console.log('BROWSER UNHANDLED REJECTION:', event.reason?.message || event.reason);
    });
  });

  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));
  try {
    await page.click('button');
  } catch (e) {}
  await new Promise(r => setTimeout(r, 2000));
  await browser.close();
})();
