(function () {
  'use strict';
  const data = window.ASIKUY;
  const rules = window.AsikuyAgenda;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const escapeHTML = text => String(text).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const documentDate = (doc, long=false) => new Intl.DateTimeFormat('es', {day:'2-digit',month:long?'long':'short',year:'numeric',timeZone:'UTC'}).format(new Date(`${doc.updated || data.project.published}T12:00:00Z`)).replace(/\./g,'');
  let filter = 'todos';
  let lastSection = '#documentacion';
  let returnFocus = null;
  let toastTimer;

  function card(doc) {
    return `<a class="document-card document-card-simple" href="#documento/${doc.id}" aria-label="Leer ${escapeHTML(doc.title)}"><div class="document-copy"><div class="card-meta"><span class="document-number">${doc.number}</span><span class="category-label">${data.categories[doc.category]}</span><span>${doc.minutes} MIN</span></div><h3>${doc.title}</h3><p>${doc.description}</p><div class="card-bottom"><span>Leer documento</span><span class="card-arrow">${icon('arrow-up-right')}</span></div></div></a>`;
  }
  function diagramCard(diagram) {
    const model=diagram.document==='ambiental'?'ambiental':diagram.document==='datos'?'datos':'comportamiento';
    return `<article class="diagram-card" data-model="${model}"><button class="diagram-thumbnail" data-diagram="${diagram.id}" aria-label="Ampliar ${escapeHTML(diagram.title)}"><img src="./assets/diagrams/${diagram.id}.png" alt="${escapeHTML(diagram.title)}" loading="lazy"><span class="diagram-preview-hint">${icon('search')} Abrir imagen</span></button><div class="diagram-card-copy"><p class="diagram-category">${diagram.number} / ${diagram.group}</p><h3>${diagram.title}</h3><p>${diagram.description}</p><div class="diagram-card-actions"><button class="button button-dark" data-diagram="${diagram.id}" aria-label="Ver ${escapeHTML(diagram.title)}">Ver imagen ${icon('arrow-up-right')}</button><a class="text-link" href="#documento/${diagram.document}">Explicación</a></div></div></article>`;
  }
  $('#diagrams-grid').innerHTML=data.diagrams.filter(d=>d.family==='estructurado').map(diagramCard).join('');
  const company=data.company;
  $('#company-about').textContent=company.about;
  $('#company-activity').textContent=company.activity;
  $('#company-professionals').innerHTML=company.professionals.map((person,i)=>`<article class="professional-card"><div class="professional-top"><span class="professional-monogram" aria-hidden="true">${escapeHTML(person.initials)}</span><span class="professional-number">${String(i+1).padStart(2,'0')} / ASIKUY</span></div><p class="professional-role">${escapeHTML(person.role)}</p><h3>${escapeHTML(person.name)}</h3><p>${escapeHTML(person.description)}</p><div class="professional-areas" aria-label="Áreas de atención">${person.areas.map(area=>`<span>${escapeHTML(area)}</span>`).join('')}</div></article>`).join('');
  $('#contact-address').textContent=company.address;
  $('#contact-phone').textContent=company.phone;
  $('#contact-phone').href=`tel:+${company.whatsapp}`;
  $('#contact-email').textContent=company.email;
  $('#contact-email').href=`mailto:${company.email}`;
  $('#contact-website').href=company.website;
  $('#contact-website').textContent=company.websiteLabel+' ↗';
  $('#contact-instagram').href=company.instagram;
  $('#contact-instagram').textContent=company.instagramLabel+' ↗';
  $('#contact-whatsapp').href=`https://wa.me/${company.whatsapp}`;
  const mapQuery=encodeURIComponent(company.mapQuery);
  const mapUrl=`https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  $('#contact-map').innerHTML=`<iframe title="Ubicación de Asikuy en La Paz" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${mapQuery}&output=embed"></iframe><a href="${mapUrl}" target="_blank" rel="noopener">Abrir ubicación en Google Maps ↗</a>`;
  // Las tablas indican cuándo tienen columnas fuera de la vista.
  const scrollObserver=new ResizeObserver(entries=>entries.forEach(({target})=>{
    const overflow=target.clientWidth>0 && target.scrollWidth>target.clientWidth+2;
    target.classList.toggle('has-overflow',overflow);
    if(overflow){target.tabIndex=0;target.setAttribute('role','region');target.setAttribute('aria-label','Tabla con desplazamiento horizontal');}
    else {target.removeAttribute('tabindex');target.removeAttribute('role');target.removeAttribute('aria-label');}
  }));
  function prepareScrollAreas(root=document){root.querySelectorAll('.table-wrap').forEach(el=>scrollObserver.observe(el));}
  prepareScrollAreas();
  $$('.diagram-model-filter').forEach(button=>button.addEventListener('click',()=>{
    const selected=button.dataset.modelFilter;
    $$('.diagram-model-filter').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',b===button?'true':'false');});
    $$('#diagrams-grid .diagram-card').forEach(card=>{card.hidden=selected!=='todos' && card.dataset.model!==selected;});
    const count=$$('#diagrams-grid .diagram-card').filter(card=>!card.hidden).length;
    $('#diagram-filter-status').textContent=`${count} ${count===1?'diagrama disponible':'diagramas disponibles'}.`;
  }));
  function renderDocuments() {
    const query = normalize($('#document-search').value.trim());
    const matches = data.documents.filter(doc => !['teoria','estudio'].includes(doc.category) && (filter === 'todos' || doc.category === filter) && normalize(`${doc.title} ${doc.description} ${doc.body.replace(/<[^>]*>/g,' ')} ${data.categories[doc.category]}`).includes(query));
    $('#document-grid').innerHTML = matches.map(card).join('');
    $('#empty-state').hidden = !!matches.length;
    $('#search-status').textContent = `${matches.length} documento${matches.length !== 1 ? 's' : ''} encontrado${matches.length !== 1 ? 's' : ''}.`;
  }
  $('#total-docs').textContent = data.documents.filter(d=>!['teoria','estudio'].includes(d.category)).length;
  renderDocuments();
  $$('.filter-button').forEach(button => button.addEventListener('click', () => {
    filter = button.dataset.filter;
    $$('.filter-button').forEach(b => {b.classList.toggle('active',b === button);b.setAttribute('aria-pressed',b === button ? 'true' : 'false');});
    renderDocuments();
  }));
  $('#document-search').addEventListener('input',renderDocuments);
  $('#clear-search').addEventListener('click',() => {$('#document-search').value = '';$('.filter-button[data-filter="todos"]').click();$('#document-search').focus();});
  $('#journal-list').innerHTML = data.journal.map(entry => {
    const tag = entry.document ? 'a' : 'article';
    return `<${tag} ${entry.document ? `href="#documento/${entry.document}"` : ''} class="journal-entry ${entry.upcoming ? 'upcoming' : ''}"><div class="journal-date"><strong>${entry.day}</strong><span>${entry.month}<br>${entry.year}</span></div><div><h3 class="journal-title">${entry.title}</h3><p class="journal-description">${entry.description}</p></div><span class="journal-tag">${entry.tag}</span><span class="card-arrow" aria-hidden="true">${icon(entry.upcoming ? 'clock' : 'arrow-up-right')}</span></${tag}>`;
  }).join('');

  const menuButton = $('.menu-toggle');
  menuButton.addEventListener('click',() => {const open = menuButton.getAttribute('aria-expanded') !== 'true';menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open ? 'Cerrar menú' : 'Abrir menú');$('#mobile-nav').hidden = !open;});
  $$('#mobile-nav a').forEach(a => a.addEventListener('click',() => {menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Abrir menú');$('#mobile-nav').hidden = true;}));
  function syncModalState() {document.body.classList.toggle('modal-open',!!$('dialog[open]'));}
  function openDialog(dialog) {if (!dialog.open) dialog.showModal();syncModalState();}
  function closeDialog(dialog) {if (dialog.open) dialog.close();syncModalState();}
  $$('dialog').forEach(dialog => dialog.addEventListener('close',syncModalState));
  function onBackdrop(dialog, fn) {dialog.addEventListener('click',event => {if(event.target !== dialog) return;const r=dialog.getBoundingClientRect();if(event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) fn();});}

  function docBody(doc) {
    return doc.body.replace(/\{\{diagram:([a-z-]+):([^}]+)\}\}/g, (_, id, title) => `<figure class="article-diagram"><img src="./assets/diagrams/${id}.png" alt="${escapeHTML(title)}" width="${data.diagrams.find(d=>d.id===id).width}" height="${data.diagrams.find(d=>d.id===id).height}" loading="lazy"><figcaption class="diagram-actions"><span>${escapeHTML(title)}</span><button class="button button-light" data-diagram="${id}">Ver más grande ${icon('arrow-up-right')}</button></figcaption></figure>`);
  }
  function renderDocument(id) {
    const doc = data.documents.find(d => d.id === id);
    const reader = $('#reader-dialog');
    if(!reader.open) returnFocus = document.activeElement;
    if (!doc) {
      $('#reader-article').innerHTML='<h1 id="reader-title">Documento no encontrado</h1><div class="article-body"><p>Esta dirección no corresponde a un documento disponible.</p><p><a href="#documentacion">Volver a la biblioteca</a></p></div>';
      document.title='Documento no encontrado — Asikuy';
    } else {
      const related = (doc.related || []).map(id => data.documents.find(d => d.id === id)).filter(Boolean);
      $('#reader-article').innerHTML = `<p class="eyebrow">${data.categories[doc.category].toUpperCase()} / DOCUMENTO ${doc.number}</p><h1 id="reader-title">${doc.title}</h1><p class="article-description">${doc.description}</p><div class="article-meta"><span>${data.categories[doc.category]}</span><span>${documentDate(doc,true)}</span><span>${doc.minutes} min de lectura</span></div><div class="article-body">${docBody(doc)}</div><aside class="article-related" aria-label="Documentos relacionados"><p>OTROS DOCUMENTOS</p><div>${related.map(d=>`<a href="#documento/${d.id}">${d.title} ↗</a>`).join('')}</div></aside>`;
      document.title=`${doc.title} — Asikuy`;
    }
    prepareScrollAreas($('#reader-article'));
    $('#reader-scroll').scrollTop=0;
    openDialog(reader);
    // El título recibe el foco para anunciar el nuevo documento sin mover la página.
    const title=$('#reader-title');title.setAttribute('tabindex','-1');title.focus({preventScroll:true});
  }
  let currentPage='inicio';
  const pageNames={'inicio':'Inicio','empresa':'Empresa','marco-teorico':'Marco teórico','analisis-estructurado':'Análisis estructurado','modelo-ambiental':'Modelo ambiental','modelo-comportamiento':'Modelo de comportamiento','orientado-objetos':'Orientado a objetos','objetivos':'Objetivos','contactos':'Contactos'};
  const aliases={'diagramas':'analisis-estructurado','documentacion':'analisis-estructurado','proyecto':'analisis-estructurado','uml':'orientado-objetos','prototipo':'inicio','bitacora':'inicio','equipo':'inicio'};
  function showPage(name){
    currentPage=pageNames[name]?name:'inicio';
    $$('[data-page-view]').forEach(view=>view.hidden=view.dataset.pageView!==currentPage);
    const group=['modelo-ambiental','modelo-comportamiento'].includes(currentPage)?'analisis-estructurado':currentPage;
    $$('nav [data-page-link]').forEach(link=>{const active=link.dataset.pageLink===group;link.classList.toggle('active',active);if(link.tagName==='A'){if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');}});
  }
  function route() {
    if (location.hash.startsWith('#documento/')) {
      const id=location.hash.slice('#documento/'.length);
      const doc=data.documents.find(d=>d.id===id);
      const destination=data.documentDestinations[id] || (doc?.category==='estudio'?'marco-teorico':doc?.category==='teoria'?'orientado-objetos':'analisis-estructurado');
      const page=destination.split('/')[0];
      if(currentPage!==page){showPage(page);lastSection=`#${destination}`;}
      renderDocument(id);
    } else {
      const fragment=location.hash.slice(1)||'inicio';
      if(fragment==='contenido'){
        $('#contenido').focus({preventScroll:true});
        $('#contenido').scrollIntoView({block:'start'});
        return;
      }
      const [base,section]=fragment.split('/');
      const page=pageNames[base]?base:aliases[base]||'inicio';
      lastSection=location.hash||'#inicio';
      closeDialog($('#reader-dialog'));closeDialog($('#diagram-dialog'));
      showPage(page);
      const sectionTitle=window.AsikuyStructure.sectionTitle(page,section);
      document.title=`${sectionTitle||pageNames[page]} — Asikuy · Cuaderno de proyecto`;
      window.AsikuyStructure.markSection(page,section||data.studyPages[page]?.sections[0].id);
      requestAnimationFrame(()=>{
        const target=sectionTitle?document.getElementById(`${page}-${section}`):aliases[base]?document.getElementById(base):null;
        if(target)target.scrollIntoView({block:'start',behavior:'instant'});else window.scrollTo({top:0,behavior:'instant'});
        const heading=target?.querySelector('h2')||$(`[data-page-view="${page}"] h1`);
        if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});}
      });
    }
  }
  function closeReader() {
    if(location.hash.startsWith('#documento/')) location.hash=lastSection;
    else closeDialog($('#reader-dialog'));
    if(returnFocus && returnFocus.isConnected) returnFocus.focus({preventScroll:true});
  }
  window.addEventListener('hashchange',route);
  $('#reader-close').addEventListener('click',closeReader);
  $('#reader-dialog').addEventListener('cancel',event=>{event.preventDefault();closeReader();});
  onBackdrop($('#reader-dialog'),closeReader);
  let diagramZoom = 100;
  function setDiagramZoom(value) {
    diagramZoom=Math.max(75,Math.min(300,value));
    $('#diagram-image').style.width=`${diagramZoom}%`;
    $('#diagram-zoom-value').textContent=`${diagramZoom} %`;
    $('#diagram-zoom-out').disabled=diagramZoom===75;
    $('#diagram-zoom-in').disabled=diagramZoom===300;
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-diagram]');if(!button) return;
    const diagram=data.diagrams.find(item=>item.id===button.dataset.diagram);if(!diagram) return;
    const path=`./assets/diagrams/${diagram.id}.png`;
    $('#diagram-title').textContent=diagram.title;
    $('#diagram-explanation').textContent=diagram.guide;
    $('#diagram-image').src=path;$('#diagram-image').alt=diagram.title;
    $('#diagram-download').href=path;
    $('#diagram-download').download=`asikuy-${diagram.id}.png`;
    $('#diagram-original').href=path;
    $('#diagram-document').href=`#documento/${diagram.document}`;
    setDiagramZoom(100);
    openDialog($('#diagram-dialog'));
    $('.diagram-viewport').scrollTop=0;$('.diagram-viewport').scrollLeft=0;
  });
  $('#diagram-zoom-out').addEventListener('click',()=>setDiagramZoom(diagramZoom-25));
  $('#diagram-zoom-in').addEventListener('click',()=>setDiagramZoom(diagramZoom+25));
  $('#diagram-zoom-reset').addEventListener('click',()=>setDiagramZoom(100));
  $('#diagram-document').addEventListener('click',()=>closeDialog($('#diagram-dialog')));
  $('#diagram-close').addEventListener('click',()=>closeDialog($('#diagram-dialog')));
  onBackdrop($('#diagram-dialog'),()=>closeDialog($('#diagram-dialog')));
  $('#reader-print').addEventListener('click',()=>{$('#reader-dialog').classList.add('print-active');window.print();});
  window.addEventListener('afterprint',()=>$('#reader-dialog').classList.remove('print-active'));
  document.addEventListener('keydown',event=>{
    if(event.key==='/' && !$('dialog[open]') && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)) {event.preventDefault();location.hash='#documentacion';$('#document-search').focus({preventScroll:true});}
    if(event.key==='Escape' && !$('#mobile-nav').hidden) {menuButton.click();menuButton.focus();}
  });
  $$('nav details').forEach(details=>{
    const summary=details.querySelector(':scope > summary');
    summary.setAttribute('aria-expanded',String(details.open));
    details.addEventListener('toggle',()=>{
      summary.setAttribute('aria-expanded',String(details.open));
      if(details.open && details.classList.contains('nav-dropdown'))$$('.nav-dropdown').forEach(other=>{if(other!==details)other.open=false;});
    });
  });
  document.addEventListener('click',event=>{
    if(event.target.closest('nav a,nav button')){
      $$('nav details[open]').forEach(d=>d.open=false);
      $('#mobile-nav').hidden=true;menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Abrir menú');
      const link=event.target.closest('a');
      if(link&&link.hash===location.hash)route();
    }else if(!event.target.closest('.nav-dropdown'))$$('.nav-dropdown[open]').forEach(d=>d.open=false);
  });
  document.addEventListener('keydown',event=>{if(event.key==='Escape')$$('nav details[open]').forEach(d=>d.open=false);});
  route();

  // Agenda interactiva, con persistencia local en el navegador.
  const storageKey='asikuy-agenda-demo-v1';
  let storageAvailable=true;
  let appointments=rules.initial();
  try {
    const raw=localStorage.getItem(storageKey);
    if(raw) {
      const parsed=JSON.parse(raw);
      if(Array.isArray(parsed) && parsed.length <= 300 && parsed.every(rules.validRecord) && new Set(parsed.map(a=>a.id)).size===parsed.length) appointments=parsed;
    }
  } catch {storageAvailable=false;}
  const form=$('#appointment-form');
  const labels={pendiente:'Pendiente',confirmada:'Confirmada',atendida:'Atendida',cancelada:'Cancelada',no_asistio:'No asistió'};
  form.elements.time.innerHTML='<option value="">Seleccionar</option>'+rules.slots.map(slot=>`<option>${slot}</option>`).join('');
  function toast(message) {clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').classList.add('visible');toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),4200);}
  function save() {
    try {localStorage.setItem(storageKey,JSON.stringify(appointments));}
    catch {if(storageAvailable) toast('Los cambios seguirán disponibles durante esta sesión. El navegador no permitió guardarlos.');storageAvailable=false;}
  }
  function renderAgenda() {
    const date=$('#demo-date').value;
    const items=appointments.filter(a=>a.date===date).sort((a,b)=>a.time.localeCompare(b.time)||a.dentist.localeCompare(b.dentist));
    $('#demo-list').innerHTML=items.length ? items.map(a=>{
      const closed=rules.terminal.includes(a.status);
      return `<article class="demo-item ${a.status==='cancelada'?'cancelled':''}"><div class="demo-item-header"><time>${a.time} – ${endTime(a.time)}</time><span class="demo-status ${a.status==='pendiente'?'pending':a.status==='cancelada'?'cancelled':''}">${labels[a.status]}</span></div><h4>${escapeHTML(a.patient)}</h4><p>${escapeHTML(a.reason)} · ${escapeHTML(rules.dentistLabels[a.dentist])}</p>${!closed?`<div class="demo-item-actions">${a.status==='pendiente'?`<button data-action="confirm" data-id="${escapeHTML(a.id)}">Confirmar</button>`:''}<button data-action="edit" data-id="${escapeHTML(a.id)}">Reprogramar</button><button data-action="attend" data-id="${escapeHTML(a.id)}">Atendida</button><button data-action="absent" data-id="${escapeHTML(a.id)}">No asistió</button><button data-action="cancel" data-id="${escapeHTML(a.id)}">Cancelar cita</button></div>`:''}</article>`;
    }).join('') : '<div class="demo-empty">No hay citas en esta fecha.<br>Puedes programar una desde el formulario.</div>';
  }
  function endTime(time) {const [h,m]=time.split(':').map(Number);return `${String(h+(m===30?1:0)).padStart(2,'0')}:${m===30?'00':'30'}`;}
  function resetForm() {
    form.reset();form.elements.id.value='';form.elements.date.value=$('#demo-date').value || '2026-10-27';
    form.elements.patient.disabled=false;form.elements.reason.disabled=false;
    $('#appointment-form-title').textContent='Nueva cita';$('#save-appointment').innerHTML=`Guardar cita ${icon('arrow-up-right')}`;$('#cancel-edit').hidden=true;setMessage('');
  }
  function setMessage(message,error=false) {$('#form-message').textContent=message;$('#form-message').classList.toggle('error',error);}
  $$('[data-open-demo]').forEach(button=>button.addEventListener('click',()=>{renderAgenda();openDialog($('#demo-dialog'));}));
  $('#demo-close').addEventListener('click',()=>closeDialog($('#demo-dialog')));
  onBackdrop($('#demo-dialog'),()=>closeDialog($('#demo-dialog')));
  $('#demo-date').addEventListener('change',()=>{renderAgenda();resetForm();});
  $('#cancel-edit').addEventListener('click',resetForm);
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const previous=appointments.find(a=>a.id===form.elements.id.value);
    const candidate={id:previous?.id || (window.crypto?.randomUUID ? window.crypto.randomUUID() : `cita-${Date.now()}-${Math.random().toString(36).slice(2)}`),patient:form.elements.patient.value,dentist:form.elements.dentist.value,date:form.elements.date.value,time:form.elements.time.value,reason:form.elements.reason.value,status:previous?.status || 'pendiente'};
    const error=rules.validate(candidate,appointments);if(error){setMessage(error,true);return;}
    if(previous) appointments=appointments.map(a=>a.id===previous.id?candidate:a);else appointments.push(candidate);
    save();$('#demo-date').value=candidate.date;renderAgenda();resetForm();setMessage(previous?'Cita reprogramada. Se conservó su estado.':'Cita registrada en estado pendiente.');toast(previous?'Cita reprogramada':'Cita registrada');
  });
  let pendingCancel=null;
  $('#demo-list').addEventListener('click',event=>{
    const button=event.target.closest('[data-action]');if(!button) return;
    const appointment=appointments.find(a=>a.id===button.dataset.id);if(!appointment) return;
    if(button.dataset.action==='edit') {
      form.elements.id.value=appointment.id;form.elements.patient.value=appointment.patient;form.elements.dentist.value=appointment.dentist;form.elements.date.value=appointment.date;form.elements.time.value=appointment.time;form.elements.reason.value=appointment.reason;
      form.elements.patient.disabled=true;form.elements.reason.disabled=true;
      $('#appointment-form-title').textContent='Reprogramar cita';$('#save-appointment').innerHTML=`Guardar cambios ${icon('check')}`;$('#cancel-edit').hidden=false;setMessage('Cambia la fecha, la hora o el odontólogo.');form.elements.date.focus();return;
    }
    if(button.dataset.action==='cancel') {
      pendingCancel=appointment.id;$('#confirm-description').textContent=`${appointment.patient} · ${appointment.date} · ${appointment.time}. Su registro se conservará y el horario quedará disponible.`;openDialog($('#confirm-dialog'));return;
    }
    const next={confirm:'confirmada',attend:'atendida',absent:'no_asistio'}[button.dataset.action];
    const error=rules.transition(appointment,next);if(error){toast(error);return;}
    appointment.status=next;save();renderAgenda();if(form.elements.id.value===appointment.id) resetForm();toast(`Cita actualizada: ${labels[next].toLowerCase()}`);
  });
  $('#keep-appointment').addEventListener('click',()=>{pendingCancel=null;closeDialog($('#confirm-dialog'));});
  $('#confirm-cancel').addEventListener('click',()=>{
    const appointment=appointments.find(a=>a.id===pendingCancel);
    if(appointment) {const error=rules.transition(appointment,'cancelada');if(!error){appointment.status='cancelada';save();renderAgenda();if(form.elements.id.value===appointment.id) resetForm();toast('Cita cancelada. El horario quedó disponible.');}else toast(error);}
    pendingCancel=null;closeDialog($('#confirm-dialog'));
  });
  $('#demo-reset').addEventListener('click',()=>{appointments=rules.initial();save();$('#demo-date').value='2026-10-27';renderAgenda();resetForm();toast('Se restablecieron las citas de la agenda.');});
  resetForm();
}());
