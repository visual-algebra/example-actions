// Starter icons use an 80-unit drawing surface. Keep line weights, markers
// and dots independent of the font sizes and zoom levels of the full graph.
function actionThumbnail(route,side,build){
  const [key,kind]=route.split('/');
  const red='#e52528',blue='#174be1',ink='#193a44',gray='#dce4e6',rail='#8399a0',inclusion='#c3ced1';
  const colors=[red,blue,'#199459','#9f4bc7'];
  let back='',edges='',dots='';
  const point=([x,y],r=3,fill=ink,outline=0)=>{
    dots+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+ink+'" stroke-width="'+outline+'"/>';
  };
  const path=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
  // Midpoint arrows remain visible even on short, two-ended spokes.
  function link([x,y],[u,v],c,arrow=false,bend=0,w=2.2,head=7){
    const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
    if(!len)return;
    const cx=(x+u)/2-dy*bend/len,cy=(y+v)/2+dx*bend/len;
    edges+=path('M'+x+','+y+' Q'+cx+','+cy+' '+u+','+v,c,w);
    if(arrow)edges+='<path fill="'+c+'" transform="translate('+((x+2*cx+u)/4)+' '+((y+2*cy+v)/4)+') rotate('+(Math.atan2(dy,dx)*180/Math.PI)+') scale('+(head/8)+')" d="M5 0L-4 -4L-2 0L-4 4Z"/>';
  }
  const ring=(n,r,start=0,x=40,y=40)=>Array.from({length:n},(_,i)=>{
    const t=start-2*Math.PI*i/n;
    return [x+r*Math.cos(t),y+r*Math.sin(t)];
  });
  function loop([x,y],c,rotate=0){
    edges+='<g transform="translate('+x+' '+y+') rotate('+rotate+')">'+
      path('M-3 -3C-17 -18 16 -18 4 -5',c,2.1)+'<path fill="'+c+'" d="M2 -3L3 -11L9 -7Z"/></g>';
  }
  function fit(pts,width,height=width){
    const axis=k=>pts.map(p=>p[k]),lo=axis(0),hi=axis(1);
    const map=(v,arr,w)=>Math.max(...arr)===Math.min(...arr)?40:40+w*((v-Math.min(...arr))/(Math.max(...arr)-Math.min(...arr))-.5);
    return pts.map(([x,y])=>[map(x,lo,width),map(y,hi,height)]);
  }
  const frame=()=>'<svg class="preview" aria-hidden="true" viewBox="0 0 80 80">'+back+edges+dots+'</svg>';
  // Show a recognizable part of crowded lattices at icon size. The six Sylow
  // 5-subgroups lie below their dihedral normalizers in A5, with one extra
  // level in S5. In Q8 ⋊ C27 the three chains are C4 < C12 < C36.
  if(kind==='subgroups'&&['A5','S5','Q8rtC27'].includes(key)){
    const quaternion=key==='Q8rtC27',n=quaternion?3:6,levels=key==='A5'?2:3;
    const top=[40,5],bottom=[40,75];
    point(top);point(bottom);
    for(let k=0;k<levels;k++){
      const row=Array.from({length:n},(_,i)=>[9+i*62/(n-1),21+k*38/(levels-1)]);
      row.forEach((q,i)=>{
        back+=path('M'+(k?[q[0],21+(k-1)*38/(levels-1)]:top)+'L'+q,inclusion,1.65);
        if(k===levels-1)back+=path('M'+q+'L'+bottom,inclusion,1.65);
        point(q,quaternion?3.3:2.65);
      });
      // One representative generator cycle per level. No fixed-point loops.
      const order=quaternion?[0,1,2]:key==='A5'?(k?[3,4,5]:[0,1,2]):[1,2,3,4,5];
      if(side==='left')order.reverse();
      order.forEach((i,j)=>{
        const end=order[(j+1)%order.length];
        link(row[i],row[end],key==='S5'?red:blue,true,
          (side==='left'?-1:1)*(j===order.length-1?16:5),1.9,4.7);
      });
    }
    return frame();
  }
  if(route==='S5/elements'){
    // Seven cycle types, with both classes of 5-cycles in A5 now united.
    for(const [x,y,w,h,cols,rows] of [[3,4,10,19,1,1],[16,4,26,19,5,2],[45,4,32,19,5,3],
      [3,26,35,22,5,4],[41,26,36,22,5,4],[3,51,35,25,6,4],[41,51,36,25,6,5]]){
      back+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="none" stroke="'+rail+'" stroke-width="1.3"/>';
      for(let i=0;i<cols*rows;i++)point([x+(i%cols+.5)*w/cols,y+(Math.floor(i/cols)+.5)*h/rows],1.65);
    }
    return frame();
  }
  if(route==='S5/cosets/h7'){
    const pts=[[40,40],...ring(5,32,Math.PI/2)];
    for(let i=1;i<=5;i++)link(pts[i],pts[i%5+1],red,true,8,2.4,8);
    for(let i=0;i<=4;i+=2)link(pts[i],pts[i+1],blue,false,i?-7:0);
    pts.forEach((q,i)=>point(q,4.9,Draw.cosetColor(!i),1.3));
    return frame();
  }
  const s=build(),{G,a}=s;
  if(kind==='multiply'){
    if(!['D3','D4','D5','Q8','Dic12'].includes(key)){
      const pts=fit(Draw.plan(s).pts,G.size>32?73:67);
      const dense=G.size>32;
      for(const [k,g] of s.gens.entries())for(const i of a.points){
        const j=a.perms[g][i],swap=a.perms[g][j]===i;
        if(key==='Q64'&&k===1&&i%4)continue;
        if(!swap||i<j)link(pts[i],pts[j],colors[k],!swap&&(key!=='Q64'||k||i%4===0),0,dense?1.35:1.9,dense?3.6:5);
      }
      pts.forEach(q=>point(q,dense?1.4:2.4));
    }else if(key==='Dic12'){
      // Six four-cycles of s, connected along the axes.
      const pts=G.elements.map(i=>ring(4,8+5.6*(5-i%6))[(i>=12?1:0)+(i%12>=6?2:0)]);
      for(const i of G.elements){
        const j=a.perms[1][i];
        link(pts[i],pts[j],red,false,Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1])>10?11:0,2);
        link(pts[i],pts[a.perms[12][i]],blue,i%6===0,0,1.6,6);
        point(pts[i],1.7);
      }
    }else{
      const n=G.size/2,start=n===3?-Math.PI/2:0;
      const pts=[...ring(n,34,start),...ring(n,15,start)];
      for(const i of G.elements){
        const outer=i<n;
        link(pts[i],pts[a.perms[1][i]],red,true,(outer?1:-1)*(outer?24:10),2.15,outer?8:6);
        if(outer||key==='Q8')link(pts[i],pts[a.perms[n][i]],blue,key==='Q8',outer?0:21,2,6);
        point(pts[i],3.8,gray,1.25);
      }
    }
  }else if(kind==='subgroups'){
    const pts=({A4:[[40,6],[60,25],[6,37],[40,37],[29,37],[17,37],[48,54],[61,54],[74,54],[40,74]],
      D3:[[40,7],[10,35],[29,44],[50,44],[71,44],[40,74]],
      Q8:[[40,7],[13,32],[40,32],[67,32],[40,55],[40,74]]})[key]||fit(Draw.plan(s).pts,70,68);
    const dense=a.points.length>22;
    for(const [i,h] of G.subgroups.entries()){
      for(const id of h.over)back+=path('M'+pts[i]+'L'+pts[G.subgroups.indexOf(G.byId[id])],inclusion,dense?1.25:1.9);
      point(pts[i],dense?1.8:a.points.length>9?2.6:3.1);
    }
    // The thumbnail emphasizes movement. Fixed subgroups stay as dots.
    for(const [k,g] of s.gens.entries())for(const i of a.points){
      const j=a.perms[g][i],swap=a.perms[g][j]===i;
      if(i===j||swap&&i>j)continue;
      if(key==='Heis3'&&a.orbits.find(o=>o.includes(i))[0]!==i)continue;
      const distance=Math.abs(pts[i][0]-pts[j][0]);
      const curve=distance>(dense||key==='Heis3'?3:16)?Math.sign(pts[j][0]-pts[i][0])*(k?1:-1)*Math.min(21,8+distance*.26):0;
      link(pts[i],pts[j],colors[k],!swap,curve,dense?1.55:2.1,dense?4:5.4);
    }
  }else if(kind==='elements'){
    function box(x,y,w,h,n){
      back+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2.6" fill="none" stroke="'+rail+'" stroke-width="1.45"/>';
      const cx=x+w/2,cy=y+h/2;
      if(n===1){point([cx,cy],2.9);return}
      if(n===2){
        const pair=w>h?[[x+6,cy],[x+w-6,cy]]:[[cx,y+6],[cx,y+h-6]];
        link(...pair,blue);pair.forEach(q=>point(q,2.65));return;
      }
      if(n<=4){
        // In A4 a 3-cycle fixes one member of each four-element class.
        if(n===4)point([cx,cy],2.1);
        const cycle=ring(3,Math.min(w,h)*.35,Math.PI/2,cx,cy);
        cycle.forEach((q,i)=>{link(q,cycle[(i+1)%3],red,true,4,1.9,4.8);point(q,2.4)});
      }else{
        const cols=n===15?5:n===20?5:4,rows=n/cols;
        for(let i=0;i<n;i++)point([x+(i%cols+.5)*w/cols,y+(Math.floor(i/cols)+.5)*h/rows],1.8);
      }
    }
    if(!['A5','A4','Q8','Dic6','D6'].includes(key)){
      // Use the same class partition as the live view. For each box, draw
      // one generator cycle, keeping all the other members as dots.
      const grid=Actions.classGrid(G),cw=74/grid[0].length,ch=70/grid.length;
      const coord=[],r=Math.min(3.6,cw*.22,ch*.22);
      grid.forEach((row,y)=>row.forEach((i,x)=>coord[i]=[3+(x+.5)*cw,5+(y+.5)*ch]));
      for(const orbit of a.orbits){
        const xs=orbit.map(i=>coord[i][0]),ys=orbit.map(i=>coord[i][1]);
        const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
        back+='<rect x="'+(x-cw/2+1)+'" y="'+(y-ch/2+1)+'" width="'+(w+cw-2)+'" height="'+(h+ch-2)+'" rx="2" fill="none" stroke="'+rail+'" stroke-width="'+(G.size>40?.9:1.45)+'"/>';
        const k=s.gens.findIndex(g=>orbit.some(i=>a.perms[g][i]!==i));
        if(k>=0){
          const perm=a.perms[s.gens[k]],i=orbit.find(i=>perm[i]!==i);
          let j=i;
          do{
            const swap=perm[perm[j]]===j;
            link(coord[j],coord[perm[j]],colors[k],!swap,swap?0:Math.min(6,r*2),Math.min(r,2),Math.min(5,r*1.7));
            j=swap?i:perm[j];
          }while(j!==i);
        }
        for(const i of orbit)point(coord[i],r);
      }
    }else if(key==='A5'){
      box(3,4,14,20,1);box(20,4,57,20,15);box(3,27,74,22,20);
      box(3,52,35,24,12);box(41,52,36,24,12);
    }else if(key==='A4'){
      [1,3,4,4].forEach((n,i)=>box(4+i%2*38,4+Math.floor(i/2)*38,34,34,n));
    }else if(key==='Q8'){
      box(5,10,20,28,1);box(5,42,20,28,1);
      box(29,10,20,60,2);box(53,10,22,28,2);box(53,42,22,28,2);
    }else{
      box(4,6,15,15,1);box(4,24,15,15,1);
      box(22,6,24,33,2);box(49,6,24,33,2);
      box(4,42,34,33,3);box(41,42,34,33,3);
      if(key==='D6'){
        const turn=part=>'<g transform="translate(80 0) rotate(90)">'+part+'</g>';
        back=turn(back);edges=turn(edges);dots=turn(dots);
      }
    }
  }else if(route==='SD8/cosets/h10'){
    const pts=ring(8,28);
    for(const i of a.points){
      link(pts[i],pts[a.perms[1][i]],red,true,5,2.6,6);
      const j=a.perms[8][i];
      if(i===j)loop(pts[i],blue,i? -90:90);
      else if(i<j)link(pts[i],pts[j],blue,false,0,2.4);
      point(pts[i],4.35,Draw.cosetColor(a.aut.blue.includes(i)),1.3);
    }
  }else if(!['D3/f','D6/f','A4/h6','A5/h1','S4xC2/h23'].includes(key+'/'+s.H.id)){
    const n=a.points.length;
    const pts=n===2?[[18,40],[62,40]]:fit(Draw.plan(s).pts,56,54);
    const radius=n<=6?5.5:3.7;
    for(const [k,g] of s.gens.entries())for(const i of a.points){
      const j=a.perms[g][i],swap=a.perms[g][j]===i;
      if(j===i){
        if(n<=6)loop(pts[i],colors[k],n===2?0:Math.atan2(40-pts[i][1],40-pts[i][0])*180/Math.PI+90);
      }else if(!swap||i<j){
        const shared=s.gens.some(h=>h!==g&&(a.perms[h][i]===j||a.perms[h][j]===i));
        link(pts[i],pts[j],colors[k],!swap,shared?(k?-13:13):swap?0:5,2.35,n<=6?8:5);
      }
    }
    pts.forEach((q,i)=>point(q,radius,Draw.cosetColor(a.aut.blue.includes(i)),1.4));
  }else if(key==='S4xC2'){
    // Project the cube onto the page, with a site on each visible face.
    const corners=[[9,20],[47,9],[71,25],[33,38],[9,56],[33,72],[71,60]];
    for(const [i,j,c] of [[0,1,red],[3,2,red],[5,6,red],[0,3,blue],[1,2,blue],[4,5,blue],[0,4,ink],[3,5,ink],[2,6,ink]])
      link(corners[i],corners[j],c,false,0,2.6);
    [[40,23],[21,46],[52,49]].forEach((q,i)=>point(q,5,Draw.cosetColor(!i),1.35));
  }else{
    const pts=key==='A4'?[ [13,15],[13,65],[39,15],[39,65],[66,15],[66,65] ]:fit(Draw.plan(s).pts,58,56);
    for(const [k,g] of s.gens.entries())for(const i of a.points){
      const j=a.perms[g][i],swap=a.perms[g][j]===i;
      if(i===j){
        if(key==='A4')loop(pts[i],colors[k],i?180:0);
        else if(key!=='A5')loop(pts[i],colors[k],Math.atan2(40-pts[i][1],40-pts[i][0])*180/Math.PI+90);
      }else if(key==='A4'&&!swap){
        const dx=pts[j][0]-pts[i][0];
        link(pts[i],pts[j],colors[k],true,Math.abs(dx)>30?Math.sign(dx)*(i%2?-30:30):0,2.35,7);
      }else if(!swap||i<j)link(pts[i],pts[j],colors[k],!swap,!swap&&key!=='A4'?(side==='right'?1:-1)*(key==='D6'?16:11):0,2.6,8.5);
    }
    pts.forEach((q,i)=>point(q,5.8,Draw.cosetColor(a.aut.blue.includes(i)),1.4));
  }
  return frame();
}
