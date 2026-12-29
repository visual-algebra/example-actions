const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{
    const p=await b.newPage();
    const url=process.argv[2]||pathToFileURL(path.resolve('index.html')).href;
    await p.goto(url+'#D16/subgroups?pop=graph');
    await p.locator('[data-change=locate]:visible').selectOption('h19');
    const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('.tex-download:visible').click()]);
    const file=require('node:fs').readFileSync(await dl.path(),'utf8');
    assert.match(file,/\\begin\{tikzpicture\}/);
    assert.match(file,/D_\{16\}/);
    assert.match(file,/\\langle r\^\{15\}f\\rangle/);
    assert.equal(dl.suggestedFilename(),'D16-subgroups-right.tex');
    await p.goto(url+'#home');
    const report=await p.evaluate(()=>{
      const host=document.createElement('div'),bad=[],letters=new Set();
      document.body.append(host);
      let count=0;
      for(const {key} of Actions.entries)for(const kind of Object.keys(names)){
        const s=create(key,kind);
        s.a=Actions.make(s.G,kind,s.H);
        host.innerHTML=Draw.figure(s,Draw.plan(s));
        const svg=host.firstElementChild,output=DiagramTeX.source(svg);
        count++;
        const nodes=svg.querySelectorAll('text');
        for(const n of nodes)for(const c of n.textContent)letters.add(c);
        if((output.match(/\\node\[/g)||[]).length!==nodes.length||/NaN|Infinity|undefined|\$\$/.test(output))bad.push([key,kind]);
      }
      return {count,bad,chars:[...letters].join('')};
    });
    console.log(report);
    assert.deepEqual(report.bad,[]);
  }finally{await b.close()}
})();
