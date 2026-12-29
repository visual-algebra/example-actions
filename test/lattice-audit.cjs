const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{
    const p=await b.newPage({viewport:{width:1400,height:960}});
    await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href);
    await p.evaluate(()=>document.fonts.ready);
    const rows=await p.evaluate(()=>{
      const report=[];
      for(const direction of ['right','left'])for(const {key} of Actions.entries){
        side=direction;
        const s=create(key,'subgroups');
        if(!s.G.reference&&!['Q32','D16'].includes(key))continue;
        panels=[s];render();
        const svg=s.el.querySelector('.graph svg.figure');
        const nodes=[...svg.querySelectorAll('.sub')].map(n=>{
          const {x,y,width:w,height:h}=n.querySelector('text').getBBox();
          const m=n.transform.baseVal.consolidate().matrix;
          const scale=n.querySelector('text').transform.baseVal.consolidate()?.matrix.a||1;return [m.e+x*scale,m.f+y,w*scale,h];
        });
        const hits=[],segments=new Map(),crowded=[];
        for(const [id,path] of [...svg.querySelectorAll('[data-edge] path[stroke]')].entries()){
          const length=path.getTotalLength(),near=new Map();
          for(let d=0;d<=length;d+=3){
            const {x,y}=path.getPointAtLength(d);
            const hit=nodes.findIndex(([l,t,w,h])=>x>l&&x<l+w&&y>t+h*.12&&y<t+h*.88);
            if(hit>=0){hits.push([id,hit]);break}
            const bin=Math.floor(x/4)+','+Math.floor(y/4);
            for(const other of segments.get(bin)||[])if(other!==id){
              // Count a sustained overlap once. Separate crossings of the
              // same curves should not be added into one long overlap.
              const last=near.get(other);
              const run=last&&d-last.d<=6?last.run+3:3;
              near.set(other,{d,run,max:Math.max(run,last?.max||0)});
            }
            if(!segments.has(bin))segments.set(bin,new Set());
            segments.get(bin).add(id);
          }
          for(const [other,{max}] of near)if(max>30)crowded.push([id,other,max]);
        }
        report.push({key:key+' '+side,hits,crowded});
      }
      return report;
    });
    console.log(rows.length,'lattices');
    for(const {key,hits,crowded} of rows)if(hits.length||crowded.length)console.log(key,hits.length,crowded.length,JSON.stringify(hits.slice(0,3)),JSON.stringify(crowded.slice(0,2)));
    assert.equal(rows.length,62);
    assert.equal(rows.flatMap(r=>r.hits).length,0);
    assert.equal(rows.flatMap(r=>r.crowded).length,0);
  }finally{await b.close()}
})();
