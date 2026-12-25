// 把正式版的 html 无损精简：去注释和空格、缩短函数里的名字；画面上的字全是轮廓，内嵌字体用不上，也去掉。
// 用法：node tools/slim.cjs 成片.html      build.sh 出正式版时自己跑。要改画面改 src/，不改精简过的成片
const fs = require('fs'), path = require('path'), os = require('os'), {execFileSync} = require('child_process');
const DIR = path.join(os.homedir(), '.cache', 'niigata-terser'), MOD = path.join(DIR, 'node_modules', 'terser');
if (!fs.existsSync(MOD)) { fs.mkdirSync(DIR, {recursive: true}); execFileSync('npm', ['i', '--silent', '--prefix', DIR, 'terser@5.51.4'], {stdio: 'inherit'}); }
(async () => { const {minify} = require(MOD), file = process.argv[2], src = path.join(__dirname, '../src'), html = fs.readFileSync(file, 'utf8');
  const code = fs.readdirSync(src, {recursive: true}).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(src, f), 'utf8')).join('\n');
  const type = /fillText|strokeText/.test(code);      // 哪天又用字体写字了，就留着内嵌字体
  let s = type ? html : html.replace(/(\/\*FONTS-START[^*]*\*\/)[\s\S]*?(\/\*FONTS-END\*\/)/, '$1 const FONT_DATA = []; $2');
  let out = '', k = 0; for (const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g)) { const r = await minify(m[1], {compress: false, mangle: {toplevel: false, keep_fnames: true}, keep_fnames: true, format: {comments: false, max_line_len: 4000}}); out += s.slice(k, m.index) + '<script>' + r.code + '</script>'; k = m.index + m[0].length; }
  out += s.slice(k); fs.writeFileSync(file, out); console.log(`精简：${Buffer.byteLength(html)} → ${Buffer.byteLength(out)} 字节${type ? '' : '，不嵌字体'}`); })();
