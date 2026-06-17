const axios = require('axios');
const XLSX = require('xlsx');
const config = require('../config');

async function getReporte(fechaInicio, fechaFin, campId) {
  try {
    const url = `${config.asteriskUrl}?fecha_inicio=${fechaInicio}&fecha_fin=${fechaFin}&camp_id=${campId}`;
    
    const response = await axios.get(url, {
      responseType: 'arraybuffer'
    });

    // Leer el Excel
    const workbook = XLSX.read(response.data, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const datos = XLSX.utils.sheet_to_json(sheet);

    console.log('📊 Datos recibidos:', datos.length, 'registros');
    console.log('📊 Primera fila:', datos[0]);

    return datos;
  } catch (error) {
    console.error('Error consultando Asterisk:', error.message);
    throw new Error('No se pudo obtener el reporte');
  }
}

function getFechaHoy() {
  const hoy = new Date();
  return hoy.toISOString().split('T')[0];
}

function getFechaAyer() {
  const ayer = new Date();
  ayer.setDate(ayer.getDate() - 1);
  return ayer.toISOString().split('T')[0];
}

module.exports = { getReporte, getFechaHoy, getFechaAyer };