// Verificaciones de integridad y reglas de agenda, sin dependencias.
import assert from 'node:assert/strict';
import {readFileSync, existsSync, readdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const context={window:{}};
for(const name of ['data.js','course.js','study.js','agenda.js']) vm.runInNewContext(readFileSync(resolve(root,name),'utf8'),context);
const {ASIKUY:data,AsikuyAgenda:rules}=context.window;
const appointments=rules.initial();
let checks=0;
const check=(name,fn)=>{fn();checks++;console.log(`OK · ${name}`);};
check('Una cita nueva puede ocupar un bloque disponible',()=>assert.equal(rules.validate({...appointments[0],id:'nuevo',time:'09:30'},appointments),''));
check('Se rechaza un cruce del mismo odontólogo',()=>assert.match(rules.validate({...appointments[0],id:'nuevo',patient:rules.patients[3]},appointments),/odontólogo/));
check('Se rechaza un cruce del paciente con otro odontólogo',()=>assert.match(rules.validate({...appointments[0],id:'nuevo',dentist:'odontologo-b'},appointments),/paciente/));
check('Otro odontólogo y otro paciente sí pueden usar el mismo bloque',()=>assert.equal(rules.validate({...appointments[0],id:'nuevo',dentist:'odontologo-b',patient:rules.patients[3]},appointments),''));
check('La reprogramación no entra en conflicto con su propio registro',()=>assert.equal(rules.validate(appointments[0],appointments),''));
check('Una cancelación libera el bloque',()=>assert.equal(rules.validate({...appointments[0],id:'nuevo'},appointments.map(a=>({...a,status:'cancelada'}))),''));
check('Una cita cerrada no se reprograma',()=>assert.match(rules.validate(appointments[0],[{...appointments[0],status:'atendida'}]),/cerradas/));
check('No se aceptan fechas inexistentes',()=>assert.match(rules.validate({...appointments[0],date:'2026-02-30'},appointments),/fecha/));
check('No se aceptan horarios fuera de la jornada demostrativa',()=>assert.match(rules.validate({...appointments[0],time:'17:00'},appointments),/bloque/));
check('No se aceptan bloques intermedios de 15 minutos',()=>assert.match(rules.validate({...appointments[0],time:'09:15'},appointments),/bloque/));
check('Los estados finales no se reabren',()=>assert.match(rules.transition({...appointments[0],status:'cancelada'},'confirmada'),/cerrada/));
check('Solo una cita pendiente puede confirmarse',()=>assert.equal(rules.transition({...appointments[0],status:'pendiente'},'confirmada'),''));
check('No se registra una inasistencia antes de su hora',()=>assert.match(rules.transition(appointments[0],'no_asistio',new Date('2026-10-26T17:00:00')),/todavía/));
check('Se puede registrar atención después del inicio',()=>assert.equal(rules.transition(appointments[0],'atendida',new Date('2026-10-28T17:00:00')),''));
check('Se rechazan datos almacenados ajenos al ejemplo',()=>assert.equal(rules.validRecord({...appointments[0],patient:'dato no previsto'}),false));
check('Los documentos del proyecto y el marco teórico tienen relaciones válidas',()=>{assert.equal(data.documents.length,26);assert.equal(data.documents.filter(d=>!['teoria','estudio'].includes(d.category)).length,10);assert.equal(new Set(data.documents.map(d=>d.id)).size,data.documents.length);for(const d of data.documents)for(const id of d.related||[])assert.ok(data.documents.some(item=>item.id===id));});
check('Cada documento enlaza su imagen PNG',()=>{for(const d of data.documents)for(const m of d.body.matchAll(/\{\{diagram:([a-z-]+):/g))assert.ok(existsSync(resolve(root,`assets/diagrams/${m[1]}.png`)),m[1]);});
check('Los contactos están completos y el sitio no incluye el informe ni datos por completar',()=>{
 assert.ok(data.company.address.includes('Zoilo Flores'));
 assert.equal(data.company.whatsapp,'59170611736');
 assert.equal(data.company.email,'asikuyconsultoriodental@gmail.com');
 assert.equal(data.company.professionals.length,2);
 assert.ok(!existsSync(resolve(root,'documentacion/informe.html')));
 const text=JSON.stringify([data.documents,data.journal,data.diagrams])+readFileSync(resolve(root,'index.html'),'utf8')+readFileSync(resolve(root,'structure.js'),'utf8');
 assert.ok(!/por confirmar|por completar|datos ficticios|nombre de ejemplo|Paciente de ejemplo|Versión 0\.|informe\.html/i.test(text));
});
check('Los capítulos tienen apartados únicos y documentos disponibles',()=>{
 for(const [page,info] of Object.entries(data.studyPages)){
  assert.equal(new Set(info.sections.map(s=>s.id)).size,info.sections.length,page);
  for(const section of info.sections)for(const id of section.documents||[section.document])assert.ok(data.documents.some(d=>d.id===id),id);
 }
 for(const [id,path] of Object.entries(data.documentDestinations)){
  assert.ok(data.documents.some(d=>d.id===id));
  const [page,section]=path.split('/');
  assert.ok(data.studyPages[page].sections.some(s=>s.id===section),path);
 }
});
check('Los archivos HTML y CSS solo enlazan recursos locales existentes',()=>{
 for(const file of ['index.html']){
  const html=readFileSync(resolve(root,file),'utf8');
  assert.ok(!/\{\{/.test(html));
  for(const m of html.matchAll(/(?:href|src)="([^"#][^"]*)"/g)){
   if(/^(?:https?:|mailto:|tel:|data:)/.test(m[1]))continue;
   assert.ok(existsSync(resolve(root,dirname(file),m[1].split('#')[0])),`${file}: ${m[1]}`);
  }
 }
 const css=readFileSync(resolve(root,'styles.css'),'utf8');
 for(const m of css.matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/g))assert.ok(existsSync(resolve(root,m[1])),m[1]);
});
check('Los doce diagramas son PNG de alta resolución y corresponden a sus documentos',()=>{
 assert.equal(data.diagrams.length,12);
 assert.equal(new Set(data.diagrams.map(d=>d.id)).size,12);
 for(const diagram of data.diagrams){
  assert.ok(data.documents.some(d=>d.id===diagram.document));
  const png=readFileSync(resolve(root,`assets/diagrams/${diagram.id}.png`));
  assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.ok(png.readUInt32BE(16)>=3000);
  assert.ok(png.readUInt32BE(20)>=2000);
  assert.equal(png.readUInt32BE(16),diagram.width);
  assert.equal(png.readUInt32BE(20),diagram.height);
 }
});
console.log(`\n${checks} verificaciones correctas.`);
