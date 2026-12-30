// Package the game without any runtime network requests. Run with Node 18+.
const fs = require('node:fs');
const path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const data = (f, mime) => 'data:' + mime + ';base64,' + fs.readFileSync(path.join(__dirname, f)).toString('base64');
const css = read('src/style.css')
  .replace('../vendor/Fredoka.ttf', () => data('vendor/Fredoka.ttf', 'font/ttf'))
  .replace('../assets/faces.webp', () => data('assets/faces.webp', 'image/webp'))
  .replace('../assets/picnic.webp', () => data('assets/picnic.webp', 'image/webp'));
const licenses = ['vendor/THREE-LICENSE.txt', 'vendor/OFL.txt'].map(read).join('\n');
const game = read('index.html')
  .replace('assets/berry.svg', () => data('assets/berry.svg','image/svg+xml'))
  .replace('<link rel="stylesheet" href="src/style.css">', () => '<style>'+css+'</style>')
  .replace(/<script src="([^"]+)"><\/script>/g, (_, file) => {
    const script = read(file);
    if (/<\/script/i.test(script)) throw Error('Unexpected closing tag in '+file);
    return '<script>\n'+script+'\n</script>';
  })
  .replace('</body>', () => '<script type="text/plain" id="licenses">'+licenses+'</script>\n</body>');
if (/<script src=|<link rel="stylesheet"|url\(\.\./.test(game)) throw Error('A dependency was not inlined');
const output = path.resolve(process.argv[2] || 'The-Shootout.html');
fs.writeFileSync(output,game);
console.log('Wrote', output, fs.statSync(output).size, 'bytes');
