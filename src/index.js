require('dotenv').config();
const express = require('express');
const axios = require('axios');
const config = require('./config');
const { handleReporte } = require('./commands/reporte');
const { handleAyuda } = require('./commands/ayuda');
const { handleCampanas } = require('./commands/campanas');
const { preguntarIA, analizarImagen, analizarAudio } = require('./services/gemini');
const { descargarMedia, detectarTipoMedia } = require('./utils/media');
const { iniciarScheduler } = require('./services/scheduler');

const app = express();
app.use(express.json());

// Función para enviar mensajes
async function enviarMensaje(groupId, mensaje) {
  try {
    await axios.post(
      `${config.evolutionUrl}/message/sendText/${config.evolutionInstance}`,
      {
        number: groupId,
        text: mensaje
      },
      {
        headers: { apikey: config.evolutionKey }
      }
    );
  } catch (error) {
    console.error('Error enviando mensaje:', error.message);
  }
}

// Verificar si usuario está autorizado
function esAutorizado(numero) {
  const num = numero.replace('@s.whatsapp.net', '').replace('@g.us', '').replace('@lid', '');
  console.log('🔍 Verificando número:', num);
  return config.usuariosAutorizados.some(u => num.includes(u) || u.includes(num));
}

// Webhook principal
app.post('/webhook', async (req, res) => {
  res.sendStatus(200);

  try {
    const body = req.body;
    console.log('📨 Evento:', body.event);

    if (body.event !== 'messages.upsert') return;

    const message = body.data;
    if (!message) return;

    console.log('📱 fromMe:', message.key?.fromMe);
    console.log('📱 Participant:', message.key?.participant);
    console.log('📱 RemoteJid:', message.key?.remoteJid);

    const groupId = message.key?.remoteJid;
    const isGroup = groupId?.endsWith('@g.us');
    if (!isGroup) return;

    const sender = message.key?.participant || message.key?.remoteJid;
    console.log('📱 Sender completo:', sender);

    const texto = message.message?.conversation ||
                  message.message?.extendedTextMessage?.text || '';

    console.log('💬 Texto:', texto);

    const tipoMedia = detectarTipoMedia(message.message || {});

    // Manejar imágenes
    if (tipoMedia === 'imagen') {
      if (!esAutorizado(sender)) return;
      const mediaUrl = message.message?.imageMessage?.url;
      if (mediaUrl) {
        const { base64, mimeType } = await descargarMedia(mediaUrl);
        const caption = message.message?.imageMessage?.caption || 'Describe esta imagen';
        const respuesta = await analizarImagen(base64, mimeType, caption);
        await enviarMensaje(groupId, `🖼️ *Análisis de imagen:*\n\n${respuesta}`);
      }
      return;
    }

    // Manejar audios
    if (tipoMedia === 'audio') {
      if (!esAutorizado(sender)) return;
      const mediaUrl = message.message?.audioMessage?.url;
      if (mediaUrl) {
        const { base64, mimeType } = await descargarMedia(mediaUrl);
        const respuesta = await analizarAudio(base64, mimeType);
        await enviarMensaje(groupId, `🎵 *Transcripción:*\n\n${respuesta}`);
      }
      return;
    }

    if (!texto) return;

    // Procesar comandos
    if (texto.startsWith(config.prefix)) {
      if (!esAutorizado(sender)) {
        await enviarMensaje(groupId, '❌ No tienes permisos para usar este bot.');
        return;
      }

      const partes = texto.slice(1).trim().split(' ');
      const comando = partes[0].toLowerCase();
      const args = partes.slice(1);

      switch (comando) {
        case 'reporte': {
          await enviarMensaje(groupId, '⏳ Consultando reporte...');
          const resultado = await handleReporte(args);
          if (typeof resultado === 'string') {
            await enviarMensaje(groupId, resultado);
          } else {
            await enviarMensaje(groupId, resultado.resumen);
            if (resultado.tabla) {
              await enviarMensaje(groupId, resultado.tabla);
            }
          }
          break;
        }
        case 'ayuda': {
          const respuesta = handleAyuda();
          await enviarMensaje(groupId, respuesta);
          break;
        }
        case 'campanas': {
          const respuesta = await handleCampanas();
          await enviarMensaje(groupId, respuesta);
          break;
        }
        default:
          await enviarMensaje(groupId, `❌ Comando desconocido. Escribe *!ayuda* para ver los comandos.`);
      }

    } else if (texto.toLowerCase().includes('@bot')) {
      // IA solo cuando mencionan @bot
      if (!esAutorizado(sender)) {
        await enviarMensaje(groupId, '❌ No tienes permisos para usar este bot.');
        return;
      }
      const pregunta = texto.replace(/@bot/gi, '').trim();
      const respuesta = await preguntarIA(pregunta);
      await enviarMensaje(groupId, `🤖 ${respuesta}`);
    }

  } catch (error) {
    console.error('Error en webhook:', error.message);
  }
});

// Iniciar servidor
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🤖 Bot corriendo en puerto ${PORT}`);
  iniciarScheduler(enviarMensaje);
});