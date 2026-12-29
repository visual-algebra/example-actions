const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../actions'),Draw=require('../draw'),diagrams=require('../diagrams');
function checkMap({source,target,map}){
  for(const g of source.G.elements)for(const i of source.points)
    assert.equal(map[source.perms[g][i]],target.perms[g][map[i]]);
}
function checkAction(a){
  const {G,perms,points,orbits,orders,stab,fix}=a;
  for(const x of G.elements)for(const y of G.gens)for(const i of points){
    assert.equal(perms[G.step(x,y)][i],perms[y][perms[x][i]]);
    assert.equal(orders[x][i]===1,fix[x].includes(i));
  }
  assert.equal(fix.reduce((n,c)=>n+c.length,0),G.size*orbits.length);
  for(const o of orbits)for(const i of o){
    assert.equal(stab[i].index,o.length);
    const boxes=A.boxes(a,i);
    assert.deepEqual(G.find(boxes.filter(b=>b.blue).flatMap(b=>b.xs)),stab[i]);
    for(const j of o)assert.equal(boxes.filter(b=>b.target===j).flatMap(b=>b.xs).length,stab[i].members.length);
  }
}
test('D3 rotation edges follow both rims in multiplication and the Cayley cover',()=>{
  for(const side of ['right','left']){
    const G=A.group('D3',side),d=diagrams(G);
    const s={G,d,gens:G.gens,hidden:[],focus:-1,word:x=>d.word(x,G.defaultNotation),name:h=>h.id};
    const a=A.make(G,'multiply');
    for(const action of [a,A.connection(A.make(G,'cosets',G.byId.f),'collapse').source,A.make(G,'cosets',G.byId.e)]){
      const plan=Draw.plan(s,action);
      assert.deepEqual(plan.box,[65,0,410,392]);
      const edges=Draw.edges(s,action,plan);
      assert.equal((edges.match(/ A/g)||[]).length,6);
      for(const x of G.elements){
        const sweep=plan.routes[1][x].sweep;
        assert(Math.abs(sweep-(x<3?-1:1)*2*Math.PI/3)<1e-8);
      }
    }
  }
});
test('dihedral reflection cosets have a circular rim and vertical exchanges',()=>{
  for(const side of ['right','left'])for(let n=3;n<=16;n++){
    const G=A.group('D'+n,side),d=diagrams(G);
    const s={G,d,gens:G.gens,hidden:[],focus:-1,loops:true,word:x=>d.word(x,G.defaultNotation),name:h=>h.id};
    const a=A.make(G,'cosets',G.generated([n])),p=Draw.plan(s,a);
    assert.equal((Draw.edges(s,a,p).match(/ A/g)||[]).length,n);
    for(const i of a.points){
      const j=a.perms[n][i];
      assert(Math.abs(p.pts[i][0]-p.pts[j][0])<1e-7);
      assert.equal(p.rim[i],-2*Math.PI/n);
    }
  }
});
function plot(a,layout='auto'){
  const {G,H}=a,d=diagrams(G),s={a,G,H,d,layout,gens:G.gens,hidden:[],loops:true,focus:-1,notation:G.defaultNotation};
  s.word=x=>d.word(x,s.notation);s.name=h=>d.name(h,s);
  const p=Draw.plan(s);
  assert.equal(new Set(p.pts.map(x=>x.join())).size,a.points.length,G.key+' '+a.kind+' '+layout+' unplaced nodes');
  const svg=Draw.figure(s,p);
  assert(!/NaN|undefined|Infinity/.test(svg),G.key+' '+layout+' '+a.kind+' invalid SVG');
}
test('all nonabelian groups · left and right actions, fibers and symmetry groups',()=>{
  assert.equal(A.entries.length,80);
  for(const side of ['right','left']){
    let count=0;
    for(const e of A.entries){
      const G=A.group(e.key,side);
      assert.notEqual(G.center.id,'G');
      for(const kind of ['multiply','elements','subgroups']){
        const a=A.make(G,kind);checkAction(a);plot(a);
        if(kind==='elements'){
          assert.equal(a.kernel,G.center);plot(a,'cycles');plot(a,'cayley');
          checkMap(A.connection(a,'generated'));
        }
        if(kind==='subgroups')assert.equal(a.fixed.length,G.subgroups.filter(h=>h.normal).length);
        for(const o of a.orbits)checkMap(A.connection(a,'orbit',o[0]));
      }
      for(const h of G.subgroups){
        const a=A.make(G,'cosets',h);plot(a);
        assert.equal(a.stab[0],h);
        const {symmetries,blue,N}=a.aut;
        assert.equal(blue.length*h.members.length,N.members.length);
        for(const [j,p] of symmetries.entries()){
          assert.equal(new Set(p).size,h.index);assert.equal(p[0],blue[j]);
          for(const g of G.gens)for(const i of a.points)assert.equal(p[a.perms[g][i]],a.perms[g][p[i]]);
        }
        if(h.id!==h.rep)continue;
        count++;checkAction(a);
        checkMap(A.connection(a,'collapse'));checkMap(A.connection(a,'conjugates'));
        for(const [i] of h.conjugates.entries())checkMap(A.connection(a,'representative',i));
      }
    }
    assert.equal(count,1203);
  }
});
test('book and slide examples',()=>{
 for(const [key,id,type] of [['D3xC4','h18','C_4'],['S4','h20','V_4'],['D6','f','C_2'],['D6','center','D_3'],['D6','v0','C_1']]){
   const G=A.group(key);assert.equal(A.normalizerQuotient(G,G.byId[id]).type,type);
 }
 const a=A.make(A.group('D6'),'elements');
 assert.equal(a.fix.flat().length,72);
 assert.deepEqual(A.make(A.group('A4'),'subgroups').orbits.map(o=>o.length),[1,1,4,3,1]);
});
test('full cube symmetries act on faces, and opposite faces have the same stabilizer',()=>{
  for(const side of ['right','left']){
    const G=A.group('S4xC2',side),[s,t,u]=G.gens;
    const a=A.make(G,'cosets',G.generated([s,t]));
    assert.equal(a.H.id,'h23');
    assert.equal(G.generated([t,u]).id,'h36');
    assert.equal(a.points.length,6);
    assert.equal(a.kernel.id,'e');
    assert.equal(a.aut.N.index,3);
    assert.equal(a.aut.type,'C_2');
    assert.deepEqual(a.aut.symmetries[1],a.perms[24]);
    for(const i of a.points)assert.equal(a.stab[i],a.stab[a.perms[24][i]]);
    assert.equal(A.connection(a,'conjugates').image.length,3);
  }
});
test('inclusions clear rectangular subgroup labels in both original lattice views',()=>{
  for(const {key} of A.entries)for(const side of ['right','left']){
    const G=A.group(key,side),d=diagrams(G),subs=G.subgroups;
    // Imported lattices have elliptical masks and source-trimmed edges.
    // Check those against the actual Small Groups output below.
    if(G.reference)continue;
    const s={G,d,a:A.make(G,'subgroups')};
    s.name=h=>d.name(h,s);
    const labels=G.notation?Object.keys(G.notation):G.dic?['rs','sr','quat']:['rf','fr','st','perm'];
    for(const notation of labels)for(const types of [false,true])for(const picker of [false,true]){
      s.notation=notation;
      s.types=types;
      const {pts,rx,ry}=Draw.lattice(s,picker);
      for(const [i,h] of subs.entries())for(const id of h.over){
        const [x,y]=pts[i],[u,v]=pts[subs.indexOf(G.byId[id])];
        assert(y>v);
        for(const [j,[cx,cy]] of pts.entries()){
          if(cy<=v||cy>=y)continue;
          const slope=(u-x)/(v-y),offset=Math.abs(x+slope*(cy-y)-cx);
          assert(offset>rx[j]+ry[j]*Math.abs(slope),
            key+' '+notation+' inclusion from '+h.id+' to '+id+' runs through '+subs[j].id);
        }
      }
    }
  }
});
test('D6 uses the Small group explorer hexagon lattice and Dic6 separates the two rotation branches',()=>{
  for(const key of ['D6','Dic6']){
    const G=A.group(key),d=diagrams(G),s={G,d,notation:G.defaultNotation,a:A.make(G,'subgroups')};
    s.name=h=>d.name(h,s);
    const p=Draw.lattice(s,true),geo=d.geometry.lattice(false);
    if(key==='D6'){
      const action=Draw.lattice(s);
      assert(action.box[2]>p.box[2]*1.1);
      assert.deepEqual(action.pts.map(pt=>pt[1]),p.pts.map(pt=>pt[1]));
      const levels=[...new Set(G.subgroups.map(h=>h.members.length))];
      G.subgroups.forEach((h,i)=>assert.deepEqual(p.pts[i],[geo.xs[h.id],geo.ys[levels.indexOf(h.members.length)]-geo.ys[0]]));
      assert.match(p.back,/class="axis" font-size="34"/);
    }else{
      const x=id=>p.pts[G.subgroups.indexOf(G.byId[id])][0];
      assert.equal(x('thirds'),x('rot'));
      assert(x('thirds')<x('center')&&x('center')<x('s'));
      assert.equal(x('center'),x('e'));
    }
  }
});

