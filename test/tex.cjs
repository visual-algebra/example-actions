const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{
    const p=await b.newPage();
    const url=process.argv[2]||pathToFileURL(path.resolve('index.html')).href;
    await p.goto(url+'#D16/subgroups?pop=graph');
    await p.locator('[data-change=locate]:visible').selectOption('h19');
    await p.getByRole('button',{name:'View TikZ'}).click();
    const code=await p.locator('#tikz-view textarea').inputValue();
    assert.ok(code.startsWith('\\begin{tikzpicture}')&&code.endsWith('\\end{tikzpicture}'));
    for(const name of ['latEdge','axisText','rEdge','fEdge','labelBg','labelText'])
      assert.ok(code.includes('\\definecolor{'+name+'}'),name);
    assert.ok(code.includes('fill=rEdge')&&code.includes('draw=rEdge'));
    assert.doesNotMatch(code,/vaColor|line width=[0-9]/);
    assert.ok(code.includes('\\def\\latWidth{0.332pt}')&&code.includes('line width=\\latWidth'));
    assert.ok(code.includes('line width=\\edgeWidth')&&code.includes('scale=\\labelScale'));
    await p.getByRole('button',{name:'Copy TikZ'}).click();
    await p.getByText('Copied!',{exact:true}).waitFor({timeout:4000});
    const [dl]=await Promise.all([p.waitForEvent('download'),p.getByText('Download standalone .tex').click()]);
    const file=require('node:fs').readFileSync(await dl.path(),'utf8');
    assert.ok(file.includes(code));
    const format=p.getByLabel('TikZ format');
    assert.equal(await format.inputValue(),'generic');
    const sty=p.getByRole('link',{name:'Download visualalgebra.sty'});
    assert.equal(await sty.count(),0);
    await format.selectOption('va');
    const [pkg]=await Promise.all([p.waitForEvent('download'),sty.click()]);
    assert.equal(pkg.suggestedFilename(),'visualalgebra.sty');
    const fs=require('node:fs');
    assert.deepEqual(fs.readFileSync(await pkg.path()),fs.readFileSync('visualalgebra.sty'));
    const custom=await p.locator('#tikz-view textarea').inputValue();
    assert.ok(custom.includes('\\<r^{15}f\\>')&&custom.includes('\\path[rr,'));
    const [va]=await Promise.all([p.waitForEvent('download'),p.getByText('Download standalone .tex').click()]);
    const full=require('node:fs').readFileSync(await va.path(),'utf8');
    assert.ok(full.includes('\\usepackage{visualalgebra}')&&full.includes(custom));
    await format.selectOption('generic');
    assert.equal(await sty.count(),0);
    assert.equal(await p.locator('#tikz-view textarea').inputValue(),code);
    await p.keyboard.press("Escape");
    assert.equal(await p.locator("#tikz-view:visible").count(),0);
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
        const svg=host.firstElementChild;
        for(const va of [false,true]){
        const output=DiagramTeX.source(svg,va);
        count++;
        const nodes=svg.querySelectorAll('text');
        for(const n of nodes)for(const c of n.textContent)letters.add(c);
        if((output.match(/\\node\[/g)||[]).length!==nodes.length||/NaN|Infinity|undefined|\$\$/.test(output))bad.push([key,kind,va]);
        }
      }
      return {count,bad,chars:[...letters].join('')};
    });
    console.log(report);
    assert.deepEqual(report.bad,[]);
  }finally{await b.close()}
})();
