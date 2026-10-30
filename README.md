# Asikuy · Análisis y Diseño de Sistemas

Página del proyecto de Sistema de Gestión de Citas y Pacientes para Asikuy, Consultorio Dental.

## Abrir la página

Extrae la carpeta completa y abre **index.html**. No necesita instalar paquetes ni compilar. Mantén los archivos y la carpeta `assets` en su lugar.

También puedes usar un servidor local:

```bash
python -m http.server 8000
```

Visita `http://localhost:8000`. La agenda guarda sus cambios en el navegador. Los capítulos y diagramas se pueden consultar sin conexión; el mapa y los enlaces externos necesitan internet.

## Contenido

| Sección | Contenido |
| --- | --- |
| Empresa | Presentación, equipo odontológico y actividades del consultorio. |
| Marco teórico | Introducción, antecedentes, problema, objetivos, metodología, planificación y definiciones. |
| Análisis estructurado | Resumen, galería de diagramas y documentos del proyecto. |
| Modelo ambiental | Propósitos, contexto y acontecimientos. |
| Modelo de comportamiento | DFD niveles 0, 1 y 2, ER, estados, diccionario y especificación. |
| Orientado a objetos | Conceptos, casos de uso, clases, secuencia y actividades. |
| Objetivos | Objetivo general y objetivos específicos. |
| Contactos | Dirección, mapa, WhatsApp, teléfono, correo, Instagram y acceso a Atenea. |

Los capítulos tienen índice, enlaces a cada apartado y navegación anterior/siguiente. Los doce diagramas están en `assets/diagrams`; se pueden ampliar y descargar como PNG. El informe escrito se prepara por separado y no se incluye en la página.

## Editar el contenido

- `data.js`: documentos base y avances.
- `course.js`: datos del consultorio, profesionales y fundamentos teóricos.
- `study.js`: estudio, planificación y orden de los capítulos.
- `structure.js`: navegación e índices.
- `index.html`: portada, empresa, objetivos, contactos y agenda.
- `app.js`: buscador, filtros, visor de imágenes y operaciones de agenda.
- `agenda.js`: reglas, pacientes y citas de la agenda interactiva.
- `styles.css`, `clarity.css`, `brand.css`, `chapters.css` y `refinements.css`: diseño y adaptación a celular.

La agenda permite registrar, confirmar, reprogramar y cancelar una cita, y marcar atención o inasistencia. Comprueba cruces por paciente y odontólogo. Usa bloques de 30 minutos entre las 09:00 y las 17:00. Su almacenamiento es local al navegador; no comparte cambios entre dispositivos. El acceso por roles, los reportes y la auditoría están descritos en los modelos del sistema.

## Regenerar los diagramas

Esta parte solo es necesaria al editar los dibujos. Abrir la página no requiere Python ni Node.

```bash
python -m pip install -r scripts/requirements.txt
node scripts/generate.mjs
node scripts/check.mjs
```

Los dibujos se editan en `scripts/render_diagrams.py`, `scripts/render_uml.py` y `scripts/render_study.py`. El generador actualiza las imágenes y prepara `dist` para revisión. El informe no se genera ni se copia al sitio.

## GitHub Pages

Sube el contenido de esta carpeta al repositorio, con `index.html` en la raíz. Conserva `assets`, los archivos CSS y JavaScript y `.nojekyll`. No necesitas subir `dist` ni los archivos de previsualización.

En GitHub: **Settings → Pages → Deploy from a branch → main → / (root) → Save**. Las rutas relativas admiten un sitio de proyecto con subcarpeta. Los capítulos usan fragmentos como `#modelo-ambiental/contexto`; no necesitan configuración especial de servidor.

## Recursos

Logo y paleta de Asikuy: turquesa `#35c0ca` e índigo `#3f4fa1`. Las fuentes web proceden de Nimbus Sans (URW Base35); la licencia se conserva en `assets/fonts/LICENSE.txt`.
