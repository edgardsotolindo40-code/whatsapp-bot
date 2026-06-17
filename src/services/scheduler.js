const cron = require('node-cron');
const { getReporte, getFechaAyer } = require('./asterisk');
const { formatearReporte, formatearTabla } = require('../utils/formatter');
const config = require('../config');

function iniciarScheduler(enviarMensaje) {
  console.log('⏰ Scheduler iniciado');

  // Reporte automático cada día a las 8:00 AM
  cron.schedule('0 8 * * *', async () => {
    console.log('📊 Enviando reportes automáticos...');

    for (const reporte of config.reportesAutomaticos) {
      try {
        const fecha = getFechaAyer();
        const datos = await getReporte(fecha, fecha, reporte.campId);
        const resumen = formatearReporte(datos, fecha, fecha, reporte.campId);
        const tabla = formatearTabla(datos);

        await enviarMensaje(reporte.groupId, `🌅 *Reporte Automático del día anterior*\n\n${resumen}`);
        await enviarMensaje(reporte.groupId, tabla);
      } catch (error) {
        console.error('Error en reporte automático:', error.message);
      }
    }
  }, {
    timezone: 'America/Lima'
  });
}

module.exports = { iniciarScheduler };