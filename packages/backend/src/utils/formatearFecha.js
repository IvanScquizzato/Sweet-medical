const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
];

export function formatearFechaHora(fecha) {
  const d = new Date(fecha);
  const diaSemana = DIAS[d.getDay()];
  const diaSemanaCapitalizado = diaSemana.charAt(0).toUpperCase() + diaSemana.slice(1);
  const dia = String(d.getDate()).padStart(2, '0');
  const mes = MESES[d.getMonth()];
  const anio = d.getFullYear();
  const hora = String(d.getHours()).padStart(2, '0');
  const minutos = d.getMinutes();
  const horaTexto = minutos === 0 ? `${hora}hs` : `${hora}:${String(minutos).padStart(2, '0')}hs`;

  return `${diaSemanaCapitalizado} ${dia} de ${mes} de ${anio} a las ${horaTexto}`;
}
