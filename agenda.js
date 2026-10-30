/* Reglas puras del prototipo, compartidas entre la interfaz y la verificación. */
(function () {
  'use strict';
  const patients = ['Camila Vargas Mendoza','Diego Flores Quispe','Valeria Rojas Condori','Lucía Choque Mamani','Andrés Pérez Salazar'];
  const reasons = ['Consulta inicial', 'Control dental', 'Consulta de seguimiento'];
  const dentists = ['odontologo-a', 'odontologo-b'];
  const dentistLabels = Object.fromEntries(dentists.map((id,i)=>[id,window.ASIKUY.company.professionals[i].name]));
  const terminal = ['atendida', 'cancelada', 'no_asistio'];
  const statuses = ['pendiente', 'confirmada', ...terminal];
  const slots = Array.from({length:16}, (_, i) => `${String(9 + Math.floor(i / 2)).padStart(2,'0')}:${i % 2 ? '30' : '00'}`);
  const initial = () => [
    {id:'ejemplo-1',patient:patients[0],dentist:dentists[0],date:'2026-10-27',time:'09:00',reason:reasons[0],status:'confirmada'},
    {id:'ejemplo-2',patient:patients[1],dentist:dentists[0],date:'2026-10-27',time:'10:00',reason:reasons[1],status:'pendiente'},
    {id:'ejemplo-3',patient:patients[2],dentist:dentists[1],date:'2026-10-27',time:'11:00',reason:reasons[2],status:'confirmada'}
  ];
  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T12:00:00Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === value;
  }
  function validRecord(item) {
    return !!item && typeof item === 'object' && typeof item.id === 'string' && item.id.length <= 80 &&
      patients.includes(item.patient) && dentists.includes(item.dentist) && validDate(item.date) && slots.includes(item.time) && reasons.includes(item.reason) && statuses.includes(item.status);
  }
  function validate(candidate, appointments) {
    if (!patients.includes(candidate.patient)) return 'Selecciona un paciente.';
    if (!dentists.includes(candidate.dentist)) return 'Selecciona un odontólogo válido.';
    if (!validDate(candidate.date)) return 'Selecciona una fecha válida.';
    if (!slots.includes(candidate.time)) return 'Elige un bloque entre 09:00 y 16:30.';
    if (!reasons.includes(candidate.reason)) return 'Selecciona un motivo válido.';
    const current = appointments.find(a => a.id === candidate.id);
    if (current && terminal.includes(current.status)) return 'Las citas cerradas no se pueden reprogramar.';
    const collisions = appointments.filter(a => a.id !== candidate.id && a.status !== 'cancelada' && a.date === candidate.date && a.time === candidate.time);
    if (collisions.some(a => a.dentist === candidate.dentist)) return 'Ese odontólogo ya tiene una cita en ese horario. Selecciona otro bloque.';
    if (collisions.some(a => a.patient === candidate.patient)) return 'El paciente ya tiene una cita en ese horario, incluso con otro odontólogo.';
    return '';
  }
  function transition(appointment, next, now = new Date()) {
    if (!appointment || terminal.includes(appointment.status)) return 'La cita ya está cerrada.';
    if (!statuses.includes(next) || next === 'pendiente') return 'La transición de estado no está permitida.';
    if (next === 'confirmada' && appointment.status !== 'pendiente') return 'Solo se puede confirmar una cita pendiente.';
    if (['atendida','no_asistio'].includes(next) && new Date(`${appointment.date}T${appointment.time}:00`) > now) return 'La hora de la cita todavía no llegó. No se puede registrar su resultado.';
    return '';
  }
  window.AsikuyAgenda = {patients,reasons,dentists,dentistLabels,terminal,statuses,slots,initial,validRecord,validate,transition};
}());
