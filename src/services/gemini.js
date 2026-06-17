const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config');

const genAI = new GoogleGenerativeAI(config.geminiKey);

async function preguntarIA(pregunta, contexto = '') {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `Eres un asistente de reportes de call center. 
${contexto ? `Contexto de datos: ${contexto}` : ''}
Responde en español de forma clara y concisa.
Pregunta: ${pregunta}`;

    console.log('🤖 Consultando Gemini...');
    const result = await model.generateContent(prompt);
    const texto = result.response.text();
    console.log('🤖 Respuesta Gemini:', texto);
    return texto;
  } catch (error) {
    console.error('Error Gemini completo:', error.message);
    return '❌ No pude procesar tu pregunta con IA.';
  }
}

async function analizarImagen(imagenBase64, mimeType, pregunta = 'Describe esta imagen') {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const result = await model.generateContent([
      pregunta,
      {
        inlineData: {
          data: imagenBase64,
          mimeType: mimeType
        }
      }
    ]);

    return result.response.text();
  } catch (error) {
    console.error('Error Gemini imagen:', error.message);
    return '❌ No pude analizar la imagen.';
  }
}

async function analizarAudio(audioBase64, mimeType) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const result = await model.generateContent([
      'Transcribe y resume este audio en español',
      {
        inlineData: {
          data: audioBase64,
          mimeType: mimeType
        }
      }
    ]);

    return result.response.text();
  } catch (error) {
    console.error('Error Gemini audio:', error.message);
    return '❌ No pude procesar el audio.';
  }
}

module.exports = { preguntarIA, analizarImagen, analizarAudio };