test('D3 × C4 follows the alternating rows on the slides, with inner green loops',()=>{
  for(const side of ['right','left']){
    const G=A.group('D3xC4',side),d=diagrams(G),gens=[6,3,5],H=G.byId.h18;
    const s={G,d,H,gens,focus:-1,word:x=>d.word(x,G.defaultNotation),name:h=>h.id};
    const p=Draw.plan(s,A.make(G,'multiply'));
    assert.equal(new Set(p.pts.map(([x])=>x)).size,6);
    assert.equal(new Set(p.pts.map(([,y])=>y)).size,4);
    for(const i of G.elements){
      const [x,y]=p.pts[i];
      assert.equal(p.pts[G.step(i,6)][0],x);
      assert.equal(p.pts[G.step(i,3)][1],y);
      assert.equal(p.pts[G.step(i,5)][1],y);
    }
    const a=A.make(G,'cosets',H),q=Draw.plan(s,a);
    assert.equal(a.fix[5].length,4);
    for(const i of a.fix[5])assert(Math.cos(q.loopAngles[i]-q.outward[i])<-.999);
    for(const i of a.fix[3])assert(Math.cos(q.loopAngles[i]-q.outward[i])>.999);
  }
});

test('blue 4-cycles and straight reflection chords in dicyclic actions',()=>{
  for(const {key} of A.entries.filter(e=>e.family==='Dicyclic groups'))for(const side of ['right','left']){
    const G=A.group(key,side),d=diagrams(G),gens=G.gens;
    const s={G,d,gens,hidden:[],layout:'octagon',focus:-1,loops:true,word:x=>d.word(x,G.defaultNotation),name:h=>h.id};
    const p=Draw.plan(s,A.make(G,'multiply'));
    for(const x of G.elements)assert(Math.abs(Math.abs(p.routes[gens[1]][x].sweep)-Math.PI/2)<1e-7,key);
    const a=A.make(G,'elements'),q=Draw.plan(s,a);
    for(const o of a.orbits.filter(o=>o.length>=3))for(const i of o){
      const j=a.perms[gens[1]][i];
      assert(Math.abs(q.pts[i][0]-q.pts[j][0])<1e-7,key);
      assert.equal(q.ringSteps[i].g,gens[0]);
    }
  }
});

