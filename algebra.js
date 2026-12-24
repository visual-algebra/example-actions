// Both families use r^i times a second generator to the power 0 or 1.
function dihedral(n){return cyclicExtension(n,false)}
function dicyclic(n){return cyclicExtension(n,true)}
function cyclicExtension(n,dic) {
  if(!(dic?[4,6]:[3,4,5,6]).includes(n))throw new RangeError('Unsupported group');
  const quaternion=dic&&n===4;
  const size=2*n, type=dic?(quaternion?'Q_8':'Dic_6'):'D_'+n;
  const gap=dic?(quaternion?4:1):{3:1,4:3,5:1,6:4}[n];
  const key=type.replace('_',''), twist=dic?n/2:0;
  const shape=['','','','Triangle','Square','Pentagon','Hexagon'][n];
  const elements=Array.from({length:size},(_,i)=>i);
  const mul=(a,b)=>(a%n+(a<n?b%n:n-b%n)+(a>=n&&b>=n?twist:0))%n + ((a<n)!==(b<n)?n:0);
  const inverse=a=>a>=n?n+(a+twist)%n:(n-a)%n;
  // Compact exact entries in the complex representation from Chapter 2.
  // Nonzero entries are signed powers of ζ_n, simplifying ±1 and ±i.
  function root(k){
    const power=(k+n)%n;
    if(n===4)return ['1','i','−1','−i'][power];
    if(!power)return '1';
    if(power===n/2)return '−1';
    return power===1?'ζ':'ζ^'+power;
  }
  function matrix(x){
    return x<n?[root(x),'0','0',root(-x)]:
      ['0',root(x-n),root(twist-(x-n)),'0'];
  }
  // Number corners clockwise from the upper left. Undo the left/right
  // flip first, then undo the rotation to find each corner's original tile.
  const square = a => [0,1,2,3].map(i => 1 + (((a & 4 ? 1-i : i) + a) & 3));
  // Vertex numbers run counterclockwise from the top on odd polygons,
  // from the right on the hexagon, and clockwise from upper left on the square.
  const vertices=elements.slice(0,n);
  const permutation=x=>vertices.map(i=>{
    const rotated=i+(n===4?-1:1)*(x%n);
    const flip=n===4?1:n===6?3:0;
    return 1+((x<n?rotated:flip-rotated)+2*n)%n;
  });
  function cycles(x){
    const image=permutation(x),seen=new Set(),result=[];
    for(let i=1;i<=n;i++){
      if(seen.has(i))continue;
      const orbit=[];
      for(let v=i;!seen.has(v);v=image[v-1]){orbit.push(v);seen.add(v)}
      if(orbit.length>1)result.push('('+orbit.join('')+')');
    }
    return result.join('')||'1';
  }
  // The book's generator choices and horizontal positions within each order.
  const reflections=Array.from({length:n},(_,i)=>[i===0?'f':i===1?'rf':'r'+i+'f',[n+i],'C_2']);
  const full=['G',[1,n],type,0], rot=['rot',[1],'C_'+n,0], trivial=['e',[],'C_1',0];
  const levels=quaternion?[
    full,rot,['s',[4],'C_4'],['rs',[5],'C_4'],['center',[2],'C_2'],trivial
  ]:dic?[
    full,rot,['s',[6],'C_4'],['rs',[7],'C_4'],['r2s',[8],'C_4'],
    ['thirds',[2],'C_3'],['center',[3],'C_2'],trivial
  ]:n===4?[
    full,['sides',[2,4],'V_4',-1],rot,['corners',[2,5],'V_4',1],
    ['f',[4],'C_2',-2],['r2f',[6],'C_2',-1],['center',[2],'C_2',0],
    ['r3f',[7],'C_2',1],['rf',[5],'C_2',2],trivial
  ]:n===6?[
    full,rot,['sides',[2,6],'D_3'],['corners',[2,7],'D_3'],
    ...[0,1,2].map(i=>['v'+i,[3,n+i],'V_4']),
    ['thirds',[2],'C_3'],['center',[3],'C_2'],
    ...[0,4,2,3,1,5].map(i=>reflections[i]),trivial
  ]:[full,rot,...reflections,trivial];
  return finiteGroup({n,size,type,gap,shape,key,dic,quaternion,matrix,permutation,cycles,elements,mul,inverse,square,levels,gens:[1,n]});
}

