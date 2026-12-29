const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:1260,height:850}});
  p.setDefaultTimeout(3500);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  const click=key=>p.locator('[data-do="'+key+'"]').first().click();
  const url=process.argv[2]||pathToFileURL(path.resolve('index.html')).href;
  for(const route of ['D6/elements','D6/multiply/left','A4/subgroups','D6/cosets','Dic6/elements/left']){
   await p.goto(url+'#'+route);
   await p.waitForTimeout(140);
   if(route==='D6/elements'){
    const edges=()=>p.locator('.class-arrows [data-edge]').evaluateAll(ns=>ns.map(n=>n.outerHTML.replace(/ style="[^"]*"/g,'')));
    const before=await edges();
    assert.equal(await p.locator('.playback button').count(),0);
    for(const g of [1,6,6,1]){
     await p.locator('.switchboard [data-g="'+g+'"]').click();
     assert.deepEqual(await edges(),before);
     assert.match(await p.locator('.playback button').first().textContent(),g===1?/Replay r/:/Replay f/);
    }
    await click('replay');
    await p.locator('.playback [data-clip]').waitFor();
   }
   await click('compose');
   await p.locator('.composition').waitFor();
   const scrub=async t=>p.locator('.controls input').evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input',{bubbles:true}))},t);
   await scrub(600);
   for(let i=0;i<2;i++){
    await scrub(1000);
    const pos=await p.locator('[data-tile]').evaluateAll(ns=>ns.map(n=>n.getAttribute('transform')));
    assert(pos.length>0);assert.deepEqual(pos.slice(0,pos.length/2),pos.slice(pos.length/2));
    assert.match(await p.locator('.phase').textContent(),/Same permutation/);
    await p.locator('.swap').click();
   }
   await click('play');await p.waitForFunction(()=>+document.querySelector('.controls input').value>10);await click('play');
   if(route==='D6/elements'){
    await p.locator('.controls [data-clip]').click();
    await p.locator('button#preview').click();
    await p.getByText('Replay preview',{exact:true}).waitFor({timeout:13000});
    await p.locator('button#close').click();
   }
   await click('close');console.log(route,'passed');
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})();
