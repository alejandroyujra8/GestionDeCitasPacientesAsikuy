const paths={
 menu:'M4 6h16M4 12h16M4 18h16',close:'m6 6 12 12M18 6 6 18',chevron:'m6 9 6 6 6-6',calendar:'M7 3v4m10-4v4M4 10h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1ZM8 14h2m4 0h2m-8 3h2',user:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 8 0 0 1 16 0v2',pin:'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0ZM14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',phone:'m7 3 3 5-2 2c1.6 2.9 3.2 4.3 6 6l2-2 5 3-1 3C11 23 1 12 4 4z',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2',check:'m4 12 5 5L20 6',book:'M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1ZM12 6v14',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',layers:'m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5',bell:'M6 15v-5a6 6 0 0 1 12 0v5l2 3H4zM10 21h4',play:'M7 4v16l13-8z',shield:'M12 3 4 6v5c0 5 3 8 8 11 5-3 8-6 8-11V6zM8 12l3 3 6-7',mail:'M3 5h18v14H3zM3 6l9 7 9-7',expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 3v.1',logout:'M9 4H4v16h5m5-12 4 4-4 4m-5-4h9',tooth:'M4 7c0-4 4-5 8-3 4-2 8-1 8 3 0 4-3 13-5 13-1 0 0-7-3-7s-2 7-3 7C7 20 4 11 4 7Z',plus:'M12 5v14M5 12h14',map:'m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2ZM9 3v15m6-12v15',history:'M4 9a8 8 0 1 1-1 6m0-7 1 4 4-2m4-4v6l4 2'};
export const icon=(name)=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[name]||paths.help)+'"/></svg>';
export function icons(root=document){root.querySelectorAll('[data-icon]').forEach(e=>e.outerHTML=icon(e.dataset.icon));}
export const esc=(v)=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
export const $=(s,r=document)=>r.querySelector(s);
export const main=()=>$('#contenido');
export const dayNames=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
export const fmt=(day,options={weekday:'long',day:'numeric',month:'long'})=>new Intl.DateTimeFormat('es-BO',{...options,timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'));
export const plusDays=(date,delta)=>new Date(new Date(date+'T12:00:00Z').getTime()+delta*86400000).toISOString().slice(0,10);
export const state={session:null,booking:null,edit:null,route:'',sub:'',version:0};
let refreshView=null;
export function setAgendaRefresh(handler=null){refreshView=handler;}
function refreshVisibleAgenda(){
  if(document.visibilityState==='visible' && !document.querySelector('dialog[open]') && !document.activeElement?.matches('input,select,textarea'))refreshView?.(true);
}
window.setInterval(refreshVisibleAgenda,30000);
document.addEventListener('visibilitychange',refreshVisibleAgenda);
window.addEventListener('focus',refreshVisibleAgenda);
export async function api(path,body){
  if(document.documentElement.dataset.agenda==='dispositivo'){
    const { solicitar }=await import('./dispositivo.js');
    return solicitar(path,body);
  }
  const res=await fetch('./api/'+path,{method:body===undefined?'GET':'POST',credentials:'same-origin',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});
  let data;try{data=await res.json()}catch{throw Error('El servidor no respondió. Reintenta en unos segundos.');}
  if(!res.ok)throw Object.assign(Error(data.error||'Hubo un problema con la solicitud.'),{status:res.status});return data;
}
export function go(hash){if(location.hash==='#'+hash)window.dispatchEvent(new Event('hashchange'));else location.hash=hash;}
export function notice(msg){const e=$('#aviso');e.textContent=msg;e.classList.add('visible');clearTimeout(notice.timer);notice.timer=setTimeout(()=>e.classList.remove('visible'),4900);}
export const badge=(state)=>'<span class="badge b-'+esc(state)+'">'+esc(state[0].toUpperCase()+state.slice(1))+'</span>';
export function setBusy(btn,locked){if(btn){btn.disabled=locked;btn.setAttribute('aria-busy',String(locked));}}
export function status(form,msg){const e=form.querySelector('[role=alert]');if(e)e.textContent=msg;}
export function showDialog(title,content){
  const d=$('#dialogo');if(d.open)d.close();d.className='';d.innerHTML='<header class="dialog-head"><h2 id="dialog-title">'+esc(title)+'</h2><button class="icon-button" aria-label="Cerrar">'+icon('close')+'</button></header><div class="dialog-body">'+content+'</div>';
  d.querySelector('.icon-button').onclick=()=>d.close();d.onclick=e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close();}};d.showModal();return d;
}
export const heading=(label,title,body='')=>'<div class="section-title"><p class="eyebrow">'+esc(label)+'</p><h1>'+esc(title)+'</h1>'+(body?'<p class="lead">'+esc(body)+'</p>':'')+'</div>';
export const empty=(ico,title,copy='')=>'<div class="empty">'+icon(ico)+'<div><strong>'+esc(title)+'</strong>'+(copy?'<p>'+esc(copy)+'</p>':'')+'</div></div>';
export const linkButton=(href,label,ico,cls='primary')=>'<a class="btn '+cls+'" href="#'+href+'">'+(ico?icon(ico):'')+esc(label)+'</a>';
