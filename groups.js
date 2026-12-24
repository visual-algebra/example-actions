// The subscript counts rotations for D, SD and SA, and elements for Q.
const Catalogue=(()=>{
  const algebra=typeof module==='undefined'?Algebra:require('./algebra.js');
  const entries=[
    ...Array.from({length:32},(_,i)=>{
      const n=i+1;
      const gap=n===30?4:[6,10,12,14,18,20,21,22,24,26,28].includes(n)?2:1;
      return ['C'+n,'C_'+n,n,gap,n===1?'Trivial group':'Cyclic group','Cyclic'];
    }),
    ['C16xC2','C_16 × C_2',32,16,'Direct product','Abelian'],
    ['C8xC4','C_8 × C_4',32,3,'Direct product','Abelian'],
    ['C8xV4','C_8 × C_2^2',32,36,'Direct product','Abelian'],
    ['C4xC4xC2','C_4^2 × C_2',32,21,'Direct product','Abelian'],
    ['C4xC2x3','C_4 × C_2^3',32,45,'Direct product','Abelian'],
    ['C2x5','C_2^5',32,51,'Elementary abelian group','Abelian'],
    ['D16','D_16',32,18,'Dihedral group','Dihedral groups'],
    ['SD16','SD_16',32,19,'Semidihedral group','Other named groups'],
    ['SA16','SA_16',32,17,'Semiabelian group','Other named groups'],
    ['DQ16','DQ_16',32,42,'Generalized diquaternion group','Other named groups'],
    ['Q32','Q_32',32,20,'Generalized quaternion group','Dicyclic groups'],
    ['V4','V_4',4,2,'Klein four-group','Abelian'],
    ['C4xC2','C_4 × C_2',8,2,'Direct product','Abelian'],
    ['C2x3','C_2^3',8,5,'Elementary abelian group','Abelian'],
    ['C3xC3','C_3^2',9,2,'Elementary abelian group','Abelian'],
    ['C6xC2','C_6 × C_2',12,5,'Direct product','Abelian'],
    ['C8xC2','C_8 × C_2',16,5,'Direct product','Abelian'],
    ['C4xC4','C_4^2',16,2,'Direct product','Abelian'],
    ['C4xV4','C_4 × C_2^2',16,10,'Direct product','Abelian'],
    ['C2x4','C_2^4',16,14,'Elementary abelian group','Abelian'],
    ['C6xC3','C_6 × C_3',18,5,'Direct product','Abelian'],
    ['C10xC2','C_10 × C_2',20,5,'Direct product','Abelian'],
    ['C12xC2','C_12 × C_2',24,9,'Direct product','Abelian'],
    ['C6xV4','C_6 × C_2^2',24,15,'Direct product','Abelian'],
    ['C5xC5','C_5^2',25,2,'Elementary abelian group','Abelian'],
    ['C9xC3','C_9 × C_3',27,2,'Direct product','Abelian'],
    ['C3x3','C_3^3',27,5,'Elementary abelian group','Abelian'],
    ['C14xC2','C_14 × C_2',28,4,'Direct product','Abelian'],
    ['D7','D_7',14,1,'Dihedral group','Dihedral groups'],
    ['A4','A_4',12,3,'Alternating group','Other named groups'],
    ['D8','D_8',16,7,'Dihedral group','Dihedral groups'],
    ['D9','D_9',18,1,'Dihedral group','Dihedral groups'],
    ['D10','D_10',20,4,'Dihedral group','Dihedral groups'],
    ['D11','D_11',22,1,'Dihedral group','Dihedral groups'],
    ['D12','D_12',24,6,'Dihedral group','Dihedral groups'],
    ['D13','D_13',26,1,'Dihedral group','Dihedral groups'],
    ['D14','D_14',28,3,'Dihedral group','Dihedral groups'],
    ['D15','D_15',30,3,'Dihedral group','Dihedral groups'],
    ['Dic14','Dic_14',28,1,'Dicyclic group','Dicyclic groups'],
    ['Heis3','Heis(ℤ_3)',27,3,'Heisenberg group','Other named groups'],
    ['D3xC5','D_3 × C_5',30,1,'Direct product','Other direct products'],
    ['D5xC3','D_5 × C_3',30,2,'Direct product','Other direct products'],
    ['C7rtC3','C_7 ⋊ C_3',21,1,'Semidirect product','Other semidirect products'],
    ['C9rtC3','C_9 ⋊ C_3',27,4,'Semidirect product','Other semidirect products'],
    ['C3rtC8','C_3 ⋊ C_8',24,1,'Semidirect product','Other semidirect products'],
    ['C3rtD4','C_3 ⋊ D_4',24,8,'Semidirect product','Other semidirect products'],
    ['Dic6xC2','Dic_6 × C_2',24,7,'Direct product','Other direct products'],
    ['D4xC3','D_4 × C_3',24,10,'Direct product','Other direct products'],
    ['Q8xC3','Q_8 × C_3',24,11,'Direct product','Other direct products'],
    ['D3xC4','D_3 × C_4',24,5,'Direct product','Other direct products'],
    ['D3xV4','D_3 × C_2^2',24,14,'Direct product','Other direct products'],
    ['D3xC3','D_3 × C_3',18,3,'Direct product','Other direct products'],
    ['C3rtD3','C_3 ⋊ D_3',18,4,'Semidirect product','Other semidirect products'],
    ['SD8','SD_8',16,8,'Semidihedral group','Other named groups'],
    ['SA8','SA_8',16,6,'Semiabelian group','Other named groups'],
    ['DQ8','DQ_8',16,13,'Diquaternion group','Other named groups'],
    ['Q16','Q_16',16,9,'Generalized quaternion group','Dicyclic groups'],
    ['C4rtC4','C_4 ⋊ C_4',16,4,'Semidirect product','Other semidirect products'],
    ['D4xC2','D_4 × C_2',16,11,'Direct product','Other direct products'],
    ['Q8xC2','Q_8 × C_2',16,12,'Direct product','Other direct products'],
    ['V4rtC4','C_2^2 ⋊ C_4',16,3,'Semidirect product','Other semidirect products'],
    ['Dic10','Dic_10',20,1,'Dicyclic group','Dicyclic groups'],
    ['AGL15','AGL_1(ℤ_5)',20,3,'Affine general linear group','Other named groups'],
    ['Dic12','Dic_12',24,4,'Dicyclic group','Dicyclic groups'],
    ['S4','S_4',24,12,'Symmetric group','Other named groups'],
    ['S4xC2','S_4 × C_2',48,48,'Full cube symmetry group','Other named groups'],
    ['A4xC2','A_4 × C_2',24,13,'Direct product','Other direct products'],
    ['SL23','SL_2(ℤ_3)',24,3,'Binary tetrahedral group','Other named groups']
  ].map(([key,type,size,gap,title,family])=>({key,type,size,gap,title,family}));
  const range=n=>Array.from({length:n},(_,i)=>i);
  const pow=(v,i)=>i===0?'':i===1?v:v+'^'+i;
  // Build the other normal form by multiplying the factors in reverse
  // order. The exponents for a given element can change in the process.
  function reverseProducts(model,letters,gens,lengths,id='reverse'){
    let words=new Map([[0,'']]);
    for(let i=0;i<gens.length;i++){
      const next=new Map();
      for(const [x,suffix] of words){
        let value=x;
        for(let j=0;j<lengths[i];j++){
          next.set(value,pow(letters[i],j)+suffix);
          value=model.mul(gens[i],value);
        }
      }
      words=next;
    }
    if(words.size!==lengths.reduce((a,b)=>a*b,1))throw Error('Nonunique normal forms for '+letters);
    const original=model.word;
    if(id==='reverse')model.productLetters=letters;
    model.notation[id]=[...letters].reverse().join(', ')+' · Generator words';
    model.word=(x,t)=>t===id?words.get(x)||'1':original(x,t);
    return model;
  }
  const root=(n,k)=>{
    k=(k+n)%n;
    if(!k)return '1';
    if(2*k===n)return '−1';
    if(4*k===n)return 'i';
    if(4*k===3*n)return '−i';
    return pow('ζ',k);
  };
  const diag=(a,b,c)=>[a,'0','0','0',b,'0','0','0',c];
  const unit=['1','i','−1','−i','j','k','−j','−k'];
  const sign=x=>x<0?'−1':'1';
  const tuple=(i,j)=>'('+i+','+j+')';
  function cyclic(n){
    const gcd=(a,b)=>b?gcd(b,a%b):a;
    const phi=range(n).filter(x=>gcd(x,n)===1).length;
    const aut=({32:'C_8 × C_2',8:'V_4',12:'V_4',15:'C_4 × C_2',16:'C_4 × C_2',20:'C_4 × C_2',24:'C_2^3',28:'C_6 × C_2',30:'C_4 × C_2'})[n]||'C_'+phi;
    const alternate=n===1?[]:n<5?[n-1]:[2,3];
    return {gens:[1%n],alternate,notation:{power:'Powers',add:'Residues',root:'Roots of unity'},
      word:(x,t)=>t==='add'?String(x):t==='root'?root(n,x):pow('r',x)||'1',
      mul:(x,y)=>(x+y)%n,matrix:x=>[root(n,x),'0','0',root(n,-x)],
      matrixNames:['R'],root:n,alias:'ℤ_'+n,aut,
      presentation:n===1?'⟨1⟩':`⟨ r | r^${n} = 1 ⟩`,geometry:'circle',
      tip:n===1?'The identity is the whole group and the only subgroup.':phi===n-1?'Every nonidentity element generates this group of prime order. Try changing the generator and follow the arrows.':n===6?'Choose the generators r² and r³. Neither generates the group alone. Together they connect all six vertices.':n%2?'Select a proper subgroup and follow its elements around the circle.':'Select the index-two subgroup and follow every second arrow around the circle.'};
  }
  function cube(){
    return {gens:[1,2,4],alternate:[3,5,7],notation:{letters:'Products',binary:'Binary triples'},
      word:(x,t)=>t==='binary'?x.toString(2).padStart(3,'0').split('').reverse().join(''):
        ['1','a','b','ab','c','ac','bc','abc'][x],mul:(x,y)=>x^y,
      matrix:x=>diag(...[1,2,4].map(i=>x&i?'−1':'1')),matrixNames:['A','B','C'],
      alias:'ℤ_2^3',aut:'GL_3(𝔽_2)',presentation:'⟨a,b,c | a^2 = b^2 = c^2 = 1, ab = ba, ac = ca, bc = cb⟩',
      geometry:'cube',tip:'Each generator toggles one coordinate. Switch to binary triples and select a Klein four-subgroup to see a plane in the three-dimensional vector space.'};
  }
  function abelianPair(key){
    const n=key==='C5xC5'?5:key==='C9xC3'?9:3,m=n===5?5:3;
    return {gens:[1,n],alternate:[n+1,n+2],geometry:n===9?'metacyclic':'grid',kernel:n,root:n,
      notation:{ab:'Products',coords:'Coordinates'},
      word:(x,t)=>t==='coords'?tuple(x%n,x/n|0):pow('a',x%n)+pow('b',x/n|0)||'1',
      mul:(x,y)=>(x%n+y%n)%n+n*(((x/n|0)+(y/n|0))%m),
      matrix:x=>[root(n,x%n),'0','0',root(n,(x/n|0)*n/m)],matrixNames:['A','B'],
      alias:n===m?'ℤ_'+n+'^2':'ℤ_9 × ℤ_3',aut:n===m?'GL_2(𝔽_'+n+')':'C_2 × (Heis(ℤ_3) ⋊ C_2)',
      presentation:`⟨a,b | a^${n} = b^${m} = 1, ab = ba⟩`,
      tip:n===m?`Choose coordinates. Each of the ${n+1} order-${n} subgroups is a line through the origin. Pick two elements on different lines to generate the plane.`:
        'Select the subgroup generated by a³. The three cyclic subgroups of order nine intersect there.'};
  }
  // The same triples give the two exponent-three groups of order 27.
  // In the Heisenberg case a = I+E₂₃, b = I+E₁₂, c = I+E₁₃ and ba = abc.
  function triples(heis){
    const coords=x=>[x%3,(x/3|0)%3,x/9|0];
    const mul=(x,y)=>{
      const [i,j,k]=coords(x),[u,v,w]=coords(y);
      return (i+u)%3+3*((j+v)%3)+9*((k+w+(heis?j*u:0))%3);
    };
    const matrix=(x,signed)=>{
      const [i,j,k]=coords(x);
      return heis?[1,j,k,0,1,i,0,0,1].map(t=>signed&&t===2?'−1':String(t)):diag(...coords(x).map(v=>root(3,v)));
    };
    return {gens:heis?[1,3]:[1,3,9],alternate:heis?[4,3]:[4,12,10],geometry:'triples',preferred:heis?[[4,9],[5,9]]:[],
      notation:{letters:'Products',...(heis?{entries:'Matrix entries'}:{coords:'Coordinates'})},
      word:(x,t)=>{
        const [i,j,k]=coords(x);
        return t==='coords'?`(${i},${j},${k})`:t==='entries'?`H(${j},${k},${i})`:pow('a',i)+pow('b',j)+pow('c',k)||'1';
      },mul,matrix,matrixNames:['A','B','C'],root:heis?undefined:3,modulus:heis?3:undefined,
      alias:heis?'C_3^2 ⋊ C_3 · UT_3(ℤ_3) · M(3)':'ℤ_3^3',
      aut:heis?'AGL_2(𝔽_3)':'GL_3(𝔽_3)',outer:heis?'GL_2(𝔽_3)':undefined,
      presentation:`⟨a,b,c | a^3 = b^3 = c^3 = 1, ba = ${heis?'abc':'ab'}, c central⟩`,
      tip:heis?'Compare ab and ba. Their difference is the central element c. Collapse ⟨c⟩ to see the nine-element plane.':
        'Each of the thirteen subgroups of order nine is a plane. Select a plane to see its four lines.'};
  }
  function klein(){
    return {gens:[1,2],alternate:[3,2],geometry:'rings',notation:{letters:'Rectangle symmetries',coords:'Coordinates',rs:'Products in r, s'},
      word:(x,t)=>t==='coords'?tuple(x%2,x>>1):t==='rs'?['1','r','s','rs'][x]:['e','h','v','hv'][x],
      mul:(x,y)=>x^y,matrix:x=>[sign(x&2?-1:1),'0','0',sign(x&1?-1:1)],matrixNames:['H','V'],
      alias:'C_2^2 · ℤ_2^2 · Rectangle symmetries',aut:'S_3',
      presentation:'V_4 ≅ C_2^2 ≅ ℤ_2^2',tip:'The horizontal and vertical reflections h and v commute. Their product is a half-turn.'};
  }
  // A cyclic kernel acted on by a cyclic complement. Store aⁱ bʲ as i + n j.
  function metacyclic(key){
    const [n,m,k,a,b,aut,outer,alias]={
      C7rtC3:[7,3,2,'a','b','AGL_1(ℤ_7)','C_2','Frobenius group of order 21'],
      C9rtC3:[9,3,4,'r','s','He_3 ⋊ C_2','S_3','Modular group of order 27'],
      C3rtC8:[3,8,2,'a','b','V_4 × S_3','V_4','C_3 ⋊ C_8 by inversion']
    }[key];
    const mul=(x,y)=>(x%n+k**(x/n|0)*(y%n))%n+n*(((x/n|0)+(y/n|0))%m);
    const word=(x,t)=>{
      const i=x%n,j=x/n|0;
      return (t==='reverse'?pow(b,j)+pow(a,(i*k**(m-j))%n):pow(a,i)+pow(b,j))||'1';
    };
    // Induce a faithful character of the kernel. For C₈ multiply the swap
    // matrix by ζ₈ so its square has order four.
    const matrix=x=>{
      const i=x%n,j=x/n|0;
      if(key==='C9rtC3')return [String(k**j%n),String(i),'0','1'];
      if(m===8){
        const u=root(24,3*j+8*i),v=root(24,3*j-8*i);
        return j%2?['0',u,v,'0']:[u,'0','0',v];
      }
      return range(9).map(p=>(p%3)===(Math.floor(p/3)+j)%3?root(n,i*k**Math.floor(p/3)):'0');
    };
    return {gens:[1,n],alternate:[1,(m-1)*n],geometry:'metacyclic',kernel:n,productLetters:a+b,notation:{products:a+' on the left',reverse:b+' on the left'},
      mul,word,matrix,matrixNames:[a.toUpperCase(),b.toUpperCase()],modulus:key==='C9rtC3'?9:undefined,root:m===8?24:n,alias,aut,outer,
      presentation:`⟨${a},${b} | ${pow(a,n)} = ${pow(b,m)} = 1, ${a}${b} = ${b}${pow(a,k**(m-1)%n)}⟩`,
      tip:`Compare a red arrow from the identity with one from {${b}}. Use the relation {${b}${a} = ${a}^${k}${b}} to explain the different steps.`};
  }
  function threeBySquare(){
    // r inverts a and f fixes it. The kernel of the action of D₄ is ⟨r²,f⟩.
    const square=algebra.dihedral(4);
    const mul=(x,y)=>(x%3+((x/3|0)%2?2:1)*(y%3))%3+3*square.mul(x/3|0,y/3|0);
    const matrix=x=>{
      const t=x/3|0,u=root(12,4*(x%3)),v=root(12,-4*(x%3)),[p,q,r,s]=square.matrix(t);
      const [a,b,c,d]=t%2?['0',u,v,'0']:[u,'0','0',v];
      return [a,b,'0','0',c,d,'0','0','0','0',p,q,'0','0',r,s];
    };
    return {gens:[1,3,12],alternate:[3,13],geometry:'squareAction',notation:{letters:'Generator words'},
      mul,word:x=>pow('a',x%3)+pow('r',(x/3|0)%4)+(x>=12?'f':'')||'1',matrix,root:12,matrixNames:['A','R','F'],
      aut:'V_4 × S_3',outer:'C_2',alias:'(C_6 × C_2) ⋊ C_2',
      presentation:'⟨a,r,f | a^3 = r^4 = f^2 = 1, frf = r^3, ra = a^2r, fa = af⟩',
      tip:'Compare the r and f edges. Conjugation by r inverts a, while conjugation by f fixes a.'};
  }
  function sixByKlein(){
    const coords=x=>[x%6,(x/6|0)%2,x/12|0];
    return {gens:[1,6,12],alternate:[7,6,18],geometry:'hexPrism',notation:{letters:'Products',coords:'Coordinates'},
      word:(x,t)=>t==='coords'?'('+coords(x).join(',')+')':coords(x).map((j,i)=>pow('abc'[i],j)).join('')||'1',
      mul:(x,y)=>(x+y)%6+6*((x/6|0)^(y/6|0)),matrix:x=>diag(...coords(x).map((j,i)=>root(i?2:6,j))),
      matrixNames:['A','B','C'],root:6,alias:'C_3 × C_2^3',aut:'C_2 × GL_3(𝔽_2)',
      presentation:'⟨a,b,c | a^6 = b^2 = c^2 = 1, ab = ba, ac = ca, bc = cb⟩',
      tip:'Split the cyclic group of order six into factors of orders two and three. The three involutions generate a cube.'};
  }
  function directProduct(key){
    const modulus=key==='D3xC5'||key==='D5xC3'?15:12;
    const [n,dic,m,alias,aut,outer]={
      D3xC5:[3,false,5,'S_3 × C_5','S_3 × C_4','C_4'],
      D5xC3:[5,false,3,'C_3 × D_5','Fr_20 × C_2','V_4'],
      Dic6xC2:[6,true,2,'C_2 × Dic_6','S_3 × D_4','D_4'],
      D4xC3:[4,false,3,'C_3 × D_4','C_2 × D_4','V_4'],
      Q8xC3:[4,true,3,'C_3 × Q_8','C_2 × S_4','D_6'],
      D3xC4:[3,false,4,'S_3 × C_4','V_4 × S_3','V_4'],
      D3xV4:[3,false,2,'S_3 × V_4','S_3 × S_4','S_4']
    }[key];
    const base=dic?algebra.dicyclic(n):algebra.dihedral(n),v=key==='D3xV4',l=base.size,b=dic?'s':'f';
    const gens=v?[1,n,l,2*l]:[1,n,l];
    const mul=(x,y)=>base.mul(x%l,y%l)+l*(v?(x/l|0)^(y/l|0):((x/l|0)+(y/l|0))%m);
    const word=(x,t)=>{
      const z=x/l|0,w=t==='quat'?unit[x%8]:pow('r',x%n)+(x%l>=n?b:'');
      const suffix=pow('c',z%m)+(v&&z>=2?'d':'');
      if(t==='pairs')return '('+(w||'1')+','+z%m+(v?','+(z>>1):'')+')';
      return suffix&&w==='−1'?'−'+suffix:((w==='1'?'':w)+suffix)||'1';
    };
    const matrix=x=>{
      const i=x%n,j=x/l|0,u=root(modulus,i*modulus/n),w=root(modulus,(dic&&x%l>=n?6:0)-i*modulus/n);
      const [p,q,r,s]=x%l>=n?['0',u,w,'0']:[u,'0','0',w];
      const c=root(modulus,(j%m)*modulus/m);
      return v?[p,q,'0','0',r,s,'0','0','0','0',c,'0','0','0','0',root(2,j>>1)]:[p,q,'0',r,s,'0','0','0',c];
    };
    const rel=dic?'s^2 = r^'+(n/2)+', rsr = s':'f^2 = 1, frf = r^'+(n-1);
    const coprime=modulus===15;
    return {gens:coprime?[l+1,n]:gens,alternate:coprime?gens:[l+1,n,...gens.slice(2)],mul,matrix,word,root:modulus,
      matrixNames:coprime?['RC','F']:['R',b.toUpperCase(),'C','D'],
      notation:{letters:'Products',...(key==='Q8xC3'?{quat:'Quaternions and c'}:{}),pairs:v?'Ordered triples':'Ordered pairs'},
      geometry:'direct',baseSize:l,alias,aut,outer,
      presentation:`⟨r,${b},c${v?',d':''} | r^${n} = c^${m} = ${v?'d^2 = ':''}1, ${rel}, c${v?',d':''} central⟩`,
      tip:coprime?'The element rc has order fifteen. Switch to three generators and remove c to see copies of the dihedral factor.':`Remove the ${v?'c and d generators':'generator c'} to see ${v?4:m} copies of the first factor. Compare this with the quotient by the second factor.`};
  }
  function twoPowerProduct({key,type}){
    const factors=({C8xC4:[8,4],C8xV4:[8,2,2],C4xC4xC2:[4,4,2],
      C4xC2x3:[4,2,2,2],C2x5:[2,2,2,2,2]})[key];
    const d=factors.length, letters='abcde'.slice(0,d).split('');
    const gens=factors.map((_,i)=>factors.slice(0,i).reduce((a,b)=>a*b,1));
    const digits=range(32).map(x=>gens.map((g,i)=>Math.floor(x/g)%factors[i]));
    const mul=(x,y)=>gens.reduce((s,g,i)=>s+g*((digits[x][i]+digits[y][i])%factors[i]),0);
    const binary=d===5,alias=type.replaceAll('C_','ℤ_');
    return {gens,factors,alternate:gens.map((x,i)=>mul(x,gens[i+1]||0)),
      geometry:'product32',mul,alias,aut:binary?'GL_5(𝔽_2)':key==='C8xC4'?'C_2^4 ⋊ D_4':undefined,
      notation:{letters:'Products',[binary?'binary':'coords']:binary?'Binary coordinates':'Coordinates'},
      word:(x,t)=>t==='coords'?'('+digits[x].join()+')':t==='binary'?digits[x].join(''):
        letters.map((v,i)=>pow(v,digits[x][i])).join('')||'1',
      matrixNames:letters.map(v=>v.toUpperCase()),root:factors[0],
      matrix:x=>range(d*d).map(j=>j%(d+1)?'0':root(factors[j%d],digits[x][j%d])),
      presentation:'⟨'+letters.join()+' | '+letters.map((v,i)=>pow(v,factors[i])).join(' = ')+' = 1, [x,y] = 1 (x,y ∈ {'+letters.join()+'})⟩',
      tip:binary?'Each edge changes one bit. The 31 nonzero vectors generate 31 lines. Select a plane to see its three lines.':
        'Switch to coordinates and follow a single edge color. Each generator advances one coordinate by one.'};
  }
  // Chapter 2: R₈, S and F. Carry S² = R₈⁴ when collecting the word,
  // including the sign from FS = R₈⁴ SF.
  function diquaternion(){
    const mul=(x,y)=>{
      const j=x>>3&1,k=x>>4,m=y>>3&1;
      return ((x+(j===k?y:-y)+4*m*(j+k))&7)|((x^y)&24);
    };
    return {gens:[1,8,16],alternate:[23,16,24],geometry:'diquaternion',mul,
      notation:{words:'r, s, f',quat:'Quaternions and f'},
      word:(x,t)=>{
        const i=x%8,s=x&8,f=x&16;
        if(t==='quat')return (i>=4?'−':'')+((['','ζ','i','ζ^3'][i%4]+(s?'j':'')+(f?'f':''))||'1');
        return pow('r',i)+(s?'s':'')+(f?'f':'')||'1';
      },
      matrixNames:['R_8','S','F'],root:8,matrix:x=>{
        const a=root(8,x%8),b=root(8,(x&8?4:0)-x%8);
        return (x>>3&1)===(x>>4)?[a,'0','0',b]:['0',a,b,'0'];
      },
      aut:'C_2 × (C_8 ⋊ C_2^2)',outer:'C_2^3',alias:'C_4 ∘ D_8',presentation:'⟨r,s,f | r^8 = f^2 = 1, r^4 = s^2, rsr = s, frf = r^7, fsf = s^3⟩',
      tip:'Select ⟨r,s⟩ to see Q₁₆. Try the three involutions Y₈ = r⁷f, X = f and Z = sf to trace the two rings from Chapter 2.'};
  }
  function split(key){
    const polygon={D16:'Hexadecagon',D7:'Heptagon',D8:'Octagon',D9:'Nonagon',D10:'Decagon',D11:'Hendecagon',D12:'Dodecagon',D13:'Tridecagon',D14:'Tetradecagon',D15:'Pentadecagon'}[key];
    const q=['Q16','Q32','Dic10','Dic12','Dic14'].includes(key), d=!!polygon;
    const direct=['C16xC2','C4xC2','C6xC2','C8xC2','C10xC2','C12xC2','C14xC2','C4xC4'].includes(key), four=key==='C4rtC4'||key==='C4xC4';
    const n=({Q32:16,SA16:16,SD16:16,C16xC2:16,Dic14:14,C14xC2:14,C12xC2:12,C4xC2:4,C6xC2:6,C10xC2:10,Dic10:10,Dic12:12})[key]||(d?+key.slice(1):four?4:8), m=four?4:2;
    const action=direct?1:key.startsWith('SD')?n/2-1:key.startsWith('SA')?n/2+1:n-1;
    const a=four?'a':'r',b=four?'b':d?'f':'s';
    const notation={[four?'ab':d?'rf':'rs']:a+' on the left',reverse:b+' on the left'};
    if(d)Object.assign(notation,{rs:'r on the left · s = f',sr:'s on the left · s = f',st:'Two reflections',perm:'Permutations'});
    if(direct)notation.coords='Coordinates';
    if(q)notation.quat='Quaternions';
    if(key==='Dic10')notation.ab='Semidirect product · a, b';
    const mul=(x,y)=>(x%n+((x/n|0)%2?action:1)*(y%n)+(q&&x>=n&&y>=n?n/2:0))%n+n*((Math.floor(x/n)+Math.floor(y/n))%m);
    const word=(x,t)=>{
      const i=x%n,j=Math.floor(x/n);
      if(t==='coords')return tuple(i,j);
      if(t==='ab'&&key==='Dic10')return pow('a',3*i%5)+pow('b',(2*i+j)%4)||'1';
      if(t==='quat'){
        if(n>8)return (i>=n/2?'−':'')+((pow('ζ',i%(n/2))+(j?'j':''))||'1');
        const z=['','ζ','i','ζ^3'][i%4];
        return (i>=4?'−':'')+((z+(j?'j':''))||'1');
      }
      if(t==='reverse'||t==='sr')return pow(t==='sr'?'s':b,j)+pow(a,(i*(j%2?action:1))%n)||'1';
      return pow(a,i)+pow(t==='rs'?'s':b,j)||'1';
    };
    const matrix=x=>{
      const i=x%n,j=Math.floor(x/n),r=root(n,i),s=root(n,action*i+(q&&j?n/2:0));
      if(direct&&four)return [r,'0','0',root(4,j)];
      if(four)return j%2?['0',r,'0',s,'0','0','0','0',root(4,j)]:diag(r,s,root(4,j));
      return j?[ '0',r,s,'0']:[r,'0','0',s];
    };
    const relation=four?(direct?'ab = ba':'ab = ba^3'):direct?'rs = sr':q?pow('r',n/2)+' = s^2, rsr = s':b+'r'+b+' = '+pow('r',action);
    const presentation='⟨'+a+','+b+' | '+pow(a,n)+' = '+(q?'':pow(b,m)+' = ')+'1, '+relation+'⟩';
    const alias={D16:'Hexadecagon symmetries',C16xC2:'ℤ_16 × ℤ_2',SA16:'Modular group of order 32',SD16:'Quasidihedral group',Q32:'Dic_16',D13:'Tridecagon symmetries',D14:'C_2 × D_7',D15:'Pentadecagon symmetries',Dic14:'C_7 ⋊ C_4',C14xC2:'ℤ_14 × ℤ_2',D11:'Hendecagon symmetries',D12:'Dodecagon symmetries',C12xC2:'ℤ_12 × ℤ_2',D7:'Heptagon symmetries',D9:'Nonagon symmetries',D10:'Decagon symmetries',Dic12:'C_3 ⋊ Q_8',C10xC2:'ℤ_10 × ℤ_2',C6xC2:'ℤ_6 × ℤ_2',Dic10:'C_5 ⋊ C_4',C8xC2:'ℤ_8 × ℤ_2',C4xC4:'ℤ_4^2',D8:'Octagon symmetries',SD8:'Quasidihedral group',SA8:'Modular group of order 16',Q16:'Dic_8',C4xC2:'ℤ_4 × ℤ_2',C4rtC4:'Nontrivial action by inversion'}[key];
    const tip=key==='Q32'?'The sixteen elements outside ⟨r⟩ have square r⁸. Collapse the center to see D₈.':key==='Dic12'?'The six cyclic subgroups generated by elements outside the rotation subgroup share its central involution. Quotient by the center to see the hexagon group.':
      key==='C10xC2'?'The three cyclic subgroups of order ten share the same subgroup of order five. Look for its five elements in the cycle graph.':
      key==='Dic10'?'The five cyclic subgroups of order four share the same involution. Quotient by that involution to see the pentagon group.':
      key==='C6xC2'?'Each of the three cyclic subgroups of order six contains the same subgroup of order three. Find it on the cycle graph.':direct&&four?'Compare the six cyclic subgroups of order four. Each order-two subgroup lies in two of them.':four?'The relation ab = ba³ reverses the red arrows in successive rows. Compare the quotients by ⟨b²⟩, ⟨a²b²⟩ and ⟨a²⟩ as in Section 4.3.2.':
      q?'Follow two blue arrows to the antipodal element. The quotient by the center is the square group.':
      'Start at the identity. Compare the next red step on the outer and inner circles. The second generator changes the step on the inner circle to '+action+' modulo '+n+'.';
    const polygonView=d?{
      shape:polygon,cycles:x=>{
        const seen=new Set(),parts=[];
        for(let i=0;i<n;i++){
          const c=[];
          for(let j=i;!seen.has(j);j=(x<n?j+x:(n%2?0:n/2)-j-x+3*n)%n){seen.add(j);c.push(j+1)}
          if(c.length>1)parts.push('('+c.join(n>=10?' ':'')+')');
        }
        return parts.join('')||'1';
      }
    }:{};
    return {gens:[1,n],alternate:d?[n,2*n-1]:key==='Dic10'?[2,10]:[1,n+1],productLetters:a+b,notation,word,mul,matrix,alias,tip,presentation,
      matrixNames:[a.toUpperCase(),b.toUpperCase()],root:n,geometry:four?'grid':'rings',...polygonView,
      aut:({SD16:'D_8 ⋊ C_4',SA16:'C_2 × DQ_8',C16xC2:'C_2 × DQ_8',D16:'C_16 ⋊ (C_4 × C_2)',Q32:'C_16 ⋊ (C_4 × C_2)',D13:'AGL_1(ℤ_13)',D14:'C_2 × Fr_42',Dic14:'C_2 × Fr_42',D15:'S_3 × Fr_20',C14xC2:'C_6 × S_3',D11:'AGL_1(ℤ_11)',D12:'S_3 × D_4',C12xC2:'C_2 × D_4',D7:'AGL_1(ℤ_7)',D9:'C_9 ⋊ C_6',D10:'C_2 × Fr_20',C10xC2:'C_4 × S_3',Dic12:'S_3 × D_4',Dic10:'C_2 × Fr_20',C6xC2:'C_2 × S_3',C4xC2:'D_4',C8xC2:'C_2 × D_4',C4xC4:'GL_2(ℤ_4)'})[key],outer:n===16&&!direct?({D16:'C_4 × C_2',Q32:'C_4 × C_2',SD16:'C_4',SA16:'C_2^3'})[key]:key==='D15'?'C_4':['D13','D14','Dic14'].includes(key)?'C_6':key==='D11'?'C_5':d&&n%2?'C_3':q||d?'V_4':undefined};
  }
  // Three actions of an involution on the two coordinates of 𝔽₃².
  function planeExtension(key){
    const abelian=key==='C6xC3',invertBoth=key==='C3rtD3';
    const sx=abelian?1:-1,sy=invertBoth?-1:1;
    const parts=x=>[x%3,(x/3|0)%3,x/9|0];
    const mul=(x,y)=>{
      const [a,b,t]=parts(x),[c,d,u]=parts(y);
      return (a+(t?sx:1)*c+3)%3+3*((b+(t?sy:1)*d+3)%3)+9*(t^u);
    };
    const block=(i,t)=>t?['0',root(3,i),root(3,-i),'0']:[root(3,i),'0','0',root(3,-i)];
    const matrix=x=>{
      const [a,b,t]=parts(x);
      if(abelian)return [root(6,4*a+3*t),'0','0',root(6,2*b)];
      const [p,q,r,s]=block(a,t);
      if(!invertBoth)return [p,q,'0',r,s,'0','0','0',root(3,b)];
      const [v,w,y,z]=block(b,t);
      return [p,q,'0','0',r,s,'0','0','0','0',v,w,'0','0',y,z];
    };
    const word=(x,t)=>{
      const [a,b,u]=parts(x),i=(4*a+3*u)%6;
      if(t==='coords')return tuple(i,b);
      if(t==='ab')return pow('a',i)+pow('b',b)||'1';
      return pow('r',a)+pow('c',b)+(u?'f':'')||'1';
    };
    return {word,mul,matrix,root:abelian?6:3,geometry:'plane',
      gens:abelian?[10,3]:[1,3,9],alternate:abelian?[1,3,9]:[4,3,9],
      notation:abelian?{ab:'Products',coords:'Coordinates',plane:'Two triples and a flip'}:{plane:'Generator words'},
      matrixNames:abelian?['A','B']:['R','C','F'],
      alias:abelian?'ℤ_6 × ℤ_3':invertBoth?'C_3^2 ⋊ C_2':'S_3 × C_3',
      aut:abelian?'GL_2(𝔽_3)':invertBoth?'AGL_2(𝔽_3)':'S_3 × C_2',outer:invertBoth?'S_4':'C_2',
      presentation:abelian?'⟨a,b | a^6 = b^3 = 1, ab = ba⟩':
        '⟨r,c,f | r^3 = c^3 = f^2 = 1, rc = cr, frf = r^2, fcf = '+(invertBoth?'c^2':'c')+'⟩',
      tip:abelian?'Compare the four cyclic subgroups of order six. All contain the same element of order two.':
        'Compare multiplication by r and c on the two layers. The flip reverses '+(invertBoth?'both generators.':'r and leaves c fixed.')};
  }
  // V₄ acted on by a rotation a and an involution t. For the direct
  // product t is central. For S₄ it exchanges two axes and inverts a.
  function cubeGroup(key){
    const symmetric=key==='S4',base=alternating();
    const twist=x=>[0,1,3,2][x%4]+4*((3-(x>>2))%3);
    const mul=(x,y)=>base.mul(x%12,symmetric&&x>=12?twist(y%12):y%12)+12*((x/12|0)^(y/12|0));
    const matrix=x=>{
      const entries=base.matrix(x%12);
      if(x<12)return entries;
      return entries.map((_,i)=>{
        const j=symmetric?3*(i/3|0)+[0,2,1][i%3]:i;
        return String(-Number(entries[j].replace('−','-'))).replace('-','−');
      });
    };
    // Act on the four body diagonals by row vectors, left to right.
    const perms=range(24).map(x=>{
      const m=matrix(x).map(v=>Number(v.replace('−','-')));
      const rays=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];
      const p=rays.map(v=>{
        const w=range(3).map(j=>v.reduce((sum,t,i)=>sum+t*m[3*i+j],0));
        return rays.findIndex(r=>r.every((a,i)=>a===w[i])||r.every((a,i)=>a===-w[i]));
      });
      const seen=new Set(),cycles=[];
      for(let i=0;i<4;i++){
        const c=[];
        for(let j=i;!seen.has(j);j=p[j]){seen.add(j);c.push(j+1)}
        if(c.length>1)cycles.push('('+c.join('')+')');
      }
      return cycles.join('')+(!symmetric&&x>=12?'c':'')||'1';
    });
    const word=(x,t)=>t==='perm'?perms[x]:x===13?'b':
      (['','x','y','z'][x%4]+pow('a',(x%12)>>2)+(x>=12?'c':'')||'1');
    return {word,mul,matrix,gens:[4,13],alternate:symmetric?[8,13]:[4,1,12],matrixNames:['A','B'],
      notation:symmetric?{perm:'Permutations',words:'Products'}:{words:'Products',perm:'Permutations and c'},
      geometry:'truncated',aut:'S_4',outer:symmetric?'C_1':'C_2',
      alias:symmetric?'Cube rotations · V_4 ⋊ S_3':'Tetrahedron rotations × C₂',
      presentation:symmetric?'⟨a,b | a^3 = b^2 = (ab)^4 = 1⟩':'⟨a,x,c | a^3 = x^2 = (ax)^3 = c^2 = 1, ac = ca, xc = cx⟩, b = xc',
      tip:'Follow a red arrow and then a blue edge repeatedly. Compare how many repetitions it takes to return to your starting point on the two flattened cubes.'};
  }
  function fullCube(){
    // The first 24 matrices are the existing cube rotations. Multiplying
    // by central inversion c = -I gives all orientation-reversing symmetries.
    const rotations=cubeGroup('S4');
    const mul=(x,y)=>rotations.mul(x%24,y%24)+24*((x>=24)^(y>=24));
    const matrix=x=>rotations.matrix(x%24).map(v=>x<24||v==='0'?v:v==='1'?'−1':'1');
    const word=(x,t)=>{
      if(t==='axes'){
        const m=matrix(x);
        return '('+range(3).map(j=>{
          const i=range(3).find(i=>m[3*i+j]!=='0');
          return (m[3*i+j]==='1'?'':'−')+'xyz'[i];
        }).join(',')+')';
      }
      if(t!=='perm'&&[25,40,36].includes(x))return {25:'s',40:'t',36:'u'}[x];
      const rotation=rotations.word(x%24,t).replace('c','d');
      return x<24?rotation:x===24?'c':rotation+'c';
    };
    return {mul,matrix,word,gens:[25,40,36],alternate:[4,13,24],geometry:'octahedral',
      notation:{words:'Products',perm:'Body diagonals and inversion',axes:'Signed coordinates'},
      preferred:[[25,40],[40,36]],matrixNames:['S','T','U'],alias:'O_h · Full octahedral group · m3̅m',
      aut:'S_4 × C_2',outer:'C_2',
      presentation:'⟨s,t,u | s^2 = t^2 = u^2 = (st)^4 = (tu)^3 = (su)^2 = 1⟩',
      tip:'The three mirrors negate the first coordinate, swap the first two coordinates and swap the last two. Central inversion c pairs each cube rotation with an orientation-reversing symmetry.'};
  }
  function affine(){
    // Section 2's matrices act by r(x)=x+1 and s(x)=2x+1.
    // The element i+5j represents r^i s^j, with s^j(x)=2^j(x+1)−1.
    const matrix=x=>{
      const a=(1<<(x/5|0))%5;
      return [String(a),String((x%5+a-1)%5),'0','1'];
    };
    return {gens:[1,5],alternate:[1,9],geometry:'affine',
      notation:{rs:'Generators · r, s',ab:'Chapter 2 · a, b',maps:'Affine maps'},
      word:(x,t)=>{
        if(t==='maps'){
          const [a,b]=matrix(x);
          return (a==='1'?'':a)+'x'+(b==='0'?'':'+'+b);
        }
        return pow(t==='ab'?'a':'r',x%5)+pow(t==='ab'?'b':'s',x/5|0)||'1';
      },
      mul:(x,y)=>(x%5+(1<<(x/5|0))*(y%5))%5+5*(((x/5|0)+(y/5|0))%4),
      matrix,matrixNames:['r','s'],alias:'Fr_20 · F_5 · C_5 ⋊ C_4',
      aut:'Fr_20',outer:'C_1',presentation:'⟨r,s | r^5 = s^4 = 1, rs = sr^3⟩',
      tip:'The five subgroups of order four are the five point stabilizers.'};
  }
  function elementaryProduct(key){
    const binary=key==='C2x4',gens=binary?[1,2,4,8]:[1,4,8];
    const coords=x=>binary?gens.map(g=>+(!!(g&x))):[x%4,(x>>2)%2,x>>3];
    const matrix=x=>{
      const diagonal=coords(x).map((v,i)=>root(!binary&&!i?4:2,v));
      return range(gens.length**2).map(i=>i%(gens.length+1)?'0':diagonal[i/(gens.length+1)]);
    };
    return {gens,alternate:binary?[3,6,12,8]:[5,4,12],geometry:'hypercube',
      notation:binary?{letters:'Products',binary:'Binary coordinates'}:{letters:'Products',coords:'Coordinates'},
      word:(x,t)=>t==='binary'?coords(x).join(''):t==='coords'?'('+coords(x).join(',')+')':
        coords(x).map((v,i)=>pow('abcd'[i],v)).join('')||'1',
      mul:(x,y)=>binary?x^y:((x+y)%4)|((x^y)&12),matrix,matrixNames:gens.map((_,i)=>'ABCD'[i]),
      alias:binary?'ℤ_2^4':'ℤ_4 × V_4',aut:binary?'GL_4(𝔽_2)':'C_2^3 ⋊ S_4',
      presentation:binary?'⟨a,b,c,d | a^2 = b^2 = c^2 = d^2 = 1, [a,b] = [a,c] = [a,d] = [b,c] = [b,d] = [c,d] = 1⟩':
        '⟨a,b,c | a^4 = b^2 = c^2 = 1, ab = ba, ac = ca, bc = cb⟩',
      tip:binary?'Choose binary coordinates. Each color changes exactly one bit. The 35 subgroups of order four are planes through the origin.':
        'Select the subgroup generated by the squares. Each element of order four has the same square.'};
  }
  function double(key){
    const q=key==='Q8xC2',base=q?algebra.dicyclic(4):algebra.dihedral(4);
    const word=x=>q?unit[x]:pow('r',x%4)+(x>=4?'f':'')||'1';
    return {gens:[1,4,8],alternate:[9,4,8],geometry:'double',
      notation:{letters:q?'Quaternions and c':'Products',pairs:'Ordered pairs'},
      word:(x,t)=>t==='pairs'?'('+word(x%8)+','+(x>>3)+')':x<8?word(x):x===8?'c':q&&x===10?'−c':word(x%8)+'c',
      mul:(x,y)=>base.mul(x%8,y%8)+((x^y)&8),
      matrix:x=>{
        const [r,s,t,u]=base.matrix(x%8);
        return [r,s,'0',t,u,'0','0','0',x<8?'1':'−1'];
      },matrixNames:q?['i','j','C']:['R','F','C'],
      alias:q?'C_2 × Q_8':'C_2 × D_4',aut:q?'C_2^4 ⋊ D_6':'C_2 ≀ C_2^2',outer:q?'C_2 × S_4':'C_2 × D_4',
      presentation:q?'⟨i,j,c | i^4 = c^2 = 1, i^2 = j^2, iji = j, ic = ci, jc = cj⟩':
        '⟨r,f,c | r^4 = f^2 = c^2 = 1, rfr = f, rc = cr, fc = cf⟩',
      tip:'Remove c to see the two copies of the first factor. Then quotient by ⟨c⟩ and compare the result with either copy.'};
  }
  function swapProduct(){
    // The order-four generator c acts on V4 by swapping a and b.
    const swap=[0,2,1,3];
    return {gens:[4,1],alternate:[4,2],geometry:'swap',alias:'V_4 ⋊ C_4',
      productLetters:'abc',notation:{letters:'Products',reverse:'c on the left'},aut:'V_4 ≀ C_2',outer:'D_4',
      word:(x,t)=>{
        const c=pow('c',x>>2),v=['','a','b','ab'];
        return (t==='reverse'?c+v[x&4?swap[x%4]:x%4]:v[x%4]+c)||'1';
      },
      mul:(x,y)=>((x%4)^(x&4?swap[y%4]:y%4))+((x+y-(x%4)-(y%4))%16),
      matrix:x=>{
        const a=x&1?'−1':'1',b=x&2?'−1':'1',c=root(4,x>>2);
        return x&4?['0',a,'0',b,'0','0','0','0',c]:diag(a,b,c);
      },matrixNames:['C','A'],
      presentation:'⟨a,b,c | a^2 = b^2 = c^4 = 1, ab = ba, ca = bc, cb = ac⟩',
      tip:'Multiplying by c exchanges the roles of a and b. Verify that ca = bc and cb = ac in the table, then look for c² in the center.'};
  }
  function pauli(){
    const q=algebra.dicyclic(4);
    // Conjugation by F negates i and j while fixing k.
    const flip=[0,3,2,1,6,5,4,7];
    const mul=(x,y)=>q.mul(x%8,x>=8?flip[y%8]:y%8)+((x^y)&8);
    const matrix=x=>{
      const [a,b,c,d]=q.matrix(x%8);
      return x<8?[a,b,c,d]:[b,a,d,c];
    };
    const paulis=['I','iZ','−I','−iZ','iY','iX','−iY','−iX','X','−Y','−X','Y','Z','iI','−Z','−iI'];
    return {gens:[8,11,12],alternate:[1,4,8],notation:{pauli:'Pauli matrices',quat:'Quaternions and f',words:'Generator words'},
      word:(x,t)=>t==='pauli'?paulis[x]:t==='words'?(pow('r',x%4)+(x&4?'s':'')+(x&8?'f':'')||'1'):
        x<8?unit[x]:['f','if','−f','−if','jf','kf','−jf','−kf'][x-8],
      mul,matrix,matrixNames:['X','Y','Z'],geometry:'pauli',alias:'Pauli group · C_4 ∘ Q_8',
      presentation:'⟨i,j,f | i^4 = f^2 = 1, i^2 = j^2, iji = j, fif = i^3, fjf = j^3⟩',
      tip:'Follow the involutions X and Y on the outer octagon. Z sends each vertex to the inner octagon. Switch to quaternion labels and choose the alternate generators i, j, f. Removing f leaves two copies of the quaternion graph.'};
  }
  function alternating(){
    // V4 ⋊ C3, where a cycles x,y,z by conjugation.
    const shift=(v,k)=>v===0?0:1+(v-1+k)%3;
    const mul=(x,y)=>((x%4)^shift(y%4,x>>2))+4*(((x>>2)+(y>>2))%3);
    const perm=x=>{
      const seen=new Set(),parts=[];
      for(let i=0;i<4;i++){
        const c=[];
        for(let j=i;!seen.has(j);){
          seen.add(j);c.push(j+1);j^=x%4;
          if(j<3)j=(j+(x>>2))%3;
        }
        if(c.length>1)parts.push('('+c.join('')+')');
      }
      return parts.join('')||'1';
    };
    return {gens:[4,1],alternate:[4,5],notation:{perm:'Permutations',words:'Generator words'},
      word:(x,t)=>t==='perm'?perm(x):(['','x','y','z'][x%4]+pow('a',x>>2)||'1'),mul,
      matrix:x=>range(9).map(i=>Math.floor(i/3)===(i%3+(x>>2))%3?sign(! (x%4)||x%4===1+Math.floor(i/3)?1:-1):'0'),
      matrixNames:['A','X'],geometry:'tetra',alias:'Tetrahedron rotations · V_4 ⋊ C_3',aut:'S_4',outer:'C_2',
      presentation:'⟨a,x | a^3 = x^2 = (ax)^3 = 1⟩',
      tip:'The three double transpositions form a Klein four-group together with the identity. Select it and take the quotient to see a three-cycle.'};
  }
  function binary(){
    // Work directly over ℤ₃. R = −u and S = i, with u cycling i,j,k.
    const product=([a,b,c,d],[e,f,g,h])=>[a*e+b*g,a*f+b*h,c*e+d*g,c*f+d*h].map(x=>x%3);
    const I=[1,0,0,1],R=[2,1,0,2],S=[0,1,2,0],B=[2,0,2,2];
    const neg=a=>a.map(x=>2*x%3),u=neg(R),v=product(u,u),j=product(product(u,S),v),k=product(S,j);
    const quats=[I,S,neg(I),neg(S),j,k,neg(j),neg(k)];
    const mats=[I,u,v].flatMap(t=>quats.map(q=>product(q,t)));
    const lookup=new Map(mats.map((m,i)=>[m.join(),i]));
    const id=m=>lookup.get(m.join());
    const mul=(x,y)=>id(product(mats[x],mats[y]));
    // Section 4.5 uses a and b of order six. The earlier R,S graph
    // remains available with the alternate pair.
    const gens=[id(R),id(B)];
    const words=[];
    for(const [w,x] of Object.entries({'1':0,a:gens[0],b:gens[1],ab:19,ba:23,'a^2':16,'b^2':20,
      '(ab)^2':14,'(ba)^2':11,'a^2b':4,aba:1,'ab^2':7})){
      words[x]=w;words[mul(2,x)]='−'+w;
    }
    words[2]='a^3';
    const quat=x=>x<8?unit[x]:(['','i','−','−i','j','k','−j','−k'][x%8]+pow('u',x>>3));
    return {gens,alternate:[id(R),id(S)],notation:{words:'Section 4.5 · a, b',quat:'Quaternions'},
      word:(x,t)=>t==='quat'?quat(x):words[x],
      mul,matrix:(x,signed=false)=>mats[x].map(v=>signed&&v===2?'−1':String(v)),matrixNames:['a','b'],geometry:'binary',alias:'2T · Q_8 ⋊ C_3',aut:'S_4',outer:'C_2',
      presentation:'⟨a,b | a^6 = 1, a^3 = b^3 = (ab^2)^2⟩',
      preferred:[[4,7],[10],[13],[19],[23],[4],[1],[7],[16],[20],[14],[11],[2]],
      tip:'The eight signed quaternion units form a normal subgroup. Collapse it to see a three-cycle, or collapse just the center to get the tetrahedral group.'};
  }
  function create(key){
    const entry=entries.find(e=>e.key===key);
    if(!entry)throw Error('Unknown example '+key);
    const model=key==='DQ16'?diquaternion():entry.size===32&&entry.family==='Abelian'&&key!=='C16xC2'?twoPowerProduct(entry):key==='V4'?klein():key==='C6xV4'?sixByKlein():key==='C3rtD4'?threeBySquare():
      ['C7rtC3','C9rtC3','C3rtC8'].includes(key)?metacyclic(key):
      ['Dic6xC2','D4xC3','Q8xC3','D3xC4','D3xV4','D3xC5','D5xC3'].includes(key)?directProduct(key):
      ['C3x3','Heis3'].includes(key)?triples(key==='Heis3'):
      key==='S4xC2'?fullCube():['S4','A4xC2'].includes(key)?cubeGroup(key):['C6xC3','D3xC3','C3rtD3'].includes(key)?planeExtension(key):entry.family==='Cyclic'?cyclic(entry.size):key==='AGL15'?affine():['C3xC3','C5xC5','C9xC3'].includes(key)?abelianPair(key):['C4xV4','C2x4'].includes(key)?elementaryProduct(key):
      ['D4xC2','Q8xC2'].includes(key)?double(key):key==='V4rtC4'?swapProduct():key==='C2x3'?cube():key==='DQ8'?pauli():
      key==='A4'?alternating():key==='SL23'?binary():split(key);
    if(key==='AGL15'){
      reverseProducts(model,'rs',model.gens,[5,4]);
      reverseProducts(model,'ab',model.gens,[5,4],'ba');
    }
    if(key==='Dic10')reverseProducts(model,'ab',model.alternate,[5,4],'ba');
    if(key==='V4')reverseProducts(model,'rs',model.gens,[2,2],'sr');
    if(key==='DQ16')reverseProducts(model,'rsf',model.gens,[8,2,2]);
    if(model.geometry==='direct'||key==='D4xC2'){
      const n=(model.baseSize||8)/2;
      const letters=key==='D3xV4'?'rfcd':key==='Dic6xC2'||key==='Q8xC3'?'rsc':'rfc';
      reverseProducts(model,letters,[1,n,2*n,...(letters.length===4?[4*n]:[])],
        letters.length===4?[n,2,2,2]:[n,2,entry.size/(2*n)]);
    }
    if(model.geometry==='plane'&&key!=='C6xC3')reverseProducts(model,'rcf',model.gens,[3,3,2]);
    if(key==='C3rtD4')reverseProducts(model,'arf',model.gens,[3,4,2]);
    if(model.geometry==='triples')reverseProducts(model,'abc',[1,3,9],[3,3,3]);
    if(model.notation.ab&&model.notation.coords&&!model.notation.reverse){
      const m=key==='C5xC5'?5:3;
      reverseProducts(model,'ab',model.gens,[entry.size/m,m]);
    }
    const group=algebra.finiteGroup({...entry,...model,custom:true,n:entry.size/2});
    const preferred=model.preferred||({D8:[[4,13]],SD8:[[10,4]],DQ8:[[8,10],[11,9],[12,14],[1,4],[8,11],[8,12],[11,12],[13,8],[13,11],[13,12],[11]]})[key]||[];
    for(const gs of preferred)group.generated(gs).gens=gs;
    return group;
  }
  // Chapter 2 indexes these actions by bab⁻¹ = aᵏ. The two faithful
  // actions differ by replacing b with its inverse in the affine group.
  function action20(k){
    if(![1,2,3,4].includes(k))throw Error('Invalid action on C₅');
    const target=['','C20','AGL15','AGL15','Dic10'][k];
    const mul=(x,y)=>(x%5+k**(x/5|0)*(y%5))%5+5*(((x/5|0)+(y/5|0))%4);
    const word=x=>pow('a',x%5)+pow('b',x/5|0)||'1';
    const model={key:'action'+k,geometry:'action20',custom:true,n:10,
      type:'C_5 ⋊_'+k+' C_4',size:20,gens:[1,5],target,k,mul,word,notation:{ab:'Products'}};
    return algebra.finiteGroup(reverseProducts(model,'ab',model.gens,[5,4],'ba'));
  }
  // Grow direct factors only when the new cyclic subgroup meets the
  // existing product trivially. Keep one basis for each list of orders.
  function bases(a){
    if(a.center.id!=='G'||a.size===1)return [];
    if(a.size===32)return [{gens:a.gens,orders:a.gens.map(a.order)}];
    const types=new Map(),seen=new Set();
    const candidates=[...new Set([...a.gens,...a.elements])].filter(x=>x);
    function extend(h,gs,orders){
      if(h.id==='G'){
        if(!types.has(orders.join()))types.set(orders.join(),{gens:gs,orders});
        return;
      }
      const id=h.id+':'+orders;
      if(seen.has(id))return;
      seen.add(id);
      for(const g of candidates){
        const m=a.order(g);
        if(h.index%m||m>(orders.at(-1)||a.size))continue;
        const k=a.generated([...gs,g]);
        if(k.index*m===h.index)extend(k,[...gs,g],[...orders,m]);
      }
    }
    extend(a.byId.e,[],[]);
    return [...types.values()].sort((a,b)=>a.orders.length-b.orders.length||b.orders[0]-a.orders[0]);
  }
  return {entries,create,action20,bases};
})();
if(typeof module!=='undefined')module.exports=Catalogue;
