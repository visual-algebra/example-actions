// Export the complete SVG in diagram coordinates, independently of CSS zoom.
// Keep math as math and curves as Béziers so the picture can be edited in TeX.
const DiagramTeX=(()=>{
  const symbols={'⟨':'\\langle ','⟩':'\\rangle ','×':'\\times ','−':'-','ζ':'\\zeta ','⋊':'\\rtimes ',
    'ℤ':'\\mathbb{Z}','𝔽':'\\mathbb{F}','∘':'\\circ ','≀':'\\wr ',' ':'\\,','​':'','∞':'\\infty ',
    'σ':'\\sigma ','φ':'\\varphi ','≅':'\\cong ','→':'\\to ','↦':'\\mapsto ','·':'\\cdot '};
  function math(text){
    const convert=str=>Array.from(str,c=>symbols[c]??(/[a-zA-Z0-9(),. +\-=[\]|:]/.test(c)?c:'')).join('')
      .replace(/Heis|AGL|Dic|GL|SL|SD|SA|DQ|Fr|UT/g,t=>'\\mathrm{'+t+'}');
    if(text.closest('.axis'))return '\\sffamily '+convert(text.textContent);
    const body=Array.from(text.childNodes,n=>{
      const value=convert(n.textContent);
      if(n.nodeType===1&&n.getAttribute('font-size')==='71%')
        return (parseFloat(n.getAttribute('dy'))<0?'^':'_')+'{'+value+'}';
      return value;
    }).join('');
    return '$'+body+'$';
  }
  const fmt=v=>String(Math.round(v*1000)/1000);
  function curve(el,pt){
    const data=el.getAttribute('d');
    const tokens=data.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:e[+-]?\d+)?/gi)||[];
    let i=0,cmd='',path='',last;
    const pair=()=>[+tokens[i++],+tokens[i++]];
    const ctrl=(a,b)=>a.map((v,j)=>(v+2*b[j])/3);
    while(i<tokens.length){
      if(/^[a-z]$/i.test(tokens[i]))cmd=tokens[i++];
      if(cmd==='Z'||cmd==='z'){path+=' -- cycle';cmd='';continue}
      if(cmd==='M'||cmd==='L'){
        last=pair();path+=(cmd==='M'?'':' -- ')+pt(...last);cmd='L';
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
      if(!value||value==='none'||value==='transparent'||value.endsWith(', 0)'))return 'none';
      const rgb=value.match(/\d+/g).slice(0,3).join(',');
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
        const options=['anchor=base','inner sep=0pt','text='+fill,'xscale='+fmt(xScale*size*k/10),'yscale='+fmt(yScale*size*k/10)];
        body.push('\\node['+options.join(',')+'] at '+pt(val('x'),val('y'))+' {'+(va?packageMath(math(el)):math(el))+'};');
        return;
      }
      if(stroke==='none'&&fill==='none')return;
      const opts=[va&&edges[stroke]||'draw='+stroke,'fill='+fill];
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
    return ['% Visual Algebra | Group action explorer',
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
