/**
 * Определение языка команды и подбор голоса/строк интерфейса.
 *
 * Ассистент двуязычный: пользователь может спросить и по-русски
 * («Расскажи про Гродно»), и по-английски («Tell me about Grodno city»)  —
 * в том числе через Google Ассистента. Язык ответа и озвучки выбирается
 * по языку самой команды, а не по настройкам телефона.
 */

export type Lang = 'ru' | 'en';

/**
 * Язык определяем по доле кириллицы: это надёжнее списка стоп-слов,
 * потому что названия («Grodno», «Мир») встречаются в обоих языках.
 */
export function detectLang(text: string | null | undefined, fallback: Lang = 'ru'): Lang {
  if (!text) return fallback;

  const cyrillic = (text.match(/[а-яё]/gi) || []).length;
  const latin    = (text.match(/[a-z]/gi) || []).length;

  if (cyrillic === 0 && latin === 0) return fallback;
  return cyrillic >= latin ? 'ru' : 'en';
}

/** Код голоса для expo-speech. */
export function speechLocale(lang: Lang): string {
  return lang === 'en' ? 'en-US' : 'ru-RU';
}

/** Строки, которые показывает само приложение (не приходят с сервера). */
const UI = {
  ru: {
    listening:        'Слушаю...',
    listeningHint:    'Например: «Где рядом можно поесть драников?»',
    transcribing:     'Распознаю речь...',
    thinking:         'Думаю...',
    done:             'Готово',
    failed:           'Не получилось',
    retry:            'Повторить',
    askAgain:         'Спросить ещё',
    toMap:            'На карту',
    close:            'Закрыть',
    speakAgain:       'Озвучить снова',
    stopAudio:        'Остановить звук',
    assistantLabel:   'Голосовой ассистент Гид',
    fromAssistant:    'Команда от Google Ассистента',
    serverSlow:       'Сервер долго не отвечает. Проверьте подключение и попробуйте снова.',
    noAnswer:         'Не удалось получить ответ. Проверьте, запущен ли сервер.',
    micDenied:        'Разрешите доступ к микрофону в настройках устройства.',
    micFailed:        'Не удалось запустить запись. Попробуйте ещё раз.',
    tooShort:         'Говорите чуть дольше — запись была слишком короткой.',
    notRecognized:    'Не удалось разобрать речь. Говорите чётче или ближе к микрофону.',
    estimate:         'ориентировочно',
  },
  en: {
    listening:        'Listening...',
    listeningHint:    'For example: "Where can I eat nearby?"',
    transcribing:     'Recognising speech...',
    thinking:         'Thinking...',
    done:             'Done',
    failed:           'Something went wrong',
    retry:            'Try again',
    askAgain:         'Ask again',
    toMap:            'Show on map',
    close:            'Close',
    speakAgain:       'Play again',
    stopAudio:        'Stop audio',
    assistantLabel:   'Guide voice assistant',
    fromAssistant:    'Command from Google Assistant',
    serverSlow:       'The server is not responding. Check your connection and try again.',
    noAnswer:         'Could not get an answer. Make sure the server is running.',
    micDenied:        'Please allow microphone access in your device settings.',
    micFailed:        'Could not start recording. Please try again.',
    tooShort:         'Please speak a bit longer — the recording was too short.',
    notRecognized:    'Could not make out the speech. Speak clearly and closer to the microphone.',
    estimate:         'approximate',
  },
} as const;

export type UiKey = keyof typeof UI['ru'];

export function t(lang: Lang, key: UiKey): string {
  return UI[lang][key];
}

/** Подписи типов ответа (кейсов ассистента) в шторке. */
const CASE_HINTS: Record<Lang, Record<string, string>> = {
  ru: {
    route_stop:  'Автоштурман',
    story:       'Радио-рассказчик',
    audio_guide: 'Аудиогид',
    gastro:      'Гастро-эксперт',
    time_check:  'Тайм-контроль',
    general:     'Гид',
  },
  en: {
    route_stop:  'Co-pilot',
    story:       'Story teller',
    audio_guide: 'Audio guide',
    gastro:      'Food expert',
    time_check:  'Time check',
    general:     'Guide',
  },
};

export function caseHint(lang: Lang, caseName: string): string {
  return CASE_HINTS[lang][caseName] || CASE_HINTS[lang].general;
}
