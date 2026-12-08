const ACTIVE_STATES = ['solicitada','confirmada'];
const DAY_MS = 86400000;
export const doctors = [
  { id:'mt', nombre:'Dr. Miguel Ángel Ticona', area:'Ortodoncia y rehabilitación oral' },
  { id:'vf', nombre:'Dra. Viviana Fernández Rojas', area:'Odontología general' },
];
class RequestError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function need(ok, status, message) { if (!ok) throw new RequestError(status,message); }
function response(data,status=200) {
  return Response.json(data,{status,headers:{'Cache-Control':'no-store','Vary':'Cookie','X-Content-Type-Options':'nosniff'}});
}
export function clock(now=Date.now()) {
  const local = new Date(now - 4*3600000).toISOString();
  return { hoy:local.slice(0,10), hora:local.slice(11,16), limite:new Date(now - 4*3600000 + 60*DAY_MS).toISOString().slice(0,10) };
}
function dayNumber(v) {
  need(typeof v==='string' && /^\d{4}-\d{2}-\d{2}$/.test(v),400,'Elige una fecha válida.');
  const d=new Date(v+'T12:00:00Z');
  need(Number.isFinite(+d) && d.toISOString().slice(0,10)===v,400,'Elige una fecha válida.');
  return d.getUTCDay();
}
const trim = (v) => typeof v==='string'?v.trim():'';
const lower = v=>trim(v).toLowerCase();
function isFuture(day,hour,now) {return day > now.hoy || (day === now.hoy && hour > now.hora);}
function bookingDay(v,now) {
  const week=dayNumber(v);
  need(v>=now.hoy && v<=now.limite,400,'Elige una fecha dentro de los próximos 60 días.');
  return week;
}
const statement=(db,s,...v)=>v.length?db.prepare(s).bind(...v):db.prepare(s);
const first=(db,s,...v)=>statement(db,s,...v).first();
const all=async(db,s,...v)=>(await statement(db,s,...v).all()).results;
const exec=(db,s,...v)=>statement(db,s,...v).run();
function requireChanges(result){need(result.meta.changes===1,409,'La agenda cambió. Actualiza la vista y vuelve a intentarlo.');}
export async function seedCatalog(db){
  if(await first(db,"SELECT clave FROM ajuste WHERE clave='catalogo'"))return;
  const writes=doctors.map(d=>statement(db,'INSERT OR IGNORE INTO odontologo(id,nombre,area) VALUES (?,?,?)',d.id,d.nombre,d.area));
  for(const [id,days,times] of [['mt',[1,3,5,6],['09:00','09:30','10:00','10:30','11:00','11:30']],['vf',[1,2,3,4,5],['14:00','14:30','15:00','15:30','16:00','16:30']]]){
    for(const day of days)for(const t of times)writes.push(statement(db,'INSERT OR IGNORE INTO horario(id,odontologo_id,dia_semana,hora,activo) VALUES(?,?,?,?,1)',id+'-'+day+'-'+t,id,day,t));
  }
  writes.push(statement(db,"INSERT OR IGNORE INTO ajuste(clave,valor) VALUES('catalogo','1')"));
  await db.batch(writes);
}
const joined = `SELECT c.id,c.fecha,c.hora,c.estado,c.revision,c.horario_id,h.odontologo_id,o.nombre AS profesional,
  u.nombre AS paciente FROM cita c JOIN horario h ON h.id=c.horario_id JOIN odontologo o ON o.id=h.odontologo_id
  JOIN paciente p ON p.id=c.paciente_id JOIN usuario u ON u.id=p.usuario_id`;
