const { getReporte, getFechaHoy, getFechaAyer } = require('../services/asterisk');
const { formatearReporte, formatearTabla } = require('../utils/formatter');

async function handleReporte(args) {
  try {
    let fechaInicio, fechaFin, campId;

    // !reporte hoy 7
    if (args[0] === 'hoy') {
      fechaInicio = getFechaHoy();
      fechaFin = getFechaHoy();
      campId = args[1];
    }
    // !reporte ayer 7
    else if (args[0] === 'ayer') {
      fechaInicio = getFechaAyer();
      fechaFin = getFechaAyer();
      campId = args[1];
    }
    // !reporte 2026-05-18 2026-05-18 7
    else {
      fechaInicio = args[0];
      fechaFin = args[1];
      campId = args[2];
    }

    // Validar parámetros
    if (!fechaInicio || !fechaFin || !campId) {
      return `❌ *Uso correcto:*\n\n!reporte hoy 7\n!reporte ayer 7\n!reporte 2026-05-18 2026-05-18 7`;
    }

    // Consultar API
    const datos = await getReporte(fechaInicio, fechaFin, campId);

    // Formatear respuesta
    const resumen = formatearReporte(datos, fechaInicio, fechaFin, campId);
    const tabla = formatearTabla(datos);

    return { resumen, tabla };

  } catch (error) {
    return `❌ Error al obtener el reporte: ${error.message}`;
  }
}

module.exports = { handleReporte };