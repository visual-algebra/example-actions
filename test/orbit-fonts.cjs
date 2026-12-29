const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{
    const p=await b.newPage({viewport:{width:1400,height:950}});
    await p.goto(process.argv[2]||require('url').pathToFileURL(require('path').resolve('index.html')).href);
    await p.evaluate(()=>document.fonts.ready);
    const result=await p.evaluate(()=>{
      const out=[],sizes=[];
      let nodes=0;
      const host=document.createElement('div');document.body.append(host);
      for(const {key} of Actions.entries)for(const kind of ['subgroups','elements']){
        const s=create(key,kind);
        s.layout=kind==='subgroups'?'orbits':'auto';
        s.a=Actions.make(s.G,s.kind,s.H);
        const plan=Draw.plan(s);
        for(const [i,[x,y]] of plan.pts.entries())for(const [u,v] of plan.pts.slice(i+1))
          if(Math.hypot(x-u,y-v)<2*plan.rx[i]+10)throw Error(key+' '+kind+' crowded nodes');
        host.innerHTML='<svg>'+plan.front+'</svg>';
        for(const node of host.querySelectorAll('.node')){
          const r=node.querySelector('circle').r.baseVal.value;
          nodes++;
          const lines=node.querySelectorAll('text');
          for(const line of lines){
            const width=line.getComputedTextLength();
            const ratio=width/(r*2);
            if(!width||ratio>(lines.length>1 ? .84:.96))out.push([key,kind,line.textContent,ratio]);
            if(key==='D16'&&kind==='subgroups')sizes.push(650*parseFloat(line.getAttribute('font-size'))/Math.max(...plan.box.slice(2)));
          }
        }
      }
      return [nodes,out.length,out.sort((a,b)=>b[3]-a[3]).slice(0,12),Math.min(...sizes),Math.max(...sizes)];
    });
    console.log(result);
    assert.equal(result[1],0);
    assert(result[3]>11);
  }finally{await b.close()}
})();