async function allowAdmin(db,env,identity,mode){
  if(!identity)return false;
  if(mode==='local') return Boolean(identity.localAdminGrant);
  if(mode==='dispositivo' && !await first(db,"SELECT id FROM usuario WHERE rol='administrador' LIMIT 1"))return true;
  const email=lower(identity.email);
  if(mode==='hosted' && email && email===lower(env.CLINIC_OWNER_EMAIL))return true;
  return !!await first(db,'SELECT correo FROM invitacion WHERE correo=? AND vence>?',email,Date.now());
}
function admin(user){need(user?.rol==='administrador',403,'Solo el personal de administración puede abrir esta sección.');}
async function registeredPatient(db,user){
  need(user?.rol==='cliente',403,'Regístrate como paciente para gestionar tus citas.');
  const p=await first(db,'SELECT id FROM paciente WHERE usuario_id=?',user.id);
  need(p,403,'Falta el perfil de paciente.');return p;
}
async function validateSlot(db,b,now){
  const day=trim(b.fecha),week=bookingDay(day,now);
  const slot=await first(db,'SELECT id,hora,dia_semana FROM horario WHERE id=? AND activo=1',trim(b.horario_id));
  need(slot && slot.dia_semana===week && isFuture(day,slot.hora,now),409,'Este horario ya no está disponible.');
  return {slot,day};
}
export async function registrarPerfil(db,env,identity,user,body,mode,credencial){
  need(identity,401,'Primero inicia sesión.');
  const name=trim(body.nombre), role=body.rol,phone=trim(body.telefono);
  need(name.length>=2 && name.length<=75,400,'Escribe tu nombre (de 2 a 75 caracteres).');
  need(['cliente','administrador'].includes(role),400,'Elige tu tipo de cuenta.');
  need(!phone || /^[+0-9 ()-]{6,22}$/.test(phone),400,'Revisa tu teléfono o deja el campo vacío.');
  const email=lower(identity.email);
  const cambios=[];
  if(role==='administrador'){
    if(user?.rol!==role)need(await allowAdmin(db,env,identity,mode),403,'Este correo necesita autorización de recepción.');
    cambios.push(user
      ? statement(db,"UPDATE usuario SET rol='administrador',nombre=? WHERE id=?",name,identity.id)
      : statement(db,'INSERT INTO usuario(id,nombre,correo,rol) VALUES(?,?,?,?)',identity.id,name,email,role));
    cambios.push(statement(db,'DELETE FROM invitacion WHERE correo=?',email));
  }else if(!user){
    cambios.push(statement(db,'INSERT INTO usuario(id,nombre,correo,rol) VALUES(?,?,?,?)',identity.id,name,email,role));
    cambios.push(statement(db,'INSERT INTO paciente(id,usuario_id,telefono) VALUES(?,?,?)',crypto.randomUUID(),identity.id,phone));
  }else need(user.rol===role,409,'Esta cuenta ya tiene un perfil de administración.');
  if(credencial)cambios.push(credencial);
  if(cambios.length)await db.batch(cambios);
  return {rol:role};
}

