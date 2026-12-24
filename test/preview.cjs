const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await b.newPage({viewport:{width:1400,height:950}});
  p.on('pageerror',console.error);
  for(const [i,hash] of process.argv.slice(2).entries()){
    await p.goto(pathToFileURL(require('node:path').resolve('index.html')).href+'#'+hash);
    await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);
    await p.screenshot({path:'/tmp/actions-preview'+i+'.png'});
  }
 }finally{await b.close()}
})();
