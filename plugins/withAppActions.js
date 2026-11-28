/* eslint-disable */
const fs   = require('fs');
const path = require('path');
const {
  withAndroidManifest,
  withDangerousMod,
  AndroidConfig,
} = require('@expo/config-plugins');

/**
 * Expo config plugin: Google Assistant App Actions.
 *
 * Делает две вещи, которые `npx expo prebuild` сам не умеет:
 *
 *  1. Кладёт `android/app/src/main/res/xml/shortcuts.xml` — файл, в котором
 *     описано, какие «умения» (capabilities) приложение предоставляет
 *     Google Ассистенту и в какую ссылку он должен превратить фразу
 *     пользователя.
 *
 *  2. Дописывает в MainActivity манифеста
 *     `<meta-data android:name="android.app.shortcuts" .../>` — без этой
 *     строчки Android просто не заметит shortcuts.xml.
 *
 * Ключевая часть — capability `actions.intent.GET_THING`. Это встроенный
 * в Ассистента сценарий «найди <что-то> в <приложении>». Ассистент сам
 * вытаскивает из фразы название объекта, кладёт его в параметр `thing.name`,
 * подставляет в шаблон ссылки и открывает приложение по ней.
 *
 *   «Hey Google, tell me about Grodno city on TravelBy»
 *        ↓ thing.name = "Grodno city"
 *   travelby://assistant?q=Grodno%20city
 */

const SHORTCUTS_XML = (pkg) => `<?xml version="1.0" encoding="utf-8"?>
<!--
  Сгенерировано плагином plugins/withAppActions.js — правьте плагин, а не этот файл:
  при следующем \`expo prebuild\` он будет перезаписан.
-->
<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">

  <!--
    GET_THING — «расскажи про X», «найди X».
    Ассистент кладёт распознанное название в thing.name, а мы принимаем его
    как параметр q в ссылке travelby://assistant?q=...
  -->
  <capability android:name="actions.intent.GET_THING">
    <intent
        android:action="android.intent.action.VIEW"
        android:targetPackage="${pkg}"
        android:targetClass="${pkg}.MainActivity">
      <url-template android:value="travelby://assistant{?q}" />
      <parameter
          android:name="thing.name"
          android:key="q"
          android:mimeType="text/*" />
    </intent>
  </capability>

  <!--
    OPEN_APP_FEATURE — «открой ассистента в TravelBy» (без конкретного объекта).
  -->
  <capability android:name="actions.intent.OPEN_APP_FEATURE">
    <intent
        android:action="android.intent.action.VIEW"
        android:targetPackage="${pkg}"
        android:targetClass="${pkg}.MainActivity">
      <url-template android:value="travelby://assistant" />
      <parameter
          android:name="feature"
          android:key="feature" />
    </intent>

    <!-- Готовые фразы: работают, даже если Ассистент не распознал объект -->
    <shortcut
        android:shortcutId="open_guide"
        android:shortcutShortLabel="@string/shortcut_guide_short"
        android:shortcutLongLabel="@string/shortcut_guide_long">
      <capability-binding android:key="actions.intent.OPEN_APP_FEATURE">
        <parameter-binding
            android:key="feature"
            android:value="@array/guide_synonyms" />
      </capability-binding>
    </shortcut>
  </capability>

</shortcuts>
`;

/** Строки и синонимы, на которые ссылается shortcuts.xml. */
const SHORTCUT_STRINGS = `<?xml version="1.0" encoding="utf-8"?>
<!-- Сгенерировано плагином plugins/withAppActions.js -->
<resources>
  <string name="shortcut_guide_short">Guide</string>
  <string name="shortcut_guide_long">Ask the TravelBy guide</string>

  <!-- Фразы, по которым Ассистент поймёт, что открыть нужно именно ассистента -->
  <string-array name="guide_synonyms">
    <item>guide</item>
    <item>the guide</item>
    <item>voice guide</item>
    <item>assistant</item>
    <item>tour guide</item>
  </string-array>
</resources>
`;

function writeFile(filePath, contents) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, contents, 'utf8');
}

/** Шаг 1 — создаём res/xml/shortcuts.xml и res/values/shortcuts_strings.xml */
const withShortcutsResources = (config) =>
  withDangerousMod(config, [
    'android',
    async (cfg) => {
      const pkg = cfg.android?.package;
      if (!pkg) {
        throw new Error(
          '[withAppActions] В app.json не задан expo.android.package — ' +
          'без имени пакета нельзя собрать shortcuts.xml.'
        );
      }

      const resDir = path.join(cfg.modRequest.platformProjectRoot, 'app/src/main/res');
      writeFile(path.join(resDir, 'xml/shortcuts.xml'), SHORTCUTS_XML(pkg));
      writeFile(path.join(resDir, 'values/shortcuts_strings.xml'), SHORTCUT_STRINGS);

      return cfg;
    },
  ]);

/** Шаг 2 — регистрируем shortcuts.xml в MainActivity */
const withShortcutsMetaData = (config) =>
  withAndroidManifest(config, (cfg) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(cfg.modResults);
    const activity = (app.activity || []).find(
      (a) => a.$?.['android:name'] === '.MainActivity'
    );

    if (!activity) {
      console.warn('[withAppActions] MainActivity не найдена в манифесте — App Actions не подключены');
      return cfg;
    }

    activity['meta-data'] = (activity['meta-data'] || []).filter(
      (m) => m.$?.['android:name'] !== 'android.app.shortcuts'
    );
    activity['meta-data'].push({
      $: {
        'android:name': 'android.app.shortcuts',
        'android:resource': '@xml/shortcuts',
      },
    });

    return cfg;
  });

module.exports = function withAppActions(config) {
  return withShortcutsMetaData(withShortcutsResources(config));
};