test('reordering keeps class slots and lines up the requested generator',()=>{
  for(const key of ['D5','D7','D11','D13'])for(const ordering of ['red','blue']){
    const G=A.group(key),d=diagrams(G),a=A.make(G,'subgroups');
    const s={G,a,d,gens:G.gens,ordering,notation:G.defaultNotation};
    s.name=h=>d.name(h,s);
    const p=Draw.lattice(s);
    const order=a.orbits.find(o=>o.length===G.n).slice().sort((i,j)=>p.pts[i][0]-p.pts[j][0]);
    const perm=a.perms[G.gens[ordering==='red'?0:1]];
    for(const [k,i] of order.entries()){
      if(ordering==='red')assert.equal(perm[i],order[(k+1)%order.length]);
      else assert(Math.abs(order.indexOf(perm[i])-k)<=1);
    }
  }
});

test('reflection coset stabilizers sit outside the circle, including unevenly spaced rings',()=>{
  for(let n=3;n<=16;n++){
    const G=A.group('D'+n),d=diagrams(G),H=G.generated([n]),a=A.make(G,'cosets',H);
    const s={G,d,a,H,gens:G.gens,hidden:[],focus:-1,loops:true,stabs:true,
      word:x=>d.word(x,G.defaultNotation),name:h=>h.id};
    const p=Draw.plan(s);
    for(const i of a.points){
      const label=p.stabilizers[i];
      assert(label,G.key);
      const [,x,y]=label.match(/<text x="([^"]+)" y="([^"]+)"/);
      assert(Math.hypot(+x,+y)>Math.hypot(...p.pts[i])+p.rx[i],G.key);
    }
  }
});