// Distinguish the subgroup and quotient types arising in this catalogue.
function smallType(xs,order,commute){
  const m=xs.length, orders=xs.map(order);
  if(orders.includes(m))return 'C_'+m;
  if(m===4)return 'V_4';
  if(m===6)return 'D_3';
  if(m===9)return 'C_3^2';
  if(m===10)return 'D_5';
  if(m===14)return 'D_7';
  // The index-two subgroups and central quotient of the full cube group.
  if(m===24&&!orders.includes(6)&&orders.includes(4))return 'S_4';
  if(m===24&&orders.includes(6)&&!orders.includes(4))return 'A_4 × C_2';
  if(m===8)return ({1:'Q_8',3:'C_4 × C_2',5:'D_4',7:'C_2^3'})[orders.filter(x=>x===2).length];
  if(m===16){
    const involutions=xs.filter(x=>order(x)===2).length;
    const center=xs.filter(x=>xs.every(y=>commute(x,y)));
    if(center.length===16)return orders.includes(8)?'C_8 × C_2':
      ({3:'C_4^2',7:'C_4 × C_2^2',15:'C_2^4'})[involutions];
    if(orders.includes(8))return ({1:'Q_16',3:'SA_8',5:'SD_8',9:'D_8'})[involutions];
    if(involutions===11)return 'D_4 × C_2';
    if(involutions===7)return center.some(x=>order(x)===4)?'DQ_8':'C_2^2 ⋊ C_4';
  }
  if(m===12){
    if(!orders.includes(6))return 'A_4';
    if(orders.includes(4))return 'Dic_6';
    return orders.filter(v=>v===2).length===7?'D_6':'C_6 × C_2';
  }
  throw Error('Unclassified subgroup of order '+m);
}

