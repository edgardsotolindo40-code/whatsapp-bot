function formatearReporte(datos, fechaInicio, fechaFin, campId) {
  if (!datos || datos.length === 0) {
    return '❌ No se encontraron datos para el período solicitado.';
  }

  // Buscar las claves correctas
  const primeraFila = datos[0];
  const claves = Object.keys(primeraFila);
  console.log('🔑 Claves disponibles:', claves);

  const claveEstado = claves.find(k => k.includes('Estado') && k.includes('Llamada')) || 'Estado Llamada';
  const claveFecha = claves.find(k => k.includes('Fecha')) || 'Fecha Llamada';
  const claveAsesorNombre = claves.find(k => k.includes('Asesor') && k.includes('Nombre')) || 'Asesor Nombre';
  const claveAsesorApellido = claves.find(k => k.includes('Asesor') && k.includes('Apellido')) || 'Asesor Apellido';
  const claveNumero = claves.find(k => k.includes('mero') || k === 'Número') || 'Número';

  const total = datos.length;
  const contestadas = datos.filter(d => d[claveEstado] === 'ANSWERED').length;
  const noContestadas = total - contestadas;
  const pctContestadas = ((contestadas / total) * 100).toFixed(1);

  // Duración promedio
  const duraciones = datos
    .filter(d => d.Duration)
    .map(d => parsearDuracion(d.Duration));
  const duracionPromedio = duraciones.length > 0
    ? Math.round(duraciones.reduce((a, b) => a + b, 0) / duraciones.length)
    : 0;

  // Top asesores
  const asesores = {};
  datos.forEach(d => {
    const nombre = `${d[claveAsesorNombre] || ''} ${d[claveAsesorApellido] || ''}`.trim();
    if (nombre) {
      asesores[nombre] = (asesores[nombre] || 0) + 1;
    }
  });

  const topAsesores = Object.entries(asesores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  let resumen = `📊 *Reporte Campaña ${campId}*\n`;
  resumen += `📅 ${fechaInicio} al ${fechaFin}\n\n`;
  resumen += `📞 Total llamadas: ${total}\n`;
  resumen += `✅ Contestadas: ${contestadas} (${pctContestadas}%)\n`;
  resumen += `❌ No contestadas: ${noContestadas}\n`;
  resumen += `⏱ Duración promedio: ${duracionPromedio}s\n\n`;

  if (topAsesores.length > 0) {
    resumen += `👥 *Top Asesores:*\n`;
    topAsesores.forEach(([nombre, cantidad], i) => {
      resumen += `${i + 1}. ${nombre} - ${cantidad} llamadas\n`;
    });
  }

  return resumen;
}

function parsearDuracion(duracion) {
  if (!duracion) return 0;
  if (duracion.includes('m')) {
    const partes = duracion.replace('s', '').split('m ');
    return parseInt(partes[0]) * 60 + parseInt(partes[1] || 0);
  }
  return parseInt(duracion.replace('s', '')) || 0;
}

function formatearTabla(datos) {
  if (!datos || datos.length === 0) return '';

  const claves = Object.keys(datos[0]);
  const claveEstado = claves.find(k => k.includes('Estado') && k.includes('Llamada')) || 'Estado Llamada';
  const claveFecha = claves.find(k => k.includes('Fecha')) || 'Fecha Llamada';
  const claveAsesorNombre = claves.find(k => k.includes('Asesor') && k.includes('Nombre')) || 'Asesor Nombre';
  const claveAsesorApellido = claves.find(k => k.includes('Asesor') && k.includes('Apellido')) || 'Asesor Apellido';
  const claveNumero = claves.find(k => k.includes('mero') || k === 'Número') || 'Número';

  let tabla = `📋 *Tabla completa (${datos.length} registros):*\n\n`;

  datos.slice(0, 20).forEach(d => {
    const asesor = `${d[claveAsesorNombre] || ''} ${d[claveAsesorApellido] || ''}`.trim() || '-';
    const fecha = d[claveFecha] || '-';
    const estado = d[claveEstado] || '-';
    const numero = d[claveNumero] || '-';
    tabla += `• ${fecha} | ${numero} | ${estado} | ${d.Duration || '-'} | ${asesor}\n`;
  });

  if (datos.length > 20) {
    tabla += `\n_...y ${datos.length - 20} registros más_`;
  }

  return tabla;
}

module.exports = { formatearReporte, formatearTabla };