// Genera los diagramas y prepara el sitio estático. El informe se trabaja aparte.
import {readFileSync,mkdirSync,cpSync,rmSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const context={window:{}};
for(const name of ['data.js','course.js','study.js'])vm.runInNewContext(readFileSync(resolve(root,name),'utf8'),context);
const python=process.env.ASIKUY_PYTHON||(process.platform==='win32'?'python':'python3');
execFileSync(python,[resolve(root,'scripts/render_diagrams.py')],{stdio:'inherit'});
execFileSync(python,[resolve(root,'scripts/render_uml.py')],{stdio:'inherit'});
execFileSync(python,[resolve(root,'scripts/render_study.py')],{input:JSON.stringify(context.window.ASIKUY.plan),stdio:['pipe','inherit','inherit']});
const dist=resolve(root,'dist');
rmSync(dist,{recursive:true,force:true});
mkdirSync(dist,{recursive:true});
for(const name of ['index.html','styles.css','clarity.css','brand.css','chapters.css','refinements.css','data.js','course.js','study.js','structure.js','agenda.js','app.js','assets','.nojekyll'])cpSync(resolve(root,name),resolve(dist,name),{recursive:true});
console.log(`Sitio preparado con ${context.window.ASIKUY.diagrams.length} diagramas. El informe no forma parte del sitio.`);
