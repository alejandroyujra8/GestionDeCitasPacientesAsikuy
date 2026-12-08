import { enAgenda } from './almacen.js';
import { clock, handleClinic } from './compartido/clinic.js';

const sesionKey = 'asikuy.sesion.v1';
const texto = new TextEncoder();
const diasSiete = 7 * 86400000;
const hex = bytes => Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('');
const azar = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const fallo = (estado, mensaje) => Object.assign(Error(mensaje), { status: estado });
const visitante = () => ({ modo: 'dispositivo', identidad: null, usuario: null, puedeAdministrar: false, ...clock() });

async function derivar(clave, sal) {
  const k = await crypto.subtle.importKey('raw', texto.encode(clave), 'PBKDF2', false, ['deriveBits']);
  const bytes = await crypto.subtle.deriveBits({
    name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: texto.encode(sal)
  }, k, 256);
  return hex(bytes);
}

async function claveSesion(token) {
  return hex(await crypto.subtle.digest('SHA-256', texto.encode(token)));
}

async function iniciarSesion(db, usuarioId) {
  const token = azar(32);
  const huella = await claveSesion(token);
  db.prepare('DELETE FROM sesion_local WHERE vence<=?').bind(Date.now()).run();
  db.prepare('INSERT INTO sesion_local(token,usuario_id,vence) VALUES(?,?,?)').bind(huella, usuarioId, Date.now() + diasSiete).run();
  return token;
}

async function clinica(db, identidad, ruta, datos) {
  const post = datos !== undefined;
  // Esta Request se pasa a las reglas locales, nunca se envía por la red.
  const req = new Request(new URL('/api/' + ruta, location.origin), {
    method: post ? 'POST' : 'GET',
    headers: post ? { 'Content-Type': 'application/json' } : {},
    body: post ? JSON.stringify(datos) : undefined
  });
  const res = await handleClinic(req, { DB: db }, identidad, 'dispositivo');
  const resultado = await res.json();
  if (!res.ok) throw fallo(res.status, resultado.error);
  return resultado;
}

async function autenticar(ruta, datos) {
  const correo = String(datos.correo ?? '').trim().toLowerCase();
  const clave = datos.clave;
  const nuevo = ruta === 'cuenta/registro';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || correo.length > 254 ||
      typeof clave !== 'string' || !clave.length || clave.length > 128) {
    throw fallo(400, 'Revisa el correo y la contraseña.');
  }
  if (nuevo && clave.length < 10) throw fallo(400, 'Usa una contraseña de al menos 10 caracteres.');
  const sal = nuevo ? azar(16) : null;
  const huella = nuevo ? await derivar(clave, sal) : null;
  const token = await enAgenda(async db => {
    const anterior = db.prepare('SELECT usuario_id,sal,huella FROM acceso_local WHERE correo=?').bind(correo).first();
    if (nuevo) {
      if (anterior) throw fallo(409, 'Este correo ya está registrado. Puedes ingresar con tu contraseña.');
      const identidad = { id: crypto.randomUUID(), email: correo, name: datos.nombre };
      await clinica(db, identidad, 'registro', { nombre: datos.nombre, rol: datos.rol, telefono: datos.telefono });
      db.prepare('INSERT INTO acceso_local(usuario_id,correo,sal,huella) VALUES(?,?,?,?)')
        .bind(identidad.id, correo, sal, huella).run();
      return iniciarSesion(db, identidad.id);
    }
    const digito = await derivar(clave, anterior?.sal ?? 'asikuy-cuenta-de-prueba');
    if (!anterior || digito !== anterior.huella) throw fallo(401, 'Correo o contraseña incorrectos.');
    return iniciarSesion(db, anterior.usuario_id);
  });
  sessionStorage.setItem(sesionKey, token);
  return { ok: true };
}

export async function solicitar(ruta, datos) {
  if (ruta === 'cuenta/registro' || ruta === 'cuenta/ingresar') return autenticar(ruta, datos);
  const token = sessionStorage.getItem(sesionKey);
  if (ruta === 'sesion' && !token) return visitante();
  const huella = token ? await claveSesion(token) : '';
  if (ruta === 'cuenta/salir') {
    if (token) await enAgenda(db => db.prepare('DELETE FROM sesion_local WHERE token=?').bind(huella).run());
    sessionStorage.removeItem(sesionKey);
    return { ok: true };
  }
  return enAgenda(async db => {
    const identidad = token ? db.prepare('SELECT u.id,u.correo AS email,u.nombre AS name FROM usuario u JOIN sesion_local s ON s.usuario_id=u.id WHERE s.token=? AND s.vence>?').bind(huella, Date.now()).first() : null;
    if (ruta === 'sesion' && !identidad) return visitante();
    return clinica(db, identidad, ruta, datos);
  });
}
