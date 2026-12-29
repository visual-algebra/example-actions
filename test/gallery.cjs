const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const errors=[],p=await browser.newPage({viewport:{width:390,height:844}});
  p.on('pageerror',err=>errors.push(err.message));
  p.setDefaultTimeout(8000);
  const targets=process.argv[2]?[process.argv[2]]:['index.html','dist/Group action explorer.html'].map(f=>pathToFileURL(path.resolve(f)).href);
  for(const url of targets){
    await p.goto(url);
    await p.locator('.starters').waitFor();
    assert.equal(await p.locator('.starter:visible').count(),8);
    assert.equal(await p.locator('.starter[href="#SD8/cosets/h10"]:visible').count(),1);
    for(const more of await p.locator('.starters summary').all())await more.click();
    await p.waitForFunction(()=>document.querySelectorAll('.home .starter').length===60);
    const links=await p.locator('.home .starter').evaluateAll(rows=>rows.map(row=>[row.hash,row.innerText]));
    assert.equal(new Set(links.map(item=>item[0])).size,60);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await p.locator('[data-do=examples]').click();
    assert.equal(await p.locator('.gallery').count(),4);
    for(const summary of await p.locator('.gallery summary').all())await summary.click();
    await p.waitForFunction(()=>document.querySelectorAll('.gallery .starter').length===60);
    assert.deepEqual(await p.locator('.gallery .starter').allTextContents(),await p.locator('.home .starter').allTextContents());
    assert.ok(await p.locator('#dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    const issues=await p.evaluate(()=>{
      const bad=[];
      for(const row of document.querySelectorAll('.gallery .starter')){
        const path=examples[+row.dataset.do.split(':')[1]][0];
        if(/NaN|Infinity|undefined/.test(row.innerHTML))bad.push(path);
        if(path.includes('/subgroups')&&row.querySelector('svg.preview g'))bad.push('Loop in '+path);
      }
      return bad;
    });
    assert.deepEqual(issues,[]);
    await p.locator('.gallery[data-kind=cosets] .starter').nth(1).click();
    assert.equal(await p.locator('.graph .node').count(),8);
    assert.match(await p.locator('#va-example').textContent(),/Galois/);
    assert.match(p.url(),/#SD8\/cosets\/h10$/);
    await p.locator('[data-do=examples]').click();
    assert.equal(await p.locator('.gallery[open] .starter[aria-current]').count(),1);
    await p.keyboard.press('Escape');
    const bad=await p.evaluate(()=>{
      const issues=[];
      for(const direction of ['right','left']){
        side=direction;
        for(const [kind,{ids}] of Object.entries(cards)){
          let order=0;
          for(const [index,id] of ids.entries()){
            const [path]=examples[id],s=create(...path.split('/'));
            if(index>=2){
              if(s.G.size<order)issues.push('order '+path);
              order=s.G.size;
            }
            if(kind!==s.kind||path!==actionRoute(s))issues.push(path);
            s.a=Actions.make(s.G,kind,s.H);
            if(path==='SD8/cosets/h10'&&(s.H.members.join(',')!=='0,8'||s.a.kernel.members.length!==1))issues.push(path);
            const svg=Draw.figure(s,Draw.plan(s));
            if(/NaN|Infinity|undefined/.test(svg+preview(id,true)))issues.push('svg '+path);
          }
        }
      }
      return issues;
    });
    assert.deepEqual(bad,[]);
    assert.deepEqual(errors,[]);
    console.log('60 examples, both directions, home and menu passed',url);
  }
 }finally{await browser.close()}
})();
