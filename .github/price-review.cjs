const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch();
 for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:900},locale:'sr-RS',reducedMotion:'reduce'});
   for(const file of ["piqbite.html","piqbill.html","piqbook.html","piqmatch.html","piqstart.html","piqdone.html"]){
     await page.goto('http://localhost:8000/'+file,{waitUntil:'domcontentloaded'});
     assert.equal(await page.locator('#cene').count(),1);
     assert.equal(await page.locator('#cene [data-i="x_plansh"]').count(),1);
     assert.ok(await page.locator('#cene .pl2 .pc').count()>0);
     assert.equal(await page.locator('a[href="#cene"]').count(),4);
     assert.equal(await page.locator('a[data-i="navp"], a:has(> [data-i="navp"])').evaluateAll(links=>links.every(link=>link.getAttribute('href')==='#cene')),true);
     await page.locator('a[data-i="seeprice"]').click();
     await page.waitForURL(url=>url.pathname==='/'+file && url.hash==='#cene');
     await page.waitForFunction(()=>{
       const el=document.querySelector('#cene [data-i="x_plansh"]');
       const rect=el.getBoundingClientRect();return rect.top>=0&&rect.top<window.innerHeight;
     });
     console.log(width+'px '+file+' stays on its page and reaches pricing');
   }
   await page.close();
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
