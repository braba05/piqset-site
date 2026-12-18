const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch();
  for (const width of [390, 1280]) {
    const page = await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1,locale:'sr-RS',reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://localhost:8000/piqbite.html', {waitUntil:'networkidle'});
    const heading=page.getByRole('heading',{name:'Od recepta do kupca'});
    await heading.waitFor();
    await page.evaluate(()=>document.fonts.ready);
    const journey=page.locator('.bite-journey');
    const benefit=page.locator('.bite-benefit');
    assert.equal(await journey.locator('li').count(),3);
    assert.equal(await benefit.locator('.bite-outcomes li').count(),3);
    assert.equal(await benefit.getByRole('link',{name:'Isprobaj demo'}).getAttribute('href'),'https://bite.piqset.com/demo');
    assert.equal(await benefit.getByRole('link',{name:'Isprobaj demo'}).evaluate(el=>el.getBoundingClientRect().height>=44),true);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    assert.equal(await page.locator('[data-bite-motion].bite-motion-in').count(),0);
    for(const element of [journey,benefit]){
      const box=await element.boundingBox();
      assert.ok(box.x>=0 && box.x+box.width<=width+1,JSON.stringify(box));
      assert.equal(await element.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
    }
    fs.mkdirSync('checks',{recursive:true});
    await page.screenshot({path:'checks/piqbite-'+width+'.png',fullPage:true});
    const jpg=await benefit.screenshot({path:'checks/benefit-'+width+'.jpg',type:'jpeg',quality:28});
    console.log('PREVIEW'+width+'='+jpg.toString('base64'));
    await page.locator('#lang').click();
    await page.getByRole('heading',{name:'From recipe to customer'}).waitFor();
    assert.equal(await benefit.getByRole('link',{name:'Try the demo'}).count(),1);
    assert.deepEqual(errors,[]);
    console.log(width+'px OK · Serbian and English, no overflow, accessible demo button, reduced motion');
    await page.close();
  }
  const animated=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'no-preference'});
  await animated.goto('http://localhost:8000/piqbite.html',{waitUntil:'networkidle'});
  const benefit=animated.locator('.bite-benefit');
  await benefit.scrollIntoViewIfNeeded();
  await animated.locator('.bite-benefit.bite-motion-in').waitFor();
  assert.equal(await benefit.locator('.bite-pastry-lid').evaluate(el=>getComputedStyle(el).animationName),'bite-open');
  console.log('One-time animation starts when the benefit section enters the viewport.');
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
