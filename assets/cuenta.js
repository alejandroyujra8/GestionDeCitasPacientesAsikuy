import { $, esc, main, state, api, heading, linkButton, setBusy, status, notice, go, icon } from './ui.js';
import { draft } from './reservas.js';

export async function refresh() {
  state.session = await api('sesion');
  return state.session;
}

export async function signout() {
  try {
    await api('cuenta/salir', {});
    draft(false, null);
    state.edit = null;
    await refresh();
    notice('Sesión cerrada.');
    go('inicio');
  } catch (error) { notice(error.message); }
}

export function accountNav() {
  const el = $('#nav-cuenta');
  const usuario = state.session?.usuario;
  if (usuario) {
    const admin = usuario.rol === 'administrador';
    el.innerHTML = linkButton(admin ? 'admin' : 'mis-citas', admin ? 'Administración' : 'Mis citas', admin ? 'grid' : 'user', 'soft compact') +
      '<button class="icon-button" data-out title="Cerrar sesión" aria-label="Cerrar sesión">' + icon('logout') + '</button>';
  } else if (state.session?.identidad) {
    el.innerHTML = linkButton('registro/cliente', 'Completar registro', 'user', 'outline compact') +
      '<button class="icon-button" data-out aria-label="Cerrar sesión">' + icon('logout') + '</button>';
  } else {
    el.innerHTML = linkButton('ingresar', 'Ingresar', null, 'outline compact') +
      linkButton('registro/cliente', 'Crear cuenta', null, 'primary compact');
  }
  const out = el.querySelector('[data-out]');
  if (out) out.onclick = signout;
}

function destino() {
  const usuario = state.session.usuario;
  go(usuario?.rol === 'administrador' ? 'admin' : usuario ? 'inicio' : 'registro/cliente');
}

function mostrar(titulo, formulario, staff = false) {
  const ayuda = staff
    ? '<h2>Agenda de recepción</h2><p>Desde tu panel puedes confirmar solicitudes y administrar las horas disponibles.</p>'
    : '<h2>Tu agenda personal</h2><p>Elige cuándo atenderte, revisa si recepción confirmó tu cita y cambia tu horario cuando lo necesites.</p>';
  const almacen = state.session.modo === 'dispositivo'
    ? 'Esta es una agenda de práctica. Tu cuenta y tus citas se guardan en este navegador.'
    : 'Esta es una agenda de práctica. Tu cuenta y tus citas se guardan en esta computadora.';
  main().innerHTML = '<div class="shell page-inner">' + heading(staff ? 'Administración' : 'Mi cuenta', titulo) +
    '<div class="account-grid"><aside class="account-aside">' + icon(staff ? 'grid' : 'tooth') + ayuda +
    '<hr class="divider"><p class="fine">' + almacen + '</p></aside><section class="box">' + formulario + '</section></div></div>';
}

function enviar(form, accion) {
  form.onsubmit = async event => {
    event.preventDefault();
    const boton = $('button[type=submit]', form);
    if (boton.disabled) return;
    setBusy(boton, true);
    status(form, '');
    try {
      await accion(Object.fromEntries(new FormData(form)));
      await refresh();
      destino();
    } catch (error) {
      status(form, error.message);
      setBusy(boton, false);
    }
  };
}

const correoCampo = '<label>Correo electrónico<input class="field" type="email" name="correo" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="254" required></label>';
const aviso = '<div class="error" role="alert"></div>';

export function login() {
  if (state.session.usuario || state.session.identidad) { destino(); return; }
  mostrar('Iniciar sesión',
    '<form class="form" id="login-form">' + correoCampo +
    '<label>Contraseña<input class="field" type="password" name="clave" autocomplete="current-password" maxlength="128" required></label>' +
    aviso + '<button type="submit" class="btn primary">Ingresar</button></form>' +
    '<hr class="divider"><p>¿Primera visita? <a class="textlink" href="#registro/cliente">Crear cuenta de paciente</a></p>');
  enviar($('#login-form'), datos => api('cuenta/ingresar', datos));
}

export function register(role = 'cliente') {
  const sesion = state.session;
  if (sesion.usuario) { destino(); return; }
  const staff = role === 'administrador';
  const pendiente = Boolean(sesion.identidad);
  const identificacion = pendiente
    ? '<p class="site-intro">' + esc(sesion.identidad.correo) + '</p>'
    : correoCampo + '<label>Contraseña<input class="field" name="clave" type="password" minlength="10" maxlength="128" autocomplete="new-password" aria-describedby="reg-clave" required><small id="reg-clave" class="form-help">Usa al menos 10 caracteres.</small></label>';
  const extra = !staff
    ? '<label>Teléfono (opcional)<input class="field" name="telefono" type="tel" autocomplete="tel" maxlength="22"></label>'
    : sesion.modo === 'local'
      ? '<label>Código de administración<input class="field" name="codigo" type="password" autocomplete="off" required></label><p class="form-help">El código aparece en la consola de esta instalación.</p>'
      : '<p class="form-help">La primera cuenta configura la recepción de este navegador. Para las siguientes, recepción debe autorizar el correo.</p>';
  const alternativa = staff
    ? '<a href="#registro/cliente">Volver al registro de pacientes</a>'
    : '¿Trabajas en el consultorio? <a href="#registro/administrador">Registro de administración</a>';
  mostrar(pendiente ? 'Completa tu perfil' : staff ? 'Crear cuenta de administración' : 'Crear cuenta de paciente',
    '<form class="form" id="registro-form">' +
    '<label>Nombre y apellido<input class="field" name="nombre" autocomplete="name" minlength="2" maxlength="75" value="' + esc(sesion.identidad?.nombre || '') + '" required></label>' +
    identificacion + extra + aviso + '<button type="submit" class="btn primary">' + (pendiente ? 'Guardar perfil' : 'Crear mi cuenta') + '</button></form>' +
    '<hr class="divider"><p>¿Ya tienes cuenta? <a class="textlink" href="#ingresar">Iniciar sesión</a></p><p class="fine acceso-personal">' + alternativa + '</p>', staff);
  enviar($('#registro-form'), async datos => {
    await api(pendiente ? 'registro' : 'cuenta/registro', { ...datos, rol: staff ? 'administrador' : 'cliente' });
    notice(staff ? 'Tu cuenta de administración está lista.' : 'Tu cuenta está lista. Ya puedes solicitar una cita.');
  });
}
