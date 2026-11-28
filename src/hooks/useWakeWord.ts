import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import { AudioModule } from 'expo-audio';
import { WAKE_WORD } from '../config/assistant';

/**
 * Оффлайн wake-word «Привет, Гид» на базе Vosk (react-native-vosk).
 *
 * Как это работает:
 *  - Vosk — полноценный оффлайн-распознаватель речи (Apache 2.0, без ключей и
 *    аккаунтов). Мы запускаем его с ОГРАНИЧЕННОЙ грамматикой: он может
 *    «услышать» только фразы из WAKE_WORD.grammar, всё остальное уходит в [unk].
 *    Это превращает общий распознаватель в дешёвый и точный keyword spotter.
 *  - В грамматике специально есть отдельные «привет» и «гид» — это
 *    конкуренты: если человек сказал просто «привет», распознаватель выберет
 *    «привет», а не «привет гид», и ложного срабатывания не будет.
 *
 * Требует dev-client / production билд (нативный модуль, в Expo Go и вебе
 * недоступен — тогда isAvailable = false, работает только кнопка).
 */

// ─── Нативный модуль ─────────────────────────────────────────────────────────
// В версиях 2.x библиотека экспортирует ФУНКЦИИ (vosk.loadModel, vosk.start...),
// а в 0.x/1.x — класс (new Vosk()). Раньше мы звали `new` на модуле-функции,
// отсюда и была ошибка «Vosk: constructor is not callable». Поддерживаем оба
// варианта: сначала пробуем функциональный API, потом классовый.
let voskModule: any = null;
try {
  voskModule = require('react-native-vosk');
} catch {
  voskModule = null;
}

function buildApi(): any | null {
  if (!voskModule) return null;

  // 2.x — функции прямо в модуле
  if (typeof voskModule.loadModel === 'function') return voskModule;

  // Иногда всё лежит в default
  const def = voskModule.default;
  if (def && typeof def.loadModel === 'function' && typeof def !== 'function') return def;

  // 0.x/1.x — класс
  const Ctor = typeof def === 'function' ? def : (typeof voskModule === 'function' ? voskModule : null);
  if (Ctor) {
    try {
      return new Ctor();
    } catch (err) {
      console.warn('[wakeword] не удалось создать экземпляр Vosk:', err);
      return null;
    }
  }
  return null;
}

// ─── Синглтон: модель ~45 МБ грузится 1–2 сек, не хотим делать это повторно ──
let api: any = null;
let modelPromise: Promise<any> | null = null;

function getVosk(): Promise<any> {
  if (modelPromise) return modelPromise;
  modelPromise = (async () => {
    const instance = buildApi();
    if (!instance) throw new Error('react-native-vosk не собран в этот билд');
    await instance.loadModel(WAKE_WORD.modelName);
    api = instance;
    return instance;
  })().catch(err => {
    modelPromise = null; // даём шанс повторить при следующем монтировании
    throw err;
  });
  return modelPromise;
}

// ─── Утилиты ─────────────────────────────────────────────────────────────────
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

