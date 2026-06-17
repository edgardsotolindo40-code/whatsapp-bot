function handleAyuda() {
  const mensaje = `🤖 *Bot de Reportes Asterisk*

📋 *Comandos disponibles:*

!reporte hoy [camp_id]
_Reporte del día de hoy_
Ejemplo: !reporte hoy 7

!reporte ayer [camp_id]
_Reporte del día de ayer_
Ejemplo: !reporte ayer 7

!reporte [inicio] [fin] [camp_id]
_Reporte por rango de fechas_
Ejemplo: !reporte 2026-05-18 2026-05-18 7

!campanas
_Lista todas las campañas disponibles_

!ayuda
_Muestra este mensaje_

ℹ️ También puedes hacerme preguntas libres sobre los reportes usando IA.`;

  return mensaje;
}

module.exports = { handleAyuda };