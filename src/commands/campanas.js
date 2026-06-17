async function handleCampanas() {
  const campanas = [
    { id: '7', nombre: 'Vodafone-Lowi' },
    { id: '8', nombre: 'Vodafone-Base' },
    // Agrega más campañas aquí
  ];

  let mensaje = `📡 *Campañas disponibles:*\n\n`;
  
  campanas.forEach(c => {
    mensaje += `• ID: ${c.id} → ${c.nombre}\n`;
  });

  mensaje += `\n_Usa el ID en el comando !reporte_\nEjemplo: !reporte hoy 7`;

  return mensaje;
}

module.exports = { handleCampanas };