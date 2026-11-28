// Learn more https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Модель Vosk (assets/model-ru) попадает в билд через плагин react-native-vosk,
// а не через Metro. Исключаем её из наблюдения, чтобы Metro не сканировал
// тысячи бинарных файлов модели.
config.resolver.blockList = [
  ...(Array.isArray(config.resolver.blockList)
    ? config.resolver.blockList
    : config.resolver.blockList ? [config.resolver.blockList] : []),
  /assets[\/\\]model-[^\/\\]+[\/\\].*/,
];

module.exports = config;
