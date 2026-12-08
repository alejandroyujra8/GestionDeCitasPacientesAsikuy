import { $, main, esc, icon, heading, showDialog, go, fmt, plusDays, state, api, notice, badge, empty, linkButton, setBusy, status, setAgendaRefresh } from './ui.js';
const DRAFT='asikuy.solicitud';
export function draft(loadOnly=true,v){
  try{if(loadOnly){const d=JSON.parse(sessionStorage.getItem(DRAFT)||'null');return d&&d.fecha>=state.session.hoy&&d.fecha<=state.session.limite?d:null;}
    if(v)sessionStorage.setItem(DRAFT,JSON.stringify(v));else sessionStorage.removeItem(DRAFT);
  }catch{}return null;
}
export const defaultDay=()=>{const s=state.session;let d=s.hora>='16:30'?plusDays(s.hoy,1):s.hoy;return new Date(d+'T12:00:00Z').getUTCDay()===0?plusDays(d,1):d;};
export function widget(){return '<div class="box booking-box" data-booking><div class="booking-grid"><div class="booking-left"><div class="field-title">'+icon('calendar')+'Elige el día</div><div class="days" data-days></div><div class="form-grid"><label>Otra fecha<input class="field" type="date" data-date></label><label>Profesional<select class="field" data-doctor><option value="">Todos los profesionales</option></select></label></div></div><div class="booking-right"><div class="field-title">'+icon('clock')+'Horarios disponibles</div><div data-slots aria-live="polite"><div class="loading">Consultando horarios…</div></div></div></div></div>';}
export function bindBooking({edit=null}={}){
  const root=$('[data-booking]');if(!root)return;
  const date=$('[data-date]',root), doctor=$('[data-doctor]',root), slots=$('[data-slots]',root),days=$('[data-days]',root);
  const saved=edit?null:draft();const session=state.session;
  let day=saved?.fecha||defaultDay(),start=day, doc=edit?.odontologo_id||saved?.doctor||'',last=null,seq=0;
  let resume=state.route==='reservar' && session.usuario?.rol==='cliente' && saved?.horario_id;
  date.min=session.hoy;date.max=session.limite;
  function paintDays(){date.value=day;days.innerHTML=Array.from({length:7},(_,i)=>plusDays(start,i)).filter(d=>d<=date.max).map(d=>'<button class="day '+(d===day?'active':'')+'" aria-pressed="'+(d===day)+'" aria-label="'+esc(fmt(d))+'" data-day="'+d+'"><small>'+esc(fmt(d,{weekday:'short'}).replace('.',''))+'</small><b>'+Number(d.slice(-2))+'</b></button>').join('');
    days.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{day=b.dataset.day;load();});}
  function paintSlots(){
    const pros=last.profesionales.filter(p=>!doc||p.id===doc);
    let html='';
    for(const p of pros){
      const list=last.horarios.filter(s=>s.odontologo_id===p.id);
      if(!list.length)continue;
      html+='<p class="slot-doctor">'+esc(p.nombre)+'</p><div class="slot-list">'+list.map(s=>'<button class="slot" data-slot="'+esc(s.id)+'" aria-label="'+esc(s.hora+', '+p.nombre)+'">'+esc(s.hora)+'</button>').join('')+'</div>';
    }
    slots.innerHTML=html||empty('calendar','Sin horas libres para esta selección.','Prueba otro día o cambia el profesional.');
    slots.querySelectorAll('[data-slot]').forEach(btn=>btn.onclick=()=>choose(last.horarios.find(t=>t.id===btn.dataset.slot)));
  }
  async function load(quiet=false){
    const mine=++seq;
    if(!quiet){paintDays();slots.innerHTML='<p class="loading">Consultando horarios…</p>';}
    try{const res=await api('disponibilidad?fecha='+encodeURIComponent(day));if(mine!==seq||!root.isConnected)return;
      if(quiet && JSON.stringify(last?.horarios)===JSON.stringify(res.horarios))return;
      last=res;
      doctor.innerHTML='<option value="">Todos los profesionales</option>'+res.profesionales.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.nombre)+'</option>').join('');doctor.value=doc;paintSlots();
      if(resume){
        const match=res.horarios.find(slot=>slot.id===resume);
        resume=false;
        if(match){choose(match);}else{draft(false,null);const tip=$('#draft-tip');if(tip)tip.textContent='El horario que elegiste ya está ocupado. Puedes elegir otro.';}
      }
    }catch(err){if(mine!==seq||!root.isConnected||(quiet&&last))return;slots.innerHTML=empty('help','No se pudieron cargar los horarios.',err.message)+'<button class="btn outline compact" data-retry>Reintentar</button>';slots.querySelector('button').onclick=load;}
  }
  async function choose(slot){
    if(!slot)return;const pro=last.profesionales.find(p=>p.id===slot.odontologo_id),role=state.session.usuario?.rol;
    if(role==='administrador'&&!edit){notice('Para reservar una cita personal, utiliza una cuenta de paciente.');return;}
    const choice={fecha:day,horario_id:slot.id,doctor:slot.odontologo_id};
    const detail='<div class="booked-summary"><strong>'+esc(fmt(day))+' · '+esc(slot.hora)+'</strong><span>'+esc(pro.nombre)+'</span></div>';
    if(!role){draft(false,choice);const d=showDialog('Continúa con tu cuenta',detail+'<p>Ingresa o regístrate como paciente para enviar la solicitud.</p><div class="actions">'+linkButton('ingresar','Ya tengo cuenta','','outline')+linkButton('registro/cliente','Crear cuenta de paciente','','primary')+'</div>');d.querySelectorAll('a').forEach(a=>a.onclick=()=>d.close());return;}
    const d=showDialog(edit?'Reprogramar cita':'Solicitar cita',detail+(edit?'<p>La nueva fecha volverá a recepción para su confirmación.</p>':'<p>Recepción podrá confirmar tu solicitud. Verás el estado en Mis citas.</p>')+'<p class="note section-note">Agenda académica de práctica. Usa datos de prueba.</p><form><div class="error" role="alert"></div><div class="actions"><button type="button" class="btn outline" data-back>Volver</button><button class="btn primary" type="submit">'+(edit?'Guardar nuevo horario':'Solicitar cita')+'</button></div></form>');
    $('button[data-back]',d).onclick=()=>d.close();$('form',d).onsubmit=async e=>{e.preventDefault();const f=e.currentTarget, btn=$('button[type=submit]',f);setBusy(btn,true);
      try{
        const base={fecha:day,horario_id:slot.id};
        if(edit)await api('citas/cambiar',{...base,id:edit.id,revision:edit.revision,accion:'reprogramar'});else await api('citas',base);
        d.close();draft(false,null);state.edit=null;notice(edit?'Nuevo horario guardado.':'Solicitud guardada.');go(role==='administrador'?'admin':'mis-citas');
      }catch(err){status(f,err.message);if(err.status===409){load();btn.disabled=true;}else setBusy(btn,false);}
    };
  }
  date.onchange=()=>{if(!date.value||!date.validity.valid){date.reportValidity();return;}day=date.value;start=day;load();};
  doctor.onchange=()=>{doc=doctor.value;if(last)paintSlots();};load();
  setAgendaRefresh(load);
  if(saved&&saved.horario_id){
    const tip=$('#draft-tip');if(tip)tip.textContent='Retomamos el horario que elegiste. Puedes revisarlo antes de enviar la solicitud.';
  }
}
export function bookingPage(){
  const edit=state.edit;main().innerHTML='<div class="shell page-inner">'+heading(edit?'Cambiar reserva':'Agenda en línea',edit?'Reprogramar cita':'Reserva tu cita',edit?'Selecciona el nuevo turno. Conservaremos la cita anterior hasta que guardes el cambio.':'Consulta horas libres para los próximos 60 días. Todos los horarios son de La Paz.')+(edit?'<div class="callout"><span>Cita actual · '+esc(fmt(edit.fecha))+' · '+esc(edit.hora)+'</span>'+linkButton(state.session.usuario.rol==='administrador'?'admin':'mis-citas','Volver sin cambiar','','outline compact')+'</div>':'<p class="site-intro" id="draft-tip"></p>')+widget()+'<p class="fine section-note">Duración de cada turno: 30 minutos. Agenda de práctica académica.</p></div>';bindBooking({edit});
}
export function gate(admin=false){
  main().innerHTML='<div class="shell page-inner">'+heading(admin?'Personal del consultorio':'Área del paciente',admin?'Acceso a administración':'Mis citas',admin?'Ingresa con tu cuenta autorizada para gestionar la agenda.':'Ingresa para ver tus citas, cambiar un horario o cancelar una solicitud.')+'<div class="actions">'+linkButton('ingresar','Ingresar','user')+linkButton('registro/'+(admin?'administrador':'cliente'),'Crear cuenta','','outline')+'</div></div>';
}
const upcoming=c=>c.fecha>state.session.hoy||(c.fecha===state.session.hoy&&c.hora>state.session.hora);
export function card(c,admin=false){
  const active=['solicitada','confirmada'].includes(c.estado),future=upcoming(c);
  const action=(name,label,cls='outline')=>'<button data-action="'+name+'" data-cita="'+esc(c.id)+'" class="btn compact '+cls+'">'+label+'</button>';
  let buttons='';
  if(admin&&c.estado==='solicitada')buttons+=action('confirmar','Confirmar','soft');
  if(admin&&!future&&c.estado==='confirmada')buttons+=action('atender','Marcar atendida','soft');
  if(active&&future)buttons+=action('reprogramar','Reprogramar');
  if(active&&(admin||future))buttons+=action('cancelar','Cancelar');
  return '<article class="appointment"><div class="when"><b>'+esc(c.hora)+'</b><small>'+esc(fmt(c.fecha,{day:'numeric',month:'short'}))+'</small></div><div class="details"><strong>'+esc(admin?c.paciente:c.profesional)+'</strong><p>'+esc(admin?c.profesional:fmt(c.fecha,{weekday:'long',year:'numeric',day:'numeric',month:'long'}))+'</p>'+badge(c.estado)+'</div><div class="actions">'+buttons+'</div></article>';
}
export function bindCitaActions(root,items,reload){
  root.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{
    const c=items.find(c=>c.id===b.dataset.cita), act=b.dataset.action;if(!c)return;
    if(act==='reprogramar'){state.edit=c;go('reservar');return;}
    const titles={cancelar:'Cancelar cita',confirmar:'Confirmar solicitud',atender:'Registrar atención'};
    const words={cancelar:'Al cancelar, el horario volverá a quedar disponible si todavía es futuro.',confirmar:'La cita aparecerá como confirmada en la cuenta del paciente.',atender:'La cita quedará registrada como atendida.'};
    const d=showDialog(titles[act],'<p><strong>'+esc(fmt(c.fecha))+' · '+esc(c.hora)+'</strong></p><p class="confirm-copy">'+esc(c.profesional)+'</p><p>'+words[act]+'</p><form><div class="error" role="alert"></div><div class="actions"><button type="button" class="btn outline" data-close>Volver</button><button type="submit" class="btn '+(act==='cancelar'?'danger':'primary')+'">'+titles[act]+'</button></div></form>');
    $('[data-close]',d).onclick=()=>d.close();$('form',d).onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,btn=$('[type=submit]',f);setBusy(btn,true);
      try{await api('citas/cambiar',{id:c.id,revision:c.revision,accion:act});d.close();notice('Cita actualizada.');await reload();}catch(err){status(f,err.message);if(err.status===409){reload();}else setBusy(btn,false);}
    };
  });
}
export async function mine(){
  const role=state.session.usuario?.rol;if(!role){gate();return;}if(role==='administrador'){go('admin');return;}
  main().innerHTML='<div class="shell page-inner">'+heading('Área del paciente','Mis citas','Consulta el estado de tus solicitudes y gestiona tus próximos turnos.')+'<div class="admin-bar"><div class="tabs" id="mis-tabs"><button class="tab active" data-tab="proximas">Próximas</button><button class="tab" data-tab="historial">Historial</button></div>'+linkButton('reservar','Solicitar otra cita','plus')+'</div><div class="box" id="lista-mias" aria-live="polite">Cargando citas…</div></div>';
  const root=$('#lista-mias');let filter='proximas',records=[],sequence=0;
  function render(){const front=c=>upcoming(c)&&['solicitada','confirmada'].includes(c.estado);let list=records.filter(c=>filter==='proximas'?front(c):!front(c));if(filter==='historial')list=list.reverse();root.innerHTML=list.length?list.map(c=>card(c)).join(''):empty('calendar',filter==='proximas'?'No tienes citas próximas.':'Todavía no hay citas en el historial.',filter==='proximas'?'Puedes solicitar un horario en la agenda.':'Las citas pasadas o canceladas aparecen aquí.');bindCitaActions(root,list,load);}
  async function load(quiet=false){
    const version=++sequence;
    try{const res=await api('mis-citas');if(!root.isConnected||version!==sequence)return;
      if(quiet && JSON.stringify(records)===JSON.stringify(res.citas))return;
      records=res.citas;render();
    }catch(err){if(!quiet && root.isConnected && version===sequence)root.textContent=err.message;}
  }
  setAgendaRefresh(load);
  $('#mis-tabs').onclick=e=>{const btn=e.target.closest('[data-tab]');if(!btn)return;filter=btn.dataset.tab;$('#mis-tabs').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===btn));render();};await load();
}
