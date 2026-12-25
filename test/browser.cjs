const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await b.newPage({viewport:{width:1400,height:960},reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
  p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}});
  p.setDefaultTimeout(3500);
  const click=id=>p.locator('[data-do="'+id+'"]:visible').first().click();
  const count=sel=>p.locator(sel).count();
  const screen=async id=>p.screenshot({path:'/tmp/actions-preview'+id+'.png'});
  const checkWidth=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+p.url());
  for(const file of ['index.html','dist/Group action explorer.html']){
    await p.goto(pathToFileURL(path.resolve(file)).href);
    await p.evaluate(()=>document.fonts.ready);
    await checkWidth();
    const groups=()=>p.locator('#groups a').evaluateAll(links=>links.map(a=>a.hash).sort());
    const families=await groups();
    assert.equal(new Set(families).size,51);
    await click('byorder');
    assert.deepEqual(await groups(),families);
    await click('family');
    await p.locator('#groups a[href="#D7/subgroups"]').click();
    await p.locator('.quiet[href="#home"]').click();
    await p.locator('.starter[href*="D3/multiply"]').click();
    await p.locator('.pair article').first().waitFor();
    await p.locator('.quiet[href="#home"]').click();
    await p.locator('.starter[href="#A4/subgroups"]').click();
    await p.locator('.graph .node').first().waitFor();
    assert.equal(await count('.graph .node'),10);
    assert.equal(await count('td.check'),60);
    const lattice=await p.evaluate(()=>{
      const nodes=[...document.querySelectorAll('.graph .sub')];
      const labels=nodes.map(n=>n.querySelector('text'));
      const rect=n=>n.getBoundingClientRect();
      const faces=nodes.map(n=>rect(n.querySelector('.face')));
      const normal=faces[1];
      const tips=[...document.querySelectorAll('.graph [data-edge] path[fill]:not([fill="none"])')];
      const loops=tips.map(rect).filter(t=>t.top>normal.top && t.bottom<normal.bottom);
      return {
        fonts:[...new Set(labels.map(t=>t.getAttribute('font-size')))],
        row:labels.slice(2,6).sort((a,b)=>rect(a).x-rect(b).x).map(t=>t.textContent),
        fits:labels.every((t,i)=>rect(t).width<=faces[i].width),
        separate:faces[3].right<faces[6].left,
        clearLoops:loops.length===2 && loops.some(t=>t.right<normal.left) && loops.some(t=>t.left>normal.right),
        keyMatches:document.querySelector('.key svg path:last-child').getAttribute('d')===tips[0].getAttribute('d')
      };
    });
    assert.deepEqual(lattice,{fonts:['26'],row:['⟨(123)⟩','⟨(142)⟩','⟨(243)⟩','⟨(134)⟩'],
      fits:true,separate:true,clearLoops:true,keyMatches:true});
    await screen(4);
    await p.locator('.node[data-p="6"]').hover();
    assert.equal(await count('.g.lit'),4);
    await p.locator('.node[data-p="6"]').click();
    await click('map:orbit');
    await p.locator('.controls input').fill('1000');
    await click('jump');
    assert.equal(await count('.graph .node'),3);
    await p.locator('[data-h="h6"]').click();
    await click('map:conjugates');
    await p.locator('.controls input').fill('520');
    assert.equal(await count('.fibers .blue'),1);
    assert.equal(await count('.fibers .red'),2);
    await screen(5);
    await p.locator('.controls input').fill('1000');
    assert.equal(await count('.movie circle[fill="#ffc1be"]'),2);
    await click('jump');
    assert.equal(await count('.graph .node'),3);
    await click('boxes');await click('gather:3');
    const orbit=p.locator('.proof-row').nth(3);
    assert.deepEqual(await orbit.locator('.blocks').evaluateAll(nodes=>nodes.map(n=>[
      n.querySelectorAll('.blue [data-entry]').length,n.querySelectorAll('.red [data-entry]').length
    ])),[[12,0],[0,12],[0,12]]);
    assert.match(await orbit.locator('.box-index').textContent(),/N.*= 3/);
    await click('gather:3');
    assert.equal(await orbit.locator('.partition button').count(),3);
    await click('examples');await click('example:1');
    await click('orders');assert.equal(await count('td.check'),72);
    await click('boxes');await p.waitForTimeout(600);await screen(6);await click('collect');await p.waitForTimeout(500);await screen(9);
    assert.equal(await count('.partition'),12);
    assert.equal(await count('.partition .blue [data-entry]'),72);
    assert.equal(await count('.partition .red [data-entry]'),72);
    await click('collect');
    assert.equal(await count('.partition'),12);
    await click('boxes');await click('kind:cosets');
    await p.locator('[data-h="f"]').click();
    await p.locator('[data-change="layout"]').selectOption('cover');
    assert.equal(await count('.graph .node'),12);
    await p.locator('.g[data-g="1"]').click();
    await p.locator('[data-change="representative"]').selectOption('f');
    await screen(10);
    await click('sym:1');
    await p.locator('[data-change="symmetry"]').selectOption('1');
    await click('map:collapse');
    await p.locator('.controls input').fill('1000');
    await click('close');await click('conjugate');await click('rep:1');await click('jump');
    await click('side');await click('useSide:left');
    await click('map:conjugates');await click('reverse');await click('close');
    await click('side');await click('useSide:right');await click('examples');await click('example:5');
    await screen(7);
    assert.equal(await count('.symmetry'),8);
    const first=p.locator('article').first();
    assert.equal(await first.locator('.coset-band .dot').count(),2);
    assert(await first.locator('.lattice .class-ring').count()>0);
    await click('pickerClasses');
    assert.equal(await first.locator('.lattice .class-ring').count(),0);
    await click('pickerClasses');
    await first.locator('[data-change="layout"]').selectOption('cover');
    assert.equal(await first.locator('.graph .node').count(),24);
    await first.locator('[data-change="layout"]').selectOption('auto');
    await click('single');await click('group');await click('byorder');await click('pick:D4');
    await click('kind:elements');await click('display');await p.locator('[data-change="loops"]').uncheck();await click('close');
    await p.locator('[data-change="layout"]').selectOption('cycles');
    await click('gens');await click('apply');await click('compare');await p.locator('.g[data-g="1"]').first().click();
    assert.equal(await count('.g.lit'),2);await click('single');
    await click('group');await click('pick:D7');await click('kind:subgroups');
    const arrangement=p.locator('[data-change="ordering"]');
    assert.equal(await arrangement.inputValue(),'blue');
    const positions=()=>p.locator('.graph .sub').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('transform')));
    const folded=await positions();
    await arrangement.selectOption('red');
    assert.notDeepEqual(await positions(),folded);
    await click('group');await click('pick:Dic12');await click('kind:multiply');
    await p.locator('[data-change="layout"]').selectOption('octagon');
    assert.equal(await count('.graph [data-edge="12"] path[stroke]'),24);
    await click('group');await click('pick:D5');await click('kind:subgroups');await click('boxes');
    const rowCounts=()=>p.locator('.proof-row').evaluateAll(rows=>Object.values(rows.reduce((counts,row)=>{
      const y=row.offsetTop;
      counts[y]=(counts[y]||0)+1;
      return counts;
    },{})));
    await p.waitForTimeout(500);
    assert.deepEqual(await rowCounts(),[2,2]);
    await click('collect');
    assert.deepEqual(await rowCounts(),[2,2]);
    await click('examples');await click('example:0');
    await p.setViewportSize({width:390,height:844});await checkWidth();await p.waitForTimeout(350);await screen(8);
    await click('kind:cosets');await checkWidth();
    await click('group');await click('pick:S4xC2');await checkWidth();
    assert.equal(await count('.face-key button'),6);
    assert.equal(await count('.lattice .sub'),98);
    assert.equal(await count('.graph .node [fill="#becfff"]'),2);
    await click('fit');
    await p.locator('[data-change="locate"]').selectOption('h36');
    assert.equal(await count('.pan-lattice.fit'),0);
    await p.locator('[data-h="h36"]').click();
    assert.equal(await count('.graph .node'),8);
    await click('kind:multiply');
    assert.equal(await count('.graph .node'),48);
    assert.equal(await count('.graph [data-edge]'),72);
    await p.setViewportSize({width:1400,height:960});
    assert.deepEqual(errors,[]);
    console.log(file+' passed');
  }
  await p.emulateMedia({reducedMotion:'no-preference'});
  await click('examples');await click('example:3');
  for(const action of ['conjugates','collapse']){
    await click('map:'+action);
    await p.waitForTimeout(300);
    assert.equal(await p.locator('.controls input').inputValue(),'0');
    assert.equal(await p.locator('.controls [data-do="play"]').textContent(),'Play');
    if(action==='conjugates')await click('close');
  }
  await click('play');
  await p.waitForFunction(()=>document.querySelector('.controls input').value==='1000',null,{timeout:7000});
  await click('reverse');await p.waitForTimeout(350);await click('play');
  assert((await p.locator('.controls input').inputValue())<1000);
  await click('close');await click('kind:subgroups');await click('boxes');
  await click('gather:1');await p.waitForTimeout(1700);
  await click('gather:1');
  await click('boxes');
  for(const width of [375,1360]){
    await p.setViewportSize({width,height:850});
    const overflow=await p.evaluate(()=>{
      const fail=[];
      for(const e of Actions.entries)for(const k of Object.keys(names)){
        panels=[create(e.key,k)];render();
        if(document.documentElement.scrollWidth>innerWidth+2)fail.push([e.key,k,document.documentElement.scrollWidth]);
      }
      return fail;
    });
    console.log(width,overflow);
    assert.deepEqual(overflow,[]);
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})();
