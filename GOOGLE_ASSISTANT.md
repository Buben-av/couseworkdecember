# Команды из Google Ассистента (английский язык)

Цель: пользователь говорит телефону

> **«Hey Google, tell me about Grodno city on TravelBy»**

и приложение открывается уже с готовым ответом гида, озвученным по-английски.
Своё распознавание речи при этом не нужно — фразу распознаёт сам Google,
а приложению достаётся готовый текст.

---

## Как это устроено

```
«Hey Google, tell me about Grodno city on TravelBy»
        │
        │  Google распознаёт речь и вытаскивает объект: thing.name = "Grodno city"
        ▼
shortcuts.xml  →  capability actions.intent.GET_THING
        │         шаблон ссылки: travelby://assistant{?q}
        ▼
travelby://assistant?q=Grodno%20city        ← Android открывает приложение по ссылке
        ▼
useDeepLinkCommand → lib/deepLink (очередь) → GuideAssistant
        ▼
POST /api/assistant  { command, lang: "en" }  →  ответ по-английски  →  TTS en-US
```

Ключевая идея: **Ассистент общается с приложением обычной ссылкой**. Поэтому
всё, что приходит извне, — это просто deep link, и его можно отправить руками
для проверки, без всякого Google.

### Файлы, которые за это отвечают

| Файл | Роль |
|---|---|
| `plugins/withAppActions.js` | Config-плагин: генерирует `shortcuts.xml` и прописывает его в манифест при `expo prebuild` |
| `app.json` | `scheme: "travelby"`, App Links на `travelby.app`, подключение плагина |
| `src/lib/deepLink.ts` | Разбор ссылки и очередь команды (переживает холодный старт) |
| `src/hooks/useDeepLinkCommand.ts` | Ловит ссылки при старте и на ходу |
| `src/components/GuideAssistant.tsx` | Забирает команду из очереди и выполняет её без микрофона |
| `src/lib/lang.ts` | Определяет язык команды → на нём же будет ответ и озвучка |

### Почему команда лежит в очереди

Ссылка приходит раньше, чем появляется ассистент: при холодном старте
приложение ещё грузится, а пользователь может быть даже не авторизован.
Поэтому команда кладётся в маленькое хранилище и ждёт, пока ассистент
смонтируется, — иначе она бы просто потерялась.

---

## Проверка прямо сейчас (Google не нужен)

Это тот же самый путь, по которому придёт команда от Ассистента.

```bash
# Android: телефон подключён по USB, отладка включена
npm run assistant:test
npm run assistant:test -- "what is draniki"
npm run assistant:test -- "Расскажи про Мирский замок"

# или вручную
adb shell am start -a android.intent.action.VIEW -d "travelby://assistant?q=tell%20me%20about%20Grodno"

# iOS-симулятор
npm run assistant:test -- --ios "tell me about Mir Castle"
```

Приложение должно открыться, показать плашку «Command from Google Assistant»
и сразу начать отвечать. **Если это работает — приложение готово**, и остаётся
только связать фразу с приложением на стороне Google.

---

## Что работает сразу после установки

**«Hey Google, open TravelBy»** — Ассистент умеет открывать любое установленное
приложение по названию. Приложение откроется, ассистент «Гид» готов к работе,
дальше можно нажать кнопку и говорить.

Именно поэтому в `app.json` имя приложения изменено на **TravelBy** — Ассистент
ищет приложение по видимому названию, а не по имени пакета.

---

## Полная фраза с запросом: подключение App Actions

Чтобы Google передавал в приложение **сам вопрос** («…tell me about **Grodno
city**…»), нужно зарегистрировать App Actions. Технически всё уже готово —
`shortcuts.xml` генерируется автоматически. Остаётся сторона Google.

### Требования

- Приложение загружено в **Google Play Console**. Достаточно **черновика** —
  публиковать и проходить ревью не нужно.
- **Один и тот же Google-аккаунт** в трёх местах: Android Studio, приложение
  Google на телефоне, Play Console.
