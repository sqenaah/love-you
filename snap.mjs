import { chromium, devices } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ ...devices['Pixel 5'] });
const p = await ctx.newPage();
await p.goto('https://sqenaah.github.io/love-you/?theme=love&name=%D4%B1%D5%B6%D5%BD');
await p.waitForTimeout(5000);
await p.screenshot({ path: 'live_mobile.png' });
// и desktop для сравнения
const p2 = await b.newPage({viewport:{width:1280,height:800}});
await p2.goto('https://sqenaah.github.io/love-you/?theme=love&name=%D4%B1%D5%B6%D5%BD');
await p2.waitForTimeout(5000);
await p2.screenshot({ path: 'live_desktop.png' });
await b.close();
