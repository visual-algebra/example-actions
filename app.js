'use strict';
// Use the same fixed content as the example chooser.
const exampleNote=document.getElementById('va-example');
function showExample(title,description){
  exampleNote.hidden=!title;
  exampleNote.firstElementChild.innerHTML=title?'<strong>'+title+'</strong> '+description:'';
}
exampleNote.querySelector('button').addEventListener('click',event=>{
  event.stopPropagation();
  showExample();
});
const $=q=>document.querySelector(q);
const join=(arr,fn)=>arr.map(fn).join('');
const btn=(doit,text,cls='',attr='')=>'<button type="button" class="'+cls+'" data-do="'+doit+'" '+attr+'>'+text+'</button>';
const on=(v)=>'aria-pressed="'+!!v+'"';
const opt=(v,t,c)=>'<option value="'+v+'" '+(v===c?'selected':'')+'>'+t+'</option>';
const choose=(key,title,body)=>'<select aria-label="'+title+'" data-change="'+key+'">'+body+'</select>';
const icon=path=>'<svg class="icon" width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
const down=icon('M6 9l6 6 6-6'), expand=icon('M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5');
const settings=icon('M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4v4h4V4zM13 10v4h4v-4zM7 16v4h4v-4z');
const compare=icon('M2 4h8v16H2zM14 4h8v16h-8z');
const names={multiply:'Multiplication',elements:'Conjugation',subgroups:'Subgroups',cosets:'Cosets'};
const m=diagramsFor(Algebra).math;
const examples=[
 ['A4/subgroups','Subgroups of A_4','Which subgroups are fixed by every conjugation?'],
 ['D6/elements','Elements of D_6','Count the six conjugacy classes with blue boxes'],
 ['D3/subgroups','Subgroups of D_3','Find the three normal subgroups'],
 ['D6/cosets/f','D_6 on six cosets','Collapse the Cayley graph onto a hexagon'],
 ['A4/cosets/h6','Six cosets, three conjugates','Follow the two-to-one map'],
 ['D3xC4/cosets/h18+S4/cosets/h20','G-set automorphisms: C_4 vs. V_4 symmetry','Compare two actions on twelve cosets'],
 ['D4/subgroups+Q8/subgroups','D_4 and Q_8','Compare the two kernels'],
 ['S4xC2/cosets/h23','Full cube symmetry group · S_4 × C_2','Act on the six faces of a cube'],
 ['Q16/subgroups+C9rtC3/subgroups','Beyond the center','Find elements that normalize every subgroup'],
 ['D3/multiply+D3/cosets/f','From six vertices to three in D_3','Compare the Cayley graph with the action on cosets']
];
let panels=[],side='right',linked=true,active=0,dialog=$('#dialog'),cancelMotion=()=>{},byOrder=false;
function create(key,kind='subgroups',id){
  const G=Actions.group(key,side),d=diagramsFor(G);
  const H=(Object.hasOwn(G.byId,id)&&G.byId[id])||G.byId[({D6:'f',S4xC2:'h23',A4:'h6',S4:'h20',D3xC4:'h18'})[key]]||
    G.subgroups.find(h=>!h.normal&&h.members.length===2)||G.subgroups.find(h=>!h.normal)||G.byId.rot;
  // A single row of conjugates can be folded without disturbing the
  // branches of the lattice. Keep the familiar red tour for the pentagon.
  const moving=G.subgroups.filter(h=>h.rep===h.id&&!h.normal);
  const fold=(/^D\d+$/.test(key)||d.dicyclic)&&moving.length===1&&moving[0].conjugates.length>=5;
  const s={G,d,kind,H,gens:key==='D3xC4'?[6,3,5]:G.gens.slice(),hidden:[],notation:G.defaultNotation,loops:true,inclusions:true,
    types:false,normal:false,pickerClasses:true,ordering:key==='D5'?'red':fold?'blue':'auto',
    stabs:false,members:false,layout:'auto',boxes:false,orders:false,
    pin:null,focus:-1,zoom:1,lattice:false,cycle:false,proof:false};
  s.word=x=>d.word(x,s.notation);s.name=h=>d.name(h,s);s.point=i=>Draw.label(s,i);
  return s;
}
// The catalogue and a starter can link to the same group.
let selectedExample;
document.addEventListener('click',event=>{
  const link=event.target.closest('a.starter');
  if(link&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey)
    selectedExample=link.hash.slice(1).replace(/\/left$/,'');
});
function loadPage(){
  const bits=location.hash.slice(1).split('/');
  side=bits.at(-1)==='left'?(bits.pop(),'left'):'right';
  if(dialog.open)dialog.close();
  window.scrollTo(0,0);
  const key=bits.join('/');
  if(selectedExample===key)history.replaceState({example:key},'');
  selectedExample=null;
  const ex=history.state?.example===key && examples.find(([path])=>path===key);
  showExample(ex && exampleTitle(ex[1]),ex?.[2]);
  if(!bits[0]||bits[0]==='home')return home();
  panels=bits.join('/').split('+').slice(0,2).map(part=>{
    const [key,k,id]=part.split('/');
    if(!Actions.entries.some(e=>e.key===key))return create('A4');
    return create(key,Object.hasOwn(names,k)?k:'subgroups',/^[a-z0-9]+$/i.test(id||'')?id:null);
  });
  active=0;render();
}
// Balance orbit panels again when resizing or entering comparison mode.
// Keep the underlying coset nodes intact during collection and restoration.
const shoeboxLayout=new ResizeObserver(entries=>{
  for(const {target,contentRect} of entries){
    const width=Math.floor(contentRect.width);
    if(!width||target.lastWidth===width)continue;
    target.lastWidth=width;
    const panels=[...target.querySelectorAll('.proof-row')];
    const widths=panels.map(row=>Math.min(width,parseFloat(row.style.getPropertyValue('--wide'))));
    const gap=parseFloat(getComputedStyle(target).columnGap);
    for(const {start,end,used} of Draw.balancedRows(widths,width,gap)){
      // Match column boundaries wherever all the partitions fit.
      const count=end-start,even=(width-gap*(count-1))/count;
      const equal=widths.slice(start,end).every(w=>w<=even);
      const extra=(width-used)/count;
      for(let i=start;i<end;i++)panels[i].style.width=Math.floor(equal?even:widths[i]+extra)+'px';
    }
  }
});
function render(){
  shoeboxLayout.disconnect();
  const pair=panels.length>1;
  const linkable=pair&&panels[0].G.key===panels[1].G.key;
  $('.app-home').href='#home'+sideSuffix();
  $('#tools').innerHTML='<a class="quiet" href="#home'+sideSuffix()+'">'+icon('M3 10l9-8 9 8v11h-6v-8H9v8H3z')+' Home</a>'+btn('examples','Examples '+down,'quiet')+btn('side',side==='right'?'Right action '+down:'Left action '+down,'convention','aria-haspopup="dialog" title="How left and right actions work"')+
   (pair?(linkable?btn('link',linked?'Linked':'Link buttons','choose',on(linked)+' title="Synchronize buttons for matching groups"'):'')+btn('single','Close comparison','choose'):btn('compare',compare+' Compare actions','choose'))+btn('help','?','choose help','aria-label="Help"');
  $('#panels').className=pair?'pair':'';
  $('#panels').innerHTML=join(panels,(s,k)=>'<article data-panel="'+k+'">'+panel(s,k)+'</article>');
  const hash=panels.map(s=>s.G.key+'/'+s.kind+(s.kind==='cosets'?'/'+s.H.id:'')).join('+')+(side==='left'?'/left':'');
  if(location.hash!=='#'+hash){
    const keep=history.state?.example===hash.replace(/\/left$/,'');
    if(!keep)showExample();
    history.replaceState(keep?history.state:null,'','#'+hash);
  }
  panels.forEach((s,k)=>{
    s.el=$('[data-panel="'+k+'"]');
    highlight(s,s.pin);
    if(s.boxes)shoeboxLayout.observe(s.el.querySelector('.shoebox'));
    s.el.querySelectorAll('.pan-lattice').forEach(box=>centerLattice(box,s,s.H));
  });
}
function centerLattice(box,s,h){
  const target=box.querySelector('[data-h="'+h.id+'"],.sub[data-p="'+s.G.subgroups.indexOf(h)+'"]');
  const a=target.getBoundingClientRect(),b=box.getBoundingClientRect();
  box.scrollBy(a.left+a.width/2-b.left-b.width/2,a.top+a.height/2-b.top-b.height/2);
}
function canvas(s,p,picker=false){
  const svg=Draw.figure(s,p,picker);
  if(!p.lattice||s.G.subgroups.length<90)return '<div class="canvas">'+svg+'</div>';
  const jump=choose('locate','Find a subgroup',opt('','Find a subgroup…','')+
    join(s.G.subgroups,h=>opt(h.id,s.d.plain(s.name(h))+' · order '+h.members.length,null)));
  return '<div class="row pan-tools">'+jump+btn('fit','Fit lattice','choose')+'</div>'+
    '<div class="canvas pan-lattice" tabindex="0" style="--sheet-width:'+p.box[2]*.76+'px">'+svg+'</div>';
}
function cubeFaces(s){
  const {G,a,H}=s;
  if(G.key!=='S4xC2'||H.id!=='h23')return '';
  // The base face has outward normal (0,0,1). Use the last row for
  // right cosets and the last column for left cosets.
  return '<div class="row face-key">Cube faces '+join(a.cos.sets,([x],j)=>{
    const M=G.matrix(x),v=(G.side==='right'?[6,7,8]:[2,5,8]).map(k=>M[k]);
    const i=v.findIndex(t=>t!=='0');
    return '<button data-p="'+j+'" class="choose">'+m(s.point(j)+' ↔ '+(v[i]==='1'?'+':'−')+'xyz'[i])+'</button>';
  })+'</div>';
}
function formula(s){
  const right=side==='right';
  return {multiply:right?'x ↦ xg':'x ↦ gx',elements:right?'x ↦ g⁻¹xg':'x ↦ gxg⁻¹',
    subgroups:right?'K ↦ g⁻¹Kg':'K ↦ gKg⁻¹',cosets:right?'Hx ↦ Hxg':'xH ↦ gxH'}[s.kind];
}
function showingCover(s){
  return s.a.cos&&(s.layout==='cover'||s.layout==='octagon');
}
function panel(s,k){
  const {G,H,kind}=s,a=s.a=Actions.make(G,kind,H),cos=!!a.cos;
  const sub=kind==='subgroups',elem=kind==='elements';
  const tabs=join(Object.entries(names),([v,n])=>btn('kind:'+v,n,'tab',on(kind===v)));
  const head='<div class="intro"><div class="identity">'+btn('group',m(G.type)+down,'choose group-title','aria-label="Choose group"')+
    '<span class="badge order">Order '+G.size+'</span></div><div class="tabs">'+tabs+'</div></div>';
  const caption={elements:'Elements by conjugation',multiply:'Elements by multiplication',subgroups:'Subgroups by conjugation',cosets:'Cosets by multiplication'}[kind];
  const legend=join(s.gens,(g,i)=>btn('hide:'+g,Draw.keyEdge(i,G.order(g)!==2)+m(s.word(g)),'key',on(!s.hidden.includes(g))+' title="Toggle these edges"'));
  const orbit=a.orbits.length>1?choose('focus','Focus on an orbit',opt(-1,'All '+a.orbits.length+' orbits',s.focus)+
    join(a.orbits,(o,i)=>opt(i,'Orbit of '+s.d.plain(s.point(o[0]))+' · '+o.length,s.focus))):'';
  const choices=cos?[['auto','Coset graph'],['cover','Cayley graph']]:
    elem?[['auto','By orbit'],['cayley','On Cayley graph'],['cycles','On cycle graph']]:
    sub?[['auto','On lattice'],['orbits','By orbit']]:[['auto',s.gens[0]===1?'Red cycles':'Two rings']];
  if((cos||kind==='multiply')&&s.d.dicyclic)
    choices.push(['octagon',s.gens[1]===G.n?'Blue 4-cycles':'Four spokes']);
  const layout=choices.length>1?choose('layout','Graph layout',join(choices,([value,text])=>opt(value,text,s.layout))):'';
  const ordering=sub&&s.layout==='auto'&&s.focus<0&&a.orbits.some(o=>o.length>=4)?
    choose('ordering','Subgroup arrangement',opt('auto','Lattice order',s.ordering)+
      opt('red','Untangle red',s.ordering)+opt('blue','Untangle blue',s.ordering)):'';
  // In this view each element is a site, and each whole coset is one point.
  const cover=showingCover(s)?Actions.connection(a,'collapse'):null;
  const view=cover?{...s,a:cover.source,preimage:cover.map}:s;
  const p=s.plan=Draw.plan(view);
  const title='<div class="row heading"><h2>'+caption+'</h2>'+m(formula(s))+btn('expand',expand,'icon-btn push','aria-label="Enlarge action graph"')+'</div>';
  const tools='<div class="row options"><div class="keys">'+legend+btn('gens','Edit','edit','title="Choose generators"')+'</div><div>'+layout+ordering+orbit+btn('display',settings+' Display','choose')+'</div></div>';
  const captionLine='<div class="caption" aria-live="polite"></div>';
  const graph='<section class="sheet graph">'+title+tools+
    (cos?'<div class="coset-band">'+captionLine+'<div class="base">'+m('H = '+s.name(H))+' <span>·</span> '+H.index+' '+side+' coset'+(H.index===1?'':'s')+' · '+(H.normal?'normal':a.aut.N===H?'fully unnormal':'moderately unnormal')+'</div></div>':'')+
    canvas(view,p)+(cos?cubeFaces(s):'')+
    (cos?'':captionLine)+
    (cos&&!cover?'<div class="quick-sym"><span>Aut<sub>'+m('G')+'</sub> ≅ '+m(a.aut.type)+'</span>'+
       choose('symmetry','Play a symmetry',opt('','Play a symmetry…','')+join(a.aut.blue,(v,i)=>opt(i,'H ↦ '+s.d.plain(s.point(v))+' · order '+Actions.cycles(a.aut.symmetries[i])[0].length,-1)))+'</div>':'')+
    (cos&&s.members?'<div class="member-list">'+join(a.points,i=>'<button data-p="'+i+'">'+m(s.point(i)+' = '+s.d.set(a.cos.sets[i],s))+'</button>')+'</div>':'')+connections(s)+'</section>';
  const board='<section class="sheet switchboard"><div class="row"><h2>Group switchboard</h2>'+AnimationExport.button+btn('cycle','Cycles','choose push',on(s.cycle))+'</div>'+
    '<div class="buttons">'+join(G.elements,g=>'<button class="g" data-g="'+g+'" title="Play '+s.d.plain(s.word(g))+' · Order '+G.order(g)+'">'+m(s.word(g))+'</button>')+'</div><div class="readout">Hover to see fixed points. Click to play a permutation.</div></section>';
  const picker=cos||s.lattice?lattice(s):'';
  const table=tableView(s);
  return head+'<div class="workspace">'+graph+'<div class="stack">'+board+(cos?picker:table)+'</div></div>'+
    (cos?'<div class="workspace lower">'+symmetries(s)+table+'</div>':'')+
    '<section class="sheet facts">'+details(s)+'</section>'+
    (cos?'':picker)+(s.boxes?shoeboxes(s):'');
}
function lattice(s){
  const {G,a,H}=s,k=a.aut;
  const reps=G.subgroups.filter(h=>h.rep===h.id);
  const picker=k?choose('representative','One representative per conjugacy class',opt('',reps.length+' classes…','')+
    join(reps,h=>opt(h.id,s.d.plain(s.name(h))+' · index '+h.index,null))):'';
  return '<section class="sheet lattice"><div class="row heading"><h2>'+(k?'Choose a subgroup':'Subgroup lattice')+'</h2>'+btn('types',s.types?'Generators':'Isomorphism types','choose push')+btn('biglat',expand,'icon-btn','aria-label="Enlarge lattice"')+'</div>'+
   canvas(s,Draw.lattice(s,true),true)+
   (k?'<div class="interval-key">'+picker+btn('pickerClasses','Conjugacy classes','choose',on(s.pickerClasses)+' title="Outline conjugate subgroups. They give isomorphic coset actions."')+'<span class="dot teal"></span>'+m('H')+(k.N===H?' = '+m('N_G(H)'):'<span class="dot blue"></span>'+m('H < K ≤ N_G(H)'))+'<span class="push">'+m('N_G(H) = '+s.name(k.N))+'</span></div>':'')+'</section>';
}
function connections(s){
  const {a,kind}=s;
  const buttons=a.cos?btn('map:collapse','▷ Collapse Cayley graph','primary')+btn('map:conjugates','Cosets → conjugates','choose')+
    (s.H.conjugates.length>1?btn('conjugate','Change representative','quiet'):''):
    kind==='multiply'?btn('kind:cosets','Choose a subgroup to collapse','primary'):
    btn('map:orbit','View orbit as cosets','choose')+(kind==='elements'?btn('map:generated',m('x ↦ ⟨x⟩'),'choose'):'')+
    btn('boxes',s.boxes?'Hide shoeboxes':'Show shoeboxes','choose',on(s.boxes));
  return '<div class="row connections">'+buttons+'</div>';
}
function symmetries(s){
  const {a,G,H,d}=s,{type,blue,symmetries,N,interval}=a.aut;
  return '<section class="sheet sym"><h2>Symmetries of the '+m('G')+'-set</h2>'+
   '<div class="equation">Aut<sub>'+m('G')+'</sub>('+m(side==='right'?'H ∖ G':'G / H')+') ≅ '+m('N_G(H)/H ≅ '+type)+'</div>'+
   '<div class="row"><span class="dot blue"></span>'+blue.length+' inside the normalizer <span class="dot red"></span>'+(H.index-blue.length)+' outside</div>'+
   '<p>The symmetries partition the cosets into '+m('[G : N_G(H)] = '+H.index/blue.length)+' '+(H.index===blue.length?'orbit':'orbits')+' of size '+m('[N_G(H) : H] = '+blue.length)+'.</p>'+
   '<p>The interval from '+m('H')+' to '+m('N_G(H)')+' contains '+interval.length+' subgroup'+(interval.length===1?'':'s')+'. It gives the subgroup lattice of '+m('N_G(H)/H')+'.</p>'+
   '<p>Choose a blue destination for '+m('H')+'. Each symmetry commutes with every group button.</p>'+
   '<div class="buttons">'+join(blue,(v,i)=>btn('sym:'+i,m('H ↦ '+Draw.label({...s,members:false},v)),'symmetry','title="Order '+Actions.cycles(symmetries[i])[0].length+'"'))+'</div>'+
   '<div class="sym-result">'+m(side==='right'?'σ_n(Hx) = Hnx':'σ_n(xH) = xnH')+' for '+m('n ∈ N_G(H)')+'</div></section>';
}
function tableView(s){
  const {a,G}=s,cols=a.orbits.flat(),first=a.orbits.map(o=>o[0]);
  const total=a.fix.reduce((t,c)=>t+c.length,0);
  const headers=join(cols,i=>'<th data-p="'+i+'" class="'+(first.includes(i)?'cut':'')+'" title="'+s.d.plain(s.point(i))+'">'+'<div>'+m(s.point(i))+'</div></th>');
  // Matching row and column order reveals the symmetry of commutation.
  const body=join(a.kind==='elements'?cols:G.elements,g=>'<tr data-row="'+g+'"><th data-g="'+g+'">'+m(s.word(g))+'</th>'+join(cols,i=>{
    const n=a.orders[g][i];
    return '<td data-col="'+i+'" title="'+s.d.plain(s.word(g))+' on '+s.d.plain(s.point(i))+' · cycle length '+n+'" class="'+(first.includes(i)?'cut ':'')+(n===1?'check':'')+'">'+(s.orders?n:n===1?'✓':'')+'</td>';
  })+'<th>'+a.fix[g].length+'</th></tr>');
  return '<section class="sheet table"><div class="tabs">'+btn('fixed','Fixed point table','tab',on(!s.orders))+btn('orders','Order table','tab',on(s.orders))+btn('bigtable',expand,'icon-btn push','aria-label="Enlarge table"')+'</div>'+
    '<div class="scroll"><table class="'+(a.points.some(i=>s.d.plain(s.point(i)).length>(a.points.length<=8?5:4))||a.points.length>13?'vertical':'')+'"><thead><tr><th>'+m('g')+'</th>'+headers+'<th>Σ</th></tr></thead><tbody>'+body+
    '</tbody><tfoot><tr><th>Σ</th>'+join(cols,i=>'<th data-p="'+i+'">'+a.stab[i].members.length+'</th>')+'<th>'+total+'</th></tr></tfoot></table></div>'+
    '<div class="count">'+total+(s.orders?' ones':' checks')+' ÷ '+G.size+' buttons = <strong>'+plural(a.orbits.length,'orbit')+'</strong></div></section>';
}
const plural=(n,t)=>n+' '+t+(n===1?'':'s');
function details(s){
  const {G,a,kind}=s,right=side==='right';
  const descriptions={
    multiply:['All elements of the group','Only the identity fixes a point.','A nonidentity button fixes nothing.','No global fixed points','The identity alone'],
    elements:['Conjugacy classes of elements','The centralizer '+m('C_G(x)')+' consists of buttons that commute with '+m('x')+'.','The elements of '+m('C_G(g)')+' commute with '+m('g')+'.','The center','The center'],
    subgroups:['Conjugacy classes of subgroups','The normalizer '+m('N_G(K)')+' consists of buttons that send '+m('K')+' to itself.','The subgroups normalized by '+m('g')+'.','Normal subgroups','The intersection of all normalizers'],
    cosets:['All '+side+' cosets of '+m('H'),'The conjugate '+m(right?'x⁻¹Hx':'xHx⁻¹')+' fixes '+m(right?'Hx':'xH')+'.','The cosets whose stabilizer contains '+m('g')+'.',s.H.id==='G'?'The unique coset':'No global fixed points','The core of '+m('H')+', the intersection of its conjugates']
  }[kind];
  const badges=[['Faithful',a.kernel.id==='e'],['Transitive',a.orbits.length===1],['Free',a.stab.every(h=>h.id==='e')]];
  return '<div class="row"><h2>Action details</h2>'+join(badges,([n,v])=>'<span class="badge '+(v?'order':'no')+'">'+(v?n:'Not '+n.toLowerCase())+'</span>')+
    btn('autos','Symmetries','choose push')+(!a.cos?btn('lattice',(s.lattice?'Hide':'Show')+' lattice','choose'):'')+'</div>'+
    '<div class="fact-grid">'+join(['Orbits · '+a.orbits.length,'Stabilizer · stab('+ (a.cos?right?'Hx':'xH':kind==='subgroups'?'K':'x')+')','Fixator · fix(g)','Fixed points · '+a.fixed.length,'Kernel · '+m(s.name(a.kernel))],(t,i)=>
    '<div tabindex="0" data-fact="'+i+'"><strong>'+t+'</strong><p>'+descriptions[i]+'</p></div>')+'</div>'+
    '<div class="row sizes"><strong>Orbit sizes</strong>'+join(a.orbits,(o,i)=>btn('focus:'+i,o.length,'size',on(s.focus===i)+' title="Orbit of '+s.d.plain(s.point(o[0]))+'"'))+
    '<span class="push">|'+m('S')+'| = '+a.points.length+'</span></div>';
}
// Number the columns cyclically. Grouping cosets by the shift from source
// to destination puts one stabilizer's worth from each column in each box.
function shoeboxes(s){
  const {a,G}=s,elem=a.kind==='elements';
  s.proof=false;
  const cell=Math.max(32,Math.min(125,13+8*Math.max(...G.elements.map(g=>s.word(g).length))));
  return '<section class="sheet shoebox"><div class="row"><h2>Orbit counting with shoeboxes</h2>'+
    btn('collect','▷ Collect blue boxes','primary push')+AnimationExport.button+btn('boxes','×','choose','aria-label="Hide shoeboxes"')+'</div>'+
    '<p>One partition per '+(elem?'element '+m('x')+', by left cosets of '+m('⟨x⟩')+'. The circled entry is '+m('x')+'. Blue entries centralize '+m('x'):'subgroup '+m('K')+', by its left cosets. Blue entries normalize '+m('K'))+'. Each blue entry is a checkmark in that column.</p>'+
    join(a.orbits,(o,j)=>{
      const size=a.stab[o[0]].members.length,blocks=o.map(i=>Actions.boxes(a,i));
      const n=blocks[0][0].xs.length,count=G.size/n;
      const factors=n=>Array.from({length:n},(_,i)=>i+1).filter(k=>n%k===0);
      const [cols,inner]=factors(count).flatMap(c=>factors(n).map(w=>[c,w])).sort(([c,w],[v,u])=>Math.abs(c*w-Math.sqrt(G.size*.75))-Math.abs(v*u-Math.sqrt(G.size*.75)))[0];
      const tile=(b,i,bid)=>'<div data-block="'+bid+'" data-p="'+i+'" data-pile="'+((o.indexOf(b.target)-o.indexOf(i)+o.length)%o.length)+'" class="block '+(b.blue?'blue':'red')+'" style="grid-template-columns:repeat('+inner+',var(--cell))">'+
        join(b.xs,g=>'<span data-entry="'+g+'" class="'+(elem&&g===i?'circled':'')+'">'+m(s.word(g))+'</span>')+'</div>';

      const source=join(o,(i,k)=>'<div class="partition"><button data-p="'+i+'">'+m(s.point(i))+'</button><div class="blocks">'+join(blocks[k],(b,l)=>tile(b,i,i+'-'+l))+'</div></div>');
      const rep=elem?'x = '+s.word(o[0]):'H = '+s.name(G.subgroups[o[0]]);
      const index=m('[G : '+(elem?'C_G(x)':'N_G(H)')+'] = '+o.length);
      return '<div class="proof-row" style="--cols:'+cols+';--cell:'+cell+'px;--wide:'+Math.max(278,((inner*cell+2)*cols+20)*o.length)+'px"><div class="row"><b>Orbit '+(j+1)+'</b> '+o.length+' × '+size+' = '+G.size+' blue entries'+btn('gather:'+j,'Collect orbit','choose push')+'</div><div class="box-index">'+m(rep)+' &nbsp;·&nbsp; '+index+'</div><div class="partitions">'+source+'</div></div>';
    })+'<p class="proof-total">'+a.orbits.length*G.size+' blue entries ÷ '+G.size+' = '+plural(a.orbits.length,'orbit')+'. For each orbit, |'+m('O')+'| · |stab('+m('s')+')| = |'+m('G')+'|.</p></section>';
}
function collect(row,back=false,continuing=false){
  if(back){row.querySelector('.partitions').innerHTML=row.original;row.querySelector('button').textContent='Collect orbit';row.original=null;return}
  const holder=row.querySelector('.partitions');
  holder.querySelectorAll('.lit').forEach(n=>n.classList.remove('lit'));
  row.original=holder.innerHTML;
  const nodes=[...holder.querySelectorAll('.block')],before=nodes.map(el=>el.getBoundingClientRect());
  const piles=[...holder.querySelectorAll('.blocks')];
  piles.forEach((pile,i)=>{
    const label=document.createElement('b');
    label.textContent=i?'Red '+i:'Blue';
    pile.previousElementSibling.replaceWith(label);
  });
  for(const node of nodes)piles[node.dataset.pile].append(node);
  row.querySelector('button').textContent='Restore orbit';
  const after=nodes.map(el=>el.getBoundingClientRect());
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1050;
  nodes.forEach((el,i)=>el.animate([{transform:'translate('+(before[i].x-after[i].x)+'px,'+(before[i].y-after[i].y)+'px)'},{transform:'none'}],{duration,easing:'ease-in-out'}));
  if(duration)AnimationExport.watch('Collect blue boxes',()=>AnimationExport.snapshot([],
    row.querySelectorAll('.partition > b,.block')),continuing?1550:1170,continuing);
}
async function gather(s,j){
  const rows=[...s.el.querySelectorAll('.proof-row')];
  highlight(s,null);
  if(j!==undefined){const row=rows[j];collect(row,!!row.original)}
  else if(s.proof)rows.forEach(row=>collect(row,true));
  else {
    const button=s.el.querySelector('[data-do="collect"]');
    button.disabled=true;
    rows.forEach(row=>row.querySelector('button').disabled=true);
    for(const row of rows){
      if(!row.isConnected)return;
      if(row.original)continue;
      row.scrollIntoView({block:'nearest',behavior:'instant'});
      collect(row,false,true);
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)await new Promise(r=>setTimeout(r,1440));
    }
    button.disabled=false;
    rows.forEach(row=>row.querySelector('button').disabled=false);
  }
  if(!rows[0].isConnected)return;
  s.proof=rows.every(row=>row.original);
  if(s.proof)s.el.querySelector('.shoebox').scrollIntoView({block:'start',behavior:'smooth'});
  s.el.querySelector('[data-do="collect"]').textContent=s.proof?'Restore partitions':'▷ Collect blue boxes';
}
function cycleText(s,p){
  return join(Actions.cycles(p),c=>m('('+c.map(i=>s.point(i)).join('  ')+')')+' ');
}
function highlight(s,mark){
  const {a,G,el}=s;
  if(!el)return;
  const p=mark?.p,g=mark?.g,h=mark?.h&&G.byId[mark.h];
  const points=p!=null?[p]:g!=null?a.fix[g]:h?a.points.filter(i=>G.contains(a.stab[i].members,h.members)):mark?.fixed?a.fixed:[];
  const buttons=g!=null?[g]:p!=null?a.stab[p].members:h?h.members:mark?.kernel?a.kernel.members:[];
  const stab=p!=null?a.stab[p]:mark?.kernel?a.kernel:null;
  for(const root of [el,...(dialog.open&&active===panels.indexOf(s)?[dialog]:[])]){
    root.querySelectorAll('.lit,.cross,.orbit-lit').forEach(node=>node.classList.remove('lit','cross','orbit-lit'));
    if(G.key==='S4xC2'){
      const id=h?.id??(a.kind==='subgroups'?G.subgroups[p]?.id:null);
      root.querySelectorAll('.incident').forEach(n=>n.classList.remove('incident'));
      if(id)root.querySelectorAll('[data-bottom="'+id+'"],[data-top="'+id+'"],[data-h="'+id+'"]').forEach(n=>n.classList.add(n.dataset.h?'lit':'incident'));
    }
    if(!mark)continue;
    for(const node of root.querySelectorAll('[data-p]'))if(points.includes(+node.dataset.p))node.classList.add('lit');
    for(const node of root.querySelectorAll('[data-g],[data-entry]'))if(buttons.includes(+(node.dataset.g??node.dataset.entry)))node.classList.add('lit');
    if(g!=null)root.querySelectorAll('[data-row="'+g+'"]').forEach(n=>n.classList.add('cross'));
    if(p!=null){
      root.querySelectorAll('[data-col="'+p+'"]').forEach(n=>n.classList.add('cross'));
      const orbit=a.orbits.find(o=>o.includes(p));
      root.querySelectorAll('.node[data-p]').forEach(n=>{if(orbit.includes(+n.dataset.p))n.classList.add('orbit-lit')});
    }
    if(stab){
      const attr=s.kind==='subgroups'?'[data-p="'+G.subgroups.indexOf(stab)+'"]':'[data-h="'+stab.id+'"]';
      root.querySelectorAll('.node'+attr).forEach(n=>n.classList.add('cross'));
    }
  }
  const caption=el.querySelector('.caption'),readout=el.querySelector('.readout');
  caption.innerHTML=p!=null&&g!=null?m(s.word(g))+' sends '+m(s.point(p))+' to '+m(s.point(a.perms[g][p]))+' · cycle length '+a.orders[g][p]:
    p!=null?'stab('+m(s.point(p))+') = '+m(s.name(stab))+' &nbsp; · &nbsp; |orb| = '+stab.index+(a.cos?' &nbsp; '+m(s.d.set(a.cos.sets[p],s)):''):
    h?m(s.name(h)+' ≅ '+h.type)+' · order '+h.members.length+' · index '+h.index+' · '+plural(h.conjugates.length,'conjugate')+' · '+plural(points.length,'fixed point'):
    g!=null?m(s.word(g))+' fixes '+points.length+' of '+a.points.length+' points':
    showingCover(s)?'One color per '+side+' coset':
    a.cos?'<span class="dot blue"></span> Cosets in '+m('N_G(H)')+' <span class="dot red"></span> Other cosets':
    G.key==='S4xC2'?'The mirrors '+m('s, t, u')+' negate the first coordinate, swap the first two, and swap the last two. '+m('c')+' is central inversion.':
    'Hover over a point to see its stabilizer. Click to pin.';
  readout.innerHTML=g!=null?(s.cycle?cycleText(s,a.perms[g]):'fix('+m(s.word(g))+') = '+m('{'+a.fix[g].map(i=>s.point(i)).join(', ')+'}')):
    p!=null?'stab('+m(s.point(p))+') = '+m(s.d.set(stab.members,s)):s.cycle?'Select a button to see its cycles.':'Hover to see fixed points. Click to play a permutation.';
}
function play(s,perm,tag,g){
  // A second press interrupts the previous permutation.
  s.el.querySelectorAll('.graph .travel-copy').forEach(el=>el.remove());
  const nodes=s.el.querySelectorAll('.graph .node');
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1150;
  const points=s.plan.pts;
  nodes.forEach(node=>{
    const i=+(node.dataset.site??node.dataset.p);
    const j=showingCover(s)?s.G.step(i,g):perm[i];
    node.getAnimations().forEach(anim=>anim.cancel());
    const [x,y]=points[i],[u,v]=points[j],dx=u-x,dy=v-y;
    const len=Math.hypot(dx,dy),k=len?Math.min(.26,60/len):0;
    const at=(x,y)=>'translate('+x+'px,'+y+'px)';
    if(i===j){
      node.querySelector('.face').animate([{fill:'#73e0ba'},{fill:'#ccf5e2'}],{duration});
      return;
    }
    if(!duration)return;
    // Keep a stationary copy underneath once the permutation reaches
    // its endpoints. Fading to an empty graph made the labels flash.
    const copy=node.cloneNode(true);
    copy.classList.add('travel-copy');
    for(const key of ['data-site','data-p','tabindex','role'])copy.removeAttribute(key);
    copy.setAttribute('aria-hidden','true');copy.style.pointerEvents='none';
    node.parentElement.append(copy);
    node.animate([{opacity:0},{opacity:0,offset:.75},{opacity:1,offset:.86},{opacity:1}],{duration});
    const trip=copy.animate([{transform:at(x,y),easing:'ease-in'},
      {transform:at((x+u)/2-k*dy,(y+v)/2+k*dx),offset:.375,easing:'ease-out'},
      {transform:at(u,v),offset:.75,opacity:1},{transform:at(u,v),offset:.82,opacity:1},
      {transform:at(u,v),opacity:0}],{duration,fill:'forwards'});
    trip.onfinish=()=>copy.remove();
  });
  if(duration)AnimationExport.watch('Permutation · '+s.G.key,
    ()=>AnimationExport.snapshot(s.el.querySelectorAll('.graph .canvas > svg')),duration+60);
  s.el.querySelector('.readout').innerHTML=tag+' '+cycleText(s,perm);
}
function modal(title,body,cls=''){
  cancelMotion();dialog.className=cls;
  dialog.innerHTML='<div class="dialog-head row"><h2 id="dialog-title">'+title+'</h2>'+btn('close','×','push choose','aria-label="Close"')+'</div><div class="inside">'+body+'</div>';
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
const exampleTitle=title=>title.replace(/[A-Z]_[0-9]+/g,t=>m(t));
function catalog(selected){
  const list=Actions.entries;
  const key=e=>byOrder?'Order '+e.size:e.family;
  const categories=byOrder?[...new Set(list.map(key))]:['Dihedral groups','Dicyclic groups','Other named groups','Other direct products','Other semidirect products'];
  return join(categories,c=>'<div class="category"><h3>'+c+'</h3><div class="catalog">'+join(list.filter(e=>key(e)===c),e=>{
    const label=m(e.type)+(e.key==='S4xC2'?' · Cube':'')+(byOrder?'':'<small><span class="sr-only">Order </span>'+e.size+'</small>');
    return selected?btn('pick:'+e.key,label,'choose',on(selected===e.key)):
      '<a class="choose" href="#'+e.key+'/subgroups'+sideSuffix()+'">'+label+'</a>';
  })+'</div></div>');
}
const sideSuffix=()=>side==='left'?'/left':'';
const sorting=()=>btn('family','By family','choose',on(!byOrder))+btn('byorder','By order','choose',on(byOrder));
function groupsMenu(s){
  modal('Choose a group','<div class="row">'+sorting()+'</div>'+catalog(s.G.key),'catalogue');
}
function home(){
  shoeboxLayout.disconnect();
  panels=[];
  $('.app-home').href='#home'+sideSuffix();
  $('#tools').innerHTML='';
  const starters=indices=>join(indices,i=>{
    const [hash,title,desc]=examples[i];
    return '<a class="starter" href="#'+hash+sideSuffix()+'"><span>'+exampleTitle(title)+'<small>'+desc+'</small></span>'+icon('M4 12h16m-6-6 6 6-6 6')+'</a>';
  });
  $('#panels').className='home';
  $('#panels').innerHTML=`
    <div class="starters">
      <section><h2>Start with an example</h2>${starters([0,1,3,7])}</section>
      <section><h2>Compare actions</h2>${starters([6,9,5,8])}</section>
    </div>
    <section class="directory">
      <div class="row"><h2>Choose a group</h2><div class="row push">${sorting()}</div></div>
      <p>Explore actions on elements, subgroups, and cosets for over 50 nonabelian groups. Select a group to open its subgroup lattice.</p>
      <div id="groups">${catalog()}</div>
    </section>`;
}
function conventions(){
  const option=(value,title,rule,formula)=>btn('useSide:'+value,title+(value===side?' · Current':'')+
    '<small>'+rule+'</small><span class="math">'+formula+'</span>','example',on(value===side));
  modal('Left and right actions','<p>Press <i>a</i>, then <i>b</i>. Which product gives the same motion?</p>'+
    option('right','Right action','Read products from left to right.','(s · a) · b = s · (ab)')+
    option('left','Left action','Read products from right to left.','b · (a · s) = (ba) · s')+
    '<p>For conjugation, a right action sends '+m('x')+' to '+m('g⁻¹xg')+' and a left action sends it to '+m('gxg⁻¹')+'. The same rule applies to subgroups.</p>'+
    '<p>On cosets, multiply on the right, '+m('Hx')+' → '+m('Hxg')+', or on the left, '+m('xH')+' → '+m('gxH')+'.</p>'+
    (panels.length>1?'<p>The choice applies to both panels.</p>':''));
}
function display(s){
  const {G}=s;
  const labels=G.notation||(G.dic?{rs:'Products',sr:'Reversed products',quat:'Quaternion labels'}:{rf:'rⁱfʲ',fr:'fʲrⁱ',st:'Two flips',perm:'Permutations'});
  const fields={loops:'Self-loops',stabs:'Label stabilizers',...(s.kind==='subgroups'||s.a.cos||s.lattice?{types:'Isomorphism types',...(s.a.cos||s.lattice&&s.kind!=='subgroups'?{pickerClasses:'Outline conjugacy classes'}:{}),normal:'Shade normal subgroups'}:{}),
    ...(s.kind==='subgroups'?{inclusions:'Inclusion edges'}:{}),...(s.a.cos?{members:'List coset members'}:{})};
  modal('Display','<div class="row">Element labels '+choose('notation','Element labels',join(Object.entries(labels),([v,t])=>opt(v,t,s.notation)))+'</div>'+
    join(Object.entries(fields),([v,t])=>'<label class="toggle"><input type="checkbox" data-change="'+v+'" '+(s[v]?'checked':'')+'>'+t+'</label>')+btn('close','Done','primary'));
}
function generators(s,gens=s.gens){
  const {G}=s,h=G.generated(gens);
  modal('Choose generators','<p>Choose up to seven elements that generate '+m(G.type)+'. Their order determines the arrow colors.</p><div class="buttons editor">'+
    join(G.elements.slice(1),g=>btn('gen:'+g,m(s.word(g)),'choose',on(gens.includes(g))+' style="border-bottom:3px solid '+(Draw.inks[gens.indexOf(g)]||'var(--line)')+'"'))+
    '</div><p>'+m('⟨'+(gens.map(s.word).join(', ')||'1')+'⟩ = '+s.name(h))+' · order '+h.members.length+'</p><div class="row">'+btn('default','Defaults','choose')+btn('apply','Apply','primary push',h.id==='G'?'':'disabled')+'</div>');
  dialog.gens=gens;
}
function autos(s){
  const {G,a}=s,classes=new Map();
  for(const o of a.orbits){
    const id=a.stab[o[0]].rep;
    classes.set(id,(classes.get(id)||0)+1);
  }
  let total=1n;
  const factors=[...classes].map(([id,n])=>{
    const h=G.byId[id],k=Actions.normalizerQuotient(G,h);
    for(let i=1;i<=n;i++)total*=BigInt(k.blue.length*i);
    return '<p>'+plural(n,'orbit')+' with stabilizer conjugate to '+m(s.name(h))+'. Each has symmetry group '+m(k.type)+'. '+(n>1?'These orbits can be exchanged in '+n+'! ways.':'')+'</p>';
  });
  modal('Symmetries of the '+m('G')+'-set','<p>A symmetry is a permutation that commutes with every group button. Each orbit with stabilizer '+m('H')+' has automorphism group '+m('N_G(H)/H')+'.</p>'+factors.join('')+'<h3>Total symmetries · '+total.toLocaleString()+'</h3>');
}
function mapView(s,mode,i){
  const {source,target,map,image}=Actions.connection(s.a,mode,i);
  const sub=target.kind==='subgroups',r=side==='right';
  const text={
    collapse:['Collapse the Cayley graph',r?'x ↦ Hx':'x ↦ xH','Vertices in the same '+side+' coset merge.'],
    orbit:['An orbit as a coset action',r?'Hx ↦ s · x':'xH ↦ x · s','Here '+m('s = '+s.point(i))+' and '+m('H')+' = stab('+m('s')+').'],
    generated:['Elements to cyclic subgroups','x ↦ ⟨x⟩','Generators of the same cyclic subgroup merge.'],
    conjugates:['Cosets to conjugate subgroups',r?'Hx ↦ x⁻¹Hx':'xH ↦ xHx⁻¹',m('[G : N_G(H)] = '+image.length)+' symmetry '+(image.length===1?'orbit':'orbits')+' of size '+m('[N_G(H) : H] = '+(map.length/image.length))],
    representative:['Isomorphic coset actions',s.name(source.H||s.H)+' → '+s.name(target.H||s.H),'The bijection preserves all generator arrows.']
  }[mode];
  const fibers=mode==='conjugates'?'<div class="fibers">'+join(image,j=>
    '<span class="'+(j===map[0]?'blue':'red')+'">'+m(source.points.filter(k=>map[k]===j).map(s.point).join(', ')+' → '+s.name(s.G.subgroups[j]))+'</span>')+'</div>':'';
  modal(text[0],'<div class="row maptext">'+m(text[1])+' &nbsp; '+text[2]+'<strong class="push">'+map.length+' → '+image.length+' points</strong></div>'+fibers+
    '<div class="movie"></div><div class="row controls">'+btn('play','Play','primary')+btn('reverse','Reverse','choose')+
    '<input aria-label="Animation position" type="range" min="0" max="1000" value="0">'+btn('jump','Open '+(mode==='orbit'||target.cos?'coset':'subgroup')+' action','choose')+'</div>','wide');
  const view={...s,focus:-1,layout:mode==='collapse'&&s.layout==='octagon'?'octagon':'auto',types:false,members:false};
  const p=Draw.plan(view,source),q=Draw.plan(view,target,sub||mode==='orbit'?image:null);
  if(mode==='collapse'&&q.ringSteps)p.targetRim=map.map(j=>q.ringSteps[j]);
  const center=b=>[b[0]+b[2]/2,b[1]+b[3]/2];
  const [x,y]=center(p.box),[u,v]=center(q.box);
  const range=dialog.querySelector('input'),movie=dialog.querySelector('.movie'),playButton=dialog.querySelector('[data-do="play"]');
  let frame,direction=1,last;
  const mix=(a,b,t)=>a+(b-a)*t;
  const col=i=>mode==='conjugates'?Draw.cosetColor(i===map[0]):Draw.fiber(image.indexOf(i));
  function draw(){
    // Reach the target coordinates before blending the two label sets.
    const t=+range.value/1000,travel=Math.min(1,t/.8),b=travel*travel*(3-2*travel);
    const pts=p.pts.map(([l,h],j)=>[mix(l-x,q.pts[map[j]][0]-u,b),mix(h-y,q.pts[map[j]][1]-v,b)]);
    const rx=p.rx.map((w,j)=>mix(w,q.rx[map[j]],b));
    const w=mix(p.box[2],q.box[2],b),h=mix(p.box[3],q.box[3],b);
    let body='';
    if(t<.96)body='<g opacity="'+Math.min(1,(.96-t)*7)+'">'+Draw.edges(view,source,{...p,pts,rx,ry:rx,progress:b},true)+join(source.points,j=>{
      const str=Draw.label(view,j,source);
      return '<g transform="translate('+pts[j]+')"><circle r="'+rx[j]+'" fill="'+col(map[j])+'" stroke="#243742"/>'+s.d.label(0,0,str,Draw.font(str,rx[j]*2-4))+'</g>';
    })+'</g>';
    if(t>.8)body+='<g transform="translate('+(-u)+' '+(-v)+')" opacity="'+Math.min(1,(t-.8)*6)+'">'+Draw.edges(view,target,q)+join(image,j=>{
      const str=Draw.label(view,j,target);
      return '<g transform="translate('+q.pts[j]+')"><circle r="'+q.rx[j]+'" fill="'+col(j)+'" stroke="#243742"/>'+s.d.label(0,0,str,Draw.font(str,q.rx[j]*2-4))+'</g>';
    })+'</g>';
    movie.innerHTML='<svg class="figure" viewBox="'+[-w/2,-h/2,w,h].join(' ')+'">'+body+'</svg>';
  }
  function stop(){cancelAnimationFrame(frame);frame=null;last=null;playButton.textContent='Play'}
  function tick(now){
    const dt=last?now-last:0;last=now;
    range.value=+range.value+direction*Math.round(dt/3.4);draw();
    if(+range.value===(direction===1?1000:0))stop();else frame=requestAnimationFrame(tick);
  }
  function start(){stop();if(+range.value===(direction===1?1000:0))range.value=direction===1?0:1000;playButton.textContent='Pause';frame=requestAnimationFrame(tick)}
  playButton.onclick=()=>frame?stop():start();
  dialog.querySelector('[data-do="reverse"]').onclick=()=>{direction*=-1;start()};
  range.oninput=()=>{stop();draw()};
  dialog.querySelector('[data-do="jump"]').onclick=()=>{
    const dest=mode==='orbit'?source:target;
    dialog.close();setKind(s,dest.kind,dest.H);
    if(mode==='conjugates')s.focus=target.orbits.findIndex(o=>o.includes(image[0])&&o.length===image.length);
    render();
  };
  AnimationExport.bind(dialog.querySelector('.controls'),()=>{
    const original=range.value,playing=!!frame,back=direction<0;
    stop();
    return {name:text[0]+(back?' · Reverse':''),duration:3400,
      frame(t){range.value=1000*(back?1-t:t);draw();return AnimationExport.snapshot(movie.children)},
      restore(){range.value=original;draw();if(playing&&dialog.open)start()}};
  });
  cancelMotion=stop;draw();
  if(mode!=='collapse'&&mode!=='conjugates'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)start();
}
function setKind(s,kind,h){
  Object.assign(s,{kind,H:h||s.H,focus:-1,layout:'auto',pin:null,boxes:false,proof:false,members:false});
}
function matching(s){
  return panels.filter(o=>o===s||(linked&&s.G.key===o.G.key));
}
function showPanel(s){return s.el.querySelector('.graph').scrollIntoView({behavior:'smooth',block:'nearest'})}
function eventState(e){
  const root=e.target.closest('article');
  return panels[root?+root.dataset.panel:active];
}
function chooseH(s,h){
  if(!s.a.cos){s.pin={h:h.id};highlight(s,s.pin);return}
  s.H=h;s.pin=null;s.focus=-1;dialog.close();render();
  if(innerWidth<800)showPanel(s);
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-do],[data-p],[data-h],[data-g],[data-col]');
  if(!el)return;
  if(!panels.length){
    if(el.dataset.do==='family'||el.dataset.do==='byorder'){
      byOrder=el.dataset.do==='byorder';
      for(const button of document.querySelectorAll('.directory button'))button.setAttribute('aria-pressed',button===el);
      $('#groups').innerHTML=catalog();
    }
    return;
  }
  const s=eventState(e),{G,a}=s;
  active=panels.indexOf(s);
  const t=el.dataset;
  if(t.h)return chooseH(s,G.byId[t.h]);
  if(t.g!=null){
    const g=+t.g;
    for(const o of matching(s)){
      o.pin={g};highlight(o,o.pin);play(o,o.a.perms[g],m(o.word(g))+' →',g);
    }
    return;
  }
  if(t.p!=null||t.col!=null){
    const p=+(t.p??t.col);
    s.pin=s.pin?.p===p?null:{p};highlight(s,s.pin);return;
  }
  const [cmd,arg]=t.do.split(':'),n=+arg;
  if(['jump','play','reverse'].includes(cmd))return;
  switch(cmd){
    case 'close':dialog.close();return;
    case 'help':return modal('Explore an action','<p>Choose a group and one of four actions. Hover over a button to see its fixator. Press it to play the permutation. Hover over a point to see its stabilizer, click to pin it, and press Escape to clear.</p><p>Colored arrows are generator steps. A plain colored edge exchanges its endpoints. Click a generator in the legend to hide its edges. Gray lines in a lattice indicate subgroup inclusions.</p><p>In the fixed point table, a check means that the row button fixes the column point. The order table gives the length of its cycle through that point. The margins count checks or ones. A full row belongs to the kernel, and a full column is a global fixed point.</p><p>In Cosets, select any subgroup. Blue vertices are possible images of the base coset under symmetries. Try the playable symmetries below the graph.</p><p>Right actions apply buttons from left to right. Switch sides in the header to use left actions.</p>');
    case 'group':return groupsMenu(s);
    case 'family':case 'byorder':byOrder=cmd==='byorder';return groupsMenu(s);
    case 'pick':panels[active]=create(arg,s.kind);break;
    case 'examples':return modal('Examples',join(examples,([hash,title,desc],i)=>btn('example:'+i,exampleTitle(title)+'<small>'+desc+'</small>','example')));
    case 'example':dialog.close();selectedExample=examples[n][0];history.pushState(null,'','#'+selectedExample+sideSuffix());loadPage();window.scrollTo(0,0);return;
    case 'compare':{
      const copy=create(G.key,s.kind,s.H.id);
      for(const k of Object.keys(copy))if(typeof copy[k]!=='function')copy[k]=Array.isArray(s[k])?s[k].slice():s[k];
      panels.push(copy);break;
    }
    case 'single':panels=panels.slice(0,1);active=0;break;
    case 'link':linked=!linked;break;
    case 'side':return conventions();
    case 'useSide':dialog.close();if(side===arg)return;side=arg;panels=panels.map(o=>Object.assign(create(o.G.key,o.kind,o.H.id),{gens:o.gens,loops:o.loops,types:o.types,orders:o.orders,boxes:o.boxes,ordering:o.ordering,layout:o.layout,pickerClasses:o.pickerClasses}));break;
    case 'kind':setKind(s,arg);break;
    case 'hide':s.hidden=s.hidden.includes(n)?s.hidden.filter(g=>g!==n):[...s.hidden,n];break;
    case 'fit':{
      const box=el.parentElement.nextElementSibling,fit=box.classList.toggle('fit');
      el.textContent=fit?'Zoom in':'Fit lattice';
      if(!fit)centerLattice(box,s,G.byId[el.previousElementSibling.value]||s.H);
      return;
    }
    case 'display':return display(s);
    case 'gens':case 'default':return generators(s,cmd==='default'?create(G.key).gens:s.gens);
    case 'gen':{
      const z=dialog.gens;
      return generators(s,z.includes(n)?z.filter(g=>g!==n):z.length<7?[...z,n]:z);
    }
    case 'apply':s.gens=dialog.gens;s.hidden=[];break;
    case 'focus':s.focus=s.focus===n?-1:n;s.pin=null;break;
    case 'cycle':case 'pickerClasses':case 'types':case 'lattice':case 'boxes':s[cmd]=!s[cmd];s.proof=false;break;
    case 'orders':case 'fixed':s.orders=cmd==='orders';break;
    case 'autos':return autos(s);
    case 'collect':return gather(s);
    case 'gather':return gather(s,n);
    case 'expand':case 'biglat':case 'bigtable':{
      const source=s.el.querySelector(cmd==='expand'?'.graph .canvas':cmd==='biglat'?'.lattice .canvas':'.scroll');
      return modal(m(G.type)+' · '+(cmd==='bigtable'?s.orders?'Order table':'Fixed point table':cmd==='expand'?'Action graph':'Subgroup lattice'),
        cmd==='bigtable'?'<div class="fulltable">'+source.innerHTML+'</div>':'<div class="large">'+source.innerHTML+'</div><div class="row"><label>Zoom <input aria-label="Zoom" type="range" min="1" max="'+(source.classList.contains('pan-lattice')?16:4)+'" step=".1" value="1" data-change="zoom"></label></div>','wide');
    }
    case 'sym':{
      if(showingCover(s)){s.layout='auto';render()}
      const p=a.aut.symmetries[n];
      s.pin={p:a.aut.blue[n]};highlight(s,s.pin);play(s,p,'σ =');
      s.el.querySelector('.sym-result').innerHTML='Order '+Actions.cycles(p)[0].length+' · '+cycleText(s,p);showPanel(s);return;
    }
    case 'map':
      if(arg==='orbit'&&s.pin?.p==null&&s.focus<0)return modal('Choose an orbit',join(a.orbits,o=>btn('orbit:'+o[0],m(s.point(o[0]))+' · '+plural(o.length,'point')+' · stab = '+m(s.name(a.stab[o[0]])),'example')));
      return mapView(s,arg,s.pin?.p??a.orbits[Math.max(0,s.focus)][0]);
    case 'orbit':return mapView(s,'orbit',n);
    case 'conjugate':return modal('Choose a conjugate of '+m(s.name(s.H)),join(s.H.conjugates,(id,i)=>btn('rep:'+i,m(s.name(G.byId[id])),'example',on(id===s.H.id))));
    case 'rep':return mapView(s,'representative',n);
    default:return;
  }
  dialog.close();render();
  if(['boxes','lattice'].includes(cmd)&&s[cmd])s.el.querySelector(cmd==='boxes'?'.shoebox':'.lattice').scrollIntoView({behavior:'smooth',block:'start'});
});
document.addEventListener('change',e=>{
  const key=e.target.dataset.change;if(!key||key==='zoom')return;
  const s=eventState(e);
  if(key==='locate'){
    const h=s.G.byId[e.target.value],box=e.target.parentElement.nextElementSibling;
    if(!h)return highlight(s,s.pin);
    box.classList.remove('fit');
    e.target.nextElementSibling.textContent='Fit lattice';
    centerLattice(box,s,h);
    highlight(s,box.querySelector('[data-h]')?{h:h.id}:{p:s.G.subgroups.indexOf(h)});
    return;
  }
  if(key==='representative')return e.target.value&&chooseH(s,s.G.byId[e.target.value]);
  if(key==='symmetry'){
    if(e.target.value!=='')s.el.querySelector('[data-do="sym:'+e.target.value+'"]').click();
    e.target.value='';return;
  }
  s[key]=key==='focus'?+e.target.value:e.target.type==='checkbox'?e.target.checked:e.target.value;
  if(key==='layout')s.focus=-1;
  s.pin=null;render();
});
dialog.addEventListener('input',e=>{
  if(e.target.dataset.change==='zoom'){
    const svg=dialog.querySelector('svg.figure');svg.style.width=svg.style.height=e.target.value*100+'%';
  }
});
function hover(e,out){
  const node=e.target.closest('[data-p],[data-g],[data-col],[data-h],[data-fact],[data-entry]');
  if(!node||node.contains(e.relatedTarget))return;
  const t=node.dataset,s=eventState(e);
  const mark=t.g!=null?{g:+t.g}:t.col!=null?{p:+t.col,g:+node.parentNode.dataset.row}:t.entry!=null?{p:+node.parentNode.dataset.p,g:+t.entry}:t.p!=null?{p:+t.p}:t.h?{h:t.h}:t.fact==='3'?{fixed:true}:t.fact==='4'?{kernel:true}:null;
  for(const o of t.g!=null?matching(s):[s])highlight(o,out?o.pin:mark);
}
for(const event of ['mouseover','focusin','mouseout','focusout'])document.addEventListener(event,e=>hover(e,event.endsWith('out')));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!dialog.open)for(const s of panels){s.pin=null;highlight(s,null)}
  if(['Enter',' '].includes(e.key)&&e.target.matches('.node')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
});
dialog.addEventListener('close',()=>{cancelMotion();cancelMotion=()=>{}});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
window.addEventListener('hashchange',loadPage);
loadPage();
