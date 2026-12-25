// Joins the files in src/ into one playable index.html.
import {readFileSync as r,writeFileSync as w} from 'node:fs';
const f=n=>r(new URL('src/'+n,import.meta.url),'utf8');
// Online matches and sharing run on claude.ai, so this copy leaves those buttons out.
const web='<style>claude-share,#online{display:none!important}</style>';
const head=f('head.html').replace('</head>',()=>web+'</head>');
if(!head.includes(web))throw new Error('src/head.html has no </head>');
w(new URL('index.html',import.meta.url),head+['engine.js','art.js','ui.js'].map(n=>'<script>\n'+f(n)+'\n</script>').join('')+'</body></html>\n');
console.log('Built index.html');
