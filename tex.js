// Export the complete SVG in diagram coordinates, independently of CSS zoom.
// Keep math as math and curves as Béziers so the picture can be edited in TeX.
const DiagramTeX=(()=>{
  const symbols={'⟨':'\\langle ','⟩':'\\rangle ','×':'\\times ','−':'-','ζ':'\\zeta ','⋊':'\\rtimes ',
    'ℤ':'\\mathbb{Z}','𝔽':'\\mathbb{F}','∘':'\\circ ','≀':'\\wr ',' ':'\\,','​':'','∞':'\\infty ',
    'ι':'\\iota ','π':'\\pi ','α':'\\alpha ','β':'\\beta ','γ':'\\gamma ','ψ':'\\psi ','ρ':'\\rho ','τ':'\\tau ','λ':'\\lambda ','θ':'\\theta ',
    '∩':'\\cap ','∪':'\\cup ','⊕':'\\oplus ','≠':'\\ne ','∈':'\\in ','′':"'",'≤':'\\le ','↪':'\\hookrightarrow ','{':'\\{','}':'\\}','/':'/',
    'σ':'\\sigma ','φ':'\\varphi ','≅':'\\cong ','→':'\\to ','↦':'\\mapsto ','·':'\\cdot '};
  function math(text){
    const convert=str=>Array.from(str,c=>symbols[c]??(/[a-zA-Z0-9(),. +\-=[\]|:]/.test(c)?c:'')).join('')
      .replace(/Heis|AGL|Dic|GL|SL|SD|SA|DQ|Fr|UT/g,t=>'\\mathrm{'+t+'}');
    if(text.closest('.axis'))return '\\sffamily '+convert(text.textContent);
    const body=Array.from(text.childNodes,n=>{
      const value=convert(n.textContent);
      if(n.nodeType===1&&n.hasAttribute('font-size')&&n.hasAttribute('dy')&&value)
        return (parseFloat(n.getAttribute('dy'))<0?'^':'_')+'{'+value+'}';
      return value;
    }).join('');
    return body?'$'+body+'$':'';
  }
  const fmt=v=>String(Math.round(v*1000)/1000);
  function curve(el,pt){
    const data=el.getAttribute('d')||'';
    const tokens=data.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:e[+-]?\d+)?/gi)||[];
    let i=0,cmd='',path='',last;
    const pair=()=>[+tokens[i++],+tokens[i++]];
    const ctrl=(a,b)=>a.map((v,j)=>(v+2*b[j])/3);
    while(i<tokens.length){
      if(/^[a-z]$/i.test(tokens[i]))cmd=tokens[i++];
      if(cmd==='Z'||cmd==='z'){path+=' -- cycle';cmd='';continue}
      if(cmd==='h'||cmd==='v'||cmd==='H'||cmd==='V'){
        const j=cmd.toLowerCase()==='h'?0:1;
        last[j]=(cmd===cmd.toLowerCase()?last[j]:0)+Number(tokens[i++]);
        path+=' -- '+pt(...last);
      }else if(cmd==='M'||cmd==='L'){
        last=pair();path+=(cmd==='M'?' ':' -- ')+pt(...last);cmd='L';
      }else if(cmd==='Q'||cmd==='C'){
        const a=pair(),b=pair(),end=cmd==='Q'?b:pair();
        const [u,v]=cmd==='Q'?[ctrl(last,a),ctrl(end,a)]:[a,b];
        path+=' .. controls '+pt(...u)+' and '+pt(...v)+' .. '+pt(...end);
        last=end;
      }else{
        // Circular rims and exceptional source paths use the browser's
        // arc-length parameterization instead of a second SVG parser.
        const len=el.getTotalLength(),steps=Math.max(8,Math.ceil(len/8));
        return Array.from({length:steps+1},(_,j)=>{
          const q=el.getPointAtLength(j*len/steps);
          return pt(q.x,q.y);
        }).join(' -- ');
      }
    }
    return path;
  }
  // The app draws arrowheads separately, so use the package's untipped strokes.
  const edges={eRed:'rr',eBlue:'bb',eGreen:'gg',ePurple:'pp',eOrange:'oo'};
  const packageColors=new Map(Object.entries({
    '255,0,0':'eRed','0,0,255':'eBlue','60,172,19':'eGreen','210,135,255':'ePurple','255,128,0':'eOrange',
    '237,41,40':'eRed','22,75,224':'eBlue','48,162,20':'eGreen',
    '158,67,205':'ePurple','224,122,3':'eOrange','196,206,207':'eGray',
    '190,207,255':'boxBlue','255,193,190':'boxRed','223,225,227':'lightgray',
    '180,220,250':'vBlue','246,193,174':'vOrange','175,230,206':'vGreen',
    '227,200,246':'vPurple','248,223,135':'vYellow','255,255,255':'white',
    '17,29,35':'black','38,55,60':'black'
  }));
  function packageMath(label){
    return label.replaceAll('\\langle ','\\<').replaceAll('\\rangle','\\>')
      .replace(/\\mathbb\{([FZ])\}/g,'\\$1{}');
  }
  function source(svg,va=false){
    const box=svg.viewBox.baseVal,k=440/Math.max(box.width,box.height);
    const dim=v=>fmt(k*v)+'pt';
    const palette=new Map(),body=[];
    function color(value){
      if(!value||value==='none'||value==='transparent'||/^rgba\(.*?, 0\)$/.test(value))return 'none';
      const channels=value.match(/[\d.]+/g);
      const rgb=channels.slice(0,3).map(n=>Math.round(n*(value.startsWith('color(srgb')?255:1))).join(',');
      if(va&&packageColors.has(rgb))return packageColors.get(rgb);
      if(!palette.has(rgb))palette.set(rgb,'vaColor'+palette.size);
      return palette.get(rgb);
    }
    function visit(el,m,opacity){
      if(el.matches('title,defs,.travel-copy'))return;
      const css=getComputedStyle(el);
      if(css.display==='none'||css.visibility==='hidden')return;
      opacity*=Number(css.opacity);
      const transforms=el.transform?.baseVal;
      for(let j=0;j<(transforms?.numberOfItems||0);j++)m=m.multiply(transforms.getItem(j).matrix);
      if(el.localName==='g'){
        for(const child of el.children)visit(child,m,opacity);
        return;
      }
      const xScale=Math.hypot(m.a,m.b),yScale=Math.hypot(m.c,m.d);
      const val=name=>Number(el.getAttribute(name)||0);
      const pt=(x,y)=>'('+fmt((m.a*x+m.c*y+m.e-box.x)*k)+','+fmt((m.b*x+m.d*y+m.f-box.y)*k)+')';
      const fill=color(css.fill),stroke=color(css.stroke);
      if(el.localName==='text'){
        const size=parseFloat(css.fontSize);
        const width=el.hasAttribute('textLength')?el.getAttribute('textLength'):0;
        const fit=width?Math.min(1,width/Math.max(1,el.getComputedTextLength())):1;
        const options=['anchor=base','inner sep=0pt','text='+fill,'xscale='+fmt(fit*xScale*size*k/10),'yscale='+fmt(yScale*size*k/10)];
        body.push('\\node['+options.join(',')+'] at '+pt(val('x'),val('y'))+' {'+(va?packageMath(math(el)):math(el))+'};');
        return;
      }
      if(stroke==='none'&&fill==='none')return;
      const opts=[va&&edges[stroke]||'draw='+stroke,'fill='+fill];
      if(css.fillOpacity<1&&fill!=='none')opts.push('fill opacity='+css.fillOpacity);
      if(css.strokeOpacity<1&&stroke!=='none')opts.push('draw opacity='+css.strokeOpacity);
      if(opacity<1)opts.push('opacity='+fmt(opacity));
      if(stroke!=='none'){
        opts.push('line width='+dim(parseFloat(css.strokeWidth)*xScale));
        if(css.strokeDasharray!=='none'&&!el.closest('.class-arrows')){
          const dash=css.strokeDasharray.split(/[, ]+/).map(parseFloat);
          opts.push('dash pattern=on '+dim(dash[0])+' off '+dim(dash[1]||dash[0]));
        }
      }
      let shape;
      switch(el.localName){
        case 'polygon':case 'polyline':
          shape=Array.from(el.points,q=>pt(q.x,q.y)).join(' -- ')+(el.localName==='polygon'?' -- cycle':'');break;
        case 'path':shape=curve(el,pt);break;
        case 'line':shape=pt(val('x1'),val('y1'))+' -- '+pt(val('x2'),val('y2'));break;
        case 'rect':
          if(val('rx'))opts.push('rounded corners='+dim(val('rx')));
          shape=pt(val('x'),val('y'))+' rectangle '+pt(val('x')+val('width'),val('y')+val('height'));break;
        case 'ellipse':case 'circle':
          shape=pt(val('cx'),val('cy'))+' ellipse [x radius='+dim((val('rx')||val('r'))*xScale)+',y radius='+dim((val('ry')||val('r'))*yScale)+']';break;
        default:return;
      }
      if(shape)body.push('\\path['+opts.join(',')+'] '+shape+';');
    }
    for(const child of svg.children)visit(child,new DOMMatrix(),1);
    return ['% Visual Algebra',
      va?'% Requires visualalgebra.sty v0.2. Place it alongside this file.':'% Compile this file directly, or copy the tikzpicture into a document with tikz and amssymb.',
      '\\documentclass[tikz,border=4pt]{standalone}',va?'\\usepackage{visualalgebra}':'\\usepackage{amssymb}','\\begin{document}',
      '\\begin{tikzpicture}[x=1pt,y=-1pt,line join=round,line cap=round,font=\\normalsize]',
      ...Array.from(palette,([rgb,id])=>'\\definecolor{'+id+'}{RGB}{'+rgb+'}'),
      ...body,'\\end{tikzpicture}','\\end{document}',''].join('\n');
  }
  function save(file,name){
    const url=URL.createObjectURL(new Blob([file],{type:'application/x-tex'}));
    const link=document.createElement('a');
    link.download=name+'.tex';link.href=url;link.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  return {source,save};
})();

