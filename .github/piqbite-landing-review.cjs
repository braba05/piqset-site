const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch();
  for(const width of [390,1280]){
    const page=await browser.newPage({viewport:{width,height:900},locale:'sr-RS',reducedMotion:'reduce'});
    await page.goto('http://localhost:8000/piqbite.html',{waitUntil:'networkidle'});
    const figure=page.locator('.bite-demo-shot');
    const img=figure.locator('.bite-demo-shot-image');
    await figure.scrollIntoViewIfNeeded();
    await img.evaluate(el=>el.decode());
    assert.equal(await img.evaluate(el=>el.naturalWidth),1146);
    assert.equal(await img.evaluate(el=>el.naturalHeight),459);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    const box=await figure.boundingBox();
    assert.ok(box.x>=0 && box.x+box.width<=width+1);
    assert.equal(await figure.getByText('Snimak iz piqBITE demoa sa probnim podacima.').isVisible(),true);
    await page.locator('[data-i="seeprice"]').click();
    assert.equal(new URL(page.url()).hash,'#cene');
    assert.equal(new URL(page.url()).pathname,'/piqbite.html');
    assert.equal(await page.locator('#cene .pl2').count(),1);
    await page.locator('#lang').click();
    assert.equal(await figure.getByText('Screenshot from the piqBITE demo with sample data.').isVisible(),true);
    const shot=await figure.screenshot({type:'jpeg',quality:42});
    console.log('FIGURE'+width+'='+shot.toString('base64'));
    console.log(width+' px verified: real screenshot loads, both captions render, and pricing anchor stays on piqBITE.');
    await page.close();
  }
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
