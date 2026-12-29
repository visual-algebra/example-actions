// Shared SVG coordinates for the interactive figures and the animations.
const Draw=(()=>{
  const {cycles,classGrid}=typeof module==='undefined'?Actions:require('./actions');
  const inks=['#ed2928','#164be0','#30a214','#9e43cd','#e07a03','#009cab','#ae275e'];
  const arrowhead=(typeof module==='undefined'?diagramsFor:require('./diagrams')).arrowhead;
  function keyEdge(i,directed,color=inks[i]){
    return '<svg width="32" height="14" viewBox="0 0 32 14" aria-hidden="true" fill="'+color+'">'+
      '<path stroke="'+color+'" stroke-width="2.6" stroke-linecap="round" d="M2 7H'+(directed?23:30)+'"/>'+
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
  // Use Small Groups' own SVG as the source of the coordinates, complete
  // labels (including multiline permutations), trimmed covers and edge paths.
  // Keep only the action-specific controls and highlighting local.
  function referencePlan(s,a,lattice,picker=false){
    const {G,d}=s;
    const settings={layout:'auto',gens:s.gens,mode:'elements',notation:s.notation||G.defaultNotation,
      atTip:true,headSize:'Medium',index:true,order:true,types:s.types,zoom:s.latticeZoom??G.subgroups.length>=36,
      latticeLayout:G.reference.groupGeometry.latticeLayouts(G.key)[0],subClasses:picker&&s.pickerClasses};
    const svg=lattice?d.native.lattice(settings):d.native.cayley(settings);
    const box=svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    const pts=[],rx=[],ry=[],ids=[],paths=[],sizes=[];
    let front='',back='';
    const template=lattice?/data-sub="([^"]+)" class="subnode [^"]*"[^>]*transform="translate\((.*?)\)"[^>]*>(.*?)<\/g>/gs:
      /<g transform="translate\((.*?)\)" data-v="(\d+)"[^>]*>(.*?)<\/g>/gs;
    const interval=picker&&a.aut?a.aut.interval:[];
    for(const [,first,second,body] of svg.matchAll(template)){
      const h=lattice?G.byId[first]:null,i=h?G.subgroups.indexOf(h):+second;
      const position=lattice?second:first;
      pts[i]=position.split(',').map(Number);
      ids.push(i);
      const text=body.slice(body.indexOf('<text')).trim();
      sizes.push(+text.match(/font-size="([^"]+)"/)[1]);
      const point=s.preimage?s.preimage[i]:i;
      const title=d.plain(h?s.name(h):s.word(i));
      const attr=picker?'data-h="'+h.id+'"':'data-p="'+point+'" data-site="'+i+'"';
      let shape,cls='';
      if(h){
        const [,r,t]=body.match(/<ellipse rx="([^"]+)" ry="([^"]+)"/);
        rx[i]=+r;ry[i]=+t;
        cls=' sub'+(picker&&a.cos?(h===s.H?' selected':interval.includes(h)?' between':''):s.normal&&h.normal?' normal':'');
        shape='<ellipse class="face" rx="'+r+'" ry="'+t+'"/>';
      }else{
        rx[i]=ry[i]=+body.match(/<circle r="([^"]+)" class="disc"/)[1];
        const fill=s.preimage?fiber(point):a.cos?cosetColor(a.aut.blue.includes(i)):'#dfe1e3';
        shape='<circle class="face" r="'+rx[i]+'" fill="'+fill+'"/>';
      }
      front+='<g class="node'+cls+'" tabindex="0" role="button" aria-label="'+title+'" '+attr+
        ' transform="translate('+position+')"><title>'+title+'</title>'+shape+text+'</g>';
    }
    if(ids.length!==(lattice?G.subgroups.length:G.size))throw Error('Incomplete reference diagram for '+G.key);
    if(lattice){
      if(picker||s.inclusions)for(const [line,low,high] of svg.matchAll(/<line [^>]*data-bottom="([^"]+)" data-top="([^"]+)"\/>/g))
        back+=interval.includes(G.byId[low])&&interval.includes(G.byId[high])?line.replace('class="cover','class="cover interval'):line;
      back+=Array.from(svg.matchAll(/<rect data-members="[^"]+" class="class-ring [^>]*\/>|<g class="axis[^>]*>.*?<\/g>/gs),m=>m[0]).join('');
    }else{
      for(const [,from,to,g,body] of svg.matchAll(/<g data-from="(\d+)" data-to="(\d+)" data-gen="(\d+)"[^>]*>(.*?)<\/g>/gs)){
        if(G.step(+from,+g)!==+to)throw Error('Unexpected generator edge in '+G.key);
        if(!s.hidden.includes(+g))paths.push('<g data-edge="'+g+'">'+body+'</g>');
      }
    }
    sizes.sort((a,b)=>a-b);
    const fontSize=sizes[Math.floor(sizes.length/2)];
    return {pts,rx,ry,ids,box,back,front,lattice,reference:true,paths:lattice?undefined:paths.join(''),fontSize,maxSize:Math.min(38,fontSize)};
  }
  function lattice(s,picker=false){
    if(s.G.reference)return referencePlan(s,s.a,true,picker);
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
    // The coset picker has room above and below the wide reflection row.
    // Give most of it to the two ranks of the top Klein four interval.
    const tallPicker=picker&&G.key==='D16';
    // Let the action use more of the panel height while retaining a
    // wider base than the compact coset picker.
    const wideAction=!picker&&G.key==='D16';
    if(wideAction)levels.splice(0,levels.length,0,365,680,965,1350,1640);
    if(tallPicker)levels.splice(0,levels.length,0,460,865,1200,1510,1800);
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
    const maxSize=tallPicker?64:wideAction?50:hex?38*widen:!G.custom||a4?26:Math.max(28,Math.min(picker?46:42,Math.round(breadth/(picker?20:31))));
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
      // The central rotation subgroup needs less space than its two
      // neighboring Klein four groups. Share the available gap.
      if(tallPicker&&subs[i].members.length===4&&subs[i].gens.length>1)
        return Math.min(96,4+em(names[i])*maxSize/2);
      return Math.min(near*(picker?.45:.39),4+em(names[i])*maxSize/2);
    });
    const ry=pts.map(()=>hex?28*widen:Math.round(maxSize*.7));
    clearCovers(subs,pts,rx,ry);
    const xs=pts.map(p=>p[0]),height=levels.at(-1);
    const margin=tallPicker?124:wideAction?144:hexAction?135:hex?112*widen:G.key==='Dic6'?112:columns[G.key]&&!a4?78:Math.max(105,maxSize*3.4);
    const left=Math.min(...xs)-margin,right=Math.max(...xs)+margin;
    const numberSize=tallPicker?52:hex?34*widen:Math.min(44,Math.max(21,Math.round((right-left)/38),Math.round(height/30)));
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
      const fit=(rx[i]*2-6)/em(names[i]);
      const size=a4?26:Math.min(maxSize,fit/(tallPicker ? .86:1));
      const label=d.label(0,0,names[i],size);
      const text=tallPicker&&size>fit?label.replace('<text ','<text transform="scale('+(fit/size)+' 1)" '):label;
      front+='<g '+attr+' class="node sub'+status+'" tabindex="0" role="button" aria-label="'+d.plain(s.name(h))+'" transform="translate('+pts[i]+')"><title>'+d.plain(s.name(h)+' ≅ '+h.type)+' · '+(h.normal?'Normal subgroup':h.conjugates.length+' conjugates')+'</title><rect class="face" x="'+(-rx[i])+'" y="'+(-ry[i])+'" width="'+(2*rx[i])+'" height="'+(2*ry[i])+'" rx="10"/>'+text+'</g>';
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
  // Orbit diagrams have no surrounding lattice labels. Use the space inside
  // each disc, and wrap long generating sets only at a generator boundary.
  const orbitRadius=38;
  function orbitLabel(d,word,r){
    const pieces=word.split(/, /);
    let lines=[word],width=em(word);
    if(pieces.length>1&&width>3.05){
      for(let i=1;i<pieces.length;i++){
        const pair=[pieces.slice(0,i).join(', ')+',',pieces.slice(i).join(', ')];
        const longest=Math.max(...pair.map(em));
        if(longest<width*.94){lines=pair;width=longest}
      }
    }
    const multi=lines.length===2;
    const size=Math.min(r*(multi ? .66:1.05),r*(multi?1.56:1.82)/width);
    return lines.map((line,i)=>d.label(0,multi?(i-.5)*size*1.08:0,line,size)).join('');
  }
  function arrange(a,orbits){
    // Pack orbit components into balanced rows. Follow a long generator
    // cycle whenever one exists so that the visible order has meaning.
    const pts=[],blocks=orbits.map(o=>{
      const n=o.length,r=n===1?0:n===2?56:Math.max(74,Math.min(108,n*22),n*17);
      const cycle=[...a.G.gens.map(g=>a.perms[g]),...a.perms].map(p=>cycles(p).find(c=>c.includes(o[0]))).find(c=>c.length===n);
      return {ids:cycle||o,r,w:2*r+142,h:n<=2?134:2*r+139};
    });
    // Try several row widths. A long row of singleton orbits should not
    // force every component to shrink to fit the panel.
    blocks.sort((a,b)=>b.h-a.h);
    const target=Math.sqrt(blocks.reduce((t,b)=>t+b.w*b.h,0));
    let rows,best=Infinity;
    for(const ratio of [.9,1,1.1,1.2,1.3,1.4]){
      const limit=Math.max(blocks[0].w,target*ratio+20);
      const candidate=balancedRows(blocks.map(b=>b.w),limit).map(({start,end,used})=>
        ({w:used,h:blocks[start].h,blocks:blocks.slice(start,end)}));
      const width=Math.max(...candidate.map(row=>row.w)),height=candidate.reduce((sum,row)=>sum+row.h,0);
      const score=Math.max(width,1.08*height)+.025*(width+height);
      if(score<best){best=score;rows=candidate}
    }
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
  // The element positions stay fixed when a different permutation is selected.
  function classPlan(s,a){
    const source=classGrid(s.G);
    const grid=s.G.key==='Q32'?source[0].map((_,i)=>source.map(row=>row[i])):source;
    const pts=[],rx=[],ry=[];
    const orbits=s.focus<0?a.orbits:[a.orbits[s.focus]],ids=orbits.flat();
    const cell=Math.max(s.G.key==='Q32'?194:s.G.key==='Q64'?270:110,Math.ceil(Math.max(...ids.map(i=>em(s.word(i))))*26)+62);
    const row=s.stabs?134:108;
    grid.forEach((line,y)=>line.forEach((i,x)=>{pts[i]=[x*cell,y*row]}));
    let back='',front='';
    const bounds=list=>s.d.geometry.bounds(list.map(i=>pts[i]),0);
    const [left,top,w,h]=bounds(ids);
    if(s.classLines!==false)for(const orbit of orbits){
      const [x,y,u,v]=bounds(orbit);
      back+='<rect class="class-box" x="'+(x-cell/2)+'" y="'+(y-row/2)+'" width="'+(u+cell)+'" height="'+(v+row)+'"/>';
    }
    for(const i of ids){
      const word=s.word(i),title=s.d.plain(word+' · stab = '+s.name(a.stab[i]));
      rx[i]=Math.max(11,em(word)*13+4);ry[i]=16;
      front+='<g class="node class-word" data-p="'+i+'" role="button" tabindex="0" transform="translate('+pts[i]+')" aria-label="'+title+'">'+
        '<title>'+title+'</title><rect x="'+(-rx[i])+'" y="-17" width="'+2*rx[i]+'" height="34" fill="transparent"/>'+s.d.label(0,0,word,26)+'</g>';
    }
    const padX=Math.max(cell/2+4,(330-w)/2),padY=Math.max(row/2+4,(225-h)/2);
    return {classes:true,cell,row,pts,ids,rx,ry,back,front,box:[left-padX,top-padY,w+2*padX,h+2*padY]};
  }
  function classColor(s,g){
    const k=s.gens.indexOf(g);
    return !g?'#78838a':k<0?'#9740c5':s.d.native?.palette(s.gens)[g]||inks[k];
  }
  function classEdges(s,a,p){
    const {pts,rx,ry}=p,lines=[];
    const gens=s.solo&&s.permutation!=null?[]:s.gens.filter(g=>!s.hidden.includes(g));
    if(s.permutation!=null&&!gens.includes(s.permutation))gens.push(s.permutation);
    for(const i of p.ids)for(const g of gens){
      const j=a.perms[g][i],two=i!==j&&a.perms[g][j]===i;
      if((two&&i>j)||(i===j&&!s.loops))continue;
      const [x,y]=pts[i],[u,v]=pts[j],color=classColor(s,g);
      let points;
      if(i===j){
        const loops=gens.filter(k=>a.perms[k][i]===i),index=loops.indexOf(g);
        // A single loop above a word, or a pair flanking it as in the book.
        const vertical=gens.some(k=>a.perms[k][i]!==i&&pts[a.perms[k][i]][0]===x);
        const topOfColumn=['Q32','Q64'].includes(s.G.key)&&y===0;
        if(loops.length===2||vertical&&loops.length===1&&!topOfColumn){
          const sign=index?1:-1,l=x+sign*(rx[i]+1);
          points=[[l,y-6],[l+sign*29,y-27],[l+sign*29,y+27],[l,y+6]];
        }else{
          const l=x+Math.min(24,(p.cell-35)/loops.length)*(index-(loops.length-1)/2);
          points=[[l-6,y-17],[l-21,y-55],[l+21,y-55],[l+6,y-17]];
        }
      }else{
        const dx=u-x,dy=v-y;
        const peers=gens.filter(k=>a.perms[k][i]===j||a.perms[k][j]===i);
        const lane=peers.indexOf(g);
        const horizontal=dy===0,vertical=dx===0;
        const span=horizontal?Math.abs(dx)/p.cell:vertical?Math.abs(dy)/p.row:0;
        // Direct steps stay straight. Route the return path past the intervening
        // words, keeping both ends within the row or column of this class.
        const bend=lane?(lane%2?1:-1)*Math.min(39,28+5*lane):0;
        if(span>1){
          let sign=(peers.length>1?lane:gens.indexOf(g))%2?1:-1;
          if(horizontal){
            const loopAt=k=>s.loops&&gens.some(h=>a.perms[h][k]===k);
            if(peers.length===1&&p.ids.some(k=>pts[k][1]===y&&(pts[k][0]-x)*(pts[k][0]-u)<0&&loopAt(k)))sign=1;
            const lift=sign*Math.min(59,46+span*2);
            // Keep the tip and tail clear of a loop above either endpoint.
            const start=x+(sign<0&&loopAt(i)?Math.sign(dx)*19:0);
            const end=u-(sign<0&&loopAt(j)?Math.sign(dx)*19:0);
            points=[[start,y+sign*15],[start+dx*.12,y+lift],[end-dx*.12,y+lift],[end,v+sign*15]];
          }else{
            const between=p.ids.filter(k=>pts[k][0]===x&&(pts[k][1]-y)*(pts[k][1]-v)<0);
            const clearance=Math.max(...between.map(k=>rx[k]),rx[i],rx[j]);
            const nested=['Q32','Q64'].includes(s.G.key);
            const lift=sign*(nested?Math.min(p.cell*.62,clearance+6+span*10):Math.min(p.cell/2-6,clearance+13+span*2));
            points=[[x+sign*rx[i],y],[x+lift,y+dy*.08],[u+lift,v-dy*.08],[u+sign*rx[j],v]];
          }
        }else if(horizontal){
          const sign=Math.sign(dx),offset=bend?Math.sign(bend)*8:0;
          points=[[x+sign*rx[i],y+offset],[(x+u)/2,y+bend],[u-sign*rx[j],y+offset]];
        }else if(vertical){
          const sign=Math.sign(dy);
          points=[[x,y+sign*ry[i]],[x+bend,(y+v)/2],[u,v-sign*ry[j]]];
        }else{
          const len=Math.hypot(dx,dy);
          const arc=s.d.geometry.bend(pts,i,j,Math.max(rx[i],rx[j]),bend);
          const limit=(start,delta,pad,c)=>Math.max(start+Math.min(0,delta)-pad,Math.min(start+Math.max(0,delta)+pad,c));
          const cx=limit(x,dx,p.cell/2-8,(x+u)/2-arc*dy/len);
          const cy=limit(y,dy,p.row/2-8,(y+v)/2+arc*dx/len);
          const trim=(k,l,t)=>{
            const r=Math.min(rx[k]/Math.abs(cx-l),ry[k]/Math.abs(cy-t));
            return [l+r*(cx-l),t+r*(cy-t)];
          };
          points=[trim(i,x,y),[cx,cy],trim(j,u,v)];
        }
      }
      const body=two?'<path d="M'+points[0]+(points.length===4?' C':' Q')+points.slice(1).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="2.7"/>':
        s.d.directed(points,color,2.7,.92,0);
      lines.push('<g data-edge="'+g+'" data-from="'+i+'" data-to="'+j+'">'+body+'</g>');
    }
    return '<g class="class-arrows">'+lines.join('')+'</g>';
  }
  function plan(s,a=s.a,ids=null){
    const {d,G}=s;
    if(a.kind==='elements'&&s.layout==='classes'&&!ids)return classPlan(s,a);
    if(a.kind==='subgroups'&&!ids&&s.focus<0&&s.layout!=='orbits'){
      const p=lattice(s);
      if(p.reference)spaceRanks(s,a,p);
      return p;
    }
    if(G.reference&&s.layout!=='octagon'&&(a.kind==='multiply'||a.cos&&a.H.id==='e'))return referencePlan(s,a,false);
    if(G.reference&&a.kind==='elements'&&s.layout==='cayley'&&s.focus<0&&!ids){
      const p=referencePlan(s,a,false);
      // Keep the source's curved routes as a faint guide behind conjugation arrows.
      p.back='<g class="cayley-guide">'+p.paths+'</g>';
      p.paths=null;
      return p;
    }
    const orbits=ids?a.orbits.filter(o=>ids.includes(o[0])):s.focus>=0?[a.orbits[s.focus]]:a.orbits;
    const visible=orbits.flat();
    const byOrbit=a.kind==='subgroups'||a.kind==='elements'&&(s.focus>=0||!!ids||!['cayley','cycles'].includes(s.layout));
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
      // W4's two 8-cycles traverse the same square in opposite directions.
      // Reflect the second set of midpoints across its sides to separate pairs.
      if(cycle&&G.key==='W4'){
        const path=base.paths.filter(c=>c.length===8)[1];
        for(let j=1;j<8;j+=2)pts[path[j]]=pts[path[j-1]].map((x,k)=>x+pts[path[(j+1)%8]][k]-pts[path[j]][k]);
      }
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
        // Spread the clearance around the entire semicircle instead
        // of pushing a neighbor into the next enlarged orbit node.
        if(byOrbit){
          if(offset%1!==0)return t;
          const angle=Math.atan2(Math.sin(t),Math.cos(t));
          const first=Math.max(step,Math.acos(1-1.2*orbitRadius/radius));
          const last=n%2?Math.PI:Math.PI-step;
          if(Math.abs(angle)<.001||Math.abs(angle)>last+.001)return t;
          const end=n%2?Math.PI:Math.PI-first;
          return Math.sign(angle)*(first+(Math.abs(angle)-step)*(end-first)/(last-step));
        }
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
    const r=byOrbit?orbitRadius:routes?23:Math.min(53,Math.max(26,long*3.9+8));
    if(!byOrbit&&r>30)pts=pts.map(([x,y])=>[x*r/29,y*r/29]);
    const rx=pts.map(()=>r),ry=pts.map(()=>r);
    for(const [j,i] of visible.entries()){
      const w=names[j],blue=a.aut?.blue.includes(i);
      const point=s.preimage?s.preimage[i]:i;
      const fill=s.preimage?fiber(point):a.cos?cosetColor(blue):routes||a.kind==='elements'&&s.layout==='cayley'&&back?'#dfe1e3':'#f4f7f8';
      const title=s.preimage?d.plain(w+' ∈ '+s.point(point)):d.plain(w+' · stab = '+s.name(a.stab[i]));
      front+='<g class="node" role="button" tabindex="0" data-site="'+i+'" data-p="'+point+'" transform="translate('+pts[i]+')" aria-label="'+title+'"><title>'+title+'</title><circle class="face" r="'+r+'" fill="'+fill+'"/>'+(byOrbit?orbitLabel(d,w,r):d.label(0,0,w,G.key==='S4xC2'?Math.min(23,(2*r-8)/em(w)):font(w,2*r-4,24)))+'</g>';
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
    const loopAngles=a.cos&&!routes?cosetLoops(s,a,{pts,rx,ids:visible,outward,ringSteps}):[];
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
    return {byOrbit,pts,rx,ry,ids:visible,box,back,front,outward,loopAngles,routes,rim,ringSteps,stabilizers};
  }
  // Draw the action within each order level as arcs on two sides of a
  // line. Interleaved intervals cross on the same side. Nested intervals
  // need successively higher arches, even when they share one endpoint.
  // Preserve the imported horizontal coordinates and type sizes. Give each
  // order level enough vertical space for the curves above and below it.
  function spaceRanks(s,a,p){
    const levels=new Map(),scale=p.maxSize/26;
    const arches=latticeArcs(s,a,p,s.gens);
    for(const i of p.ids){
      const y=p.pts[i][1];
      if(!levels.has(y))levels.set(y,{y,above:0,below:0});
      const level=levels.get(y);
      const fixed=s.gens.filter(g=>a.perms[g][i]===i);
      for(const side of [-1,1]){
        const key=side<0?'above':'below';
        let extra=0;
        for(const g of fixed){
          const path=latticeLoop(s,a,p,i,g,fixed);
          extra=Math.max(extra,...path.map(q=>side*(q[1]-y)-p.ry[i]));
        }
        for(const g of s.gens){
          const arch=arches.get(i+':'+g);
          if(arch?.side===side)extra=Math.max(extra,arch.height+4);
        }
        level[key]=Math.max(level[key],p.ry[i]+extra);
      }
    }
    const rows=[...levels.values()].sort((a,b)=>a.y-b.y);
    let shift=0;
    for(const [i,row] of rows.entries()){
      const prev=rows[i-1];
      if(prev)shift+=Math.max(0,prev.below+row.above+10*scale-(row.y-prev.y));
      row.shift=shift;
    }
    if(!shift)return;
    const move=t=>+t+rows.reduce((a,b)=>Math.abs(a.y-t)<Math.abs(b.y-t)?a:b).shift;
    p.box[3]+=shift;
    p.front=p.front.replace(/transform="translate\(([^,]+),([^)]+)\)"/g,(_,x,y)=>'transform="translate('+x+','+move(y)+')"');
    p.back=p.back.replace(/<line [^>]+data-bottom="([^"]+)" data-top="([^"]+)"\/>/g,(line,lo,hi)=>{
      const dy=id=>levels.get(p.pts[s.G.subgroups.indexOf(s.G.byId[id])][1]).shift;
      return line.replace(/y([12])="([^"]+)"/g,(_,n,y)=>'y'+n+'="'+(+y+dy(n==='1'?lo:hi))+'"');
    }).replace(/ y="([^"]+)"/g,(_,y)=>' y="'+move(y)+'"');
    for(const q of p.pts)q[1]=move(q[1]);
  }
  function latticeArcs(s,a,p,gens){
    const {pts,rx}=p,arches=new Map(),jobs=[];
    for(const i of p.ids)for(const [color,g] of gens.entries()){
      const j=a.perms[g][i],two=a.perms[g][j]===i;
      if(i===j||two&&i>j)continue;
      const [x,y]=pts[i],u=pts[j][0],l=Math.min(x,u),r=Math.max(x,u);
      const span=1+pts.filter(([t,z])=>z===y&&l<t&&t<r).length;
      jobs.push({i,j,g,color,two,y,l,r,span});
    }
    const scale=(s.G.key==='D16'?38:p.maxSize)/26;
    jobs.sort((a,b)=>a.span-b.span||a.color-b.color||a.l-b.l);
    const compact=p.reference||s.G.key==='Q32'||s.G.key==='D16';
    const placed=[],tracks=new Map();
    for(const e of jobs){
      const {i,j,g,two,y,l,r,span}=e;
      const peers=jobs.filter(b=>b.y===y&&b.l===l&&b.r===r);
      const across=peers.find(b=>b.two);
      const dir=Math.sign(pts[j][0]-pts[i][0]);
      const key=i+':'+g;
      const room=r-l-rx[i]-rx[j];
      if(span===1&&((compact&&peers.length===1&&room>15*scale)||(e===across&&(peers.length===1||peers.some(b=>!b.two))&&room>7))){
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
        let height=Math.max((span===1?two?14:25:38)*scale,...inside.map(b=>b.height+16*scale));
        if(compact){
          const loops=side<0&&s.loops&&p.ids.some(k=>pts[k][1]===y&&l<pts[k][0]&&pts[k][0]<r&&gens.some(h=>a.perms[h][k]===k));
          height=Math.max((span===1?14:loops?46:17)*scale,...inside.map(b=>b.height+14*scale));
          while(neighbors.some(b=>Math.abs(b.height-height)<10*scale))height+=13*scale;
        }
        return {cost,height,side};
      });
      const best=sides.sort((a,b)=>a.cost-b.cost)[0];
      placed.push({...e,...best});
      const anchor=k=>{
        const shared=placed.filter(b=>b!==placed.at(-1)&&b.side===best.side&&(b.i===k||b.j===k)&&
          (b.l===l||b.r===r)).length;
        const loop=best.side<0&&s.loops&&gens.some(g=>a.perms[g][k]===k);
        if(p.reference||s.G.key==='D16')return rx[k]*(loop ? .84:Math.max(.08,.67-shared*.29));
        return loop?rx[k]*.78:shared?0:rx[k]*.4;
      };
      const arch={...best,sloped:s.G.key==='D16',span,dir,start:anchor(i),end:anchor(j)};
      if(p.reference||s.G.key==='D16'){
        // Penalize prolonged contact, not just intersections. Sample the
        // actual cubic at regular horizontal intervals in each rank.
        const id=y+':'+best.side;
        if(!tracks.has(id))tracks.set(id,new Map());
        const track=tracks.get(id);
        let chosen,low=Infinity;
        for(const rise of [0,12,25,42,60])for(const tangent of [.55,.08,1.25,0,2,.9]){
          const shape={...arch,height:best.height+rise*scale,tangent};
          const curve=archCurve(p,i,j,shape);
          const steps=Math.ceil((r-l)/5);
          const profile=[];
          let cost=rise*.16+Math.abs(tangent-.55);
          for(let n=0;n<=steps;n++){
            const t=n/steps,u=1-t;
            const val=k=>u*u*u*curve[0][k]+3*u*u*t*curve[1][k]+3*u*t*t*curve[2][k]+t*t*t*curve[3][k];
            const bin=Math.round(val(0)/6),z=val(1);
            for(const prev of track.get(bin)||[])cost+=Math.max(0,1-Math.abs(z-prev)/(6*scale));
            profile.push([bin,z]);
            if(cost>=low)break;
          }
          if(cost<low){low=cost;chosen={shape,profile}}
          if(!low)break;
        }
        Object.assign(arch,chosen.shape);
        for(const [bin,z] of chosen.profile){
          if(!track.has(bin))track.set(bin,[]);
          track.get(bin).push(z);
        }
      }
      arches.set(key,arch);
    }
    return arches;
  }
  function archCurve(p,i,j,arch){
    const {pts,ry}=p,[x,y]=pts[i],[u,v]=pts[j];
    const {height,side,dir}=arch;
    const base=y+side*(ry[i]+2),apex=y+side*(Math.max(ry[i],ry[j])+2+height*4/3);
    if(arch.sloped){
      // Measure both handles from the actual ends, not the subgroup
      // centers. Otherwise a wide label can turn the arrow back on itself.
      const a=x+dir*arch.start,b=u-dir*arch.end;
      const reach=(b-a)*Math.min(.42,.24+arch.tangent*.1);
      const lift=arch.span===1?Math.min(height,Math.abs(b-a)*.18):height;
      const top=base+side*lift*4/3;
      return [[a,base],[a+reach,top],[b-reach,top],[b,base]];
    }
    const delta=arch.tangent!=null?Math.sign(u-x)*Math.min(Math.abs(u-x)*.16,height*arch.tangent):(u-x)*.22;
    return [[x+dir*arch.start,base],[x+delta,apex],[u-delta,apex],[u-dir*arch.end,v+side*(ry[j]+2)]];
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
      const base=x+side*(w+(p.reference?Math.max(5,w*.13):key==='A4'?4:2));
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
  function connectionCurve(s,a,p,i,j,g,two,peers,arches,arch,fast){
    const {pts,rx,ry}=p,[x,y]=pts[i],[u,v]=pts[j];
    const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
    if(len<1)return null;
    const lane=peers.indexOf(g)-(peers.length-1)/2;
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
    return [from,[cx,cy],trim(j,u,v)];
  }
  function loopCurve(x,y,r,t){
    const pt=(d,b)=>[x+Math.cos(b)*d,y+Math.sin(b)*d];
    return [pt(r,t-.37),pt(r+47,t-.57),pt(r+47,t+.57),pt(r,t+.37)];
  }
  // Test the shape of the loop against the same Béziers used to draw
  // the arrows. A chord between the endpoints can miss a crossing.
  function samples([a,b,c,d],n){
    return Array.from({length:n+1},(_,i)=>{
      const t=i/n,u=1-t;
      return a.map((v,k)=>d?u**3*v+3*u*u*t*b[k]+3*u*t*t*c[k]+t**3*d[k]:
        u*u*v+2*u*t*b[k]+t*t*c[k]);
    });
  }
  function cosetLoops(s,a,p){
    const {pts,rx,ids,outward,ringSteps}=p,angles=[];
    const fixed=ids.filter(i=>outward[i]!=null&&s.gens.some(g=>a.perms[g][i]===i));
    if(!fixed.length)return angles;
    const cx=ids.reduce((v,i)=>v+pts[i][0],0)/ids.length;
    const cy=ids.reduce((v,i)=>v+pts[i][1],0)/ids.length;
    const radius=i=>Math.hypot(pts[i][0]-cx,pts[i][1]-cy);
    const inner=Math.min(...ids.map(radius)),outer=Math.max(...ids.map(radius));
    const obstacles=[];
    for(const i of ids)for(const g of s.gens){
      const j=a.perms[g][i],two=a.perms[g][j]===i;
      if(i===j||two&&i>j)continue;
      const [x,y]=pts[i],[u,v]=pts[j];
      if(ringSteps[i]?.g===g){
        const r=radius(i),sweep=ringSteps[i].sweep,n=Math.ceil(r*Math.abs(sweep)/5);
        for(let k=0;k<=n;k++){
          const t=outward[i]+sweep*k/n;
          obstacles.push([cx+r*Math.cos(t),cy+r*Math.sin(t)]);
        }
        continue;
      }
      const peers=s.gens.filter(h=>ringSteps[i]?.g!==h&&(a.perms[h][i]===j||a.perms[h][j]===i));
      const curve=connectionCurve(s,a,p,i,j,g,two,peers);
      if(curve)obstacles.push(...samples(curve,Math.ceil(Math.hypot(x-u,y-v)/5)));
    }
    for(const i of fixed){
      const [x,y]=pts[i],r=rx[i];
      const nearby=obstacles.filter(([u,v])=>Math.hypot(u-x,v-y)<r+60);
      const nodes=ids.filter(j=>i!==j&&Math.hypot(pts[j][0]-x,pts[j][1]-y)<r+60+rx[j]);
      const count=s.gens.filter(g=>a.perms[g][i]===i).length;
      const inward=outer-inner>1&&radius(i)<inner+1;
      const preferred=outward[i]+(inward?Math.PI:0);
      let best=Infinity,chosen;
      for(const offset of [0,Math.PI,-.5,.5,-1,1,-1.5,1.5,-2,2,-2.5,2.5]){
        const t=preferred+offset;
        const loop=Array.from({length:count},(_,k)=>samples(loopCurve(x,y,r,t+
          (k-(count-1)/2)*Math.min(1.55,3.2/(count-1))),16)).flat();
        let cost=offset===0?0:offset===Math.PI?1:2+Math.abs(offset);
        for(const [u,v] of loop){
          for(const [h,k] of nearby)cost+=Math.max(0,100-(h-u)**2-(k-v)**2);
          for(const j of nodes)cost+=Math.max(0,(rx[j]+6)**2-(pts[j][0]-u)**2-(pts[j][1]-v)**2);
        }
        if(cost<best){best=cost;angles[i]=t;chosen=loop}
        if(best===0)break;
      }
      obstacles.push(...chosen);
    }
    return angles;
  }
  function edges(s,a,p,fast=false){
    if(p.classes)return classEdges(s,a,p);
    if(p.paths!=null&&p.progress===undefined)return p.paths;
    const {pts,ids,rx,ry}=p;
    const lines=[];
    const generators=s.gens.filter(g=>!s.hidden.includes(g));
    const palette=s.d.native?.palette(s.gens);
    const arches=p.lattice&&a.G.key!=='A4'?latticeArcs(s,a,p,generators):null;
    for(const i of ids)for(const g of generators){
      const j=a.perms[g][i],two=a.perms[g][j]===i;
      if((two&&i>j)||(!s.loops&&i===j))continue;
      const color=palette?.[g]||inks[s.gens.indexOf(g)], [x,y]=pts[i],[u,v]=pts[j];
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
      let points;
      const arch=arches?.get(i+':'+g);
      if(i===j&&p.lattice){
        points=latticeLoop(s,a,p,i,g,peers);
      }else if(arch&&(arch.span>1||arch.tangent!=null)){
        points=archCurve(p,i,j,arch);
      }else if(i===j){
        const spacing=p.outward?.[i]==null?Math.min(1.92,2*Math.PI/peers.length):Math.min(1.55,3.2/(peers.length-1));
        const theta=(p.loopAngles?.[i]??p.outward?.[i]??-Math.PI/2)+lane*spacing;
        points=loopCurve(x,y,rx[i],theta);
      }else{
        points=connectionCurve(s,a,p,i,j,g,two,peers,arches,arch,fast);
        if(!points)continue;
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
      extra+='<g class="stab-label">'+(p.stabilizers?.[i]||d.label(x,y+(p.classes?54:p.ry[i]+16),w,font(w,p.classes?p.cell-10:99,17)))+'</g>';
    }
    const names=s.gens.map(g=>g+':'+s.word(g)).filter(pair=>/^\d+:[a-zA-Z]+$/.test(pair));
    return '<svg role="group" data-fill-kind="'+(s.preimage?'fiber':a.cos&&!picker?'coset':'')+'" data-generators="'+names.join(' ')+'" aria-label="'+(picker?'Subgroup lattice':'Action graph')+'" class="figure'+(p.reference?' reference':'')+(p.hex?' hex-lattice':p.stretch>1?' tall-lattice':'')+(picker?' picker':'')+'" viewBox="'+p.box.join(' ')+'">'+p.back+(picker?'':edges(s,a,p))+p.front+extra+'</svg>';
  }
  return {orbitLabel,balancedRows,classColor,plan,lattice,figure,edges,inks,keyEdge,fiber,cosetColor,label,font};
})();
if(typeof module!=='undefined')module.exports=Draw;