/** В разных версиях событие приходит строкой, JSON-строкой или объектом. */
function extractText(raw: any): string {
  if (raw == null) return '';
  if (typeof raw === 'object') return String(raw.text ?? raw.partial ?? raw.data ?? '');
  const s = String(raw).trim();
  if (s.startsWith('{')) {
    try {
      const obj = JSON.parse(s);
      return String(obj.text ?? obj.partial ?? '');
    } catch {
      return s;
    }
  }
  return s;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-я0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isWakePhrase(text: string): boolean {
  const t = normalize(text);
  if (!t) return false;
  return WAKE_WORD.phrases.some(p => t.includes(normalize(p)));
}

// ─── Хук ─────────────────────────────────────────────────────────────────────
export function useWakeWord(onWake: () => void) {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isArmed, setIsArmed]         = useState(false);
  const [initError, setInitError]     = useState<string | null>(null);

  const onWakeRef   = useRef(onWake);
  onWakeRef.current = onWake;

  const readyRef     = useRef(false); // модель загружена, подписки есть
  const armedRef     = useRef(false); // распознаватель реально слушает
  const wantArmedRef = useRef(false); // «хотим слушать» (переживает уход в фон)
  const startingRef  = useRef(false);
  const lastFireRef  = useRef(0);
  const restartTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearRestart = () => {
    if (restartTimer.current) { clearTimeout(restartTimer.current); restartTimer.current = null; }
  };

  const stopRecognizer = useCallback(() => {
    if (!api) return;
    try { api.stop(); } catch {}
    armedRef.current = false;
    setIsArmed(false);
  }, []);

  const startRecognizer = useCallback(async () => {
    if (!readyRef.current || armedRef.current || startingRef.current) return;
    if (AppState.currentState !== 'active') return;
    startingRef.current = true;
    try {
      // Без timeout — Vosk слушает непрерывно, пока не вызовем stop().
      await api.start({ grammar: [...WAKE_WORD.grammar] });
      armedRef.current = true;
      setIsArmed(true);
    } catch (err) {
      console.warn('[wakeword] не удалось запустить прослушивание:', err);
    } finally {
      startingRef.current = false;
    }
  }, []);

  // Перезапуск после ошибки/таймаута, если прослушивание всё ещё нужно
  const scheduleRestart = useCallback(() => {
    clearRestart();
    restartTimer.current = setTimeout(() => {
      if (wantArmedRef.current) startRecognizer();
    }, WAKE_WORD.restartDelayMs);
  }, [startRecognizer]);

  // ── Инициализация ──────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    const subs: Array<{ remove: () => void }> = [];

    const handleText = (raw: any) => {
      if (!armedRef.current) return;
      const text = extractText(raw);
      if (!isWakePhrase(text)) return;

      const now = Date.now();
      if (now - lastFireRef.current < WAKE_WORD.cooldownMs) return;
      lastFireRef.current = now;

      // Сразу освобождаем микрофон под запись команды
      wantArmedRef.current = false;
      clearRestart();
      stopRecognizer();
      onWakeRef.current?.();
    };

    async function init() {
      if (Platform.OS === 'web' || !voskModule) {
        setInitError(
          Platform.OS === 'web'
            ? 'Wake-word недоступен в вебе'
            : 'Модуль react-native-vosk не собран (нужен dev-client билд)'
        );
        return;
      }

      const perm = await AudioModule.requestRecordingPermissionsAsync();
      if (!perm.granted) {
        setInitError('Нет разрешения на микрофон');
        return;
      }

      let v: any;
      try {
        v = await getVosk();
      } catch (err: any) {
        console.warn('[wakeword] не удалось загрузить модель Vosk:', err?.message || err);
        setInitError(
          `Модель "${WAKE_WORD.modelName}" не найдена в билде. ` +
          'Проверьте assets/ и плагин react-native-vosk в app.json, затем пересоберите.'
        );
        return;
      }
      if (cancelled) return;

      // Частичные результаты дают реакцию почти мгновенно, финальные — страховка.
      subs.push(v.onPartialResult(handleText));
      subs.push(v.onResult(handleText));
      subs.push(v.onError((e: any) => {
        console.warn('[wakeword] runtime error:', e);
        armedRef.current = false;
        setIsArmed(false);
        scheduleRestart();
      }));
      subs.push(v.onTimeout(() => {
        armedRef.current = false;
        setIsArmed(false);
        scheduleRestart();
      }));

      readyRef.current = true;
      setInitError(null);
      setIsAvailable(true);

      if (wantArmedRef.current) startRecognizer();
    }

    init();

    return () => {
      cancelled = true;
      clearRestart();
      wantArmedRef.current = false;
      stopRecognizer();
      subs.forEach(s => { try { s.remove(); } catch {} });
      readyRef.current = false;
      // Модель не выгружаем — она переиспользуется при повторном монтировании.
    };
  }, [startRecognizer, stopRecognizer, scheduleRestart]);

  // ── Фон / передний план: не держим микрофон, когда приложение свернуто ────
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'active') {
        if (wantArmedRef.current) startRecognizer();
      } else {
        clearRestart();
        stopRecognizer(); // wantArmedRef не трогаем — вернёмся и продолжим
      }
    });
    return () => sub.remove();
  }, [startRecognizer, stopRecognizer]);

  /** Начать слушать «Привет, Гид» в фоне (пока открыто приложение). */
  const arm = useCallback(async () => {
    wantArmedRef.current = true;
    await startRecognizer();
  }, [startRecognizer]);

  /** Перестать слушать и освободить микрофон — например, под запись команды. */
  const disarm = useCallback(async () => {
    wantArmedRef.current = false;
    clearRestart();
    if (!armedRef.current) return;
    stopRecognizer();
    // Нативному AudioRecord/AVAudioEngine нужно мгновение, чтобы отпустить микрофон
    await sleep(WAKE_WORD.micReleaseMs);
  }, [stopRecognizer]);

  return {
    isAvailable,
    isArmed,
    /** Человекочитаемая фраза-активатор — для подсказки в UI. */
    activationPhrase: WAKE_WORD.displayPhrase,
    initError,
    arm,
    disarm,
  };
}
