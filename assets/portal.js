import { $, main, state, esc, icon, icons, go, heading, linkButton, empty, setAgendaRefresh } from './ui.js';
import { contextualPanel, modelPage, credits } from './modelo.js?v=ayuda3';
import { bindBooking, widget, bookingPage, mine, draft } from './reservas.js';
import { refresh, accountNav, login, register } from './cuenta.js';
import { panel } from './admin.js';
const mapa='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('Calle Zoilo Flores y Almirante Grau, La Paz, Bolivia');
const weekdays='Calle Zoilo Flores, casi esquina Almirante Grau. Edificio Melean N.º 1284, planta baja, oficina 8.';
function home(){
  const role=state.session.usuario?.rol, pending=role==='cliente'&&draft();
  const band=(href,i,t,b,c='')=>'<a class="service-link" href="'+href+'"><span class="icon-pad '+c+'">'+icon(i)+'</span><span><strong>'+t+'</strong><small>'+b+'</small></span></a>';
  main().innerHTML='<section class="shell hero"><div class="hero-copy"><p class="eyebrow">Consultorio dental · La Paz</p><h1>Tu próxima <em>cita dental.</em></h1><p>Consulta los horarios de nuestros odontólogos, elige el que te conviene y sigue tu solicitud desde tu cuenta.</p><div class="actions">'+linkButton('reservar','Ver horarios','calendar')+linkButton(role==='administrador'?'admin':role==='cliente'?'mis-citas':'registro/cliente',role==='administrador'?'Ir a administración':role==='cliente'?'Mis citas':'Crear mi cuenta',role==='administrador'?'grid':'user','outline')+'</div></div><div class="hero-art"><img fetchpriority="high" src="./assets/sonrisa.webp" width="1120" height="1400" alt="Ilustración de una pieza dental de porcelana con una cinta de vidrio turquesa"><span class="hero-tag">'+icon('pin')+'La Paz, Bolivia</span></div></section>'+
    '<div class="band"><div class="shell band-inner">'+band('#reservar','calendar','Horarios','Consulta la agenda')+band('#mis-citas','history','Mis reservas','Revisa tus solicitudes','blue')+band('#contacto','pin','Cómo llegar','Encuentra el consultorio','sand')+'</div></div>'+
    '<section class="shell section"><div class="section-split"><div><p class="eyebrow">Agenda en línea</p><h2>Encuentra un horario</h2></div><p class="lead">Elige una fecha para ver los turnos disponibles en hora de La Paz.</p></div>'+
    (pending?'<div class="callout"><span>Tu registro está listo. Retoma el horario que elegiste.</span>'+linkButton('reservar','Continuar reserva','calendar','outline compact')+'</div>':'')+widget()+'<p class="fine section-note">Agenda académica de práctica · Turnos de 30 minutos.</p></section>'+
    '<section class="band"><div class="shell section"><div class="section-split"><div><p class="eyebrow">Atención dental</p><h2>Nuestros odontólogos</h2></div></div><div class="cards-2"><article class="profile-card"><div class="row"><span class="avatar">MT</span><div><h3>Dr. Miguel Ángel Ticona</h3><span class="fine">Odontólogo principal · Cirujano dentista</span></div></div><p>Ortodoncia, rehabilitación oral, cirugía, periodoncia, estética oral e implantes.</p></article><article class="profile-card"><div class="row"><span class="avatar alt">VF</span><div><h3>Dra. Viviana Fernández Rojas</h3><span class="fine">Odontóloga · Atención general</span></div></div><p>Consulta general y valoración inicial del paciente.</p></article></div></div></section>';
  bindBooking();
}
function contact(){
  main().innerHTML='<div class="shell page-inner">'+heading('Visítanos en La Paz','Contacto y ubicación')+'<div class="contact-grid"><section class="box visit-card"><div class="icon-pad">'+icon('pin')+'</div><div><h3>Consultorio Dental Asikuy</h3><p>'+weekdays+'</p><p>La Paz, Bolivia.</p><div class="actions"><a class="btn primary" href="'+mapa+'" target="_blank" rel="noopener">'+icon('map')+'Ver la esquina en el mapa</a></div></div></section><section class="box"><h3>Habla con el consultorio</h3><div class="contact-detail"><a href="tel:+59170611736">'+icon('phone')+' +591 70611736</a><a href="mailto:asikuyconsultoriodental@gmail.com">'+icon('mail')+' asikuyconsultoriodental@gmail.com</a><a href="https://www.instagram.com/asikuy_consultorio_dental/" target="_blank" rel="noopener">Instagram · @asikuy_consultorio_dental</a></div></section></div></div>';
}
const nav=$('#navegacion'),mobile=$('#nav-toggle'),drops=[...nav.querySelectorAll('[data-drop]')];
$('#menu-ayuda').innerHTML=contextualPanel();
let closeTimer, suppressFocus=false;
function openDrop(d){
  clearTimeout(closeTimer);
  for(const x of drops){const open=x===d;const b=x.querySelector('button'),p=x.querySelector('.drop-panel');b.setAttribute('aria-expanded',String(open));p.hidden=!open;}
}
function hideMobile(){nav.classList.remove('mobile-open');mobile.setAttribute('aria-expanded','false');mobile.setAttribute('aria-label','Abrir menú');openDrop(null);}
for(const d of drops){
  const btn=$('button',d);
  d.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&matchMedia('(hover:hover)').matches)openDrop(d);});
  d.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')closeTimer=setTimeout(()=>{if(!d.contains(document.activeElement)||document.activeElement===btn)openDrop(null);},210);});
  d.addEventListener('focusin',()=>{if(!suppressFocus&&matchMedia('(hover:hover)').matches)openDrop(d);});
  d.addEventListener('focusout',e=>{if(!d.contains(e.relatedTarget))closeTimer=setTimeout(()=>{if(!d.contains(document.activeElement)&&!d.matches(':hover'))openDrop(null);},120);});
  btn.addEventListener('click',e=>{const desktopMouse=e.detail>0&&matchMedia('(hover:hover)').matches;
    openDrop(desktopMouse||btn.getAttribute('aria-expanded')==='false'?d:null);});
  btn.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();openDrop(d);d.querySelector('.drop-panel a')?.focus();}});
}
nav.querySelectorAll('[data-hint]').forEach(a=>{
  function tip(){$('[data-tip]',nav).textContent=a.dataset.hint;}
  a.addEventListener('pointerenter',tip);a.addEventListener('focus',tip);
});
mobile.onclick=()=>{const open=nav.classList.toggle('mobile-open');mobile.setAttribute('aria-expanded',String(open));mobile.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');if(!open)openDrop(null);};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.drop'))openDrop(null);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#dialogo').open){const act=drops.find(x=>$('button',x).getAttribute('aria-expanded')==='true');if(act){suppressFocus=true;openDrop(null);$('button',act).focus();suppressFocus=false;}else if(nav.classList.contains('mobile-open')){hideMobile();mobile.focus();}}});
nav.addEventListener('click',e=>{if(e.target.closest('a'))hideMobile();});
const titles={inicio:'Inicio',mis:'Mis citas','mis-citas':'Mis citas',reservar:'Reservar cita',admin:'Administración',ingresar:'Ingresar',registro:'Registro',contacto:'Contacto',modelo:'Ayuda del sistema',equipo:'Equipo del proyecto'};
async function route(){
  hideMobile();if($('#dialogo').open)$('#dialogo').close();
  const [name='inicio',sub='']=location.hash.replace(/^#/,'').split('/');
  if(name==='contenido'){main().focus();return;}
  setAgendaRefresh();
  const key=name||'inicio';state.route=key;state.sub=sub;state.version++;
  if(key!=='reservar')state.edit=null;document.title=(titles[key]||'Inicio')+' · Mi Cita Asikuy';accountNav();
  nav.querySelectorAll('.nav-item').forEach(b=>{const selected=(b.getAttribute('href')==='#'+key)||(key==='modelo'&&b.getAttribute('aria-controls')==='menu-ayuda')||(['reservar','mis-citas'].includes(key)&&b.getAttribute('aria-controls')==='menu-citas');if(selected)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  window.scrollTo({top:0,behavior:'instant'});
  switch(key){case 'inicio':home();break;case 'reservar':bookingPage();break;case 'mis-citas':await mine();break;case 'admin':await panel(sub||'agenda');break;case 'ingresar':login();break;case 'registro':register(sub);break;case 'contacto':contact();break;case 'modelo':modelPage(sub||'inicio');break;case 'equipo':credits();break;default:main().innerHTML='<div class="shell page-inner">'+heading('Navegación','Página no encontrada')+linkButton('inicio','Volver al inicio')+'</div>';}
}
async function start(){
  icons();try{await refresh();}catch(err){main().innerHTML='<div class="shell page-inner">'+empty('help','No se pudo conectar con la agenda.',err.message)+'<button class="btn primary" id="retry-portal">Volver a intentar</button></div>';$('#retry-portal').onclick=start;return;}
  if(!location.hash && state.session.usuario?.rol==='administrador')history.replaceState(null,'',location.pathname+'#admin');
  window.addEventListener('hashchange',route);await route();
}
start();
