#!/usr/bin/env node
/**
 * Отправляет приложению команду так же, как это делает Google Ассистент, —
 * через deep link. Нужен подключённый по USB Android с включённой отладкой.
 *
 * Запуск:
 *   npm run assistant:test                              # демо-фраза
 *   npm run assistant:test -- "what is draniki"         # своя фраза
 *   npm run assistant:test -- --ios "tell me about Mir" # симулятор iOS
 *
 * Это тот же путь, по которому команда приходит от Ассистента: он сам
 * превращает распознанную фразу в travelby://assistant?q=...
 * Поэтому если работает здесь — значит, приложение готово, и остаётся
 * только связать фразу с приложением на стороне Google (см. GOOGLE_ASSISTANT.md).
 */
const { execFileSync } = require('child_process');

const args = process.argv.slice(2);
const iosMode = args.includes('--ios');
const phrase = args.filter(a => a !== '--ios').join(' ').trim()
  || 'tell me about Grodno city';

const url = `travelby://assistant?q=${encodeURIComponent(phrase)}`;

console.log(`Фраза: "${phrase}"`);
console.log(`Ссылка: ${url}\n`);

try {
  if (iosMode) {
    execFileSync('xcrun', ['simctl', 'openurl', 'booted', url], { stdio: 'inherit' });
  } else {
    execFileSync('adb', [
      'shell', 'am', 'start',
      '-a', 'android.intent.action.VIEW',
      '-d', url,
    ], { stdio: 'inherit' });
  }
  console.log('\n✔ Команда отправлена. Приложение должно открыться и сразу ответить.');
} catch (err) {
  console.error('\n✖ Не удалось отправить команду.');
  console.error(
    iosMode
      ? 'Проверьте, что запущен симулятор iOS (xcrun simctl list devices).'
      : 'Проверьте, что установлен adb и телефон виден в `adb devices` ' +
        '(USB-отладка включена, подключение разрешено на экране телефона).'
  );
  process.exit(1);
}
