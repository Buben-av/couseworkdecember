/**
 * Скачивает русскую модель Vosk (~45 МБ) в assets/model-ru.
 * Запуск: npm run wakeword:model
 *
 * Без внешних зависимостей: https из Node + системный распаковщик
 * (unzip на macOS/Linux, встроенный tar на Windows 10+).
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');

const MODEL = 'vosk-model-small-ru-0.22';
const URL = `https://alphacephei.com/vosk/models/${MODEL}.zip`;
const ROOT = path.resolve(__dirname, '..');
const ASSETS = path.join(ROOT, 'assets');
const TARGET = path.join(ASSETS, 'model-ru');
const ZIP = path.join(ASSETS, `${MODEL}.zip`);

function download(url, dest, redirects = 5) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        if (!redirects) return reject(new Error('Слишком много редиректов'));
        res.resume();
        return resolve(download(new URL(res.headers.location, url).toString(), dest, redirects - 1));
      }
      if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
      const total = Number(res.headers['content-length']) || 0;
      let got = 0;
      const file = fs.createWriteStream(dest);
      res.on('data', chunk => {
        got += chunk.length;
        if (total) process.stdout.write(`\r  ${(got / 1e6).toFixed(1)} / ${(total / 1e6).toFixed(1)} МБ`);
      });
      res.pipe(file);
      file.on('finish', () => file.close(() => { process.stdout.write('\n'); resolve(); }));
      file.on('error', reject);
    }).on('error', reject);
  });
}

(async () => {
  if (fs.existsSync(path.join(TARGET, 'am'))) {
    console.log(`✔ Модель уже на месте: ${path.relative(ROOT, TARGET)}`);
    return;
  }
  fs.mkdirSync(ASSETS, { recursive: true });

  console.log(`⬇ Скачиваю ${URL}`);
  await download(URL, ZIP);

  console.log('📦 Распаковываю...');
  const cmd = process.platform === 'win32'
    ? `tar -xf "${ZIP}" -C "${ASSETS}"`
    : `unzip -q -o "${ZIP}" -d "${ASSETS}"`;
  execSync(cmd, { stdio: 'inherit' });

  fs.rmSync(TARGET, { recursive: true, force: true });
  fs.renameSync(path.join(ASSETS, MODEL), TARGET);
  fs.rmSync(ZIP, { force: true });

  console.log(`✔ Готово: ${path.relative(ROOT, TARGET)}`);
  console.log('Дальше: npx expo prebuild --clean && eas build --profile development');
})().catch(err => {
  console.error('✖ Ошибка:', err.message);
  fs.rmSync(ZIP, { force: true });
  process.exit(1);
});
