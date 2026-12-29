const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{
    const p=await b.newPage({viewport:{width:1280,height:840}});
    const url=process.argv[2]||pathToFileURL(path.resolve('dist/Group action explorer.html')).href;
    const errors=[];
    p.context().on('weberror',e=>errors.push(e.error().message));
    await p.goto(url);
    for(const more of await p.locator('.starters summary').all())await more.click();
    await p.waitForFunction(()=>document.querySelectorAll(".starter .preview").length===20);
    assert.equal(await p.locator('.starter .preview').count(),20);
    assert.equal(await p.locator('.starter svg text').count(),0);
    for(const route of ['D16/subgroups','Q32/elements/left','D6/cosets/f','D3/multiply','Q64/subgroups']){
      await p.goto(url+'#'+route);
      await p.waitForFunction(key=>document.querySelector('.group-title').textContent.replace(/\s/g,'').includes(key),route.split('/')[0]);
      if(route.startsWith('Q32'))await p.locator('.switchboard [data-g="1"]').click();
      const links=await p.locator('.popout').all();
      assert.equal(links.length,route.includes('cosets')?2:1);
      for(const link of links){
        const [t]=await Promise.all([p.waitForEvent('popup'),link.click()]);
        t.setDefaultTimeout(5000);
        await t.waitForLoadState();
        const figure=t.locator('svg.figure:visible');
        assert.equal(await figure.count(),1);
        assert((await figure.boundingBox()).width>1100);
        if(route.startsWith('Q32'))assert.equal(await t.locator('.permutation-key').innerText(),'φ(r)');
        if(route.startsWith('D16')){
          await t.locator('[data-do=fit]:visible').click();
          assert((await figure.boundingBox()).width>1500);
          await t.locator('[data-do=fit]:visible').click();
        }
        await t.setViewportSize({width:375,height:800});
        assert(await t.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route);
        await t.getByRole('link',{name:'Full app',exact:true}).click();
        await t.locator('header').waitFor();
        await t.close();
      }
    }
    assert.deepEqual(errors,[]);
    console.log('20 thumbnails and six independent diagram tabs passed');
  }finally{await b.close()}
})();
