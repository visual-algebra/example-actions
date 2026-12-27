// Shared SVG coordinates for the interactive figures and the animations.
const Draw=(()=>{
  const cycles=typeof module==='undefined'?Actions.cycles:require('./actions').cycles;
  const inks=['#ed2928','#164be0','#30a214','#9e43cd','#e07a03','#009cab','#ae275e'];
  const arrowhead=(typeof module==='undefined'?diagramsFor:require('./diagrams')).arrowhead;
  function keyEdge(i,directed){
    return '<svg width="32" height="14" viewBox="0 0 32 14" aria-hidden="true" fill="'+inks[i]+'">'+
      '<path stroke="'+inks[i]+'" stroke-width="2.6" stroke-linecap="round" d="M2 7H'+(directed?23:30)+'"/>'+
      (directed?'<path transform="translate(31 7)" d="'+arrowhead+'"/>':'')+'</svg>';
  }
  const fills=['#b4dcfa','#f6c1ae','#afe6ce','#e3c8f6','#f8df87','#a6e1e5','#f6c0de'];
  const fiber=i=>fills[i]||'hsl('+((137*i)%360)+' 63% 81%)';
  const cosetColor=blue=>blue?'#becfff':'#ffc1be';
  const pos=(i,n,r,x=0,y=0)=>[x+r*Math.cos(2*Math.PI*i/n),y-r*Math.sin(2*Math.PI*i/n)];
  const font=(str,width,max=22)=>Math.min(max,width/(str.replace(/[_^]/g,'').length*.54+.13));
  const label=(s,i,a=s.a)=>{
    if(a.kind==='subgroups')return s.types?s.G.subgroups[i].type:s.name(s.G.subgroups[i]);
    if(!a.cos)return s.word(i);

    const x=a.cos.sets[i][0];
    return !x?'H':s.G.side==='right'?'H'+s.word(x):s.word(x)+'H';
  };
  const em=str=>Array.from(str.replace(/[_^](\d+)/g,(_,v)=>':'.repeat(v.length))).reduce((w,c)=>
      w+('  '.includes(c)?0.17:c===','?0.29:c===':'?0.36:'⟨⟩'.includes(c)?0.39:'GACDQXYZ−×⋊'.includes(c)?0.8:0.54),0);
  // Keep a straight inclusion edge clear of every intervening label.
  // At the top and bottom of its rectangle the line must stay on the
  // same side as in the book. Each constraint is linear in the x positions.
  function clearCovers(subs,pts,rx,ry){
    const rules=[];
    const gap=(distance,terms)=>distance-terms.reduce((sum,[i,c])=>sum+c*pts[i][0],0);
    const byId=new Map(subs.map((h,i)=>[h.id,i]));
    for(const [i,h] of subs.entries())for(const id of h.over){
      const j=byId.get(id),[x,y]=pts[i],[u,v]=pts[j];
      pts.forEach(([cx,cy],k)=>{
        if(cy>=y||cy<=v)return;
        const t=(y-cy)/(y-v),pad=(ry[k]+4)/(y-v);
        const side=(1-t)*x+t*u<cx?-1:1;
        for(const f of [t-pad,t+pad]){
          rules.push([rx[k]+4,[[i,(1-f)*side],[j,f*side],[k,-side]]]);
        }
      });
    }
    if(!rules.some(rule=>gap(...rule)>0))return;
    // Preserve the order of the labels and leave space for action arrows.
    for(const [i,[x,y]] of pts.entries())for(const [j,[u,v]] of pts.entries()){
      if(y===v&&x<u)rules.push([Math.min(u-x,Math.max(87,rx[i]+rx[j]+19)),[[j,1],[i,-1]]]);
    }
    // Project onto each violated constraint, sharing the smallest possible
    // horizontal adjustment across the two endpoints and the label.
    for(let pass=0;pass<300;pass++){
      let moved=false;
      for(const [distance,terms] of rules){
        const delta=gap(distance,terms);
        if(delta<.1)continue;
        const step=delta/terms.reduce((sum,[,c])=>sum+c*c,0);
        for(const [i,c] of terms)pts[i][0]+=step*c;
        moved=true;
      }
      if(!moved)break;
    }
  }
  // Permute only the slots of a single conjugacy class. Follow one
  // generator at a time, using the other to find the next cycle. For a
  // polygon, following the reflection first puts opposite partners together.
  function reorder(s,pts){
    const [first,other]=s.ordering==='blue'?[1,0]:[0,1];
    const p=s.a.perms[s.gens[first]],q=s.a.perms[s.gens[other]];
    for(const orbit of s.a.orbits){
      if(orbit.length<4)continue;
      const slots=orbit.map(i=>pts[i]).sort(([x],[u])=>x-u);
      const unused=new Set(orbit);
      const start=orbit.find(i=>p[i]===i)??orbit[0];
      // Fold an odd polygon about its fixed point. The two arms then
      // follow the other generator in opposite directions without tangles.
      const walk=cycles(q).find(c=>c.includes(start));
      if(p[start]===start&&walk.length===orbit.length&&orbit.every(i=>p[p[i]]===i&&p[q[p[q[i]]]]===i)){
        let j=start,k=0;
        do{
          pts[j]=slots[k++];
          if(p[j]!==j)pts[p[j]]=slots[k++];
          j=q[j];
        }while(k<slots.length);
        continue;
      }
      let i=start;
      for(const slot of slots){
        pts[i]=slot;
        unused.delete(i);
        i=unused.has(p[i])?p[i]:unused.has(q[i])?q[i]:unused.values().next().value;
      }
    }
  }
  function lattice(s,picker=false){
    const {G,d}=s,subs=G.subgroups,geo=d.geometry.lattice(false);
    const orders=[...new Set(subs.map(h=>h.members.length))];
    // Retain the book coordinates from Small group explorer, including
    // its deliberate gaps between orders that share a composition length.
    // The older group models store their columns separately.
    const a4=G.key==='A4',isRight=G.side==='right',hex=geo.hexagon;
    const columns={
      A4:[440,680,0,isRight?372:248,isRight?248:372,124,510,isRight?680:850,isRight?850:680,440],
      Dic6:[241,87,334,422,510,87,241,241],
      Q8:[270,135,270,405,270,270],
      // The six sites above ⟨r³⟩ in the Dic₆ lattice, at 2/3 scale.
      D3:[224,112,224+112/3,224+392/3,448,224],
      D4:G.key==='D4'?subs.map(h=>270+125*h.col):null,
      D5:[236,83,176,263,350,437,524,166]
    };
    const levels=G.key==='D3'?[0,112,192,336]:a4?[0,184,276,368,552]:columns[G.key]?orders.map((_,i)=>(G.key==='D4'?120:99)*i):
      geo.ys.map(y=>y-geo.ys[0]);
    // Give shallow lattices room for loops and the arcs spanning wide rows.
    const widen=G.key==='Dic12'?1.25:/^SA/.test(G.key)?1.4:1;
    const hexAction=G.key==='D6'&&!picker;
    const spacing=hexAction?1.22:widen;
    const span=columns[G.key]||Object.values(geo.xs);
    const breadth=widen*(Math.max(...span)-Math.min(...span));
    const stretch=G.key==='D4'||a4||hex||subs.length>=90?1:Math.max(1,Math.min(2.7,
      (G.custom?Math.max(breadth*.69,Math.min(breadth,520),128*(orders.length-1)):breadth)/levels.at(-1)));
    if(stretch>1)levels.forEach((v,i)=>levels[i]=v*stretch);
    // Two successive levels of long arcs need room on *both* sides of
    // their shared gap, particularly in the 2-groups of order 32.
    const widest=orders.map(n=>Math.max(...subs.filter(h=>h.members.length===n).map(h=>h.conjugates.length)));
    if(!picker&&G.custom&&Number.isInteger(Math.log2(G.size))){
      for(let i=1;i<levels.length;i++){
        if(Math.min(widest[i],widest[i-1])<4||Math.max(widest[i],widest[i-1])<6)continue;
        const extra=Math.max(0,315-(levels[i]-levels[i-1]));
        for(let k=i;k<levels.length;k++)levels[k]+=extra;
      }
    }
    const pts=subs.map((h,i)=>[columns[G.key]?.[i]??spacing*geo.xs[h.id],levels[orders.indexOf(h.members.length)]]);
    if(!picker&&s.ordering&&s.ordering!=='auto')reorder(s,pts);
    const k=s.a.aut,interval=picker&&k?k.interval:[];
    const names=subs.map(h=>s.types?h.type:s.name(h));
    const maxSize=hex?38*widen:!G.custom||a4?26:Math.max(28,Math.min(picker?46:42,Math.round(breadth/(picker?20:31))));
    const rx=pts.map(([x,y],i)=>{
      if(hex){
        const h=subs[i];
        if(s.types)return (h.id==='G'?63:39)*widen;
        if(h.gens.length>1)return (h.members.length===G.size/2?67:picker?48:hexAction?51:41)*widen;
        return Math.min(h.members.length===G.size/6?picker||hexAction?40:34:53,4+19*em(names[i]))*widen;
      }
      if(!G.custom)return Math.min(G.key==='D4'?50:42,3+13*em(names[i]));
      if(a4&&!s.types&&s.notation==='perm')return [30,121,45,45,45,45,64,64,64,27][i];
      const near=Math.min(260,...pts.filter(([a,b])=>b===y&&a!==x).map(([a])=>Math.abs(a-x)));
      return Math.min(near*(picker?.45:.39),4+em(names[i])*maxSize/2);
    });
    const ry=pts.map(()=>hex?28*widen:Math.round(maxSize*.7));
    clearCovers(subs,pts,rx,ry);
    const xs=pts.map(p=>p[0]),height=levels.at(-1);
    const margin=hexAction?135:hex?112*widen:G.key==='Dic6'?112:columns[G.key]&&!a4?78:Math.max(105,maxSize*3.4);
    const left=Math.min(...xs)-margin,right=Math.max(...xs)+margin;
    const numberSize=hex?34*widen:Math.min(44,Math.max(21,Math.round((right-left)/38),Math.round(height/30)));
    const headingSize=hex?28*widen:Math.round(numberSize*.81);
    const gutter=hex?36*widen:Math.max(34,headingSize*1.48);
    const pad=Math.max(57,maxSize*(s.gens?.length>2?2.3:1.6));
    const box=[left-gutter,-pad,right-left+2*gutter,height+2*pad];
    let back='',front='';
    const hi=h=>interval.includes(h);
    if(picker||s.inclusions)subs.forEach((h,i)=>h.over.forEach(id=>{
      const j=subs.indexOf(G.byId[id]);
      back+='<path data-bottom="'+h.id+'" data-top="'+id+'" class="cover '+(hi(h)&&hi(subs[j])?'interval':'')+'" d="M'+pts[i]+' L'+pts[j]+'"/>';
    }));
    for(const [x,title] of [[left,'Index'],[right,'Order']]){
      back+='<g class="axis" font-size="'+numberSize+'"><text x="'+x+'" y="-31" font-size="'+headingSize+'">'+title+'</text>'+orders.map((n,i)=>
        '<text x="'+x+'" y="'+(levels[i]+numberSize*.3)+'">'+(x===left?G.size/n:n)+'</text>').join('')+'</g>';
    }
    const outlines=picker&&s.pickerClasses;
    if(outlines)for(const h of subs.filter(h=>h.id===h.rep&&h.conjugates.length>1)){
      const ids=h.conjugates.map(id=>subs.indexOf(G.byId[id])).sort((a,b)=>xs[a]-xs[b]);
      const parts=[];
      for(const i of ids){
        const last=parts.at(-1)?.at(-1);
        if(last===undefined||pts.some(([x,y])=>y===pts[i][1]&&xs[last]<x&&x<xs[i]))parts.push([]);
        parts.at(-1).push(i);
      }
      for(const part of parts){
        const i=part[0],j=part.at(-1);
        back+='<rect class="class-ring" x="'+(xs[i]-rx[i]-3)+'" y="'+(pts[i][1]-ry[i]-7)+'" width="'+(xs[j]-xs[i]+rx[i]+rx[j]+6)+'" height="'+(ry[i]*2+14)+'" rx="16"/>';
      }
    }
    subs.forEach((h,i)=>{
      const status=picker&&s.a.cos?(h===s.H?' selected':hi(h)?' between':''):s.normal&&h.normal?' normal':'';
      const attr=picker?'data-h="'+h.id+'"':'data-p="'+i+'"';
      const size=a4?26:Math.min(maxSize,(rx[i]*2-6)/em(names[i]));
      front+='<g '+attr+' class="node sub'+status+'" tabindex="0" role="button" aria-label="'+d.plain(s.name(h))+'" transform="translate('+pts[i]+')"><title>'+d.plain(s.name(h)+' ≅ '+h.type)+' · '+(h.normal?'Normal subgroup':h.conjugates.length+' conjugates')+'</title><rect class="face" x="'+(-rx[i])+'" y="'+(-ry[i])+'" width="'+(2*rx[i])+'" height="'+(2*ry[i])+'" rx="10"/>'+d.label(0,0,names[i],size)+'</g>';
    });
    return {pts,rx,ry,back,front,ids:subs.map((_,i)=>i),box,lattice:true,hex,stretch,maxSize};
  }
  // Keep the order, using the fewest rows. Among equal row counts,
  // prefer even item counts and then similar amounts of unused space.
  function balancedRows(widths,limit,gap=0){
    const n=widths.length,best=[];
    best[n]={rows:0,cost:0};
    for(let i=n-1;i>=0;i--){
      let used=0;
      for(let j=i;j<n;j++){
        used+=Math.min(widths[j],limit)+(j===i?0:gap);
        if(used>limit)break;
        const next=best[j+1],rows=next.rows+1;
        const cost=next.cost+(j-i+1)**2+((limit-used)/limit)**2;
        if(!best[i]||rows<best[i].rows||rows===best[i].rows&&cost<=best[i].cost)
          best[i]={rows,cost,end:j+1,used};
      }
    }
    const result=[];
    for(let i=0;i<n;i=best[i].end)result.push({start:i,...best[i]});
    return result;
  }
  function arrange(a,orbits){
    // Pack orbit components into balanced rows. Follow a long generator
    // cycle whenever one exists so that the visible order has meaning.
    const pts=[],blocks=orbits.map(o=>{
      const n=o.length,r=n===1?0:n===2?56:Math.max(74,Math.min(108,n*22),n*17);
      const cycle=[...a.G.gens.map(g=>a.perms[g]),...a.perms].map(p=>cycles(p).find(c=>c.includes(o[0]))).find(c=>c.length===n);
      return {ids:cycle||o,r,w:2*r+142,h:n<=2?134:2*r+139};
    });
    const limit=Math.max(...blocks.map(b=>b.w),Math.sqrt(blocks.reduce((t,b)=>t+b.w*b.h,0)*1.7));
    blocks.sort((a,b)=>b.h-a.h);
    const rows=balancedRows(blocks.map(b=>b.w),limit+20).map(({start,end,used})=>
      ({w:used,h:blocks[start].h,blocks:blocks.slice(start,end)}));
    let y=0;
    for(const row of rows){
      let x=-row.w/2;
      for(const b of row.blocks){
        b.ids.forEach((id,j)=>pts[id]=pos(j,b.ids.length,b.r,x+b.w/2,y+row.h/2));
        x+=b.w;
      }
      y+=row.h;
    }
    return pts;
  }
  function cosetLayout(s,a){
    const {G,H,points}=a;
    // The two degree-12 examples on slides 96–97. The automorphisms are
    // quarter turns in the first, and two perpendicular mirrors in the second.
    const fromRight=coords=>{
      if(G.side==='right')return coords;
      const right=G.partition(H,'right');
      return a.cos.sets.map(c=>coords[right.of[G.inverse(c[0])]]);
    };
    if(G.key==='S4xC2'&&H.id==='h23')return s.d.geometry.cubeFaces(H);
    if(G.key==='D3xC4'&&H.id==='h18')return fromRight(points.map(i=>pos(Math.floor(i/3),4,280-100*(i%3))));
    if(G.key==='S4'&&H.id==='h20'){
      const p=[];
      [0,6,1,7].forEach((v,j)=>p[v]=pos(j,4,96));
      [4,8,10,3,5,11,9,2].forEach((v,j)=>p[v]=pos(j+.5,8,223));
      return fromRight(p);
    }
    if(H.normal&&H.index<=8)return s.d.quotientPositions(H);
    const full=G.gens.map(g=>cycles(a.perms[g])).find(c=>c.length===1);
    if(full)return points.map(i=>pos(full[0].indexOf(i),points.length,Math.max(125,points.length*18)));
    // Products often have a generator acting in equal cycles and a
    // second one taking a whole cycle to the next. Align their spokes.
    for(const g of G.gens){
      const rows=cycles(a.perms[g]),n=rows[0].length;
      if(n<3||rows.length>4||!rows.every(row=>row.length===n))continue;
      const pts=[],queue=[rows[0]];
      for(const row of queue){
        row.forEach((i,k)=>pts[i]=pos(k,n,Math.max(112,n*18)+queue.indexOf(row)*116));
        for(const h of G.gens){
          const next=row.map(i=>a.perms[h][i]);
          if(queue.some(r=>r.includes(next[0])))continue;
          if(rows.some(r=>next.every(i=>r.includes(i))))queue.push(next);
        }
      }
      if(queue.length===rows.length&&queue.every(row=>{
        const step=row.indexOf(a.perms[g][row[0]]);
        return (step===1||step===n-1)&&row.every((i,k)=>a.perms[g][i]===row[(k+step)%n]);
      }))return pts;
    }
    const orbits=points.filter(i=>a.aut.symmetries.every(p=>p[i]>=i)).map(i=>a.aut.symmetries.map(p=>p[i]));
    if(orbits.length>1&&orbits.length<=4&&a.aut.blue.length>=3){
      const pts=[];
      orbits.forEach((o,j)=>o.forEach((v,k)=>pts[v]=pos(k,o.length,Math.max(90,o.length*15)+j*94)));
      return pts;
    }
    return points.map(i=>pos(i,points.length,Math.max(125,points.length*16)));
  }
  function plan(s,a=s.a,ids=null){
    const {d,G}=s;
    if(a.kind==='subgroups'&&!ids&&s.focus<0&&s.layout!=='orbits')return lattice(s);
    const orbits=ids?a.orbits.filter(o=>ids.includes(o[0])):s.focus>=0?[a.orbits[s.focus]]:a.orbits;
    const visible=orbits.flat();
    let pts,back='',front='',routes,box;
    if(a.kind==='multiply'||a.cos&&a.H.id==='e'){
      const base=d.layout({gens:s.gens,layout:s.layout==='octagon'?'octagon':'auto'});
      pts=base.pts;
      box=d.cayleyBox(base);
      routes=d.cayleyRoutes(base,s.gens);
    }else if(a.cos)pts=cosetLayout(s,a);
    else if(a.kind==='elements'&&s.focus<0&&!ids&&['cayley','cycles'].includes(s.layout)){
      const cycle=s.layout==='cycles'&&a.kind==='elements';
      const base=cycle?d.geometry.cycles():d.layout({gens:G.gens,layout:'auto'});
      pts=base.pts;
      if(a.kind==='elements'){
        const paths=cycle?base.paths:G.gens.flatMap(g=>cycles(G.elements.map(x=>G.step(x,g))));
        back=paths.map(c=>'<path class="cover" d="M'+c.map(i=>pts[i]).join(' L')+' Z"/>').join('');
      }
    }else pts=arrange(a,orbits);
    // Detect the action on the orbit, not the ambient group. A dicyclic
    // group can act on a conjugacy class by rotations and reflections too.
    const rim=[],ringSteps=[];
    if(!routes&&!back)for(const o of orbits){
      const n=o.length;
      if(n<3)continue;
      const g=s.gens[0],cycle=cycles(a.perms[g]).find(c=>c.includes(o[0]));
      if(cycle.length!==n)continue;
      const mirror=s.gens.slice(1).map(h=>a.perms[h]).find(p=>{
        const k=cycle.indexOf(p[cycle[0]]);
        return cycle.every((i,j)=>p[i]===cycle[(k-j+n)%n]);
      });
      if(!mirror)continue;
      const cx=o.reduce((t,i)=>t+pts[i][0],0)/n,cy=o.reduce((t,i)=>t+pts[i][1],0)/n;
      const radius=Math.hypot(pts[o[0]][0]-cx,pts[o[0]][1]-cy);
      const offset=cycle.indexOf(mirror[cycle[0]])/2;
      // Leave a full node's clearance between a fixed vertex and
      // the adjacent chord. The points remain on a common circle.
      const step=2*Math.PI/n;
      const angles=cycle.map((_,k)=>{
        const t=(k-offset)*step;
        if(n<9)return t;
        const limit=1.20*29/radius;
        if(Math.abs(Math.cos(t))<.05||Math.abs(Math.sin(t))<.01)return t;
        const fixed=cycle.some(i=>mirror[i]===i);
        const adjacent=fixed&&Math.abs(Math.abs(Math.sin(t))-Math.sin(step))<.001;
        return adjacent?Math.atan2(Math.sin(t),Math.cos(t))+
          Math.sign(Math.sin(2*t))*Math.max(0,Math.acos(1-limit)-step):t;
      });
      cycle.forEach((i,k)=>{
        const t=angles[k],delta=angles[(k+1)%n]-t;
        pts[i]=[cx+radius*Math.cos(t),cy-radius*Math.sin(t)];
        if(g===1)rim[i]=-2*Math.PI/n;
        ringSteps[i]={g,sweep:-Math.atan2(Math.sin(delta),Math.cos(delta))};
      });
    }
    const names=visible.map(i=>label(s,i,a));
    const long=Math.max(...names.map(w=>w.length));
    const r=routes?23:Math.min(53,Math.max(26,long*3.9+8));
    if(r>30)pts=pts.map(([x,y])=>[x*r/29,y*r/29]);
    const rx=pts.map(()=>r),ry=pts.map(()=>r);
    for(const [j,i] of visible.entries()){
      const w=names[j],blue=a.aut?.blue.includes(i);
      const point=s.preimage?s.preimage[i]:i;
      const fill=s.preimage?fiber(point):a.cos?cosetColor(blue):routes||a.kind==='elements'&&s.layout==='cayley'&&back?'#dfe1e3':'#f4f7f8';
      const title=s.preimage?d.plain(w+' ∈ '+s.point(point)):d.plain(w+' · stab = '+s.name(a.stab[i]));
      front+='<g class="node" role="button" tabindex="0" data-site="'+i+'" data-p="'+point+'" transform="translate('+pts[i]+')" aria-label="'+title+'"><title>'+title+'</title><circle class="face" r="'+r+'" fill="'+fill+'"/>'+d.label(0,0,w,G.key==='S4xC2'?Math.min(23,(2*r-8)/em(w)):font(w,2*r-4,24))+'</g>';
    }
    if(!box)box=d.geometry.bounds(visible.map(i=>pts[i]),r+53);
    const outward=[];
    for(const o of orbits)if(o.length>1){
      const cx=o.reduce((t,i)=>t+pts[i][0],0)/o.length,cy=o.reduce((t,i)=>t+pts[i][1],0)/o.length;
      for(const i of o)outward[i]=Math.atan2(pts[i][1]-cy,pts[i][0]-cx);
      // If a generator walks a regular polygon, route its entire cycle
      // together. Individual collision decisions can reverse a single arc.
      if(routes||back||ringSteps[o[0]]||o.length===2)continue;
      const rad=i=>Math.hypot(pts[i][0]-cx,pts[i][1]-cy);
      for(const g of s.gens)for(const c of cycles(a.perms[g])){
        if(c.length<3||!o.includes(c[0])||ringSteps[c[0]]||!o.every(i=>
          c.includes(i)===(Math.abs(rad(i)-rad(c[0]))<.01)))continue;
        const step=i=>outward[a.perms[g][i]]-outward[i];
        const sweep=Math.sign(Math.sin(step(c[0])))*2*Math.PI/c.length;
        if(sweep&&c.every(i=>Math.cos(step(i)-sweep)>.999999)){
          for(const i of c)ringSteps[i]={g,sweep};
          if(c.length===3&&c.length<o.length){
            const R=rad(c[0])+r+10;
            box=d.geometry.bounds([[box[0],box[1]],[box[0]+box[2],box[1]+box[3]],[cx-R,cy-R],[cx+R,cy+R]],0);
          }
        }
      }
    }
    // On inner rings avoid pointing a fixed loop down a spoke. Prefer
    // the radial direction, turning towards a free sector when necessary.
    const loopAngles=[];
    if(a.cos&&!routes)for(const i of visible){
      const fixed=s.gens.filter(g=>a.perms[g][i]===i);
      if(!fixed.length||outward[i]==null)continue;
      const [x,y]=pts[i];
      if(G.key==='D3xC4'&&a.H.id==='h18'&&fixed.includes(5)){
        loopAngles[i]=outward[i]+Math.PI;
        continue;
      }
      const neighbors=new Set(s.gens.flatMap(g=>[a.perms[g][i],a.perms[g].indexOf(i)]));
      const blocked=[...neighbors].filter(j=>j!==i).map(j=>Math.atan2(pts[j][1]-y,pts[j][0]-x));
      const angle=outward[i];
      let best=Infinity;
      for(const offset of [0,Math.PI,-.8,.8,-1.4,1.4,-2,2]){
        const t=angle+offset;
        let cost=Math.abs(offset)*.08;
        for(const a of blocked)cost+=Math.max(0,Math.cos(t-a)-.61);
        if(cost<best){best=cost;loopAngles[i]=t}
      }
    }
    // For a single circular orbit, put each stabilizer beyond its vertex
    // and any outward self-loop. Include the labels in the SVG bounds.
    const stabilizers=[];
    if(s.stabs&&!s.preimage&&!routes&&!back&&orbits.length===1&&visible.length>=3){
      // The vertex average can drift from the center when vertices
      // are spaced unevenly to clear a chord. Fit the actual circle.
      const [x0,y0]=pts[visible[0]];
      const [x1,y1]=pts[visible[Math.floor(visible.length/3)]];
      const [x2,y2]=pts[visible[Math.floor(2*visible.length/3)]];
      const u=x1-x0,v=y1-y0,h=x2-x0,k=y2-y0,det=2*(u*k-v*h);
      const cx=x0+((u*u+v*v)*k-(h*h+k*k)*v)/det;
      const cy=y0+((h*h+k*k)*u-(u*u+v*v)*h)/det;
      const radius=i=>Math.hypot(pts[i][0]-cx,pts[i][1]-cy);
      const R=radius(visible[0]);
      if(Number.isFinite(R)&&visible.every(i=>Math.abs(radius(i)-R)<.01)){
        const corners=[[box[0],box[1]],[box[0]+box[2],box[1]+box[3]]];
        for(const i of visible){
          const w=s.name(a.stab[i]),size=Math.min(19,96/em(w));
          const dx=(pts[i][0]-cx)/R,dy=(pts[i][1]-cy)/R;
          const hw=em(w)*size/2,hh=size*.62;
          const loop=s.loops&&s.gens.some(g=>!s.hidden.includes(g)&&a.perms[g][i]===i);
          const dist=R+r+(loop?37:7)+hw*Math.abs(dx)+hh*Math.abs(dy);
          const x=cx+dist*dx,y=cy+dist*dy;
          stabilizers[i]=d.label(x,y,w,size);
          corners.push([x-hw-6,y-hh-6],[x+hw+6,y+hh+6]);
        }
        box=d.geometry.bounds(corners,0);
      }
    }
    return {pts,rx,ry,ids:visible,box,back,front,outward,loopAngles,routes,rim,ringSteps,stabilizers};
  }
  // Draw the action within each order level as arcs on two sides of a
  // line. Interleaved intervals cross on the same side. Nested intervals
  // need successively higher arches, even when they share one endpoint.
  function latticeArcs(s,a,p,gens){
    const {pts,rx}=p,arches=new Map(),jobs=[];
    for(const i of p.ids)for(const [color,g] of gens.entries()){
      const j=a.perms[g][i],two=a.perms[g][j]===i;
      if(i===j||two&&i>j)continue;
      const [x,y]=pts[i],u=pts[j][0],l=Math.min(x,u),r=Math.max(x,u);
      const span=1+pts.filter(([t,z])=>z===y&&l<t&&t<r).length;
      jobs.push({i,j,g,color,two,y,l,r,span});
    }
    const scale=p.maxSize/26;
    jobs.sort((a,b)=>a.span-b.span||a.color-b.color||a.l-b.l);
    const placed=[];
    for(const e of jobs){
      const {i,j,g,two,y,l,r,span}=e;
      const peers=jobs.filter(b=>b.y===y&&b.l===l&&b.r===r);
      const across=peers.find(b=>b.two);
      const dir=Math.sign(pts[j][0]-pts[i][0]);
      const key=i+':'+g;
      const room=r-l-rx[i]-rx[j];
      if(span===1&&e===across&&(peers.length===1||peers.some(b=>!b.two))&&room>7){
        arches.set(key,0);
        continue;
      }
      const sides=[-1,1].map(side=>{
        const neighbors=placed.filter(b=>b.y===y&&b.side===side&&l<b.r&&r>b.l);
        const inside=neighbors.filter(b=>l<=b.l&&b.r<=r);
        const crossings=neighbors.length-inside.length;
        const prefer=span===1||span===2&&e.color===0&&a.stab[i]===a.stab[j]?-1:1;
        const cost=crossings*10+inside.length*.45+(prefer===side?0:1)+
          (inside.some(b=>b.span===span)?12:0);
        const height=Math.max((span===1?two?14:25:38)*scale,...inside.map(b=>b.height+16*scale));
        return {cost,height,side};
      });
      const best=sides.sort((a,b)=>a.cost-b.cost)[0];
      placed.push({...e,...best});
      const anchor=k=>{
        const shared=placed.some(b=>b.side===best.side&&b.span<span&&(b.i===k||b.j===k));
        const loop=best.side<0&&s.loops&&gens.some(g=>a.perms[g][k]===k);
        return loop?rx[k]*.78:shared?0:rx[k]*.4;
      };
      arches.set(key,{...best,span,dir,start:anchor(i),end:anchor(j)});
    }
    return arches;
  }
  function latticeLoop(s,a,p,i,g,peers){
    const [x,y]=p.pts[i],w=p.rx[i],h=p.ry[i],scale=p.maxSize/26;
    const normal=a.stab[i].id==='G',key=a.G.key;
    const side=g===s.gens[0]?-1:1;
    const free=Math.min(...p.pts.map(([u,v],j)=>i===j||y!==v?Infinity:
      (Math.abs(x-u)-w-p.rx[j])/(a.stab[j].id==='G'?2:1)));
    const vertical=(key==='D4'&&i===2)||(key.startsWith('SA')&&normal&&
      p.pts.some(([u,v])=>v===y&&u<x)&&p.pts.some(([u,v])=>v===y&&u>x));
    if(normal&&s.gens.length===2&&!vertical&&(key==='A4'||free>27*scale)){
      const base=x+side*(w+(key==='A4'?4:2));
      const width=Math.min(51*scale,(free-6)/.75);
      const outer=base+side*width;
      return [[base,y-7*scale],[outer,y-37*scale],[outer,y+37*scale],[base,y+7*scale]];
    }
    // Stack a crowded pair vertically. With more colors use two rows
    // instead of extending the loops into the next subgroup's label.
    const perRow=normal&&s.gens.length===2?1:Math.ceil(peers.length/2);
    const k=peers.indexOf(g),sign=k<perRow?-1:1;
    const count=sign<0?perRow:peers.length-perRow;
    const z=Math.min(scale,Math.max(.7,(free+w)*2/(count*42)));
    const cx=x+(k%perRow-(count-1)/2)*40*z,base=y+sign*(h+2);
    return [[cx-9*z,base],[cx-30*z,base+sign*42*z],[cx+30*z,base+sign*42*z],[cx+9*z,base]];
  }
  function edges(s,a,p,fast=false){
    const {pts,ids,rx,ry}=p;
    const lines=[];
    const generators=s.gens.filter(g=>!s.hidden.includes(g));
    const arches=p.lattice&&a.G.key!=='A4'?latticeArcs(s,a,p,generators):null;
    for(const i of ids)for(const g of generators){
      const j=a.perms[g][i],two=a.perms[g][j]===i;
      if((two&&i>j)||(!s.loops&&i===j))continue;
      const color=inks[s.gens.indexOf(g)], [x,y]=pts[i],[u,v]=pts[j];
      const route=p.routes?.[g][i]||(p.ringSteps?.[i]?.g===g&&p.ringSteps[i]);
      if(route){
        const target=p.targetRim?.[i];
        const body=s.d.cayleyEdge(pts[i],pts[j],color,route,!two,rx[i],p.progress,target?.g===g?target.sweep:0);
        lines.push('<g data-edge="'+g+'">'+body+'</g>');
        continue;
      }
      // A rim arc already has its own lane. Keep the remaining chord
      // straight even if it joins the very same pair of vertices.
      const peers=generators.filter(k=>p.ringSteps?.[i]?.g!==k&&(a.perms[k][i]===j||a.perms[k][j]===i));
      const lane=peers.indexOf(g)-(peers.length-1)/2;
      let points,end;
      const arch=arches?.get(i+':'+g);
      if(i===j&&p.lattice){
        points=latticeLoop(s,a,p,i,g,peers);
      }else if(arch?.span>1){
        const {height,side,dir}=arch;
        const base=y+side*(ry[i]+2),apex=base+side*height*4/3;
        const delta=(u-x)*.22;
        points=[[x+dir*arch.start,base],[x+delta,apex],[u-delta,apex],[u-dir*arch.end,base]];
      }else if(i===j){
        const spacing=p.outward?.[i]==null?Math.min(1.92,2*Math.PI/peers.length):Math.min(1.55,3.2/(peers.length-1));
        const theta=(p.loopAngles?.[i]??p.outward?.[i]??-Math.PI/2)+lane*spacing;
        const pt=(r,t)=>[x+Math.cos(t)*r,y+Math.sin(t)*r];
        const rad=rx[i];
        const b=pt(rad,theta+.37),c=pt(rad+47,theta+.57);
        points=[pt(rad,theta-.37),pt(rad+47,theta-.57),c,b];
      }else{
        const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
        if(len<1)continue;
        let bend=(two?0:14)+lane*45*(i<j?1:-1);
        if(a.G.key==='D3xC4'&&a.H?.id==='h18'&&a.cos&&g===6&&!fast){
          bend=Math.hypot(x,y)*.60*(a.G.side==='right'?1:-1);
        }else if(arches){
          bend=arch?arch.dir*arch.side*arch.height*2:0;
        }else if(p.lattice){
          const long=pts.some(([t,z])=>z===y&&t>Math.min(x,u)&&t<Math.max(x,u));
          bend=Math.sign(dx)*(long?80:two?0:peers.length===2?-48:-26);
        }else if(!fast)bend=s.d.geometry.bend(pts,i,j,rx[i],bend);
        const cx=(x+u)/2-bend*dy/len,cy=(y+v)/2+bend*dx/len;
        const trim=(k,b,c)=>{
          const vx=cx-b,vy=cy-c;
          const t=Math.min(.98,p.lattice?Math.min(rx[k]/Math.abs(vx),ry[k]/Math.abs(vy)):rx[k]/Math.hypot(vx,vy));
          return [b+t*vx,c+t*vy];
        };
        const from=trim(i,x,y);
        end=trim(j,u,v);
        points=[from,[cx,cy],end];
      }
      const width=p.lattice?p.maxSize*.1:3.1;
      const body=two&&i!==j?
        '<path d="M'+points[0]+(points.length===4?' C':' Q')+points.slice(1).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>':
        s.d.directed(points,color,width,width/3.1,p.lattice?0:2);
      lines.push('<g data-edge="'+g+'">'+body+'</g>');
    }
    return lines.join('');
  }
  function figure(s,p,picker=false){
    const {a,G,d}=s;
    let extra='';
    if(s.stabs&&!picker&&!s.preimage)for(const i of p.ids){
      const [x,y]=p.pts[i],w=s.name(a.stab[i]);
      extra+='<g class="stab-label">'+(p.stabilizers?.[i]||d.label(x,y+p.ry[i]+16,w,font(w,99,17)))+'</g>';
    }
    return '<svg role="group" aria-label="'+(picker?'Subgroup lattice':'Action graph')+'" class="figure'+(p.hex?' hex-lattice':p.stretch>1?' tall-lattice':'')+(picker?' picker':'')+'" viewBox="'+p.box.join(' ')+'">'+p.back+(picker?'':edges(s,a,p))+p.front+extra+'</svg>';
  }
  return {balancedRows,plan,lattice,figure,edges,inks,keyEdge,fiber,cosetColor,label,font};
})();
if(typeof module!=='undefined')module.exports=Draw;