export async function handleClinic(req,env,identity,mode='hosted'){
  try {
    const db=env.DB, u=new URL(req.url), path=u.pathname.replace(/^.*?\/api\//,''),now=clock();
    need(db,503,'La agenda no está disponible en este momento.');
    let b={};
    if(req.method==='POST'){
      const origin=req.headers.get('origin');
      need(!origin || origin===u.origin,403,'Origen de solicitud no válido.');
      need((req.headers.get('content-type')||'').split(';')[0]==='application/json',415,'Envía un formulario válido.');
      const raw=await req.text();need(raw.length<12000,413,'El formulario es demasiado largo.');
      try{b=JSON.parse(raw)}catch{throw new RequestError(400,'El formulario no se pudo leer.');}
      need(b && typeof b==='object' && !Array.isArray(b),400,'Revisa el formulario.');
    }
    const method=req.method;
    if(path==='disponibilidad' && method==='GET'){
      const day=u.searchParams.get('fecha')||now.hoy, w=bookingDay(day,now);
      await seedCatalog(db);
      const slots=await all(db,`SELECT h.id,h.hora,h.odontologo_id FROM horario h WHERE h.dia_semana=? AND h.activo=1
        AND NOT EXISTS(SELECT 1 FROM cita c WHERE c.horario_id=h.id AND c.fecha=? AND c.estado <> 'cancelada')
        ORDER BY h.hora,h.odontologo_id`,w,day);
      const professionals=await all(db,'SELECT id,nombre,area FROM odontologo ORDER BY id');
      return response({fecha:day,profesionales:professionals,horarios:slots.filter(x=>isFuture(day,x.hora,now)),...now});
    }
    const user=identity?await first(db,'SELECT id,nombre,correo,rol FROM usuario WHERE id=?',identity.id):null;
    if(path==='sesion' && method==='GET')return response({modo:mode,identidad:identity?{nombre:identity.name,correo:identity.email}:null,usuario:user?{nombre:user.nombre,correo:user.correo,rol:user.rol}:null,puedeAdministrar:mode==='local'?false:await allowAdmin(db,env,identity,mode),...now});
    need(identity,401,'Inicia sesión para continuar.');
    if(path==='registro' && method==='POST')return response(await registrarPerfil(db,env,identity,user,b,mode),201);
    need(user,403,'Completa primero tu registro.');
    if(path==='mis-citas' && method==='GET'){
      const p=await registeredPatient(db,user);
      return response({citas:await all(db,joined+' WHERE c.paciente_id=? ORDER BY c.fecha,c.hora',p.id)});
    }
    if(path==='citas' && method==='POST'){
      const p=await registeredPatient(db,user), {slot,day}=await validateSlot(db,b,now), id=crypto.randomUUID();
      const r=await exec(db,`INSERT INTO cita(id,paciente_id,horario_id,fecha,hora,estado) SELECT ?,?,id,?,hora,'solicitada' FROM horario WHERE id=? AND activo=1`,id,p.id,day,slot.id);
      requireChanges(r);return response({id,estado:'solicitada'},201);
    }
    if(path==='citas/cambiar' && method==='POST'){
      const c=await first(db,'SELECT c.*,p.usuario_id FROM cita c JOIN paciente p ON p.id=c.paciente_id WHERE c.id=?',trim(b.id));
      need(c && (user.rol==='administrador'||c.usuario_id===user.id),404,'No se encontró la cita.');
      need(c.revision===b.revision && ACTIVE_STATES.includes(c.estado),409,'La cita ya cambió. Actualiza la vista.');
      const act=b.accion;
      if(act==='reprogramar'){
        need(isFuture(c.fecha,c.hora,now),409,'Solo se reprograman citas próximas.');
        const {slot,day}=await validateSlot(db,b,now);
        need(c.horario_id!==slot.id||c.fecha!==day,400,'Elige otro horario.');
        const r=await exec(db,`UPDATE cita SET horario_id=?,fecha=?,hora=?,estado='solicitada',revision=revision+1
          WHERE id=? AND revision=? AND EXISTS(SELECT 1 FROM horario WHERE id=? AND activo=1)`,slot.id,day,slot.hora,c.id,c.revision,slot.id);
        requireChanges(r);return response({estado:'solicitada'});
      }
      const transitions={cancelar:'cancelada',confirmar:'confirmada',atender:'atendida'};
      need(typeof act==='string' && Object.hasOwn(transitions,act),400,'La acción no es válida.');
      const next=transitions[act];
      if(act==='cancelar'){need(user.rol==='administrador'||isFuture(c.fecha,c.hora,now),409,'Esta cita ya pasó.');}
      else {
        admin(user);
        if(act==='confirmar')need(c.estado==='solicitada',409,'Solo se confirman solicitudes pendientes.');
        if(act==='atender')need(c.estado==='confirmada' && !isFuture(c.fecha,c.hora,now),409,'Solo se registran atenciones de citas confirmadas cuyo horario ya llegó.');
      }
      requireChanges(await exec(db,'UPDATE cita SET estado=?,revision=revision+1 WHERE id=? AND revision=?',next,c.id,c.revision));
      return response({estado:next});
    }
    if(path.startsWith('admin/'))admin(user);
    if(path==='admin/agenda' && method==='GET'){
      const day=u.searchParams.get('fecha')||now.hoy;dayNumber(day);
      return response({citas:await all(db,joined+' WHERE c.fecha=? ORDER BY c.hora,o.nombre',day)});
    }
    if(path==='admin/horarios' && method==='GET'){
      await seedCatalog(db);
      return response({horarios:await all(db,'SELECT * FROM horario ORDER BY odontologo_id,dia_semana,hora'),profesionales:await all(db,'SELECT * FROM odontologo ORDER BY id')});
    }
    if(path==='admin/horarios' && method==='POST'){
      if(b.accion==='activar'){
        need(typeof b.activo==='boolean',400,'Indica el estado de la franja.');
        requireChanges(await exec(db,'UPDATE horario SET activo=? WHERE id=?',+b.activo,trim(b.id)));
      }else{
        need(Number.isInteger(b.dia_semana) && b.dia_semana>=1 && b.dia_semana<=6 && /^([01]\d|2[0-3]):(00|30)$/.test(trim(b.hora)),400,'Elige un día de lunes a sábado y una hora en punto o media.');
        need(await first(db,'SELECT id FROM odontologo WHERE id=?',trim(b.odontologo_id)),400,'Elige un profesional.');
        await exec(db,'INSERT INTO horario(id,odontologo_id,dia_semana,hora,activo) VALUES(?,?,?,?,1)',crypto.randomUUID(),b.odontologo_id,b.dia_semana,b.hora);
      }
      return response({ok:true});
    }
    if(path==='admin/invitar' && method==='POST' && mode!=='local'){
      const email=lower(b.correo);need(email.length<=254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),400,'Revisa el correo.');
      await exec(db,'INSERT INTO invitacion(correo,creada_por,vence) VALUES(?,?,?) ON CONFLICT(correo) DO UPDATE SET creada_por=excluded.creada_por,vence=excluded.vence',email,user.id,Date.now()+7*DAY_MS);
      return response({ok:true});
    }
    throw new RequestError(404,'Sección no encontrada.');
  } catch(err){
    if(err instanceof RequestError)return response({error:err.message},err.status);
    if(/UNIQUE constraint|constraint failed.*UNIQUE/i.test(String(err?.message)+' '+String(err?.cause?.message)))return response({error:'El horario o el registro ya existe. Actualiza la vista y elige otra opción.'},409);
    console.error('clinic request failed',err?.name, String(err?.message||'').split(':').slice(0,2).join(':').slice(0,140));
    return response({error:'No pudimos completar la operación. Vuelve a intentarlo.'},500);
  }
}
