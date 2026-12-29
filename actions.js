// The action is represented by rows of permutations, one per switchboard button.
// Points have stable numerical ids across all presentations and layouts.
const Actions=(()=>{
  const A=typeof module==='undefined'?Algebra:require('./algebra');
  const C=typeof module==='undefined'?Catalogue:require('./groups');
  const source=typeof module==='undefined'?SmallGroups:require('./layouts');
  // Keep the existing slide examples and their subgroup IDs intact.
  const extra=source.Catalogue.entries.filter(e=>!['Abelian','Cyclic'].includes(e.family)&&!C.entries.some(o=>o.key===e.key));
  const entries=[
    ...[3,4,5,6].map(n=>({key:'D'+n,type:'D_'+n,size:2*n,family:'Dihedral groups'})),
    ...[4,6].map(n=>({key:n===4?'Q8':'Dic6',type:n===4?'Q_8':'Dic_6',size:2*n,family:'Dicyclic groups'})),
    ...extra,
    ...C.entries.filter(e=>!['Abelian','Cyclic'].includes(e.family))
  ].sort((a,b)=>a.size-b.size);
  const cache=new Map();
  function group(key,side='right'){
    if(!cache.has(key)){
      const added=extra.some(e=>e.key===key);
      const g=added?source.Catalogue.create(key):key==='Q8'?A.dicyclic(4):key==='Dic6'?A.dicyclic(6):
        /^D[3-6]$/.test(key)?A.dihedral(+key[1]):C.create(key);
      cache.set(key,g);
    }
    const G=cache.get(key).withAction(side);
    if(extra.some(e=>e.key===key))G.reference=source;
    return G;
  }
  function classGrid(G){
    const {n,elements}=G;
    // Three signatures with no rectangular template in the source catalogue.
    if(G.key==='Eplus'||G.key==='Eminus')return [0,16,8,24].map(i=>elements.slice(i,i+8));
    if(G.key==='C3rtDQ8'){
      const c=G.elementClasses,blocks=[c[11],c[13],c[14]];
      return [[...c[0],...c[1],...c[2],...c[3]],[...c[4],...c[10],...c[12]],
        c[5],c[6],c[7],[...c[8],...c[9]],...[0,2].map(i=>blocks.flatMap(b=>b.slice(i,i+2)))];
    }
    if(G.custom)return source.Diagrams.forGroup(G).partitionPlan().grid;
    if(n%2)return [G.elementClasses.slice(0,-1).flat(),elements.slice(n)];
    // In the hexagon put the fixed reflection first in each triple.
    const odd=elements.slice(n).filter(i=>i%2);
    if(n===6)odd.push(odd.shift());
    return [[0,...elements.slice(1,n/2),...elements.slice(n).filter(i=>i%2===0)],
      [n/2,...elements.slice(n/2+1,n).reverse(),...odd]];
  }
  function cycles(p){
    const seen=new Set(),out=[];
    for(let i=0;i<p.length;i++){
      if(seen.has(i))continue;
      const row=[];
      for(let j=i;!seen.has(j);j=p[j]){row.push(j);seen.add(j)}
      out.push(row);
    }
    return out;
  }
  function normalizerQuotient(G,H){
    const N=G.byId[H.normalizer],{sets,of}=G.partition(H,G.side);
    const blue=sets.map((s,i)=>i).filter(i=>N.members.includes(sets[i][0]));
    const reps=blue.map(i=>sets[i][0]);
    const interval=G.subgroups.filter(k=>G.contains(k.members,H.members)&&G.contains(N.members,k.members));
    const order=n=>G.order(n)/G.generated([n]).members.filter(x=>H.members.includes(x)).length;
    const type=H.id==='e'?G.type:source.smallType(reps,order,
      (x,y)=>of[G.mul(x,y)]===of[G.mul(y,x)],x=>of[G.mul(x,x)]);
    const symmetries=blue.map(i=>sets.map(c=>of[G.step(sets[i][0],c[0])]));
    return {N,blue,interval,type,symmetries};
  }
  function make(G,kind,H){
    const {elements:els,subgroups:subs}=G;
    const conj=(g,x)=>G.conjugate(G.side==='right'?G.inverse(g):g,x);
    const cos=kind==='cosets'?G.action(H):null;
    const perms=cos?cos.permutations:els.map(g=>kind==='subgroups'?
      subs.map(k=>subs.indexOf(G.find(k.members.map(x=>conj(g,x))))):
      els.map(x=>kind==='multiply'?G.step(x,g):conj(g,x)));
    const points=perms[0],orbits=[],seen=new Set();
    for(const i of points)if(!seen.has(i)){
      const orbit=[...new Set(perms.map(p=>p[i]))].sort((a,b)=>a-b);
      orbits.push(orbit);orbit.forEach(j=>seen.add(j));
    }
    const stab=points.map(i=>G.find(els.filter(g=>perms[g][i]===i)));
    const fix=perms.map(p=>points.filter(i=>p[i]===i));
    const kernel=G.find(els.filter(g=>fix[g].length===points.length));
    const fixed=points.filter(i=>stab[i].id==='G');
    const orders=perms.map(p=>{
      const row=[];for(const c of cycles(p))for(const i of c)row[i]=c.length;
      return row;
    });
    const aut=cos?normalizerQuotient(G,H):null;
    return {G,kind,H,cos,aut,perms,points,orbits,stab,fix,kernel,fixed,orders};
  }
  // Both the centralizer and the normalizer are unions of the indicated
  // left cosets. A coset point uses its own stabilizer as the subgroup.
  function boxes(a,i){
    const {G,kind,stab}=a;
    const K=kind==='elements'?G.generated([i]):kind==='subgroups'?G.subgroups[i]:stab[i];
    return G.cosets(K.members,'left').map(xs=>{
      // xK has a single destination under the left action. Use the
      // inverse permutation convention when the switchboard acts on the right.
      const target=a.perms[G.side==='right'?G.inverse(xs[0]):xs[0]][i];
      return {xs,target,blue:target===i};
    });
  }
  // Every map below intertwines all group buttons, including non-generators.
  function connection(a,mode,i=0){
    const {G,kind,H,stab}=a;
    let source=a,target,map;
    if(mode==='collapse'){
      source=make(G,'multiply');target=a;
      map=source.points.map(x=>a.cos.sets.findIndex(c=>c.includes(x)));
    }else if(mode==='orbit'){
      source=make(G,'cosets',stab[i]);target=a;
      map=source.cos.sets.map(c=>a.perms[c[0]][i]);
    }else if(mode==='representative'){
      target=make(G,'cosets',G.byId[H.conjugates[i]]);
      const base=target.stab.indexOf(H);
      map=a.cos.sets.map(c=>target.perms[c[0]][base]);
    }else{
      target=make(G,'subgroups');
      map=a.points.map(j=>G.subgroups.indexOf(kind==='cosets'?stab[j]:G.generated([j])));
    }
    return {source,target,map,image:[...new Set(map)]};
  }
  return {entries,group,classGrid,cycles,make,normalizerQuotient,boxes,connection};
})();
if(typeof module!=='undefined')module.exports=Actions;
