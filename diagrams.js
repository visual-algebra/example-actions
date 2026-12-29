// Render math with the same two local fonts in HTML and native SVG.
function diagramsFor(A) {
  const {n,size,elements,byId,mul}=A;
  const exp=i=>!i?'':i===1?'r':'r^'+i;
  // Shortest alternating words in s=f and t=fr.
  const stWords=['1'];
  if(!A.custom||A.shape)for(const start of [n,size-1]){
    let x=0,w='';
    for(let i=0;i<n;i++){
      const g=i%2?3*n-1-start:start;
      x=mul(x,g); w+=g===n?'s':'t';
      if(!stWords[x])stWords[x]=w;
    }
  }
  function word(x,notation){
    if(A.custom){
      if(notation==='st')return stWords[x];
      if(A.cycles&&notation==='perm')return A.cycles(x);
      return A.word(x,notation);
    }
    if(notation==='sr')return x<n?exp(x)||'1':'s'+exp((size-x)%n);
    if(notation==='rs'||(A.dic&&notation!=='quat'))return (exp(x%n)+(x<n?'':'s'))||'1';
    if(A.dic){
      if(A.quaternion)return ['1','i','−1','−i','j','k','−j','−k'][x];
      const unit=['','ζ','ζ^2'][x%3]+(x<n?'':'j');
      return (x%n>=3?'−':'')+(unit||'1');
    }
    if(notation==='perm')return A.cycles(x);
    if(notation==='st')return stWords[x];
    if(!x)return '1';
    if(x<n)return exp(x);
    return notation==='fr'?'f'+exp((size-x)%n):exp(x-n)+'f';
  }
  const additive=t=>['add','coords','binary'].includes(t);
  const typeLabel=(type,s)=>A.key==='S4'&&type==='D_3'?'S_3':additive(s.notation)?type.replaceAll('V_4','ℤ_2^2').replaceAll('C_','ℤ_'):type;
  function name(h,s) {
    if(h.id==='G')return !A.custom&&n===3 && s.notation==='perm'?'S_3':typeLabel(A.type,s);
    if(A.custom){
      const t=s.notation==='perm'&&A.shape?A.defaultNotation:s.notation;
      return '⟨'+(h.gens.map(x=>word(x,t)).join(', ')||word(0,t))+'⟩';
    }
    const pairs=n===4?{sides:[4,6],corners:[7,5]}:
      n===6?{sides:[6,10],corners:[11,7],v0:[6,9],v1:[7,10],v2:[11,8]}:{};
    const gens=s.notation==='st'&&pairs[h.id]||h.gens;
    return '⟨'+(gens.map(x => word(x,n>3&&s.notation==='perm'?A.defaultNotation:s.notation)).join(', ') || '1')+'⟩';
  }
  const set = (xs,s) => '{'+xs.map(x => word(x,s.notation)).join(', ')+'}';
  function typeset(str, svg=false) {
    // Match the upright operators declared in visualalgebra.sty before letters.
    return str.replace(/_\d+\^\d+|Heis|He|UT|AGL|Fr|Dic|SD|SA|DQ|SL|GL|2T|([_^])(\d+|[a-zA-Z])|([A-Za-z])/g, (token, pos, script, letter) => {
      if(token.startsWith('_')&&token.includes('^')){
        const [sub,sup]=token.slice(1).split('^');
        if(!svg)return `<span class="scripts"><sub>${sub}</sub><sup>${sup}</sup></span>`;
        return `<tspan font-size="71%" dy=".24em">${sub}</tspan><tspan font-size="71%" dx="-${sub.length*.5}em" dy="-.86em">${sup}</tspan><tspan dy=".4402em">​</tspan>`;
      }
      if(!pos&&!letter)return token;
      const italic = /[A-Za-z]/.test(letter || script);
      if (!svg) {
        const tag = pos === '_' ? 'sub' : 'sup';
        const body = italic ? '<i>'+(letter || script)+'</i>' : script;
        return pos ? `<${tag}>${body}</${tag}>` : body;
      }
      const y = pos === '_' ? 0.22 : -0.56;
      const font = italic ? ' class="mi"' : '';
      return pos ? `<tspan${font} font-size="71%" dy="${y}em">${script}</tspan><tspan dy="${-y*.71}em">​</tspan>` :
        `<tspan${font}>${letter}</tspan>`;
    });
  }
  const math = str => `<span class="math">${typeset(str)}</span>`;
  const plain = str => str.replace(/([_^])(\d+)/g,(_,op,num)=>[...num].map(x=>
    (op==='_'?'₀₁₂₃₄₅₆₇₈₉':'⁰¹²³⁴⁵⁶⁷⁸⁹')[x]).join(''));
  const label = (x,y,str,size=23) => `<text x="${x}" y="${y+size*.28}" text-anchor="middle" class="math" font-size="${size}">${typeset(str,true)}</text>`;
  const polar = (i,n,r) => [270+r*Math.cos(i*2*Math.PI/n),196-r*Math.sin(i*2*Math.PI/n)];
  const geometry=A.reference?A.reference.groupGeometry(A,polar):(typeof module==='undefined'?groupGeometry:require('./geometry'))(A,polar);
  const geo=A.custom?geometry:null;
  function layout(s) {
    if(A.key==='D3xC4'&&s.layout==='auto'){
      // Slides 96–97. Read each row by alternating f and r²f. A step
      // by c takes each site down one row, on either side of the group.
      const pts=[];
      let row=0;
      for(let j=0;j<4;j++){
        let x=row;
        for(let k=0;k<6;k++){
          pts[x]=[270+112*(k-2.5),196+112*(j-1.5)];
          x=A.step(x,k%2?5:3);
        }
        row=A.step(row,6);
      }
      return {pts,slideGrid:true};
    }
    if(s.layout==='alignA'||s.layout==='alignB'){
      const [a,b]=A.cyclicFactors(s.gens);
      const cols=A.order(a),rows=A.order(b),pts=[];
      // In a right graph, aⁱbʲ aligns b and bʲaⁱ aligns a. Building the
      // words with step() reverses those products in a left graph.
      const columns=s.layout==='alignB';
      for(let j=0,y=0;j<rows;j++,y=A.step(y,b)){
        for(let i=0,x=0;i<cols;i++,x=A.step(x,a)){
          const v=columns?A.step(x,y):A.step(y,x);
          pts[v]=[270+104*(i-(cols-1)/2),196+116*(j-(rows-1)/2)];
        }
      }
      return {pts,grid:true,split:true};
    }
    if(s.layout==='polygon'){
      const pts=[];
      let x=0;
      for(let i=0;i<size;i++){
        pts[x]=polar(i,size,Math.max(166,size*13));
        x=A.step(x,s.gens[i%2]);
      }
      return {pts,polygon:true};
    }
    const automatic=!s.layout||s.layout==='auto';
    if(A.side==='right'||A.center.id==='G'||(A.geometry==='diquaternion'&&automatic))return bookLayout(s);
    // Transfer the book's layout through word reversal. This keeps the
    // triangles, radial edges and alternating walks intact on the left.
    let sites=A.sites;
    if((automatic||s.layout==='fourFirst')&&['metacyclic','affine','action20'].includes(A.geometry)){
      // Order each layer by bʲaⁱ so multiplication by b stays radial.
      const n=A.kernel||5;
      sites=elements.map(x=>{
        const b=x-x%n;
        return b+mul(A.inverse(b),x);
      });
      if(s.relabel)return bookLayout({...s,relabel:false});
    }
    const plan=bookLayout({...s,gens:s.gens?.map(x=>sites[x])});
    return {...plan,pts:sites.map(x=>plan.pts[x]),...(plan.sites?{sites:plan.sites.map(x=>sites[x])}:{})};
  }
  const dicyclic=!!A.dic||['Q16','Q32','Q64','Dic10','Dic12','Dic14'].includes(A.key);
  function bookLayout(s) {
    if(dicyclic){
      if(s.layout==='octagon'){
        // Chapter 2 places the four elements of each coset of ⟨s⟩
        // on one circle, with the red arrows running along the axes.
        return {quarters:true,pts:elements.map(x=>polar((x%n>=n/2?2:0)+(x>=n?1:0),4,82*(n/2-x%(n/2))))};
      }
      if(['auto','rings','offset',undefined].includes(s.layout)){
        const r=Math.max(80,13*n),offset=s.layout==='offset';
        const [outer,inner]=offset&&n===10?[249,129]:offset&&n===12?[280,154]:[r+90,r];
        return {dicRings:true,pts:elements.map(x=>polar(x%n+(x>=n&&offset?n/4:0),n,x<n?outer:inner))};
      }
    }
    if(geo)return geo.cayley(s);
    const twoFlips = !A.dic && s.gens.length === 2 && s.gens.every(x => x >= n) && A.generated(s.gens).id==='G';
    const rings = A.dic || s.layout === 'rings' || (s.layout === 'auto' && !twoFlips);
    if (rings) return {rings, pts:elements.map(x => polar(x%n,n,x<n ? 159 : 79.5))};
    const pts = [];
    let v = 0;
    const step = twoFlips ? s.gens : [n,n+1];
    for (let i=0; i<size; i++) {
      pts[v] = polar(i+(n===3?1.5:0),size,166);
      v = mul(v,step[i%2]);
    }
    return {rings, pts};
  }
  // Default Cayley routing from small-groups. Compute the route in book
  // coordinates once, so a collapsing graph can animate the same paths.
  function cayleyBox({pts,dicRings,quarters,slideGrid}){
    if(slideGrid)return geometry.bounds(pts,80);
    if(dicRings||quarters||A.geometry==='squareAction'){
      const r=Math.max(...pts.map(([x,y])=>Math.hypot(x-270,y-196)))+41;
      return [270-r,196-r,2*r,2*r];
    }
    if(!geo)return [65,0,410,392];
    return geo.bounds(pts,({triples:115,grid:86,cube:69,circle:57,direct:105})[A.geometry]||40);
  }
  function cayleyRoutes(plan,gens){
    const {pts,rings,dicRings,quarters}=plan;
    const angle=p=>Math.atan2(p[1]-196,p[0]-270);
    const distance=p=>Math.hypot(p[0]-270,p[1]-196);
    const routes={};
    for(const g of gens)routes[g]=elements.map(x=>{
      const y=A.step(x,g),a=pts[x],b=pts[y],arrow=A.order(g)>2;
      const u=A.sites[x],v=A.sites[y],reverse=arrow&&gens.includes(A.inverse(g));
      if(plan.slideGrid&&[6,3,5].includes(g)&&!reverse){
        if(Math.abs(a[1]-b[1])>300)return {bend:a[0]<270?-105:105};
        if(Math.abs(a[0]-b[0])>500)return {bend:Math.sign(b[0]-a[0])*(a[1]<196?-118:118)};
        return {bend:0};
      }
      const delta=angle(b)-angle(a);
      if(quarters&&!reverse){
        if(g===n||g===1.5*n)return {sweep:Math.atan2(Math.sin(delta),Math.cos(delta))};
        if(g===1||g===n-1){
          // The end of each spoke joins the far end of the opposite one.
          const t=1/(1+n/2);
          return {bend:(u%n<n/2)===(v%n<n/2)?0:42/(2*t*(1-t))};
        }
      }
      const circle=geo&&!['binary','grid','tetra','double','hypercube','swap','affine','truncated','plane','action20'].includes(A.geometry)&&
        arrow&&Math.abs(distance(a)-distance(b))<.1&&Math.acos(Math.cos(delta))<=Math.PI/2+.01&&
        !pts.some((p,i)=>i!==x&&i!==y&&Math.abs(distance(a)-distance(p))<27&&
          Math.cos(angle(p)-angle(a))>Math.cos(delta)&&Math.cos(angle(p)-angle(b))>Math.cos(delta))&&
        (A.geometry!=='rings'||g===1||g===n-1);
      if(!reverse&&(circle||(rings||dicRings)&&(g===1||g===n-1)))
        return {sweep:Math.atan2(Math.sin(delta),Math.cos(delta))};
      let bend=reverse?34:0;
      if(dicRings&&g>=n&&u>=n)bend=n*18;
      else if(A.dic&&g>=n){
        if(u%n!==v%n)bend=82;
      }else if(rings){
        if(2*g===n&&x<n)bend=248;
        else if(g===1.5*n)bend=108;
        else if(arrow)bend=x<n?42:-26;
      }
      if(geo){
        if(A.geometry==='grid'&&Math.hypot(a[0]-b[0],a[1]-b[1])>270){
          if(g===1)bend=(u<size/2?1:-1)*Math.sign(a[0]-b[0])*98;
          if(g===4)bend=(u%4<2?-1:1)*98;
        }
      }
      return {bend:geometry.bend(pts,x,y,23,bend)};
    });
    return routes;
  }
  const path = (d,color,width=3.1) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  // End the stroke inside the head. A round line cap at the tip would
  // project through both sides of the point, especially on tight loops.
  function headed(shaft,base,tip,color,width,scale){
    const angle=Math.atan2(tip[1]-base[1],tip[0]-base[0])*180/Math.PI;
    return path(shaft,color,width)+
      `<path transform="translate(${tip}) rotate(${angle}) scale(${scale})" fill="${color}" d="${diagramsFor.arrowhead}"/>`;
  }
  function directed(points,color,width,scale,gap){
    // Split a quadratic or cubic Bézier at the join. Aim along the last
    // short chord, which keeps the stem centered in the notch.
    const end=points.at(-1),distance=gap+8*scale;
    let lo=0,hi=1,left;
    for(let step=0;step<13;step++){
      const t=(lo+hi)/2;
      left=[points[0]];
      for(let row=points;row.length>1;){
        row=row.slice(1).map(([x,y],i)=>[row[i][0]*(1-t)+x*t,row[i][1]*(1-t)+y*t]);
        left.push(row[0]);
      }
      if(Math.hypot(end[0]-left.at(-1)[0],end[1]-left.at(-1)[1])<distance)hi=t;
      else lo=t;
    }
    const base=left.at(-1),tip=end.map((v,k)=>v+(base[k]-v)*gap/distance);
    return headed('M'+left[0]+(points.length===4?' C':' Q')+left.slice(1).join(' '),base,tip,color,width,scale);
  }
  function edge(a,b,color,bend,arrow,radius){
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
    const c=[(a[0]+b[0])/2-dy*bend/len,(a[1]+b[1])/2+dx*bend/len];
    if(!arrow)return path(`M${a} Q${c} ${b}`,color);
    return directed([a,c,b],color,3.1,Math.min(1,Math.max(.68,(len-2*radius)/38)),radius+2);
  }
  // The signed sweep identifies a rim arc even while its endpoints move.
  // Shrink the sweep continuously as the cosets come together.
  function cayleyEdge(a,b,color,route,arrow,radius,progress=0,targetSweep=0){
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
    if(len<2*radius)return '';
    const sweep=(route.sweep||0)*(1-progress)+targetSweep*progress;
    if(Math.abs(sweep)<.001)return edge(a,b,color,(route.bend||0)*(1-progress),arrow,radius);
    const sign=Math.sign(sweep),R=len/(2*Math.sin(Math.abs(sweep)/2));
    const end=Math.atan2(dy,dx)+sweep/2;
    const back=d=>{
      const angle=end-sign*Math.asin(d/(2*R));
      return [b[0]-d*Math.cos(angle),b[1]-d*Math.sin(angle)];
    };
    const base=back(radius+10),tip=back(radius+2);
    return headed(`M${a} A${R} ${R} 0 0 ${+(sign>0)} ${base}`,base,tip,color,3.1,1);
  }
  function quotientPositions(h) {
    if(geo){
      if(h.id==='e')return layout({gens:A.gens,layout:'auto'}).pts;
      if(h.index===1)return [[270,196]];
      const q=A.quotient(h),points=[];
      if(q?.type==='A_4'){
        // u and i descend to the generators of the tetrahedral group.
        return geo.tetra((x,y)=>A.side==='left'?q.table[y][x]:q.table[x][y],q.of[8],q.of[1],0);
      }
      if(q?.type==='D_4'||q?.type==='Q_8'||q?.type==='C_4 × C_2'){
        const a=A.elements.find(x=>A.generated([...h.gens,x]).index===2);
        const b=A.elements.find(x=>!A.generated([...h.gens,a]).members.includes(x));
        for(let i=0,x=0;i<4;i++,x=mul(x,a)){
          points[q.of[x]]=polar(i,4,158);
          points[q.of[A.step(x,b)]]=polar(i,4,74);
        }
        return points;
      }
      if(q?.type==='D_5'){
        const r=A.elements.find(x=>A.generated([...h.gens,x]).index===2);
        const f=A.elements.find(x=>!A.generated([...h.gens,r]).members.includes(x));
        for(let i=0,x=0;i<5;i++,x=mul(x,r)){
          points[q.of[x]]=polar(i,5,168);
          points[q.of[A.step(x,f)]]=polar(i,5,84);
        }
        return points;
      }
      if(q?.type.startsWith('C_')&&!q.type.includes('×')&&!q.type.includes('^')){
        const a=A.elements.find(x=>A.generated([...h.gens,x]).id==='G');
        for(let i=0,x=0;i<h.index;i++,x=mul(x,a))points[q.of[x]]=polar(i,h.index,Math.max(125,h.index*14));
        return points;
      }
      return elements.slice(0,h.index).map(i=>polar(i,h.index,h.normal?145:121));
    }
    if(!h.normal)return elements.slice(0,h.index).map(i=>polar(i,h.index,121));
    if(A.dic && !A.quaternion && h.index===4)return [0,2,1,3].map(i=>polar(i,4,125));
    if(h.index===6)return [0,1,2,3,4,5].map(i=>polar(A.side==='left'&&i>=3?-i:i,3,i<3?157:76));
    return h.index===4 ? [[158,91],[382,91],[158,301],[382,301]]:
      h.index===2 ? [[145,196],[395,196]]:[[270,196]];
  }
  const tools={math,plain,label,word,name,set,dicyclic,layout,geometry,directed,cayleyBox,cayleyRoutes,cayleyEdge,quotientPositions};
  if(!A.reference)return tools;
  const native=A.reference.Diagrams.forGroup(A);
  return {...tools,native,word:native.word,name:native.name,set:native.set,layout:native.layout};
}
diagramsFor.arrowhead='M0 0L-14 -5.8L-10 0L-14 5.8Z';
if(typeof module!=='undefined')module.exports=diagramsFor;
