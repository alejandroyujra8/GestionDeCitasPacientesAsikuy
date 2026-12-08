import { $, main, esc, icon, heading, showDialog, go } from './ui.js';
export const groups=[
  {title:'Modelo ambiental', items:[
    ['proposito','Declaración de propósitos','Define qué debe resolver la agenda y para quién.'],
    ['contexto','Diagrama de contexto','Muestra qué intercambian el paciente, la administración y el sistema.'],
    ['acontecimientos','Lista de acontecimientos','Enumera los hechos que requieren una respuesta del sistema.']
  ]},
  {title:'Modelo de comportamiento',items:[
    ['dfd','Diagrama de flujo de datos por niveles','Sigue los datos desde el nivel general hasta el registro de una cita.'],
    ['er','Diagrama entidad–relación','Describe las entidades, sus atributos y cómo se relacionan.']
  ]},
  {title:'Diagramas complementarios',items:[
    ['estados','Estados de una cita','Muestra cómo una cita solicitada se confirma, se reprograma, se cancela o se registra como atendida.'],
    ['casos-de-uso','Diagrama de casos de uso','Muestra las funciones disponibles para el paciente y el personal del consultorio.'],
    ['secuencia','Diagrama de secuencia','Sigue la solicitud de una cita desde el portal hasta su registro o rechazo.'],
    ['actividades','Diagrama de actividades','Muestra la validación del turno y los resultados posibles de la solicitud.'],
  ]},
  {title:'Documentación del proyecto',items:[
    ['arbol-de-problemas','Árbol de problemas','Relaciona las causas de las dificultades al gestionar citas con sus efectos en el paciente y el consultorio.'],
    ['cronograma-de-actividades','Cronograma de actividades','Muestra la secuencia de actividades del proyecto y permite identificar cuáles se desarrollan al mismo tiempo.'],
    ['clases','Clases del sistema','Presenta las clases del sistema y las relaciones que intervienen al organizar una cita.']
  ]}
];
const topics=groups.flatMap(g=>g.items);
export const team=['Alejandro Andres Yujra Paye','Delma Fernanda Choque Valencia','Josue Elias Morales Espinoza','Grissel Noemi Tinta Lopez','Rosleny Mayra Coariti Colque','Javier Averanga Quelka'];
const links=g=>g.items.map(([id,label,h])=>'<a href="#modelo/'+id+'" data-hint="'+esc(h)+'">'+label+'</a>').join('');
export function contextualPanel(){
  return '<div class="pop-head"><div><p class="pop-label">Mi Cita Asikuy</p><strong>Ayuda del sistema</strong></div>'+icon('layers')+'</div><div class="model-groups">'+groups.map(g=>'<div class="model-group"><h3>'+g.title+'</h3>'+links(g)+'</div>').join('')+'</div><div class="model-hint" data-tip>El modelo ambiental delimita el sistema. El modelo de comportamiento explica sus procesos y sus datos.</div><div class="pop-foot"><a href="#modelo/inicio">Ver todos los apartados</a><a href="#modelo/video">Video de presentación</a></div>';
}
const events=[
 ['El paciente completa su registro.','Nombre y datos del perfil.','Crea la cuenta de cliente y su ficha de paciente.'],
 ['Una persona autorizada se registra como administradora.','Identidad verificada y autorización.','Crea el perfil y abre la agenda de administración.'],
 ['El paciente busca una hora.','Fecha y profesional.','Muestra las franjas activas que siguen libres.'],
 ['El paciente solicita una cita.','Fecha y franja elegida.','Comprueba cruces y registra la solicitud.'],
 ['El paciente o el personal reprograma o cancela una cita.','Cita, revisión actual y, si corresponde, nuevo turno.','Actualiza la cita. El turno anterior queda disponible.'],
 ['Administración consulta su agenda o cambia un estado.','Fecha o cita con la acción solicitada.','Lista las citas del día, confirma una solicitud o registra la atención.'],
 ['Administración abre o pausa una franja.','Profesional, día semanal y hora.','Modifica la oferta para nuevas reservas.']
];
const rows=(headers,data)=>'<div class="table-scroll"><table class="data-table"><thead><tr>'+headers.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+data.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const entities=[
 ['Usuario','id, nombre, correo, rol','Identifica la cuenta que utiliza el portal.'],
 ['Paciente','id, usuario_id, teléfono opcional','Vincula una ficha con una sola cuenta.'],
 ['Odontólogo','id, nombre, área','Identifica al profesional que ofrece el horario.'],
 ['Horario','id, odontologo_id, día de semana, hora, activo','Define una franja semanal de media hora.'],
 ['Cita','id, paciente_id, horario_id, fecha, hora, estado, revisión','Vincula a un paciente con una franja en una fecha concreta.']
];
const figs={
 'estados':['Estados de una cita','Muestra cómo una cita solicitada se confirma, se reprograma, se cancela o se registra como atendida.'],
 'casos-de-uso':['Diagrama de casos de uso','Muestra las funciones disponibles para el paciente y el personal del consultorio.'],
 'clases':['Clases del sistema','Presenta las clases, sus atributos y sus relaciones en la agenda.'],
 'secuencia':['Diagrama de secuencia','Sigue la solicitud de una cita desde el portal hasta su registro o rechazo.'],
 'actividades':['Diagrama de actividades','Muestra la validación del turno y los resultados posibles de la solicitud.'],

 contexto:['Diagrama de contexto','El proceso central recibe las solicitudes de pacientes y administración. Las flechas de regreso indican qué información obtiene cada uno.'],
 'dfd-0':['DFD de nivel 0','Los cuatro procesos son gestionar usuarios, consultar disponibilidad, gestionar citas y administrar agenda. Los almacenes reúnen usuarios y pacientes (BD 1), profesionales y horarios (BD 2) y citas (BD 3).'],
 'dfd-1':['DFD de nivel 1','El proceso 3, Gestionar citas, se divide en registrar la solicitud, cambiar la reserva, consultar las citas propias y actualizar el estado.'],
 'dfd-2':['DFD de nivel 2','El proceso 3.1, Registrar solicitud, identifica al paciente, verifica el horario y guarda la solicitud. El resultado vuelve al paciente.'],
 'entidad-relacion':['Diagrama entidad–relación de la agenda','Usuario y Paciente se relacionan uno a cero o uno. Cada paciente y cada horario pueden tener muchas citas. Cada horario pertenece a un odontólogo.']
};
for (const [id, title, description] of topics) {
  if (!figs[id]) figs[id] = [title, description];
}
const diagramUrl = id => './modelos/' + id + '.webp';
const figure=id=>'<figure style="margin:18px 0"><img loading="lazy" class="diagram-photo" src="'+diagramUrl(id)+'" alt="'+esc(figs[id][1])+'"><figcaption class="diagram-tools"><button class="btn outline compact" data-zoom="'+id+'">'+icon('expand')+'Ampliar diagrama</button><a class="textlink" href="'+diagramUrl(id)+'" download>Descargar imagen</a></figcaption></figure>';
const dfdTabs=(lv)=>'<div class="tabs">'+[0,1,2].map(n=>'<a class="tab '+(n===lv?'active':'')+'" href="#modelo/dfd'+(n?'-'+n:'')+'">Nivel '+n+'</a>').join('')+'</div>';
function youtubeId(text) {
  try {
    const url = new URL(text.trim());
    let id;
    if (url.hostname === 'youtu.be') id = url.pathname.slice(1);
    if (['www.youtube.com', 'youtube.com', 'm.youtube.com'].includes(url.hostname)) {
      id = url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)$/)?.[1];
    }
    return /^[a-zA-Z0-9_-]{11}$/.test(id || '') ? id : null;
  } catch { return null; }
}
async function loadPresentation(container) {
  try {
    const response = await fetch('./video/enlace.txt', {cache:'no-store'});
    if (!response.ok) throw new Error();
    const id = youtubeId(await response.text());
    if (!id) throw new Error();
    container.innerHTML = '<iframe title="Presentación de Mi Cita Asikuy" src="https://www.youtube-nocookie.com/embed/'+id+'" style="width:100%;aspect-ratio:16/9;border:0" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe><a class="textlink" href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener">Ver en YouTube</a>';
  } catch {
    container.textContent = 'El video de presentación está pendiente de publicación.';
  }
}
function lesson(key){
  if(key==='inicio')return '<h2>Modelo esencial</h2><p>El modelo ambiental muestra quién interactúa con el portal y qué solicita. El modelo de comportamiento explica cómo se procesan esas solicitudes y qué datos se guardan.</p><div class="cards-2">'+groups.map(g=>'<section class="profile-card model-group"><h3>'+g.title+'</h3>'+links(g)+'</section>').join('')+'</div>';
  if(key==='proposito')return '<h2>Declaración de propósitos</h2><p>Organizar las citas del consultorio dental Asikuy para que los pacientes puedan consultar horarios, solicitar, reprogramar y cancelar sus reservas, y para que el personal pueda administrar las franjas de atención y el estado de cada cita.</p><p>El portal conserva los datos necesarios para organizar la agenda. Cada paciente accede a sus reservas y el personal autorizado consulta el conjunto de citas.</p>';
  if(key==='contexto')return '<h2>Diagrama de contexto</h2><p>'+figs.contexto[1]+'</p>'+figure('contexto');
  if(key==='acontecimientos')return '<h2>Lista de acontecimientos</h2><p>Cada fila vincula un hecho del consultorio con los datos que recibe el sistema y su respuesta.</p>'+rows(['Acontecimiento','Entrada','Respuesta'],events);
  if(/^dfd(?:-[12])?$/.test(key)){const lv=Number(key.slice(4)||0),id='dfd-'+lv;return '<h2>Diagrama de flujo de datos por niveles</h2>'+dfdTabs(lv)+'<p>'+figs[id][1]+'</p>'+figure(id)+'<p class="fine">Los rectángulos representan participantes, los óvalos son procesos y los almacenes llevan un código BD. Las flechas llevan datos en el sentido indicado. Un mismo participante puede repetirse para que las líneas se lean mejor.</p>';}
  if(key==='er')return '<h2>Diagrama entidad–relación</h2><p>Para recuperar una reserva, el sistema parte de Cita y sigue dos referencias: una lleva al paciente y la otra al horario de su odontólogo.</p>'+figure('entidad-relacion')+'<p><strong>Lectura de las claves.</strong> PK identifica un registro. FK enlaza con otra entidad. 0..1 significa cero o uno, y 0..N significa cero o varios.</p>'+rows(['Entidad','Atributos','Uso en la agenda'],entities)+'<p>La revisión evita sobrescribir un cambio más reciente. Las restricciones de la base de datos impiden reservar dos veces la misma franja en la misma fecha o citar al mismo paciente a la misma hora.</p><a class="btn primary" href="#modelo/video">'+icon('play')+'Ver explicación en video</a>';
  if(Object.hasOwn(figs,key))return '<h2>'+esc(figs[key][0])+'</h2><p>'+esc(figs[key][1])+'</p>'+figure(key);
  if(key==='video')return '<h2>Presentación de Mi Cita Asikuy</h2><div id="presentacion" aria-live="polite">Cargando video…</div>';
  return '';
}
const options=[['inicio','Modelo esencial'],...topics.map(t=>[t[0],t[1]]),['video','Video de presentación']];
export function modelPage(key='inicio'){
  if(!options.some(([id])=>id===key)&&!/^dfd-[12]$/.test(key))key='inicio';
  const label=key.startsWith('dfd')?'dfd':key, group=groups.find(g=>g.items.some(t=>t[0]===label));
  const side='<a href="#modelo/inicio">Modelo esencial</a>'+groups.map(g=>'<h3>'+g.title+'</h3>'+links(g)).join('')+'<hr class="divider"><a href="#modelo/video">Video de presentación</a>';
  main().innerHTML='<div class="shell page-inner">'+heading('Mi Cita Asikuy','Ayuda del sistema')+'<div class="help-grid"><aside class="help-nav" aria-label="Índice del modelo">'+side+'</aside><article class="box reading"><label class="filter-label mobile-topic">Ir al apartado<select class="field" id="topic-select">'+options.map(([id,t])=>'<option value="'+id+'" '+(id===label?'selected':'')+'>'+t+'</option>').join('')+'</select></label><div class="help-bread">Ayuda del sistema'+(group?' / '+group.title:'')+'</div>'+lesson(key)+'</article></div></div>';
  main().querySelector('.help-nav a[href="#modelo/'+label+'"]')?.setAttribute('aria-current','page');
  if (key === 'video') loadPresentation($('#presentacion'));
  $('#topic-select').onchange=e=>go('modelo/'+e.target.value);
  main().querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.zoom;let size=100;const d=showDialog(figs[id][0],'<div class="row"><button class="btn outline compact" data-minus aria-label="Reducir tamaño">−</button><output>100 %</output><button class="btn outline compact" data-plus aria-label="Aumentar tamaño">+</button></div><div class="zoom-scroll"><img src="'+diagramUrl(id)+'" alt="'+esc(figs[id][1])+'"></div>');d.classList.add('figure-dialog');
    const set=n=>{size=Math.max(75,Math.min(300,n));$('img',d).style.width=size+'%';$('output',d).textContent=size+' %';};$('[data-minus]',d).onclick=()=>set(size-25);$('[data-plus]',d).onclick=()=>set(size+25);
  });
}
export function credits(){
  const descarga=document.documentElement.dataset.agenda==='dispositivo' ? '<a class="textlink" download href="./descargas/Mi_Cita_Asikuy_Acceso_Local.zip">Descargar versión para computadora (ZIP)</a>' : '';
  main().innerHTML='<div class="shell page-inner">'+heading('Análisis y Diseño de Sistemas','Equipo del proyecto','Proyecto académico de la Carrera de Informática de la UMSA, La Paz.')+'<div class="box"><h2 style="font-size:1.55rem">Integrantes</h2><ul class="credit-list">'+team.map(n=>'<li>'+n+'</li>').join('')+'</ul><div class="actions"><a class="textlink" href="#modelo/video">Ver el video de presentación</a>'+descarga+'</div></div></div>';
}