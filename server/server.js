require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const { transcribeHandler }  = require('./api/transcribe');
const { generateTourHandler } = require('./api/generate-tour');
const { smartSearchHandler }  = require('./api/search');
const { assistantHandler }    = require('./api/assistant');

const { getResponder } = require('@homebridge/ciao');
const lan = require('../lan-service.json');

const app = express();

app.use(cors());
app.use(express.json({ limit: '50mb' })); // 50mb нужно для base64 аудио

// Health-check — телефон стучится сюда при автообнаружении сервера
app.get('/api/health', (req, res) => res.json({ ok: true, service: 'travelby' }));

app.post('/api/transcribe',    transcribeHandler);
app.post('/api/generate-tour', generateTourHandler);
app.post('/api/search',        smartSearchHandler);
app.post('/api/assistant',     assistantHandler); // голосовой ассистент "Гид" — 5 кейсов

const PORT = Number(process.env.PORT || lan.port);
app.listen(PORT, '0.0.0.0', () => {
  const responder = getResponder();
  const service = responder.createService({ name: 'TravelBy API', type: 'http', hostname: lan.hostname, port: PORT });
  service.advertise().then(() => {
    console.log('Адрес сервера в локальной сети: http://' + service.getHostname().replace(/\.$/, '') + ':' + PORT + '/api');
  }).catch(error => console.warn('Объявление сервера в локальной сети не удалось:', error.message));
  console.log(`\n✅ Сервер запущен: http://localhost:${PORT}`);
  console.log('   Модель текста и аудио: gemini-2.5-flash');
});
