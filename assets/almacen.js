import migraciones from './compartido/migraciones.js';

const storeName = 'agenda';
const recordKey = 'actual';
let motor;
let almacen;

function leerMotor() {
  if (!motor) {
    motor = new Promise((resolve, reject) => {
      if (globalThis.initSqlJs) return resolve(globalThis.initSqlJs());
      const script = document.createElement('script');
      script.src = new URL('./vendor/sql-asm.js', import.meta.url).href;
      script.onload = () => resolve(globalThis.initSqlJs());
      script.onerror = () => reject(Error('No se pudo cargar la agenda. Actualiza la página.'));
      document.head.append(script);
    }).catch(error => { motor = undefined; throw error; });
  }
  return motor;
}

function abrirAlmacen() {
  if (!almacen) {
    almacen = new Promise((resolve, reject) => {
      const req = indexedDB.open('mi-cita-asikuy.agenda', 1);
      req.onupgradeneeded = () => req.result.createObjectStore(storeName);
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => { db.close(); almacen = undefined; };
        resolve(db);
      };
      req.onerror = () => reject(Error('Permite el almacenamiento de este sitio para guardar tu cuenta en este navegador.'));
      req.onblocked = () => reject(Error('Cierra las otras pestañas de Mi Cita Asikuy y vuelve a intentar.'));
    }).catch(error => { almacen = undefined; throw error; });
  }
  return almacen;
}

function leerCopia(db) {
  return new Promise((resolve, reject) => {
    const lectura = db.transaction(storeName).objectStore(storeName).get(recordKey);
    lectura.onsuccess = () => resolve(lectura.result);
    lectura.onerror = () => reject(lectura.error);
  });
}

// La comparación y la escritura se ejecutan en una sola transacción de IndexedDB.
// Así una reserva hecha en otra pestaña obliga a volver a comprobar la disponibilidad.
function guardarSiVigente(db, revision, bytes) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const registros = tx.objectStore(storeName);
    const lectura = registros.get(recordKey);
    let coincide = false;
    lectura.onsuccess = () => {
      coincide = (lectura.result?.revision ?? 0) === revision;
      if (coincide) registros.put({ bytes, revision: revision + 1, esquema: migraciones.length }, recordKey);
    };
    tx.oncomplete = () => resolve(coincide);
    tx.onabort = () => reject(Error('No se pudo guardar el cambio en este navegador. Comprueba el espacio disponible.'));
  });
}

function conectarSQLite(sqlite) {
  const db = { prepare, batch, modificado: false };
  function prepare(sql, values = []) {
    function consultar(una) {
      const stmt = sqlite.prepare(sql);
      try {
        stmt.bind(values);
        if (una) return stmt.step() ? stmt.getAsObject() : null;
        const results = [];
        while (stmt.step()) results.push(stmt.getAsObject());
        return { results };
      } finally { stmt.free(); }
    }
    return {
      bind: (...args) => prepare(sql, args),
      first: () => consultar(true),
      all: () => consultar(false),
      run() {
        sqlite.run(sql, values);
        db.modificado = true;
        return { meta: { changes: sqlite.getRowsModified() } };
      }
    };
  }
  function batch(stmts) {
    sqlite.run('BEGIN');
    try {
      const result = stmts.map(stmt => stmt.run());
      sqlite.run('COMMIT');
      return result;
    } catch (error) {
      sqlite.run('ROLLBACK');
      throw error;
    }
  }
  return db;
}

function inicializar(sqlite, version) {
  for (const migracion of migraciones.slice(version)) sqlite.run(migracion.sql);
  sqlite.run('CREATE TABLE IF NOT EXISTS acceso_local (usuario_id TEXT PRIMARY KEY REFERENCES usuario(id), correo TEXT NOT NULL UNIQUE, sal TEXT NOT NULL, huella TEXT NOT NULL)');
  sqlite.run('CREATE TABLE IF NOT EXISTS sesion_local (token TEXT PRIMARY KEY, usuario_id TEXT NOT NULL REFERENCES acceso_local(usuario_id), vence INTEGER NOT NULL)');
}

export async function enAgenda(operacion) {
  const [SQL, archivo] = await Promise.all([leerMotor(), abrirAlmacen()]);
  for (let intento = 0; intento < 8; intento++) {
    const copia = await leerCopia(archivo);
    const version = copia?.esquema ?? 0;
    if (version > migraciones.length) throw Error('Actualiza la página para abrir esta versión de la agenda.');
    const sqlite = new SQL.Database(copia?.bytes);
    try {
      sqlite.run('PRAGMA foreign_keys=ON');
      if (version < migraciones.length) inicializar(sqlite, version);
      const db = conectarSQLite(sqlite);
      const resultado = await operacion(db);
      if (copia && version === migraciones.length && !db.modificado) return resultado;
      if (await guardarSiVigente(archivo, copia?.revision ?? 0, sqlite.export())) return resultado;
    } finally { sqlite.close(); }
  }
  throw Error('La agenda está cambiando en otra pestaña. Vuelve a intentarlo.');
}
