const axios = require('axios');
const config = require('../config');

async function descargarMedia(mediaUrl) {
  try {
    const response = await axios.get(mediaUrl, {
      responseType: 'arraybuffer',
      headers: {
        'apikey': config.evolutionKey
      }
    });

    const base64 = Buffer.from(response.data).toString('base64');
    const contentType = response.headers['content-type'];

    return { base64, mimeType: contentType };
  } catch (error) {
    console.error('Error descargando media:', error.message);
    throw new Error('No se pudo descargar el archivo');
  }
}

function detectarTipoMedia(message) {
  if (message.imageMessage) return 'imagen';
  if (message.audioMessage) return 'audio';
  if (message.documentMessage) return 'documento';
  if (message.videoMessage) return 'video';
  return 'texto';
}

module.exports = { descargarMedia, detectarTipoMedia };