function finiteGroup(data){
  const {n,size,type,gens,mul}=data;
  const elements=Array.from({length:size},(_,i)=>i);
  const inverse=data.inverse||(a=>elements.find(x=>mul(a,x)===0));
  const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
  const contains = (a, b) => b.every(x => a.includes(x));
  const conjugate = (g, x) => mul(mul(g, x), inverse(g));
  function closure(generators) {
    const found = new Set([0]);
    for (const a of found) for (const b of generators) found.add(mul(a, b));
    return elements.filter(a => found.has(a));
  }
  const orders=elements.map(x=>closure([x]).length);
  const order=x=>orders[x];
  function cosets(H, side = 'left') {
    const sets = [];
    for (const g of elements) {
      if (sets.some(s => s.includes(g))) continue;
      sets.push(H.map(h => side === 'left' ? mul(g, h) : mul(h, g)));
    }
    return sets;
  }
  // Breadth-first closure finds a short generating set for every subgroup.
  function enumerate(){
    const sets=new Map([['0',{members:[0],gens:[]}]]);
    for(const h of sets.values())for(const x of elements){
      if(h.members.includes(x))continue;
      const gs=[...h.gens,x], members=closure(gs), id=members.join();
      if(!sets.has(id))sets.set(id,{members,gens:gs});
    }
    const z=elements.filter(x=>elements.every(y=>mul(x,y)===mul(y,x)));
    return [...sets.values()].sort((a,b)=>b.members.length-a.members.length).map(({members,gens:gs},i)=>{
      if(members.length===size)return ['G',gens,type];
      const id=!gs.length?'e':same(members,z)?'center':same(members,closure([gens[0]]))?'rot':'h'+i;
      return [id,gs,smallType(members,order,(x,y)=>mul(x,y)===mul(y,x))];
    });
  }
  const subgroups=(data.levels||enumerate()).map(([id,gens,type,col])=>({id,gens,type,col,members:closure(gens)}));
  const byId = Object.fromEntries(subgroups.map(h => [h.id, h]));
  const indexed=new Map(subgroups.map(h=>[h.members.join(),h]));
  const find=set=>indexed.get([...new Set(set)].sort((a,b)=>a-b).join());
  const generated = gens => find(closure(gens));
  for (const h of subgroups) {
    const conjugates = elements.map(g => find(h.members.map(x => conjugate(g,x))));
    h.conjugates = [...new Set(conjugates.map(k => k.id))];
    h.normalizer = find(elements.filter(g => conjugates[g] === h)).id;
    h.normal = h.normalizer === 'G';
    h.index = size / h.members.length;
    h.rep=subgroups.find(k=>h.conjugates.includes(k.id)).id;
    const supers=subgroups.filter(k=>k!==h && contains(k.members,h.members));
    h.over=supers.filter(k=>!supers.some(j=>k!==j && contains(k.members,j.members))).map(k=>k.id);
  }
  if(!data.levels){
    const ids=subgroups.map(h=>h.id);
    subgroups.sort((a,b)=>ids.indexOf(a.rep)-ids.indexOf(b.rep));
  }
  const maximalCycles=subgroups.filter(h=>h.gens.length===1&&
    !subgroups.some(k=>k!==h&&k.gens.length===1&&contains(k.members,h.members)));
  function partition(h, side) {
    const sets = cosets(h.members,side);
    return {sets, of:elements.map(x => sets.findIndex(c => c.includes(x)))};
  }
  // Reverse words in the standard generators whenever this is well-defined.
  // This keeps the named generators fixed in permutation and polygon views.
  // Inversion is always an anti-isomorphism, even for asymmetric presentations.
  function reverseWords(){
    const images=[0],queue=[0];
    for(const x of queue)for(const g of gens){
      const y=mul(x,g),value=mul(g,images[x]);
      if(images[y]===undefined){images[y]=value;queue.push(y)}
      else if(images[y]!==value)return elements.map(inverse);
    }
    return images;
  }
  // A convention is a view of the same group. Keep the abstract product xy,
  // matrix multiplication, subgroup IDs and all explicit coset choices fixed.
  function withAction(side){
    const left=side==='left',opposite=left?'right':'left';
    const step=left?(x,g)=>mul(g,x):mul;
    const sites=left?reverseWords():elements;
    function action(h){
      const {sets,of}=partition(h,side);
      const permutations=elements.map(g=>sets.map(c=>of[step(c[0],g)]));
      return {sets,of,permutations};
    }
    function orbitCount(h,generators){
      const {sets,permutations}=action(h), seen=new Set(),group=closure(generators);
      let count=0;
      for(let i=0;i<sets.length;i++){
        if(seen.has(i))continue;
        count++;
        for(const g of group)seen.add(permutations[g][i]);
      }
      return count;
    }
    // On the opposite cosets the image can depend on the representative.
    function obstruction(h,generators){
      if(h.normal)return null;
      const {of}=partition(h,opposite);
      for(const g of [...generators,...elements]){
        const y=h.members.find(x=>of[step(x,g)]!==of[g]);
        if(y!==undefined)return {g,y,end:step(y,g)};
      }
    }
    // Match the order of factors to the reading direction. Each pair
    // names two spellings of the same elements, independent of the action.
    const first=data.custom?Object.keys(data.notation)[0]:data.quaternion?'quat':data.dic?'rs':'rf';
    const pairs=data.custom?[]:[['rf','fr'],['rs','sr']];
    if(data.notation?.reverse)pairs.push([first,'reverse']);
    if(data.notation?.sr)pairs.push(['rs','sr']);
    if(data.notation?.ba)pairs.push(['ab','ba']);
    function notationFor(id=first){
      const pair=pairs.find(p=>p.includes(id));
      return pair?pair[left?1:0]:id;
    }
    const view={...group,side,opposite,step,sites,action,orbitCount,obstruction,
      notationFor,defaultNotation:notationFor()};
    if(left){
      for(const key of ['cycles','permutation','square']){
        if(data[key])view[key]=x=>data[key](sites[x]);
      }
      if(data.notation?.perm)view.word=(x,t)=>data.word(t==='perm'||t==='axes'?sites[x]:x,t);
    }
    // The affine matrices are column maps, so the right action uses inverses.
    if(!left&&data.notation?.maps)view.word=(x,t)=>data.word(t==='maps'?inverse(x):x,t);
    return view;
  }
  const elementClasses=[];
  for(const x of elements) {
    if(elementClasses.some(c=>c.includes(x)))continue;
    elementClasses.push([...new Set(elements.map(g=>conjugate(g,x)))].sort((a,b)=>a-b));
  }
  // Common cosets form columns. Pair the remaining left cosets by their
  // double coset, then align the shared right cosets within each pair.
  function shoeboxes(h) {
    const left=partition(h,'left'),right=partition(h,'right');
    const common=c=>byId[h.normalizer].members.includes(c[0]);
    if(!data.levels){
      // In a double coset each left column meets the same right rows,
      // in equal-sized blocks. Keep the two partitions in identical positions.
      const cols=[],used=new Set();
      for(const c of left.sets){
        if(used.has(c))continue;
        const rows=[...new Set(c.map(x=>right.of[x]))];
        for(const other of left.sets.filter(k=>rows.includes(right.of[k[0]]))){
          cols.push(rows.flatMap(i=>other.filter(x=>right.of[x]===i)));
          used.add(other);
        }
      }
      const byRow=h.normal&&h.index<=4;
      const width=byRow?([6,4,3,2].find(w=>h.members.length%w===0)||h.members.length):h.index;
      const flat=byRow?cols.flat():h.members.flatMap((_,i)=>cols.map(c=>c[i]));
      if(h.normal&&!byRow){
        const span=[6,4,3].find(w=>h.index%w===0)||h.index;
        const grid=[];
        for(let j=0;j<h.index;j+=span)for(let i=0;i<h.members.length;i++)grid.push(cols.slice(j,j+span).map(c=>c[i]));
        return {grid,left,right};
      }
      const grid=Array.from({length:size/width},(_,i)=>flat.slice(i*width,i*width+width));
      return {grid,left,right};
    }
    const pending=left.sets.filter(c=>!common(c));
    const cols=left.sets.filter(common);
    while(pending.length){
      const a=pending.shift();
      const b=pending.splice(pending.findIndex(c=>c.some(x=>right.of[x]===right.of[a[0]])),1)[0];
      const order=[...new Set(a.map(x=>right.of[x]))];
      for(const c of [a,b])cols.push(order.flatMap(i=>c.filter(x=>right.of[x]===i)));
    }
    let grid;
    if(h.index===1 || h.id==='e')grid=[elements.slice(n),elements.slice(0,n)];
    else if(h.index===2)grid=[cols[1],cols[0]];
    else if(h.members.length===3)grid=[cols[0].concat(cols[1]),cols[2].concat(cols[3])];
    else grid=h.members.map((_,i)=>cols.map(c=>c[h.members.length-1-i]));
    return {grid,left,right};
  }
  function quotient(h) {
    if (!h.normal) return null;
    const {sets, of} = partition(h);
    const table = sets.map(a => sets.map(b => of[mul(a[0],b[0])]));
    const imageOrder=x=>order(x)/generated([x]).members.filter(y=>h.members.includes(y)).length;
    const imageType=k=>k===byId.G&&h.id==='e'?type:smallType(k.members.filter(x=>sets[of[x]][0]===x),imageOrder,(x,y)=>of[mul(x,y)]===of[mul(y,x)]);
    return {sets,of,table,type:imageType(byId.G),imageType};
  }
  const center = find(elements.filter(x => elements.every(y => mul(x,y) === mul(y,x))));
  const centralizers = elements.map(x => find(elements.filter(y => mul(x,y) === mul(y,x))));
  // A generator assignment extends to an automorphism exactly when it
  // respects every labeled edge in the Cayley graph and reaches all vertices.
  let automorphisms=[];
  function extend(targets){
    const i=targets.length;
    if(i<gens.length){
      for(const x of elements)if(order(x)===order(gens[i])&&!targets.includes(x))extend([...targets,x]);
      return;
    }
    const images=[0], queue=[0];
    for(const x of queue)for(let j=0;j<gens.length;j++){
      const y=mul(x,gens[j]), value=mul(images[x],targets[j]);
      if(images[y]===undefined){images[y]=value;queue.push(y)}
      else if(images[y]!==value)return;
    }
    if(queue.length!==size||new Set(images).size!==size)return;
    const inner=elements.some(g=>elements.every(x=>conjugate(g,x)===images[x]));
    automorphisms.push({images,inner});
  }
  // In a product of cyclic 2-groups an endomorphism is injective iff
  // it is injective on the involutions. In descending order of factors
  // each previous involution lies in the next factor's image under
  // multiplication by half its order. Thus each depth has a fixed radix.
  function basisPages(){
    const half=elements.map(x=>{
      let v=x;
      while(order(v)>2)v=mul(v,v);
      return v;
    });
    const choices=gens.map(g=>[g,...elements.filter(x=>x!==g&&order(x)===order(g))]);
    const radix=choices.map((xs,i)=>{
      const rank=data.factors.filter(n=>n>=data.factors[i]).length;
      const lifts=xs.length/(2**rank-1);
      return lifts*(2**rank-2**i);
    });
    const length=radix.reduce((a,b)=>a*b,1);
    // Mixed-radix digits choose the generator images for just this row.
    const lastDigit=elements.map(x=>gens.findLastIndex(g=>g<=x));
    function at(index){
      let span=[0],block=length;
      const targets=choices.map((xs,i)=>{
        block/=radix[i];
        const x=xs.filter(v=>!span.includes(half[v]))[Math.floor(index/block)%radix[i]];
        span=span.concat(span.map(y=>mul(y,half[x])));
        return x;
      });
      const images=[0];
      for(const x of elements.slice(1)){
        const i=lastDigit[x];
        images[x]=mul(images[x-gens[i]],targets[i]);
      }
      return {images,inner:index===0};
    }
    return {length,slice(start=0,end=start+200){
      return Array.from({length:Math.min(end,length)-start},(_,i)=>at(start+i));
    }};
  }
  if(data.factors&&data.factors.length>=4)automorphisms=basisPages();
  else extend([]);
  const derived = generated(elements.flatMap(x => elements.map(y => mul(conjugate(x,y),inverse(y)))));
  const complements = subgroups.filter(n => n.normal && n.index > 1 && n.index < size)
    .flatMap(n => subgroups.filter(k => k.members.length === n.index &&
      k.members.every(x => !x || !n.members.includes(x))).map(k => [n,k]));
  // Prefer the chosen generators when they already exhibit a split
  // extension with two cyclic factors. The normal factor comes first.
  function cyclicFactors(pair){
    if(center.id==='G'||pair.length!==2)return null;
    for(const [h,k] of complements)for(const [a,b] of [pair,[pair[1],pair[0]]]){
      if(h.members.includes(a)&&k.members.includes(b)&&
         order(a)===h.members.length&&order(b)===k.members.length)return [a,b];
    }
    return null;
  }
  const split=cyclicFactors(gens) || (center.id!=='G'&&complements
    .find(([h,k])=>h.gens.length===1&&k.gens.length===1)?.map(h=>h.gens[0]));
  const productClasses=[];
  const conjugateSub=(g,h)=>find(h.members.map(x=>conjugate(g,x)));
  for(const [n,k] of complements) {
    if(center.id==='G'){productClasses.push([[n,k]]);continue}
    if(productClasses.some(pairs=>pairs.some(([a,b])=>a===n && b===k)))continue;
    const orbit=[];
    for (const g of elements) {
      const a=conjugateSub(g,n), b=conjugateSub(g,k);
      if(!orbit.some(([u,v])=>a===u && b===v))orbit.push([a,b]);
    }
    productClasses.push(orbit);
  }
  const group={...data,elements,inverse,maximalCycles,same,contains,conjugate,closure,order,cosets,subgroups,byId,
    find,generated,partition,withAction,elementClasses,shoeboxes,quotient,center,centralizers,
    automorphisms,derived,complements,productClasses,cyclicFactors,split};
  return withAction('right');
}
const Algebra=dihedral(4);
Algebra.finiteGroup=finiteGroup;
Algebra.dihedral=dihedral;
Algebra.dicyclic=dicyclic;
if (typeof module !== 'undefined') module.exports = Algebra;
if(typeof module!=='undefined')module.exports.smallType=smallType;