let tikzFormat='generic';
function viewTikZ(svg,name){
  const box=document.createElement('dialog');
  box.id='tikz-view';
  box.setAttribute('aria-labelledby','tikz-title');
  box.innerHTML='<div class="dialog-head row"><h2 id="tikz-title">TikZ code</h2><button class="push choose" aria-label="Close">×</button></div>'+
    '<div class="inside"><label>Format <select aria-label="TikZ format"><option value="generic">Generic TikZ</option><option value="va">visualalgebra.sty</option></select></label><p class="requirements"></p>'+
    '<textarea aria-label="TikZ code" readonly wrap="off" spellcheck="false"></textarea>'+
    '<div class="row"><button class="primary">Copy TikZ</button><button class="outlink">Download standalone .tex</button><a hidden href="'+styURL+'" download="visualalgebra.sty">Download visualalgebra.sty</a><span role="status"></span></div></div>';
  const area=box.querySelector('textarea'),status=box.querySelector('[role=status]');
  const format=box.querySelector('select');
  format.value=tikzFormat;
  let file;
  function updateCode(){
    tikzFormat=format.value;
    const va=tikzFormat==='va';
    file=DiagramTeX.source(svg,va);
    box.querySelector('a[download]').hidden=!va;
    box.querySelector('.requirements').textContent=va?
      'Place visualalgebra.sty beside your document and load it with \\usepackage{visualalgebra}.':
      'Add \\usepackage{tikz,amssymb} to your document preamble.';
    status.textContent='';
    area.value=file.slice(file.indexOf('\\begin{tikzpicture}'),file.lastIndexOf('\\end{document}')).trim();
    area.select();
    area.scrollTop=area.scrollLeft=0;
  }
  format.onchange=updateCode;
  box.querySelector('.choose').onclick=()=>box.close();
  box.onclick=e=>{if(e.target===box)box.close()};
  box.onclose=()=>box.remove();
  box.querySelector('.outlink').onclick=()=>DiagramTeX.save(file,name+(format.value==='va'?'-visualalgebra':''));
  box.querySelector('.primary').onclick=async()=>{
    area.focus();area.select();
    try{
      await navigator.clipboard.writeText(area.value);
      status.textContent='Copied!';
    }catch{
      status.textContent=document.execCommand('copy')?'Copied!':'Code selected. Use your device’s Copy command.';
    }
  };
  (document.fullscreenElement||document.body).append(box);
  box.addEventListener('keydown',e=>e.stopPropagation());
  box.addEventListener('click',e=>e.stopPropagation());
  box.showModal();
  updateCode();
}

const tikzButton='<button type="button" class="view-tikz" aria-haspopup="dialog">View TikZ</button>';
document.addEventListener('click',event=>{
  const trigger=event.target.closest('.view-tikz');
  if(!trigger)return;
  event.stopPropagation();
  const host=trigger.closest('.workspace,.card,.cayley,.fiber-domain,.pane,.figure,article[data-panel],dialog,#left,#middle,#right');
  const svg=host.matches('.workspace')?host.querySelector('.scroll svg.lattice'):host.querySelector('svg.drawing,svg.figure,svg.lattice');
  const name=(svg.getAttribute('aria-label')||'diagram').replace(/[^a-z0-9]+/gi,'-').slice(0,70);
  viewTikZ(svg,name);
},true);
