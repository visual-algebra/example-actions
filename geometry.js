// Coordinates are shared by the main views, previews, and quotient transitions.
function groupGeometry(A,polar){
  const {key,geometry,gens,mul,elements,size}=A;
  const ring=(start,g)=>{
    const points=[start];
    for(let x=mul(start,g);x!==start;x=mul(x,g))points.push(x);
    return points;
  };
  const point=(angle,r,cx=270,cy=196)=>[cx+r*Math.cos(angle),cy-r*Math.sin(angle)];
  function tetra(multiply=mul,a=4,x=1,identity=0){
    // Four triangular faces of a truncated tetrahedron. The edge labeled x
    // from a central vertex leads to the inward vertex of the opposite face.
    const pts=[],face=[identity,multiply(identity,a),multiply(multiply(identity,a),a)];
    face.forEach((v,i)=>{
      const t=Math.PI/2+2*i*Math.PI/3;
      pts[v]=point(t,57);
      const w=multiply(v,x),c=point(t,183);
      pts[w]=point(t+Math.PI,53,...c);
      for(const u of [multiply(w,a),multiply(multiply(w,a),a)]){
        const side=face.findIndex(f=>{
          const z=multiply(f,x);
          return [z,multiply(z,a),multiply(multiply(z,a),a)].includes(multiply(u,x));
        });
        pts[u]=point(t+((side-i+3)%3===1?1:-1)*Math.PI/3,53,...c);
      }
    });
    return pts;
  }
  // Flatten the cube into two squares of four triangles. Walk the red
  // and blue edges to label each site from the group's own multiplication.
  function truncatedCube(){
    const pts=[],sites=[0];
    for(const i of elements){
      const face=i/3|0,j=i%3,outer=face>=4;
      let [x,y]=(outer?[[-2.25,-2.25],[-3.25,-2.25],[-2.25,-3.25]]:
        [[-1.5,-1.5],[-.5,-1.5],[-1.5,-.5]])[j];
      for(let t=0;t<face%4;t++)[x,y]=[-y,x];
      pts[i]=[270+x*84,196+y*84];
    }
    const queue=[0];
    for(const i of queue){
      const face=i/3|0,j=i%3,outer=face>=4;
      const flip=key==='A4xC2'&&[1,3,4,6].includes(face);
      const red=3*face+(j+(flip?1:2))%3;
      const next=j===(outer?2:1)?1:-1;
      const blue=j===0?3*(face^4):3*((face+next+4)%4+(outer?4:0))+3-j;
      for(const [dest,g] of [[red,gens[0]],[blue,gens[1]]]){
        const x=mul(sites[i],g);
        if(sites[dest]===undefined){sites[dest]=x;queue.push(dest)}
        else if(sites[dest]!==x)throw Error('Inconsistent cube layout for '+key);
      }
    }
    return {pts:elements.map(x=>pts[sites.indexOf(x)]),sites};
  }
  function cayley(s){
    const pts=[];
    if(s.layout==='rows'||s.layout==='layers'||s.layout==='factor'){
      const g=s.gens.find(x=>x)||gens[0];
      // Order the cosets by the other generators. A product basis gives
      // one row for each tuple of the complementary coordinates.
      const reps=[0],covered=new Set(ring(0,g));
      for(const v of [...s.gens,...elements]){
        if(covered.has(v))continue;
        const starts=reps.slice();
        for(const z of ring(0,v).slice(1))for(const u of starts){
          const w=mul(u,z);
          if(!covered.has(w)){reps.push(w);ring(w,g).forEach(x=>covered.add(x))}
        }
      }
      const width=A.order(g),height=reps.length;
      const layers=s.layout==='layers'||(s.layout==='factor'&&width>=5);
      reps.forEach((u,j)=>ring(u,g).forEach((x,i)=>{
        pts[x]=layers?polar(i,width,Math.max(82,width*13)+86*(height-j-1)):
          [270+94*(i-(width-1)/2),196+94*(j-(height-1)/2)];
      }));
      return {pts,grid:!layers,layers};
    }
    if(s.layout==='circle'||geometry==='circle')return {pts:elements.map(i=>polar(i,size,Math.max(114,size*12)))};
    if(key==='V4')return {pts:elements.map(x=>polar([0,1,3,2][x]+.5,4,170))};
    if(geometry==='truncated')return truncatedCube();
    if(geometry==='octahedral'){
      // Project the orbit of (1,2,3) onto six concentric levels. The three
      // mirror steps change the sign of 1 or exchange adjacent magnitudes.
      return {pts:elements.map(x=>{
        const m=A.matrix(x).map(v=>Number(v.replace('−','-')));
        const [u,v,w]=[0,3,6].map(i=>m[i]+2*m[i+1]+3*m[i+2]);
        const radius=[535,450,360,276,190,91][[-3,-2,-1,1,2,3].indexOf(w)];
        return point(Math.atan2(v,u),radius);
      })};
    }
    if(geometry==='metacyclic'){
      const n=A.kernel;
      // sr = r⁴s gives right r-steps 1,4,7 and left r-steps 1,7,4
      // in the corresponding word orders. Put step 7 (−2) in the middle.
      const swap=key==='C9rtC3' && (A.side==='right')!==(s.layout==='fourFirst');
      const layer=j=>swap?(3-j)%3:j;
      return {pts:elements.map(x=>n===3?polar(x/3|0,8,277-(x%3)*86):
        polar(x%n,n,Math.max(98,n*13)+86*(2-layer(x/n|0))))};
    }
    if(geometry==='diquaternion'){
      // Two concentric 16-cycles, alternating X = F and Y₈ = r⁻¹F.
      let x=0;
      for(let i=0;i<16;i++){
        pts[x]=polar(i,16,345);
        pts[A.step(x,24)]=polar(i,16,215);
        x=A.step(x,i%2?23:16);
      }
      return {pts};
    }
    if(geometry==='product32'){
      if(A.factors[0]===8){
        // Project the four cosets as octagons in a square.
        return {pts:elements.map(x=>{
          const j=key==='C8xC4'?[0,1,3,2][x>>3]:x>>3;
          return point(Math.PI/2+Math.PI*(x%8)/4,135,270+(j&1?190:-190),196+(j&2?190:-190));
        })};
      }
      // Project the five coordinate directions at 36° intervals. The
      // different lengths separate the two coincident central vertices.
      return {pts:elements.map(x=>{
        const code=(v,i)=>A.factors[i]===4?[0,1,3,2][v]:v;
        const bits=code(x%4,0)+4*code((x>>2)%4,1)+(x&16);
        return [100,82,106,106,82].reduce(([u,v],r,i)=>
          point(i*Math.PI/5,1.52*r*((bits>>i)&1?1:-1),u,v),[270,196]);
      })};
    }
    if(geometry==='squareAction'){
      return {pts:elements.map(x=>polar((x/3|0)%4+.5,4,90+94*((x%3)+(x>=12?3:0))))};
    }
    if(geometry==='hexPrism')return {pts:elements.map(x=>polar(x%6,6,90+86*[0,1,3,2][x/6|0]))};
    if(geometry==='triples'){
      // The three entries at each site differ by powers of c.
      return {pts:elements.map(x=>point(Math.PI/2+2*Math.PI*(x/9|0)/3,54,
        270+(x%3-1)*208,196+((x/3|0)%3-1)*208))};
    }
    if(geometry==='direct'&&size===30&&s.gens.includes(gens[0])){
      // The cyclic subgroup ⟨rc⟩ and its coset have the same sites as D₁₅.
      ring(0,gens[0]).forEach((x,i)=>{
        pts[x]=polar(i,15,318);pts[mul(x,gens[1])]=polar(i,15,194);
      });
      return {pts};
    }
    if(geometry==='direct'){
      const n=A.baseSize/2;
      if(key==='D3xV4'||key==='Dic6xC2'){
        // Put the copies at the vertices of the factor's Cayley graph.
        // A slight turn keeps the connecting edges off the radial spokes.
        return {pts:elements.map(x=>{
          const layer=x/A.baseSize|0;
          const cx=270+(layer%2?1:-1)*246;
          const cy=196+(key==='D3xV4'?(layer<2?-230:230):0);
          return point(2*Math.PI*(x%n+.27)/n,x%A.baseSize<n?180:90,cx,cy);
        })};
      }
      return {pts:elements.map(x=>{
        const j=x/A.baseSize|0,flip=x%A.baseSize>=n;
        const angle=2*Math.PI*(x%n+.25*n)/n;
        const [cx,cy]=point(Math.PI/2+2*Math.PI*j/(size/A.baseSize),n===3?(size===30?280:205):n===4?242:192);
        return point(angle,flip?66:139,cx,cy);
      })};
    }
    if(geometry==='action20'){
      return {pts:elements.map(x=>{
        const row=x/5|0, col=s.relabel?x%5*A.k**(4-row)%5:x%5;
        return [90+90*col,61+90*row];
      })};
    }
    if(geometry==='plane'){
      if(key==='C6xC3'&&s.gens.includes(10))return {pts:elements.map(x=>
        polar((4*(x%3)+3*(x/9|0))%6,6,84+((x/3|0)%3)*95))};
      return {pts:elements.map(x=>{
        const shift=x>=9?33:-33;
        return [270+(x%3-1)*132+shift,196+((x/3|0)%3-1)*132+shift];
      })};
    }

    if(key==='AGL15'){
      // One pentagon for each coset of the translations. The step by r
      // doubles from one pentagon to the next. The s edges join equal i.
      return {pts:elements.map(x=>polar(x%5+.25,5,329-82*(x/5|0)))};
    }
    if(key==='Dic10'&&s.layout==='pentagons'){
      for(let i=0;i<5;i++)ring(i*2,10).forEach((x,j)=>pts[x]=polar(i+.25,5,329-82*j));
      return {pts};
    }
    if(geometry==='tetra')return {pts:tetra()};
    if(key==='C5xC5')return {pts:elements.map(x=>[82+94*(x%5),8+94*(x/5|0)])};
    if(key==='C3xC3')return {pts:elements.map(x=>[124+146*(x%3),50+146*(x/3|0)])};
    if(geometry==='grid')return {pts:elements.map(x=>[132+92*(x%4),58+92*(x>>2)])};
    if(geometry==='cube'){
      return {pts:elements.map(x=>polar([0,1,3,2][x%4]+.5,4,x<4?195:91))};
    }
    if(geometry==='hypercube'||geometry==='double'){
      // Project the four coordinate directions at 45° intervals. A cyclic
      // factor of order four traverses one square in Gray-code order.
      for(const x of elements){
        const v=key==='C2x4'?x:(x&12)|[0,1,3,2][x%4];
        const d=bit=>(v&bit?1:-1)*107;
        pts[x]=[270+d(1)+(d(4)-d(8))/Math.SQRT2,196+d(2)+(d(4)+d(8))/Math.SQRT2];
      }
      return {pts};
    }
    if(geometry==='swap'){
      // Each c-cycle is a square. Horizontal pairs differ by a on even
      // levels and by b on odd levels.
      for(const x of elements){
        const i=x%4,j=x>>2;
        pts[x]=[270+((i&1)?1:-1)*(j===0?52:j===2?162:107),
          196+((i&2)?1:-1)*(j===1?52:j===3?162:107)];
      }
      return {pts};
    }
    if(geometry==='binary'){
      if(s.layout==='quaternion'){
        // Each block of eight is a coset of the normal quaternion subgroup.
        const q=A.derived.members;
        const a=gens[0],seeds=[0,a,mul(a,a)];
        for(let j=0;j<3;j++){
          const c=point(Math.PI/2+j*2*Math.PI/3,222);
          q.forEach((x,i)=>pts[mul(x,seeds[j])]=point((i+.5)*Math.PI/4,119,...c));
        }
        return {pts};
      }
      if(s.layout==='hexagons'||(s.layout!=='matrix'&&!s.gens.includes(A.alternate[1]))){
        // Left multiplication by a preserves every right Cayley edge.
        // Place each orbit on a regular hexagon so both colors repeat
        // after a sixth of a turn. The outside cycle is ⟨a⟩.
        for(const [seed,radius,offset] of [[0,333,0],[1,87,-1],[4,169,3],[5,251,8]]){
          let v=seed;
          for(let j=0;j<6;j++){
            pts[v]=polar(offset+4*j,24,radius);
            v=mul(gens[0],v);
          }
        }
        return {pts};
      }
      // Chapter 2 places R,S on four hexagons. Each code records the
      // radius (tens) and angle in sixths of a turn (units), starting at I.
      const codes=[10,25,15,20,43,32,33,42,14,30,13,40,23,41,24,31,12,45,11,35,34,21,44,22];
      return {pts:codes.map(c=>polar(c%10,6,79*Math.floor(c/10)))};
    }
    if(geometry==='pauli'){
      // Alternate X and Y on the rim, then follow Z radially inward.
      let v=0;
      for(let i=0;i<8;i++){
        pts[v]=polar(i,8,197);
        pts[mul(v,12)]=polar(i,8,105);
        v=mul(v,i%2?11:8);
      }
      return {pts};
    }
    if(s.layout==='auto'&&A.shape&&s.gens.length===2&&s.gens.every(x=>x>=size/2)&&A.generated(s.gens).id==='G'){
      let x=0;
      for(let j=0;j<size;j++){pts[x]=polar(j,size,size*13);x=mul(x,s.gens[j%2])}
      return {pts};
    }
    const n=size/2;
    return {pts:elements.map(x=>polar(x%n,n,n===4?(x<n?160:75):n>=9?(x<n?Math.max(255,n*13+110):Math.max(n*13,132)):(x<n?194:101)))};
  }
  function cubeFaces(h){
    // Walk from +z to −z along the three mirror generators and back out
    // in reverse order. The resulting six positions work on either side.
    const {permutations:p}=A.action(h),[s,t,u]=gens,pts=[];
    let j=0;
    [u,t,s,t,u,null].forEach((g,i)=>{
      pts[j]=polar(i+.5,6,148);
      if(g!==null)j=p[g][j];
    });
    return pts;
  }
  function cycles(){
    const paths=A.maximalCycles.map(h=>{
      // Orient the three long cycles so that their common step is r².
      if(size===32&&h.members.length===16&&key==='SA16'&&h.gens[0]!==1)return ring(0,21);
      if(key==='C8xC4'&&h.gens[0]===11)return ring(0,A.inverse(11));
      const g=['C10xC2','C14xC2'].includes(key)?h.members.find(x=>mul(x,x)===2&&A.order(x)===size/2):h.gens[0];
      return ring(0,g);
    });
    const pts=[];
    if(geometry==='circle')return {paths,pts:elements.map(x=>polar(x,size,Math.max(114,size*12)))};
    if(geometry==='octahedral'){
      // Four six-cycles meet at inversion. The four-cycles share their
      // half-turns in pairs. Leave the remaining involutions on the top fan.
      pts[0]=[270,196];pts[24]=[270,620];
      const six=paths.filter(p=>p.length===6),four=paths.filter(p=>p.length===4);
      six.forEach((p,i)=>[1,2,4,5].forEach(j=>{
        pts[p[j]]=[270+(i-1.5)*154+(j<3?-38:38),196+[0,170,300,0,300,170][j]];
      }));
      const hubs=[...new Set(four.map(p=>p[2]))];
      hubs.forEach((h,i)=>{
        const theta=i*Math.PI/2;
        pts[h]=point(theta,438);
        four.filter(p=>p[2]===h).forEach((p,j)=>[1,3].forEach(k=>{
          pts[p[k]]=point(theta+(2*j-1+(k-2)*.5)*.30,270);
        }));
      });
      const singles=paths.filter(p=>p.length===2);
      singles.forEach((p,i)=>pts[p[1]]=point(i<8?.29+i*.14:Math.PI-.30-(i-8)*.15,515));
    }else if(key==='C2x5'){
      pts[0]=[270,196];
      paths.forEach((p,i)=>pts[p[1]]=polar(i,31,472));
    }else if(key==='C16xC2'||key==='SA16'){
      // Two order-16 cycles share a regular octagon. Every second
      // or fourth vertex is also on a shorter cycle.
      paths.forEach((p,j)=>p.forEach((x,i)=>{
        if(pts[x]||p.length===2)return;
        pts[x]=polar(i,p.length,[386,251,167,85][j]);
      }));
      pts[16]=[731,102];pts[24]=[731,290];
    }else if(geometry==='product32'||geometry==='diquaternion'){
      // Each order-eight cycle has the same antipode. Align shared
      // quarter turns, then spread the intermediate generators.
      const oct=paths.filter(p=>p.length===8),short=paths.filter(p=>p.length===2);
      const hubs=[...new Set(paths.filter(p=>p.length===4).map(p=>p[2]))];
      if(oct.length){
        pts[0]=[270,-55];pts[4]=[270,447];
        const lanes=oct.flatMap(p=>[p.slice(1,4),p.slice(5).reverse()]);
        lanes.sort((a,b)=>a[1]-b[1]);
        lanes.forEach(([x,y,z],i)=>{
          const col=270+(i-(lanes.length-1)/2)*92;
          pts[x]=[col,71];pts[z]=[col,321];
          const positions=lanes.map((l,j)=>l[1]===y?j:-1).filter(j=>j>=0);
          pts[y]=[270+((positions[0]+positions.at(-1))/2-(lanes.length-1)/2)*92,196];
        });
        const middle=paths.filter(p=>p.length===4&&p[2]===4).flatMap(p=>[p[1],p[3]]);
        middle.forEach((x,i)=>pts[x]=[270+(i%2?1:-1)*(46*lanes.length+38+90*(i>>1)),196]);
        hubs.filter(x=>x!==4).forEach((x,i)=>{
          const sign=i?1:-1;
          pts[x]=[270+sign*520,-375];
          paths.filter(p=>p[2]===x).flatMap(p=>[p[1],p[3]]).forEach((y,j)=>
            pts[y]=[270+sign*(148+90*j),-350+90*j]);
        });
      }else{
        pts[0]=[270,196];
        hubs.forEach((x,i)=>{
          const t=(.5+2*i/hubs.length)*Math.PI;
          pts[x]=point(t,488);
          const ends=paths.filter(p=>p[2]===x).flatMap(p=>[p[1],p[3]]);
          ends.forEach((z,j)=>pts[z]=point(t+Math.PI/2,(j-(ends.length-1)/2)*94,...point(t,244)));
        });
      }
      short.forEach((p,i)=>{
        if(hubs.length===3){pts[p[1]]=[270+(i%2?73:-73),196+(i<2?80:-80)];return}
        const arc=Math.PI*.89;
        pts[p[1]]=point((oct.length ? .5 : -.5)*Math.PI+arc*(i/(short.length-1)-.5),
          Math.max(355,short.length*94/arc),...pts[0]);
      });
    }else if(geometry==='triples'||key==='C5xC5'){
      // Each line in the elementary abelian group gives one petal.
      pts[0]=[270,196];
      paths.forEach((p,i)=>p.slice(1).forEach((x,j)=>{
        const t=Math.PI/2+2*Math.PI*i/paths.length;
        pts[x]=p.length===3?point(t+(j?1:-1)*.118,330):
          point(t+[-.263,-.123,.123,.263][j],[162,305,305,162][j]);
      }));
    }else if(geometry==='direct'&&size===30){
      // Align each cycle along the shared central subgroup ⟨c⟩.
      const l=A.baseSize,m=size/l,d=l/2;
      const hub=i=>point(Math.PI/2+2*Math.PI*i/m,312);
      for(let i=0;i<m;i++){
        pts[l*i]=hub(i);
        const t=Math.PI/2+2*Math.PI*(i+.5)/m;
        for(let j=0;j<d;j++){
          const z=l*((i+(m+1)/2)%m)+d+j;
          pts[z]=point(t,95+83*j);
        }
        // Pick an order-15 generator whose d-th power is c.
        const step=paths[0].indexOf(l)/d;
        let x=i*l;
        for(let j=1;j<d;j++){
          x=mul(x,paths[0][step]);
          pts[x]=point(t+(j/d-.5)*2*Math.PI/m,132+83*d);
        }
      }
      const long=paths[0];
      paths[0]=ring(0,long[long.indexOf(l)/d]);
      for(let j=1;j<paths.length;j++)paths[j]=ring(0,paths[j].find(x=>mul(x,x)===l));
    }else if(key==='C7rtC3'){
      ring(0,1).forEach((x,i)=>pts[x]=point(Math.PI/2+i*2*Math.PI/7,139,270,380));
      paths.slice(1).forEach((p,j)=>p.slice(1).forEach((v,i)=>pts[v]=point(.25+(j*2+i)*.205,342,...pts[0])));
    }else if(['C9rtC3','C9xC3','C12xC2','C6xV4','C3rtC8','D4xC3','Q8xC3','D3xV4','C3rtD4','Dic6xC2','D3xC4'].includes(key)){
      // Each long cycle visits a shared cyclic subgroup at regular
      // intervals. Place its intervening vertices on a distinct arc.
      const shared=({C9rtC3:3,C9xC3:3,C12xC2:3,C6xV4:3,C3rtC8:4,D4xC3:3,Q8xC3:6,D3xV4:3,C3rtD4:3,Dic6xC2:3,D3xC4:2})[key];
      const first=paths[0],hubs=first.filter((_,i)=>i%(first.length/shared)===0);
      const main=paths.filter(p=>hubs.every(x=>p.includes(x)));
      const radius=Math.max(263,main.length*64);
      const at=(i,r)=>point(Math.PI/2+2*Math.PI*i/shared,r);
      hubs.forEach((x,i)=>pts[x]=at(i,radius));
      main.forEach((p,j)=>{
        const stride=p.length/shared;
        for(let i=0;i<p.length;i+=stride){
          const from=hubs.indexOf(p[i]),to=hubs.indexOf(p[(i+stride)%p.length]);
          let step=(to-from+shared)%shared;
          if(step>shared/2)step-=shared;
          for(let t=1;t<stride;t++)pts[p[i+t]]=at(from+step*t/stride,
            (key==='D3xC4'?[372,92,172,252]:key==='C3rtC8'?[398,108,211,314]:[])[j]??((first.length===12?164:109)+j*87));
        }
      });
      // In the involutory extensions extra four-cycles share one
      // antipode. The remaining petals only meet at the identity.
      const fours=paths.filter(p=>p.length===4&&!main.includes(p));
      if(fours.length){
        const middle=fours[0][2],top=pts[0][1];
        pts[middle]=[270,top-324];
        fours.flatMap(p=>[p[1],p[3]]).forEach((x,i)=>pts[x]=[270+(i-fours.length+.5)*75,top-162]);
      }
      const petals=paths.filter(p=>p.length<=3);
      const tips=petals.flatMap(p=>p.slice(1));
      tips.forEach((x,i)=>{
        if(fours.length)pts[x]=[270+(i<3?-1:1)*(182+(i%3)*80),pts[0][1]-49];
        else pts[x]=point(.2+(Math.PI-.4)*i/(tips.length-1),Math.max(294,tips.length*30),...pts[0]);
      });
    }else if(key==='V4'){
      pts[0]=[270,196];
      for(let i=1;i<4;i++)pts[i]=polar(i+.75,3,146);
    }else if(key==='C6xC2'||key==='C10xC2'||key==='C14xC2'||key==='D3xC3'){
      // Three long cycles share all even powers. The other C₃s in
      // D₃ × C₃ form three petals meeting those cycles at the identity.
      const n=key==='D3xC3'?6:size/2,scale=Math.max(1,n*.132);
      const hubs=key==='D3xC3'?[0,3,6]:elements.slice(0,n).filter(x=>x%2===0);
      hubs.forEach((x,i)=>pts[x]=polar(i+n/8,n/2,232*scale));
      paths.forEach((cycle,j)=>cycle.forEach((v,i)=>{
        if(cycle.length===3){
          if(i)pts[v]=point(Math.PI/2+(j-4)*.98+(i-1.5)*.52,164,...pts[0]);
        }else if(i%2){
          const u=hubs.indexOf(cycle[i-1]),w=hubs.indexOf(cycle[(i+1)%n]);
          const midpoint=Math.abs(u-w)>1?n-1:u+w;
          pts[v]=polar(midpoint+n/4,n,(72+74*j)*scale);
        }
      }));
    }else if(key==='AGL15'){
      pts[0]=[270,196];
      paths.forEach((p,i)=>p.slice(1).forEach((x,j)=>{
        const t=Math.PI/2+i*Math.PI/3+(2*j+2-p.length)*(p.length===5 ? .098 : .145);
        pts[x]=point(t,p.length===5?(j===0||j===3?154:329):j===1?251:148);
      }));
    }else if(key==='C2x4'){
      pts[0]=[270,196];
      paths.forEach(([_,v],i)=>pts[v]=polar(i,15,213));
    }else if(key==='C4xC4'||geometry==='swap'){
      pts[0]=[270,196];
      // The order-four cycles come in pairs sharing an involution.
      const hubs=[...new Set(paths.filter(p=>p.length===4).map(p=>p[2]))];
      hubs.forEach((hub,i)=>{
        const t=2*Math.PI*i/3+Math.PI/2;
        pts[hub]=point(t,283);
        const middle=point(t,144);
        const ends=paths.filter(p=>p[2]===hub).flatMap(p=>[p[1],p[3]]);
        ends.forEach((x,j)=>pts[x]=point(t+Math.PI/2,(j-1.5)*76,...middle));
      });
      paths.filter(p=>p.length===2).forEach((p,i)=>pts[p[1]]=point((i-2)*.46-.55,222));
    }else if(geometry==='cube'||geometry==='tetra'||key==='C3xC3'){
      pts[0]=[270,196];
      paths.forEach((p,i)=>p.slice(1).forEach((x,j)=>pts[x]=polar(i+(p.length===3?(j?1:-1)*.29:0),paths.length,165)));
    }else if(key==='S4'||key==='C3rtD3'){
      pts[0]=[270,196];
      let slot=0;
      for(const p of paths)for(const x of p.slice(1)){
        const radius=p.length===4&&x===p[2]?358:p.length===2?216:264;
        pts[x]=polar(slot++,size-1,radius);
      }
    }else if(A.shape){
      const n=size/2;
      if(key==='D16'){
        ring(0,1).forEach((x,i)=>pts[x]=point(Math.PI/2+2*i*Math.PI/n,231,270,356));
        elements.slice(n).forEach((x,i)=>pts[x]=point(.12+i*(Math.PI-.24)/15,492,270,125));
        return {pts,paths};
      }
      ring(0,1).forEach((x,i)=>pts[x]=point(Math.PI/2+2*i*Math.PI/n,131,270,297));
      elements.slice(n).forEach(x=>pts[x]=[270+(x-(3*n-1)/2)*68,46]);
    }else if(key==='SA8'||key==='C8xC2'){
      // Two octagons share every other vertex. Draw each shared segment as a lens.
      [0,2,4,6].forEach((x,i)=>pts[x]=polar(i,4,186));
      for(const g of [1,9])ring(0,g).forEach((x,i,p)=>{
        if(i%2)pts[x]=polar(p[i-1]+(g===1||key==='C8xC2'?1:-1),8,g===1?177:87);
      });
      pts[10]=[270,157];pts[14]=[270,235];pts[8]=[501,135];pts[12]=[501,257];
    }else if(key==='C4rtC4'){
      pts[0]=[270,196];pts[2]=[270,4];pts[8]=[270,388];pts[10]=[464,192];
      for(const top of [true,false]){
        const row=paths.filter(p=>p.length===4&&p[2]===(top?2:8)).flatMap(p=>[p[1],p[3]]);
        row.forEach((x,i)=>pts[x]=[270+(i-(row.length-1)/2)*69,top?100:292]);
      }
    }else{
      // All the long cycles here have a common antipode.
      const long=paths.filter(p=>p.length>2), short=paths.filter(p=>p.length===2);
      const chains=long.flatMap(p=>[p.slice(1,p.length/2),p.slice(1+p.length/2).reverse()]);
      chains.sort((a,b)=>b.length-a.length);
      const height=size===32?742:key==='Dic14'?630:key==='Dic12'?570:geometry==='binary'||key==='Dic10'?520:360;
      pts[0]=[270,196-height/2];pts[long[0][long[0].length/2]]=[270,196+height/2];
      chains.forEach((chain,i)=>{
        const dx=(i%2?1:-1)*(40+Math.floor(i/2)*79);
        chain.forEach((x,j)=>pts[x]=[270+dx,196+height*((j+1)/(chain.length+1)-.5)]);
      });
      short.forEach((p,i)=>{
        if(short.length>6){pts[p[1]]=point(.22+i*(Math.PI-.44)/(short.length-1),273,...pts[0]);return}
        const side=i%2?1:-1;
        pts[p[1]]=[270+side*(Math.floor(i/2)+.5)*98,pts[0][1]-83];
      });
    }
    return {paths,pts};
  }
  function bounds(pts,pad=39){
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
    const x=Math.min(...xs)-pad,y=Math.min(...ys)-pad;
    return [x,y,Math.max(...xs)+pad-x,Math.max(...ys)+pad-y];
  }
  // Route long chords around unrelated vertices, including the wrap-around
  // arrows on the grid. Penalties are measured in the same units as the SVG.
  function bend(pts,i,j,radius,initial=0){
    const [x,y]=pts[i],dx=pts[j][0]-x,dy=pts[j][1]-y,len=Math.hypot(dx,dy);
    let best=Infinity,result=initial;
    const pad=radius+6;
    const near=pts.filter((_,k)=>k!==i&&k!==j).map(([a,b])=>
      [((a-x)*dx+(b-y)*dy)/len,((b-y)*dx-(a-x)*dy)/len]).filter(([d])=>d>-pad&&d<len+pad);
    // Work in coordinates along the chord. Sample only the short part
    // of the quadratic that can enter each node's clearance circle.
    // A tangent approximation misses the ends of strongly curved arrows.
    for(const b of [initial,0,43,-43,76,-76,108,-108,154,-154,210,-210,284,-284,365,-365]){
      let score=Math.abs(b-initial)*.06;
      for(const [d,h] of near){
        if(h<Math.min(0,b/2)-pad||h>Math.max(0,b/2)+pad)continue;
        const lo=Math.max(0,(d-pad)/len),hi=Math.min(1,(d+pad)/len);
        const steps=Math.ceil((hi-lo)*Math.hypot(len,2*b)/5);
        let gap=pad*pad;
        for(let k=0;k<=steps;k++){
          const t=lo+(hi-lo)*k/steps;
          gap=Math.min(gap,(d-t*len)**2+(h-2*b*t*(1-t))**2);
        }
        score+=Math.max(0,pad-Math.sqrt(gap))**2;
      }
      if(score<best){result=b;best=score}
      if(!score)break;
    }
    return result;
  }
  function lattice(diagram,overview=false,groups=A.subgroups){
    const rows=new Map(),xs={};
    for(const h of groups){
      if(diagram&&h.rep!==h.id)continue;
      if(!rows.has(h.members.length))rows.set(h.members.length,[]);
      rows.get(h.members.length).push(h);
    }
    // Use actual subgroup identities for the book layouts, independent
    // of the current label mode. Each row runs left to right as in the TikZ.
    // Math 4120 HW 10: D₆ and its preimages in Dic₁₂ share these sites.
    const hexagon=!diagram&&(key==='D6'||key==='Dic12');
    const hexRows=[[0],[-2,-1,0],[2.4,3.1,3.8],[-2],[0,.6,1.2,1.8,2.4,3.1,3.8]];
    const book={
      // Chapter 3, Fig. S4-lattice. Each D₄ has its own C₄ and a
      // nonnormal V₄. Pair the transpositions in that V₄ beneath it.
      S4:[['G'],['h1'],['h4','h3','h2'],['h5','h6','h8','h7'],
        ['h9','h11','h10','h12','h13','h14','h15'],['rot','h17','h19','h18'],
        ['h20','h21','h22','h23','h24','h27','h28','h25','h26'],['e']],
      // Keep the rotation chain vertical and place the two reflection
      // classes on opposite sides, siblings under their common parent.
      D16:[['G'],['h2','rot','h3'],['h5','h7','h4','h6','h8'],
        ['h10','h14','h12','h16','h9','h11','h15','h13','h17'],
        ['h19','h27','h23','h31','h21','h29','h25','h33','center','h20','h28','h24','h32','h22','h30','h26','h34'],['e']],
      Q32:[['G'],['h2','rot','h3'],['h5','h7','h4','h6','h8'],
        ['h10','h14','h12','h16','h9','h11','h15','h13','h17'],['center'],['e']],
      SD16:[['G'],['h2','rot','h3'],['h5','h7','h4','h6','h8'],
        ['h14','h16','h15','h17','h9','h10','h12','h11','h13'],
        ['h19','h23','h21','h25','h20','h24','h22','h26','center'],['e']],
      D9:[['G'],['rot'],['h2','h3','h4'],['h5'],['h6','h9','h12','h7','h10','h13','h8','h11','h14'],['e']],
      D10:[['G'],['h2','rot','h3'],['h4'],['h5','h6','h7','h8','h9'],
        ['h11','h17','h13','h19','h15','center','h16','h12','h18','h14','h20'],['e']],
      // The interval above ⟨r⁶⟩ follows the Chapter 3 D₆ lattice.
      Dic12:[['G'],['rot','h2','h3'],['h4','h5','h6'],['h7'],
        ['h8','h9','h13','h11','h12','h10','h14'],['h15'],['center'],['e']],
      Dic10:[['G'],['rot'],['h2'],['h3','h4','h5','h6','h7'],['center'],['e']],
      AGL15:[['G'],['h1'],['rot'],['h3','h4','h5','h6','h7'],['h8','h11','h9','h12','h10'],['e']],
      C6xC2:[['G'],['rot','h3','h2'],['h4'],['h5'],['h6','h7','h8'],['e']],
      D8:[['G'],['h2','rot','h3'],['h5','h7','h4','h8','h6'],
        ['h10','h14','h12','h16','center','h17','h13','h15','h11'],['e']],
      SD8:[['G'],['h2','rot','h3'],['h7','h8','h4','h5','h6'],
        ['h10','h12','h11','h13','center'],['e']],
      SA8:[['G'],['h3','h2','rot'],['h6','h5','center'],['h8','h9','h7'],['e']],
      C4rtC4:[['G'],['h2','h3','h1'],['h5','h7','h6','h8','center','rot','h9'],['h12','h13','h11'],['e']],
      DQ8:[['G'],['h3','h2','h5','h4','h6','h7','h1'],['h12','h13','h14','center','h8','h9','h10'],
        ['rot','h18','h19','h17','h20','h21','h15'],['e']],
      SL23:[['G'],['h1'],['rot','h5','h4','h2'],['h7','h6','h8'],['h9','h12','h11','h10'],['center'],['e']],
      C4xC4:[['G'],['h1','h3','h2'],['rot','h9','h6','h8','h10','h5','h7'],['h11','h13','h12'],['e']]
    };
    book.C8xC2=book.SA8.map(row=>row.map(id=>id==='center'?'h4':id));
    const symmetric=[[0],[-1.7,0,1.7],[-3.4,-1.7,0,1.7,3.4]];
    const columns={
      D7:[[0],[-4],[-2.1,-1.1,-.1,.9,1.9,2.9,3.9],[0]],
      D9:[[0],[-5.2],[-2.5,.5,3.5],[-5.2],[-3.5,-2.5,-1.5,-.5,.5,1.5,2.5,3.5,4.5],[-3.3]],
      D10:[[0],[-4.1,-3.04,4.1],[-5.25],[-2,-1,0,1,2],[-5.4,-4.4,-3.4,-2,-1,0,1,2,3,4,5],[-.66]],
      D6:[...hexRows,[0]], Dic12:[...hexRows,[-2],[0],[0]],
      C6xC3:[[-1.6],[-3.6],[-1.8,-.6,.6,1.8],[-1.8,-.6,.6,1.8],[3.6],[1.6]],
      D3xC3:[[-1],[-4.3],[1.4,2.6,3.8,.2],[-2.1,-1,-4.3,-3.2],[.2,1.4,2.6],[0]],
      C3rtD3:[[-2],[-7.7],[-5.4,-4.4,-3.4,-2.2,-1.2,-.2,1,2,3,4.2,5.2,6.2],[-8.65,-7.6,-6.55,-5.5],[-3.9,-2.8,-1.7,-.6,.5,1.6,2.7,3.8,4.9],[-4.75]],
      S4:[[0],[0],[-3,-2.5,-2],[2.25,2.75,3.25,3.75],
        [-4.25,-3.75,-3.25,-2.5,-1.75,-1.25,-.75],[2.25,2.75,3.25,3.75],
        [-3,-2.5,-2,-1.25,-.75,-.25,.25,.75,1.25],[0]].map(row=>row.map(x=>2*x)),
      A4xC2:[[0],[-.15],[-2.6],[2.6,3.62,4.64,5.66],
        [1,-5,-4,-3,-2,-1,0],[3.6,4.6,5.6,6.6],[-2,-1,0,1,-5,-4,-3],[2.8]],
      Dic10:[[0],[-2.85],[-3.15],[-.75,.4,1.55,2.7,3.85],[0],[0]],
      AGL15:[[0],[-.3],[-3],[-1.5,.9,3.5,4.7,5.8],[-1.08,.9,3.5,4.7,5.8],[-.5]],
      C6xC2:[[1],[-1.4,0,1.4],[3.35],[-3.35],[-1.4,0,1.4],[-1]],
      C6:[[0],[-1],[1],[0]],C4xC2:[[0],[-1.5,-.5,1],[-.5,.5,1.5],[0]],
      A4:[[0],[-1.7],[.3,1.3,2.3,3.3],[-2.7,-1.7,-.7],[0]],
      D8:[...symmetric,[-4,-3,-2,-1,0,1,2,3,4],[0]],
      SD8:[...symmetric,[-4,-3,-2,-1,0],[0]],
      SA8:[[1],[0,1,2],[-1,0,1],[-2,-1,0],[-1]],
      Q16:[[0],[0,-1.5,1.5],[0,-2,-1,1,2],[0],[0]],
      C4rtC4:[[0],[-2,0,1.4],[-4,-3,-2,-1,0,1.4,2.8],[-2,0,1.4],[0]],
      DQ8:[[0],[-3,-2,-1,0,1,2,3],[-3,-2,-1,0,1,2,3],
        [-3.25,-2.75,-2.25,-1.75,-1.25,-.75,1],[0]],
      SL23:[[0],[-2.5],[.4,1.5,2.6,3.8],[-3.75,-2.5,-1.25],[.85,1.95,3.05,4.25],[-2.5],[0]],
      C4xC4:[[0],[-2,0,2],[-3,-2,-1,1,0,2,3],[-2,0,2],[0]]
    };
    const spread=(count,start,step=1)=>Array.from({length:count},(_,i)=>start+i*step);
    columns.D13=[[0],[-7],spread(13,-5.5),[-5]];
    // Spread the shorter rows over the full width of the middle row.
    columns.D16=[[0],[-4.5,0,4.5],[-6.5,-2.5,0,2.5,6.5],
      [-7.5,-5.5,-3.5,-1.5,0,1.5,3.5,5.5,7.5],spread(17,-8),[0]];
    columns.Q32=[[0],[-2.5,0,2.5],[-3.5,-1.5,0,1.5,3.5],spread(9,-4),[0],[0]];
    columns.SD16=[...columns.Q32.slice(0,4),spread(9,-8),[0]];
    columns.C4xV4=[[0],spread(7,-4.5,1.5),spread(11,-5),spread(7,-4.5,1.5),[0]];
    columns.D4xC2=[[0],spread(7,-6.6,2.2),spread(15,-7),spread(11,-6.5,1.3),[0]];
    columns.C3x3=[[0],spread(13,-6),spread(13,-6),[0]];
    columns.Heis3=[[0],[-5,-2,2,5],[...spread(6,-6),...spread(6,1),0],[0]];
    columns.Dic14=[[0],[-3.7],[-4.2],[-2.3,...spread(6,-1.1)],[.1],[0]];
    columns.D14=[[0],[-5.65,-3.2,5.95],[-6.15],[-4.75,-2.25,...spread(5,-.75)],[-8.35,-7.3,-5.35,-4.35,-3.35,-2.2,-.4,.6,...spread(7,1.65)],[-.05]];
    columns.D3xC5=[[0],[-2],[-.3,1,2.25],[3.7],[-1.05],[-3.45],[-.15,1,2.3],[-.05]];
    columns.D5xC3=[[-.1],[-2.4],[-4.4],spread(5,-.5),[-3.45],[-1.65],spread(5,-.5),[0]];
    columns.D15=[[0],[-7.75],[-3,-1.5,0],spread(5,2),[-8.5],[-7.05],spread(15,-6),[-5.05]];
    columns.C8xC2=columns.SA8;
    columns.C10xC2=[[1.1],[-1.1,0,1.1],[-2.28],[2.28],[-1.1,0,1.1],[-1.1]];
    columns.C7rtC3=[[0],[-4],columns.D7[2],[-1.3]];
    columns.D11=[[0],[-6],Array.from({length:11},(_,i)=>i-4.5),[-4.3]];
    columns.C3rtC8=[[0],[-1.8],[.2,1.5,2.8],[-1.8],[.3],[-2.4],[.3],[0]];
    if(key==='C2x4'){
      const row=(n,gap)=>Array.from({length:n},(_,i)=>(i-(n-1)/2)*gap);
      columns.C2x4=[[0],row(15,2.25),row(35,1),row(15,2.25),[0]];
    }
    columns.C14xC2=columns.C10xC2;
    book.C14xC2=book.C10xC2=book.C6xC2;
    // For cyclic groups the lattice is the divisibility order. Use
    // separate columns for the prime-power chains in a product.
    if(geometry==='circle'){
      const primes=[2,3,5,7,11,13].filter(p=>size%p===0);
      if(size===30)columns[key]=[[0],[2],[0],[-2],[2],[0],[-2],[0]];
      else if(primes.length===2){
        const q=primes.find(p=>size%(p*p)!==0);
        columns[key]=[...rows.keys()].map(m=>[m===1||m===size?0:m%q===0?1:-1]);
      }
    }
    const diagrams={
      D7:[[0],[-1.4],[1.4],[0]],
      D9:[[0],[-1.5],[1.5],[-1.5],[1.5],[0]],
      D10:[[0],[-1.4,-2.7,0],[-3.6],[2.5],[0,1.4,2.7],[0]],
      Dic12:[[0],[-2.4,-1.2,0],[2.6],[-2.4],[0,1.3,2.6],[-2.4],[0],[0]],
      D3xC3:[[0],[-2.4],[2.5,1],[-.5,1,-2.4],[2.5],[0]],
      C3rtD3:[[0],[-3],[-1.5,0,1.5,3],[-2.5,-1,.5,2],[3.5],[0]],
      S4:[[0],[1.25],[-2],[3.25],[-3.5,-2,-.5],[2.2],[-2,0],[0]],
      A4xC2:[[0],[.75],[-2],[3.5],[-.5,-2,-3.5],[3.5],[-.5,1.4,-2.5],[0]]
    };
    diagrams.D16=diagrams.SD16=diagrams.Q32=[[0],[0,-1.55,1.55],[0,-1.55,1.55],
      [0,-1.55,1.55],[0,-1.55,1.55],[0]];
    diagrams.D13=diagrams.D11=diagrams.C7rtC3=diagrams.D7;
    diagrams.D14=diagrams.D10;
    diagrams.D3xC5=diagrams.D5xC3=diagrams.D15=[[0],[-2.4],[0],[2.4],[-1.7],[.1],[2.4],[0]];
    diagrams.Heis3=[[0],[-2.5,-1.3,1.3,2.5],[-2.5,-1.3,1.3,2.5,0],[0]];
    diagrams.C3rtC8=[[0],[-1.6],[1.6],[-1.6],[1],[-2],[1],[0]];
    if(geometry==='octahedral'&&rows.size===10){
      // Orders divisible by three on the left, powers of two on the right.
      // Pair rows by composition length, keeping conjugates together.
      const span=(order,left,step=1)=>rows.get(order).map((_,i)=>left+i*step);
      // Put both six-member classes of Klein groups at the left of
      // the order-four row, under the four dihedral groups of order 12.
      const fours=rows.get(4);
      const first=fours.findIndex(h=>h.conjugates.length===6);
      const ranks=diagram?[[0],[-6,-4,-2],[4],[-9,0],span(8,2),span(6,-7,1.5),span(4,-1),[-9],span(2,0,1.5),[0]]:
        [[4.5],[-10,-9,-8],[3.25,4.5,5.75],[-21,-4,-3,-2,-1],span(8,5),
          span(6,-17),fours.map((_,i)=>(i-first+fours.length)%fours.length),span(3,-21),span(2,2),[0]];
      diagrams[key]=columns[key]=ranks;
    }
    // Pair orders of the same composition length in the order-24 groups.
    const paired=size===24&&rows.size===8&&!['Dic12','A4xC2','S4','C3rtC8'].includes(key);
    if(paired){
      const ranks=[[0]];
      for(const [a,b] of [[12,8],[6,4],[3,2]]){
        const l=rows.get(a).length,r=rows.get(b).length,mid=(l+r-1)/2;
        const row=(count,start)=>Array.from({length:count},(_,i)=>(start+i-mid)*1.12);
        const gap=Math.max(.45,(l+r)*.078)+(key==='D3xV4'&&a===12?0.78:0);
        ranks.push(row(l,-gap),row(r,l+gap));
      }
      ranks.push([0]);
      diagrams[key]=columns[key]=ranks;
    }
    const axis=A.center.id==='G'?columns[key]:diagram&&['AGL15','Dic10','Dic14'].includes(key)?
      [[0],[-1.15],[-1.55],[1.1],[key==='AGL15'?1.1:0],[0]]:diagram&&key==='A4'?[[0],[-1],[1],[-1],[0]]:
      diagram&&key==='SL23'?[[0],[-1],[1],[-1],[1],[-1],[0]]:!diagram?columns[key]:diagrams[key];
    const compact=!diagram&&['C4xV4','D4xC2','C3x3','Heis3','C6xV4','D3xV4','Q8xC2'].includes(key);
    const step=geometry==='octahedral'?148:hexagon?144:key==='S4'&&!diagram?98:groups.length>=100?157:compact?88:geometry==='truncated'?99:key==='A4'?146:key==='DQ8'?174:108;
    let min=-1.6,max=1.6;
    [...rows.values()].forEach((row,i)=>row.forEach((h,j)=>{
      if((!diagram||A.center.id==='G')&&book[key])j=book[key][i].indexOf(h.id);
      const col=axis?.[i]?.[j]??(j-(row.length-1)/2);
      xs[h.id]=col;min=Math.min(min,col);max=Math.max(max,col);
    }));
    const margin=compact?90:geometry==='truncated'?100:overview?160:key==='SL23'?140:116;
    const width=(max-min)*step+2*margin;
    for(const id in xs)xs[id]=margin+(xs[id]-min)*step;
    const levels=geometry==='octahedral'&&rows.size===10?[0,1.1,1.42,3.1,3.42,5.1,5.42,7.1,7.42,8.82]:key==='C6xC3'?[0,1.6,1.9,3.8,4.1,5.7]:
      ['D10','Dic10','AGL15','C10xC2','D14','Dic14','C14xC2'].includes(key)?[0,1.15,2,2.34,3.5,4.7]:
      size===30&&geometry!=='circle'?[0,1.2,1.7,2.2,4,4.5,5,6.3]:
      paired?[0,1.6,2,3.7,4.1,5.8,6.2,7.8]:
      key==='Dic12'?[0,1,2,3,4,4.5,5,6]:
      key==='S4'&&!diagram?[0,1.25,2,2.75,3.5,4.5,5,6.5]:
      ['S4','A4xC2'].includes(key)?[0,1.5,1.86,2.24,3.12,4.94,6.58,7.85]:
      ['D7','D11','D13','C7rtC3'].includes(key)?[0,1.25,1.9,3.15]:key==='SL23'?[0,1.65,2.65,3.65,4.65,5.65,7.3]:
      [...rows.keys()].map((_,i)=>i);
    const gap=hexagon?step*1.299:({S4xC2:155,D16:109,SD16:128,Q32:127,DQ16:109,C8xV4:109,C4xC4xC2:109,C2x5:109,C4xC2x3:109,D13:195,D14:166,Dic14:166,C14xC2:166,C3x3:252,Heis3:215,D15:139,C2x4:overview?405:160,D7:150,D9:136,D10:132,Dic12:104,S4:diagram?89:146,A4xC2:89,C3rtD3:180,AGL15:132,Dic10:132,C10xC2:132,D8:151,SD8:145,DQ8:184,C4rtC4:150,SA8:113,SL23:99,C4xV4:160,D4xC2:200,Q8xC2:115,C6xV4:130,D3xV4:185,V4rtC4:160})[key]||110;
    const top=overview?98:57;
    return {xs,width,margin,compact,hexagon,ys:levels.map(i=>top+i*gap),height:top+55+levels.at(-1)*gap};
  }
  return {cayley,cycles,bounds,bend,lattice,tetra,cubeFaces};
}
if(typeof module!=='undefined')module.exports=groupGeometry;
