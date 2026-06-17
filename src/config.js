require('dotenv').config();

module.exports = {
  // Evolution API
  evolutionUrl: process.env.EVOLUTION_API_URL,
  evolutionKey: process.env.EVOLUTION_API_KEY,
  evolutionInstance: process.env.EVOLUTION_INSTANCE,

  // Gemini
  geminiKey: process.env.GEMINI_API_KEY,

  // Asterisk
  asteriskUrl: process.env.ASTERISK_API_URL,

  // Bot
  prefix: process.env.BOT_PREFIX || '!',

  // Usuarios autorizados (números de WhatsApp)
  usuariosAutorizados: [
    '51914861466',
    '51903561697',
    '903561697',
    '5523965497467',
    '51953417451',
    '953417451',
  ],

  // Reportes automáticos
  reportesAutomaticos: [
    {
      groupId: 'ID_DEL_GRUPO@g.us',
      campId: '7',
      hora: '08:00',
    }
  ]
};