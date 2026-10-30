/* Contenido del proyecto: documentos, diagramas y avances. */
window.ASIKUY = {
  project: {
    name:'Asikuy', system:'Sistema de Gestión de Citas y Pacientes',
    published:'2026-10-27', finalDelivery:'2026-12-08',
    authorship:'Equipo de Análisis y Diseño de Sistemas'
  },
  categories:{proyecto:'Proyecto',analisis:'Análisis',diseno:'Diseño'},
  diagrams:[
    {id:'contexto',number:'01',title:'Diagrama de contexto',group:'Modelo ambiental',document:'ambiental',
      description:'Quiénes usan el sistema y qué información envían o reciben.',
      guide:'El círculo del centro es el sistema. Los rectángulos son recepción, odontólogo y administración. Las flechas indican los datos que entran y salen.'},
    {id:'dfd-general',number:'02',title:'DFD general · Nivel 0',group:'Modelo de comportamiento',document:'comportamiento',
      description:'Los cuatro procesos principales y dónde se guardan los datos.',
      guide:'Los círculos son procesos. D1 guarda pacientes; D2, citas; D3, odontólogos y horarios. Un mismo almacén puede aparecer varias veces para que las flechas se lean mejor.'},
    {id:'dfd-citas',number:'03',title:'DFD Nivel 1 · Gestionar citas',group:'Modelo de comportamiento',document:'comportamiento',
      description:'Cómo se registra, reprograma o cambia el estado de una cita.',
      guide:'Este dibujo amplía el proceso 2 del DFD general. Primero se identifica la solicitud, luego se realiza la operación y se devuelve una confirmación o el motivo del rechazo.'},
    {id:'dfd-registro',number:'04',title:'DFD Nivel 2 · Registrar cita',group:'Modelo de comportamiento',document:'comportamiento',
      description:'Qué se comprueba antes de guardar una cita.',
      guide:'Este dibujo amplía el proceso 2.2. Se verifica al paciente, se revisa el horario y se guarda la cita. Si algún dato no es válido, se devuelve el motivo sin registrarla.'},
    {id:'entidad-relacion',number:'05',title:'Modelo entidad-relación (ER)',group:'Datos del sistema',document:'datos',
      description:'La relación entre pacientes, citas, odontólogos, horarios y usuarios.',
      guide:'Cada cuadro representa un grupo de datos. PK identifica cada registro y FK lo relaciona con otro. 0..N significa que puede haber ninguno o varios; por ejemplo, un paciente puede tener varias citas.'},
    {id:'estados',number:'06',title:'Estados de una cita (DTE)',group:'Modelo de comportamiento',document:'estados',
      description:'Los cambios de una cita desde su registro hasta su cierre.',
      guide:'Sigue las flechas desde pendiente. El texto de cada flecha indica qué provoca el cambio. Reprogramar cambia el horario, pero conserva el estado pendiente o confirmado.'}
  ],
  documents:[
    {
      id:'presentacion',category:'proyecto',number:'01',art:'intro',minutes:2,
      title:'Presentación del proyecto',description:'Qué vamos a diseñar para Asikuy y qué queremos resolver.',related:['alcance','ambiental'],
      body:`<h2>¿De qué trata nuestro proyecto?</h2>
        <p>Vamos a diseñar un <strong>Sistema de Gestión de Citas y Pacientes</strong> para el consultorio dental Asikuy. Lo trabajaremos en la materia de Análisis y Diseño de Sistemas.</p>
        <p>La idea es que recepción pueda registrar pacientes, buscar un horario libre y anotar una cita en el mismo sistema. Los odontólogos podrán consultar su agenda y registrar si la cita fue atendida o si el paciente no asistió.</p>
        <h2>¿Qué queremos resolver?</h2><p>Queremos reunir la información de pacientes y citas en un solo lugar, poder consultar los cambios de horario y evitar que se asignen dos citas al mismo odontólogo a la misma hora.</p>
        <h2>Objetivo general</h2><p>Diseñar un sistema para organizar los pacientes, las citas y los horarios del consultorio Asikuy.</p>
        <h2>Objetivos específicos</h2><ul><li>Definir quiénes usarán el sistema y qué podrá hacer cada uno.</li><li>Identificar los datos que necesitamos guardar.</li><li>Elaborar el modelo ambiental y el modelo de comportamiento.</li><li>Probar una primera versión de la agenda.</li></ul>
        <h2>Contenido del trabajo</h2><p>Presentamos los requisitos, los modelos del sistema y una agenda interactiva para recorrer el registro y los cambios de una cita.</p>`
    },
    {
      id:'alcance',category:'proyecto',number:'02',art:'scope',minutes:2,
      title:'Alcance del sistema',description:'Qué hará el sistema y quién lo utilizará.',related:['requisitos','equipo'],
      body:`<h2>¿Qué incluirá?</h2><ul><li><strong>Pacientes:</strong> registrar, buscar y actualizar sus datos.</li><li><strong>Citas:</strong> registrar, confirmar, reprogramar y cancelar.</li><li><strong>Agenda:</strong> consultar las citas por fecha y odontólogo.</li><li><strong>Horarios:</strong> registrar la disponibilidad de cada odontólogo.</li><li><strong>Reportes:</strong> consultar citas por fecha, profesional y estado.</li></ul>
        <h2>¿Quiénes lo usarán?</h2><div class="table-wrap"><table><thead><tr><th>Usuario</th><th>Qué podrá hacer</th></tr></thead><tbody><tr><td>Recepción</td><td>Registrar pacientes y organizar sus citas.</td></tr><tr><td>Odontólogo</td><td>Ver su agenda y marcar citas atendidas o inasistencias.</td></tr><tr><td>Administración</td><td>Actualizar odontólogos y horarios; consultar reportes.</td></tr></tbody></table></div>
        <p>El paciente solicita su cita a recepción. El sistema se utiliza dentro del consultorio.</p>
        <h2>Reglas básicas</h2><ol><li>Cada cita debe tener paciente, odontólogo, fecha y hora.</li><li>El horario debe estar dentro de la disponibilidad del odontólogo.</li><li>No se permiten citas que se crucen para el mismo paciente o profesional.</li><li>Cancelar libera el horario, pero conserva el registro.</li><li>Una cita atendida, cancelada o con inasistencia ya no se reprograma.</li></ol>
        <h2>¿Qué dejamos fuera?</h2><p>Historia clínica, odontogramas, recetas, cobros, facturación e inventario. Tampoco incluimos mensajes automáticos ni reservas hechas directamente por el paciente.</p>
        <p>La agenda interactiva utiliza bloques de 30 minutos entre las 09:00 y las 17:00. Es una vista del funcionamiento del sistema; los horarios de atención se administran por odontólogo.</p>`
    },
    {
      id:'requisitos',category:'analisis',number:'03',art:'requirements',minutes:3,
      title:'Requisitos del sistema',description:'Las funciones que necesitamos y las condiciones que deben cumplir.',related:['alcance','comportamiento'],
      body:`<h2>Requisitos funcionales</h2><p>Son las acciones que el sistema debe permitir.</p><div class="table-wrap"><table><thead><tr><th>Código</th><th>Función</th><th>Qué debe cumplir</th></tr></thead><tbody>
        <tr><td>RF-01</td><td>Gestionar pacientes</td><td>Registrar, buscar y modificar sus datos, evitando registros duplicados.</td></tr>
        <tr><td>RF-02</td><td>Registrar citas</td><td>Comprobar que el paciente existe y que el horario está disponible.</td></tr>
        <tr><td>RF-03</td><td>Reprogramar citas</td><td>Revisar el nuevo horario antes de guardar el cambio.</td></tr>
        <tr><td>RF-04</td><td>Actualizar el estado</td><td>Confirmar, cancelar o registrar atención e inasistencia según el usuario.</td></tr>
        <tr><td>RF-05</td><td>Consultar la agenda</td><td>Mostrar las citas ordenadas y buscar por fecha y odontólogo.</td></tr>
        <tr><td>RF-06</td><td>Gestionar horarios</td><td>Guardar la disponibilidad y revisar conflictos con citas ya registradas.</td></tr>
        <tr><td>RF-07</td><td>Generar reportes</td><td>Mostrar las citas de un período, por odontólogo y estado.</td></tr>
        <tr><td>RF-08</td><td>Controlar el acceso</td><td>Permitir a cada usuario solo las funciones de su rol.</td></tr></tbody></table></div>
        <h2>Requisitos no funcionales</h2><p>Indican cómo debe funcionar el sistema.</p><ul><li><strong>Facilidad de uso:</strong> formularios sencillos y mensajes que expliquen los errores.</li><li><strong>Acceso a la información:</strong> cada usuario consulta los datos que necesita para su trabajo.</li><li><strong>Datos correctos:</strong> comprobar los campos y evitar citas que se crucen.</li><li><strong>Seguimiento de cambios:</strong> guardar quién modificó una cita y cuándo.</li><li><strong>Respaldo:</strong> contar con copias para recuperar la información.</li></ul>
        <h2>Agenda interactiva</h2><p>Permite registrar, confirmar, reprogramar y cancelar citas; marcar atención o inasistencia; y comprobar que el horario esté libre.</p><p>La página presenta el análisis y diseño del sistema. La agenda funciona en este navegador; el acceso por roles, los reportes y el historial forman parte del diseño documentado.</p>`
    },
    {
      id:'ambiental',category:'analisis',number:'04',art:'context',minutes:3,
      title:'Modelo ambiental',description:'Propósito del sistema, diagrama de contexto y lista de acontecimientos.',related:['comportamiento','alcance'],
      body:`<h2>1. Declaración de propósitos</h2><p>Gestionar los pacientes, las citas y la agenda de Asikuy mediante un sistema que permita registrar datos, revisar horarios y consultar las atenciones del consultorio.</p>
        <h2>2. Diagrama de contexto</h2><p>Este diagrama muestra el sistema completo y las personas que intercambian información con él.</p>{{diagram:contexto:Diagrama de contexto}}
        <h3>Cómo leerlo</h3><ul><li><strong>Círculo:</strong> el sistema de citas y pacientes.</li><li><strong>Rectángulos:</strong> recepción, odontólogo y administración.</li><li><strong>Flechas:</strong> información que entra al sistema o sale de él.</li></ul>
        <div class="table-wrap"><table><thead><tr><th>Entidad externa</th><th>Qué envía</th><th>Qué recibe</th></tr></thead><tbody><tr><td>Recepción</td><td>Datos de pacientes, solicitudes de citas y consultas de agenda.</td><td>Datos de pacientes, resultado de las operaciones y agenda.</td></tr><tr><td>Odontólogo</td><td>Consultas de agenda y cambios del estado de una cita.</td><td>Su agenda y confirmación del cambio.</td></tr><tr><td>Administración</td><td>Datos de odontólogos, horarios y solicitudes de reportes.</td><td>Confirmación de los cambios y reportes.</td></tr></tbody></table></div>
        <h2>3. Lista de acontecimientos</h2><p>Son las solicitudes o hechos a los que el sistema debe responder.</p><ol><li>Recepción solicita registrar, modificar o consultar un paciente.</li><li>Recepción solicita registrar una cita.</li><li>Recepción solicita confirmar, reprogramar o cancelar una cita.</li><li>Recepción o un odontólogo solicita consultar la agenda.</li><li>Administración solicita registrar o actualizar odontólogos y horarios.</li><li>Un odontólogo informa que una cita fue atendida o que el paciente no asistió.</li><li>Administración solicita un reporte de citas.</li></ol>`
    },
    {
      id:'comportamiento',category:'diseno',number:'05',art:'dfd',minutes:4,
      title:'Modelo de comportamiento',description:'DFD general, nivel 1 y nivel 2, con una explicación de cada proceso.',related:['ambiental','datos','estados'],
      body:`<h2>1. DFD general · Nivel 0</h2><p>Aquí dividimos el sistema en cuatro procesos.</p><div class="table-wrap"><table><thead><tr><th>Proceso</th><th>Qué hace</th></tr></thead><tbody><tr><td>1. Gestionar pacientes</td><td>Registra, busca y actualiza los datos de los pacientes.</td></tr><tr><td>2. Gestionar citas</td><td>Registra citas, cambia sus horarios y actualiza su estado.</td></tr><tr><td>3. Gestionar agenda</td><td>Consulta citas y administra los horarios de los odontólogos.</td></tr><tr><td>4. Generar reportes</td><td>Reúne las citas según fecha, odontólogo y estado.</td></tr></tbody></table></div>{{diagram:dfd-general:DFD general · Nivel 0}}
        <p><strong>D1, D2 y D3 son almacenes de datos:</strong> D1 guarda pacientes; D2, citas; D3, odontólogos y horarios. El dibujo se divide en cuatro bloques. Los almacenes con el mismo número guardan los mismos datos.</p>
        <h2>2. Nivel 1 · Gestionar citas</h2><p>Ampliamos el proceso 2 para mostrar qué ocurre cuando se recibe una solicitud.</p><ol><li><strong>2.1 Clasificar solicitud:</strong> identificar si se quiere registrar, reprogramar o cambiar el estado de una cita.</li><li><strong>2.2 Registrar cita:</strong> comprobar los datos y guardar la cita.</li><li><strong>2.3 Reprogramar cita:</strong> revisar el nuevo horario y cambiarlo.</li><li><strong>2.4 Actualizar estado:</strong> confirmar, cancelar o registrar el resultado de la atención.</li><li><strong>2.5 Comunicar resultado:</strong> indicar si se hizo la operación o por qué no se pudo.</li></ol>{{diagram:dfd-citas:DFD Nivel 1 · Gestionar citas}}
        <h2>3. Nivel 2 · Registrar cita</h2><p>Ahora ampliamos solo el proceso 2.2.</p><ol><li><strong>2.2.1 Verificar paciente:</strong> comprobar que está registrado y activo.</li><li><strong>2.2.2 Validar horario:</strong> revisar la disponibilidad y que no haya otra cita que se cruce.</li><li><strong>2.2.3 Guardar cita:</strong> registrar la cita y devolver su número.</li></ol>{{diagram:dfd-registro:DFD Nivel 2 · Registrar cita}}
        <h2>4. Especificación del proceso</h2><p>El registro de una cita se puede resumir así:</p><pre><code>INICIO Registrar_cita
  Recibir paciente, odontólogo, fecha, hora y motivo
  Comprobar el permiso del usuario
  Comprobar que los datos están completos
  Buscar al paciente en D1
  Revisar el odontólogo y su horario en D3
  Revisar las citas existentes en D2
  SI los datos son válidos Y el horario está libre
    Guardar la cita en D2 como PENDIENTE
    Devolver confirmación y número de cita
  SINO
    Devolver el motivo del rechazo
  FIN SI
FIN</code></pre>
        <h2>Revisión entre niveles</h2><p>Al ampliar un proceso conservamos sus entradas y salidas. Por ejemplo, “Registrar cita” recibe los datos de la cita y devuelve una confirmación o un rechazo, tanto en el nivel 1 como en el nivel 2.</p>`
    },
    {
      id:'datos',category:'diseno',number:'06',art:'data',minutes:2,
      title:'Modelo entidad-relación (ER)',description:'Qué datos guardaremos y cómo se relacionan.',related:['diccionario','comportamiento'],
      body:`<h2>Datos que necesita el sistema</h2><p>La cita une al paciente con el odontólogo y su horario de atención.</p>{{diagram:entidad-relacion:Modelo entidad-relación}}
        <h2>Entidades principales</h2><div class="table-wrap"><table><thead><tr><th>Entidad</th><th>Qué guarda</th></tr></thead><tbody><tr><td>Paciente</td><td>Número de paciente, nombres, apellidos y datos de contacto.</td></tr><tr><td>Cita</td><td>Paciente, odontólogo, inicio, fin, motivo, estado y usuario que la registró.</td></tr><tr><td>Odontólogo</td><td>Número de odontólogo, nombres, apellidos y si está activo.</td></tr><tr><td>Horario</td><td>Odontólogo, fecha y horas disponibles.</td></tr><tr><td>Usuario</td><td>Cuenta de acceso y rol: recepción, odontólogo o administración.</td></tr></tbody></table></div>
        <h2>Cómo se relacionan</h2><ul><li>Un paciente puede tener varias citas. Cada cita pertenece a un paciente.</li><li>Un odontólogo puede atender varias citas y tener varios horarios.</li><li>Cada cita registra qué usuario la creó.</li><li>Una cuenta de odontólogo se puede vincular a su registro profesional.</li></ul>
        <h2>Qué significan las marcas del dibujo</h2><ul><li><strong>PK:</strong> dato que identifica un registro; por ejemplo, el número de paciente.</li><li><strong>FK:</strong> dato que lo conecta con otro; por ejemplo, el número de paciente guardado en una cita.</li><li><strong>0..N:</strong> puede no haber registros o puede haber varios.</li><li><strong>0..1:</strong> puede no haber un registro relacionado o puede haber uno.</li></ul><p>La hora de fin debe ser posterior a la de inicio. Cancelar una cita no borra sus datos.</p>`
    },
    {
      id:'estados',category:'diseno',number:'07',art:'states',minutes:2,
      title:'Estados de una cita (DTE)',description:'Qué puede pasar con una cita después de registrarla.',related:['comportamiento','requisitos'],
      body:`<h2>Cómo cambia una cita</h2><p>Una cita nueva queda <strong>pendiente</strong>. Después puede confirmarse, atenderse, cancelarse o marcarse como inasistencia.</p>{{diagram:estados:Estados de una cita}}
        <div class="table-wrap"><table><thead><tr><th>Estado</th><th>Qué significa</th></tr></thead><tbody><tr><td>Pendiente</td><td>La cita está registrada, pero todavía no fue confirmada.</td></tr><tr><td>Confirmada</td><td>Recepción confirmó la cita.</td></tr><tr><td>Atendida</td><td>El odontólogo registró que se realizó la atención.</td></tr><tr><td>Cancelada</td><td>Se canceló la cita y se liberó su horario.</td></tr><tr><td>No asistió</td><td>Llegó la hora de la cita y se registró la inasistencia.</td></tr></tbody></table></div>
        <h2>Cambios permitidos</h2><p>Desde pendiente se puede pasar a confirmada, atendida, cancelada o no asistió. Desde confirmada se puede pasar a atendida, cancelada o no asistió.</p>
        <h2>¿Y si se reprograma?</h2><p>Se cambia la fecha o la hora y se mantiene su estado: pendiente o confirmada. Por eso “reprogramada” no aparece como otro estado.</p><p>Atendida, cancelada y no asistió cierran esa cita. Si se necesita otra atención, se registra una nueva.</p>`
    },
    {
      id:'diccionario',category:'diseno',number:'08',art:'dictionary',minutes:3,
      title:'Diccionario de datos',description:'Qué significa cada dato y cómo se forma cada registro.',related:['datos','ambiental'],
      body:`<h2>¿Para qué sirve?</h2><p>Para usar los mismos nombres en todos los diagramas. Por ejemplo, “datos del paciente” debe significar lo mismo en el contexto, en el DFD y en la base de datos.</p>
        <h2>Símbolos que usamos</h2><div class="table-wrap"><table><thead><tr><th>Símbolo</th><th>Significado</th><th>Ejemplo</th></tr></thead><tbody><tr><td><code>=</code></td><td>Se compone de</td><td>Contacto = telefono + correo</td></tr><tr><td><code>+</code></td><td>Y</td><td>nombres + apellidos</td></tr><tr><td><code>( )</code></td><td>Dato opcional</td><td>(correo)</td></tr><tr><td><code>[ A | B ]</code></td><td>Una de las opciones</td><td>[ confirmacion | rechazo ]</td></tr><tr><td><code>{ }</code></td><td>Cero o varios registros</td><td>{ CITA }</td></tr><tr><td><code>@</code></td><td>Identificador</td><td>@id_paciente</td></tr><tr><td><code>** **</code></td><td>Comentario</td><td>** dato de ejemplo **</td></tr></tbody></table></div>
        <h2>Registros principales</h2><pre><code>PACIENTE = @id_paciente + nombres + apellidos
  + (identificador) + telefono + (correo) + activo
ODONTOLOGO = @id_odontologo + nombres + apellidos + activo
HORARIO = @id_horario + id_odontologo + fecha
  + hora_inicio + hora_fin + disponible
CITA = @id_cita + id_paciente + id_odontologo
  + id_usuario_creador + inicio + fin + motivo + estado
  + creado_en + actualizado_en
ESTADO = [ pendiente | confirmada | atendida
  | cancelada | no_asistio ]</code></pre>
        <p>Por ejemplo, <code>id_paciente</code> es el número con el que buscamos a un paciente. <code>inicio</code> y <code>fin</code> indican cuándo empieza y termina la cita.</p>
        <h2>Flujos y almacenes</h2><pre><code>SOLICITUD_CITA = [ nueva_cita | reprogramacion | cambio_estado ]
NUEVA_CITA = id_paciente + id_odontologo + inicio
  + fin + motivo + id_usuario_solicitante
REPROGRAMACION = id_cita + nuevo_inicio + nuevo_fin
  + (nuevo_id_odontologo) + id_usuario_solicitante
CAMBIO_ESTADO = id_cita + estado_solicitado
  + id_usuario_solicitante
RESULTADO_CITA = [ confirmacion | rechazo ]
CONFIRMACION = id_cita + mensaje
RECHAZO = motivo_rechazo
FILTROS_AGENDA = fecha + (id_odontologo)
AGENDA = fecha + { CITA + nombre_paciente + nombre_odontologo }
CRITERIOS_REPORTE = fecha_desde + fecha_hasta
  + (id_odontologo) + (estado)
REPORTE = criterios_reporte + total_citas + { CITA }
D1_PACIENTES = { PACIENTE }
D2_CITAS = { CITA }
D3_ODONTOLOGOS_Y_HORARIOS = { ODONTOLOGO } + { HORARIO }
** D3 agrupa estos datos en el DFD. **</code></pre>`
    },
    {
      id:'equipo',category:'proyecto',number:'09',art:'team',minutes:1,
      title:'Ficha del proyecto',description:'La empresa, el sistema y la parte del consultorio que estudiamos.',related:['presentacion','alcance'],
      body:`<h2>Ficha del proyecto</h2><div class="table-wrap"><table><tbody><tr><th>Empresa</th><td>Asikuy · Consultorio Dental</td></tr><tr><th>Sistema</th><td>Sistema de Gestión de Citas y Pacientes</td></tr><tr><th>Materia</th><td>Análisis y Diseño de Sistemas</td></tr><tr><th>Área de estudio</th><td>Gestión administrativa de pacientes, citas y agenda.</td></tr><tr><th>Usuarios</th><td>Recepción, odontólogos y administración.</td></tr><tr><th>Ubicación</th><td>La Paz, Bolivia.</td></tr></tbody></table></div><h2>Nuestro trabajo</h2><p>Organizamos el análisis en requisitos, modelo ambiental, modelo de comportamiento y diagramas UML. Cada capítulo muestra los datos y las reglas que necesita el sistema.</p>`
    },
    {
      id:'entrega',category:'proyecto',number:'10',art:'plan',minutes:2,
      title:'Organización de la entrega',description:'Fechas, publicación del sitio y presentación del trabajo.',related:['equipo','presentacion'],
      body:`<h2>Fechas de la consigna</h2><ul><li><strong>27–29 de octubre de 2026:</strong> crear el sitio web y su contenido.</li><li><strong>8 de diciembre de 2026:</strong> entregar la URL, el trabajo impreso y realizar la defensa.</li></ul>
        <h2>Publicación incremental</h2><p>Iremos agregando los avances al sitio con su fecha. Así se podrá ver qué hicimos y qué corregimos durante el proyecto.</p>
        <h2>Organización</h2><ol><li>Ordenar los requisitos y modelos por capítulos.</li><li>Comprobar que las entradas y salidas coincidan entre los niveles del DFD.</li><li>Revisar la lectura de los diagramas y el funcionamiento de la agenda.</li><li>Publicar el sitio en GitHub Pages.</li><li>Preparar el informe y la exposición por separado.</li></ol>
        <h2>Formato del trabajo impreso</h2><div class="table-wrap"><table><tbody><tr><th>Papel</th><td>Bond tamaño carta de 75 g.</td></tr><tr><th>Letra</th><td>Times New Roman de 12 puntos.</td></tr><tr><th>Interlineado</th><td>1,5.</td></tr><tr><th>Márgenes</th><td>Superior e izquierdo: 4 cm. Inferior y derecho: 2,5 cm.</td></tr><tr><th>Páginas</th><td>Numeradas de forma correlativa, abajo a la derecha.</td></tr><tr><th>Diagramas</th><td>Generados con una herramienta automatizada.</td></tr></tbody></table></div>
        <h2>Presentación</h2><p>El sitio permite recorrer el trabajo y ampliar los diagramas. El informe escrito se prepara y entrega por separado.</p>`
    }
  ],
  journal:[
    {day:'27',month:'OCT',year:'2026',title:'Preparamos los diagramas del sistema',description:'Organizamos los procesos, los datos y los estados de las citas en imágenes ampliables.',tag:'Modelos',document:'comportamiento'},
    {day:'27',month:'OCT',year:'2026',title:'Organizamos el modelo ambiental',description:'Reunimos la declaración de propósitos, el contexto y la lista de acontecimientos.',tag:'Análisis',document:'ambiental'},
    {day:'27',month:'OCT',year:'2026',title:'Armamos la página del proyecto',description:'Agregamos los documentos y una agenda para recorrer el registro de citas.',tag:'Sitio web',document:'presentacion'},
    {day:'08',month:'DIC',year:'2026',title:'Entrega y defensa del proyecto',description:'Presentar la página publicada, el trabajo impreso y la explicación del sistema.',tag:'Fecha de entrega',document:'entrega'}
  ]
};
