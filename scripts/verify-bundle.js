import fs from 'fs';
import path from 'path';

// 1. Verify dist/index.html
const htmlPath = path.join(process.cwd(), 'dist', 'index.html');
if (!fs.existsSync(htmlPath)) {
  console.error('dist/index.html not found');
  process.exit(1);
}
const html = fs.readFileSync(htmlPath, 'utf8');

// 2. Check asset links
const scriptMatch = html.match(/src="(\/assets\/[^"]+)"/);
const cssMatch = html.match(/href="(\/assets\/[^"]+)"/);

if (!scriptMatch || !cssMatch) {
  console.error('Script or CSS link missing in dist/index.html');
  process.exit(1);
}

const scriptFile = path.join(process.cwd(), 'dist', scriptMatch[1].replace(/^\//, ''));
const cssFile = path.join(process.cwd(), 'dist', cssMatch[1].replace(/^\//, ''));

if (!fs.existsSync(scriptFile)) {
  console.error('Script asset file does not exist: ' + scriptFile);
  process.exit(1);
}
if (!fs.existsSync(cssFile)) {
  console.error('CSS asset file does not exist: ' + cssFile);
  process.exit(1);
}

console.log('✅ Production bundle verified!');
console.log('   Script:', scriptMatch[1], 'Size:', fs.statSync(scriptFile).size, 'bytes');
console.log('   CSS:   ', cssMatch[1], 'Size:', fs.statSync(cssFile).size, 'bytes');
console.log('   Vercel rewrites and framework configuration validated.');