- На телефоне включена [синхронизация данных приложений](https://myaccount.google.com/deviceapps).
- Android Studio 4.0+ с плагином **Google Assistant**.

### Порядок действий

1. **Собрать релизный бандл и загрузить черновиком**

   ```bash
   eas build --profile production --platform android
   ```

   В Play Console создайте приложение с названием **TravelBy** и загрузите
   `.aab` в трек внутреннего тестирования. Публиковать не нужно.

2. **Поставить плагин Assistant в Android Studio**

   `Settings → Plugins → Marketplace → «Google Assistant» → Install`

3. **Создать превью**

   `Tools → Google Assistant → App Actions Test Tool → Create Preview`

   Плагину нужен локальный проект Android, поэтому сначала выполните
   `npx expo prebuild` и откройте папку `android/` в Android Studio.

4. **Проверить голосом**

   В Test Tool выберите capability `actions.intent.GET_THING`, впишите
   `Grodno city` в поле `thing.name` и нажмите **Run**. После успешного
   прогона фраза заработает и голосом на самом телефоне:

   > «Hey Google, tell me about Grodno city on TravelBy»

Превью живёт несколько дней, потом его нужно создать заново — это нормально
для разработки.

---

## iOS: то же самое через Siri

App Actions — технология Google, на iPhone её нет. Но схема `travelby://`
зарегистрирована и там, поэтому связка делается штатным приложением
**«Команды» (Shortcuts)** и работает сразу, без Play Console и без Xcode:

1. «Команды» → **+** → добавить действие **«Запросить ввод»** (тип: текст)
2. Добавить действие **«Открыть URL»** со значением
   `travelby://assistant?q=` + переменная «Указанный текст»
3. Назвать команду, например, **Ask TravelBy**

Теперь работает: «Hey Siri, Ask TravelBy» → Siri спросит, что именно, →
приложение откроется с ответом.

Полностью бесшовная фраза в одно предложение («Hey Siri, ask TravelBy about
Grodno») требует нативных App Intents на Swift — это отдельная нативная
разработка, в Expo-проекте без своего нативного модуля её не сделать.

---

## Английский язык в ответах

Язык определяется **по языку самой команды**, а не по настройкам телефона:
`src/lib/lang.ts` считает долю кириллицы и латиницы.

Дальше выбранный язык проходит через всю цепочку:

- `POST /api/assistant` получает поле `lang` и отвечает на нём же;
- расчётные фразы сервера («успеете / не успеете», расстояния, километры)
  имеют отдельные английские шаблоны в `server/api/assistant.js` — иначе на
  английский вопрос приходил бы расчёт по-русски;
- озвучка идёт голосом `en-US` вместо `ru-RU`;
- надписи в шторке ассистента тоже переключаются.

Распознавание речи (`/api/transcribe`) больше не привязано к русскому: раньше
промпт требовал расшифровку «на русском языке», и английская фраза при этом
переводилась.

Проверить без голоса:

```bash
curl -X POST http://localhost:3000/api/assistant \
  -H "Content-Type: application/json" \
  -d '{"command":"tell me about Grodno city","lang":"en"}'
```

---

## Если не работает

**Ссылка не открывает приложение**

Проверьте, что схема зарегистрирована:

```bash
adb shell dumpsys package com.artem123b.travelapp | grep -A 3 travelby
```

Если пусто — не пересобрано после правки `app.json`. Нужно
`npx expo prebuild --clean` и новая сборка.

**Приложение открывается, но ответа нет**

Значит, ссылка дошла, а команда — нет. Посмотрите логи Metro: строка
`[deeplink] команда извне: ...` должна появиться. Если её нет — ссылка не
содержит текста (проверьте, что параметр называется `q`).

**Ассистент отвечает по-русски на английский вопрос**

Посмотрите в логах сервера строку `[assistant] "..." → case (lang=en)`.
Если там `lang=ru`, значит, клиент прислал не тот язык — проверьте, что в
команде действительно латиница.

**Test Tool не создаёт превью**

Почти всегда причина в аккаунтах: в Android Studio, в приложении Google на
телефоне и в Play Console должен быть **один и тот же** Google-аккаунт.

---

## Источники

- [Build App Actions — Android Developers](https://developer.android.com/develop/devices/assistant/get-started)
- [Google Assistant plugin for Android Studio](https://developer.android.com/develop/devices/assistant/test-tool)
- [Create shortcuts.xml — App Actions](https://developers.google.com/assistant/app/action-schema)