test('added groups preserve Small Groups sites, labels, paths and lattice dimensions',()=>{
  const source=require('../layouts');
  const added=A.entries.filter(e=>A.group(e.key).reference);
  assert.equal(added.length,29);
  for(const {key} of added)for(const side of ['right','left']){
    const G=A.group(key,side),d=diagrams(G);
    const s={G,d,gens:G.graphGens||G.gens,layout:'auto',notation:G.defaultNotation,hidden:[],
      focus:-1,loops:true,inclusions:true,index:true,order:true,mode:'elements',
      atTip:true,headSize:'Medium',latticeLayout:source.groupGeometry.latticeLayouts(key)[0]};
    s.name=h=>d.name(h,s);s.word=i=>d.word(i,s.notation);
    const native=source.Diagrams.forGroup(G);
    function check(p,svg){
      assert.deepEqual(p.box,svg.match(/viewBox="([^"]*)"/)[1].split(' ').map(Number));
      for(const [label] of svg.matchAll(/<text [^>]*class="math".*?<\/text>/gs))assert(p.front.includes(label),key);
      assert.equal(new Set(p.pts.map(pt=>pt.join())).size,p.ids.length,key);
    }
    s.a=A.make(G,'multiply');
    const g=Draw.plan(s),svg=native.cayley(s);
    check(g,svg);
    for(const [,pos,i] of svg.matchAll(/translate\(([^)]+)\)" data-v="(\d+)"/g))assert.equal(g.pts[i].join(),pos);
    for(const [,path] of svg.matchAll(/<g data-from=[^>]*>(.*?)<\/g>/gs))assert(g.paths.includes(path),key);
    s.a=A.make(G,'subgroups');
    for(const types of [true,false])for(const zoom of [true,false]){
      s.types=types;s.latticeZoom=zoom;
      const l=Draw.lattice(s),svg=native.lattice({...s,zoom});
      check(l,svg);
      const arrows=Draw.edges(s,s.a,l);
      assert.doesNotMatch(arrows,/NaN|undefined|Infinity/,key);
      for(const g of s.gens){
        const expected=s.a.perms[g].filter((j,i)=>i<=j||s.a.perms[g][j]!==i).length;
        assert.equal(arrows.split('data-edge="'+g+'"').length-1,expected,key);
      }
      for(const [,id,pos] of svg.matchAll(/data-sub="([^"]+)"[^>]*transform="translate\((.*?)\)"/g))
        assert.equal(l.pts[G.subgroups.indexOf(G.byId[id])].join(),pos);
      for(const [line] of svg.matchAll(/<line [^>]*data-bottom=[^>]*\/>/g))assert(l.back.includes(line),key);
    }
  }
});

test('class grids tile each group, and switchboard arrows give its actual permutations',()=>{
  assert.deepEqual(A.classGrid(A.group('D4')),[[0,1,4,6],[2,3,5,7]]);
  assert.deepEqual(A.classGrid(A.group('D6')),[[0,1,2,6,8,10],[3,5,4,9,11,7]]);
  for(const {key} of A.entries)for(const side of ['right','left']){
    const G=A.group(key,side),d=diagrams(G),a=A.make(G,'elements');
    const s={G,d,a,layout:'classes',focus:-1,hidden:[],gens:G.graphGens||G.gens,loops:true,
      word:i=>d.word(i,G.defaultNotation)};
    s.name=h=>d.name(h,{notation:G.defaultNotation});
    const grid=A.classGrid(G),cols=grid[0].length,p=Draw.plan(s);
    assert.deepEqual(grid.flat().sort((a,b)=>a-b),G.elements,key);
    assert(grid.every(row=>row.length===cols));
    for(const orbit of a.orbits){
      const slots=orbit.map(i=>grid.flat().indexOf(i));
      const extent=arr=>Math.max(...arr)-Math.min(...arr)+1;
      assert.equal(extent(slots.map(i=>i%cols))*extent(slots.map(i=>Math.floor(i/cols))),orbit.length,key);
    }
    assert.equal((p.back.match(/class-box/g)||[]).length,a.orbits.length);
    assert(!p.front.includes('<circle'));
    for(const g of G.elements){
      s.permutation=g;
      const together=Draw.edges(s,a,p);
      for(const v of [...s.gens,g])assert(together.includes('data-edge="'+v+'"'),key+' missing '+v);
      s.solo=true;
      const arrows=Draw.edges(s,a,p),image=[];
      s.solo=false;
      assert(!/NaN|undefined|Infinity/.test(arrows),key);
      for(const [,generator,i,j] of arrows.matchAll(/data-edge="(\d+)" data-from="(\d+)" data-to="(\d+)"/g)){
        assert.equal(+generator,g);
        image[i]=+j;
        if(a.perms[g][j]===+i)image[j]=+i;
      }
      assert.deepEqual(image,a.perms[g],key+' '+side+' '+g);
    }
  }
});

test('coset loops face the clear center of nested rings in both directions',()=>{
  for(const side of ['right','left'])for(const [key,id] of [
    ['Q8rtC27','h15'],['Q8rtC9','rot'],['V4rtC9','rot'],['V4rtC27','h11']
  ]){
    const G=A.group(key,side),d=diagrams(G),H=G.byId[id];
    const s={G,d,H,gens:G.graphGens||G.gens,hidden:[],focus:-1,loops:true,
      word:x=>d.word(x,G.defaultNotation),name:h=>h.id};
    const a=A.make(G,'cosets',H),p=Draw.plan(s,a);
    const fixed=a.points.filter(i=>s.gens.some(g=>a.perms[g][i]===i));
    assert.equal(fixed.length,6);
    for(const i of fixed)assert(Math.cos(p.loopAngles[i]-p.outward[i])<-.999,key+' '+side+' '+i);
  }
});
