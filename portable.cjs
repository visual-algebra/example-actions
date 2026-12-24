// Keep the distributable independent of HTTP, CDNs, and the workspace path.
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const scripts = [];
const page = read('index.html')
  .replace(/^.* data-goatcounter="[^"]+"[^\n]*\n/gm, '')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_,file) => {
    const css = read(file).replace(/url\("(fonts\/[^"]+\.woff2)"\)/g, (_,font) =>
      'url("data:font/woff2;base64,'+fs.readFileSync(path.join(__dirname,font)).toString('base64')+'")');
    return '<style>\n/* KaTeX fonts\n'+read('fonts/LICENSE')+'*/\n'+css+'\n</style>';
  })
  .replace(/^[ \t]*<script defer src="([^"]+)"><\/script>\n?/gm, (_,file) => {
    scripts.push('<script>\n'+read(file)+'\n</script>');return '';
  })
  .replace('</body>',()=>scripts.join('\n')+'\n</body>');
fs.mkdirSync(path.join(__dirname,'dist'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'dist','Group action explorer.html'),page);
