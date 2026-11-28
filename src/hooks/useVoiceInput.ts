import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Platform } from 'react-native';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import * as FileSystem from 'expo-file-system/legacy';
import { transcribeAudio } from '../services/geminiService';

const MIN_RECORDING_MS = 600;

/**
 * Микрофон в Android/iOS может держать только ОДНА запись одновременно.
 * Хук используется сразу в нескольких местах (HomeScreen, SmartSearchScreen,
 * ассистент «Гид»), поэтому держим глобальную ссылку на текущего «владельца»
 * микрофона и перед новой записью принудительно закрываем старую.
 *
 * Именно отсутствие этой блокировки давало ошибку
 * «Only one Recording object can be prepared at a given time».
 */
let activeOwner: { id: number; release: () => Promise<void> } | null = null;
let ownerSeq = 0;

type Options = {
  /** Если задан — ошибки уходят сюда, а не в системный Alert. */
  onError?: (message: string) => void;
};

export function useVoiceInput(onResult: (text: string) => void, options?: Options) {
  const [isListening,  setIsListening]  = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);

  const idRef         = useRef(++ownerSeq);
  const recordingRef  = useRef(false);
  const startPromise  = useRef<Promise<boolean> | null>(null);
  const pressStartRef = useRef(0);
  const processingRef = useRef(false);
  const webRecRef     = useRef<any>(null);

  // Всегда актуальные колбэки — иначе компоненты с часто меняющимися
  // замыканиями (например GuideAssistant) теряют контекст.
  const onResultRef = useRef(onResult);
  const onErrorRef  = useRef(options?.onError);
  useEffect(() => { onResultRef.current = onResult; }, [onResult]);
  useEffect(() => { onErrorRef.current = options?.onError; }, [options?.onError]);

  const reportError = useCallback((title: string, message: string) => {
    if (onErrorRef.current) onErrorRef.current(message);
    else Alert.alert(title, message);
  }, []);

  // ── Web ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = 'ru-RU';
    rec.continuous = true;
    rec.interimResults = false;
    rec.onstart  = () => setIsListening(true);
    rec.onend    = () => setIsListening(false);
    rec.onerror  = () => setIsListening(false);
    rec.onresult = (e: any) => {
      const text = e.results[e.results.length - 1]?.[0]?.transcript || '';
      if (text.trim()) onResultRef.current(text.trim());
    };
    webRecRef.current = rec;
    return () => { try { rec.stop(); } catch {} };
  }, []);

  /** Остановить запись без распознавания — просто освободить микрофон. */
  const releaseMic = useCallback(async () => {
    if (!recordingRef.current) return;
    recordingRef.current = false;
    try { await recorder.stop(); } catch {}
    try { await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }); } catch {}
    setIsListening(false);
    if (activeOwner?.id === idRef.current) activeOwner = null;
  }, [recorder]);

  useEffect(() => () => { releaseMic(); }, [releaseMic]);

  // ── start ────────────────────────────────────────────────────────────────
  const doStart = useCallback(async (): Promise<boolean> => {
    // Микрофон занят другим экраном — отбираем
    if (activeOwner && activeOwner.id !== idRef.current) {
      await activeOwner.release();
      activeOwner = null;
    }
    if (recordingRef.current) await releaseMic();

    const perm = await AudioModule.requestRecordingPermissionsAsync();
    if (!perm.granted) {
      reportError('Нет доступа', 'Разрешите доступ к микрофону в настройках устройства.');
      return false;
    }

    try {
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      recordingRef.current  = true;
      pressStartRef.current = Date.now();
      activeOwner = { id: idRef.current, release: releaseMic };
      setIsListening(true);
      return true;
    } catch (err: any) {
      console.error('[mic] startListening error:', err);
      recordingRef.current = false;
      setIsListening(false);
      reportError('Ошибка микрофона', 'Не удалось запустить запись. Попробуйте ещё раз.');
      return false;
    }
  }, [recorder, releaseMic, reportError]);

  const startListening = useCallback(async () => {
    if (processingRef.current) return;
    if (Platform.OS === 'web') {
      try { webRecRef.current?.start(); } catch {}
      return;
    }
    if (startPromise.current) return; // старт уже идёт
    const p = doStart();
    startPromise.current = p;
    try { await p; } finally { startPromise.current = null; }
  }, [doStart]);

  // ── stop ─────────────────────────────────────────────────────────────────
  const stopListening = useCallback(async () => {
    if (Platform.OS === 'web') {
      try { webRecRef.current?.stop(); } catch {}
      return;
    }

    // Кнопку отпустили раньше, чем запись успела стартовать: дожидаемся старта,
    // иначе запись «повиснет» и следующая упадёт с ошибкой микрофона.
    if (startPromise.current) await startPromise.current;
    if (!recordingRef.current) return;

    const duration = Date.now() - pressStartRef.current;
    recordingRef.current = false;
    setIsListening(false);
    if (activeOwner?.id === idRef.current) activeOwner = null;

    try { await recorder.stop(); } catch {}
    try { await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }); } catch {}

    if (duration < MIN_RECORDING_MS) {
      reportError('Слишком коротко', 'Говорите чуть дольше — запись была слишком короткой.');
      return;
    }

    processingRef.current = true;
    setIsProcessing(true);
    try {
      const uri = recorder.uri;
      if (!uri) throw new Error('Аудиофайл не создан');

      const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
      const text   = await transcribeAudio(base64, 'audio/m4a');

      if (text?.trim()) {
        onResultRef.current(text.trim());
      } else {
        reportError('Не распознано', 'Не удалось разобрать речь. Говорите чётче или ближе к микрофону.');
      }
    } catch (err: any) {
      console.error('[mic] stopListening error:', err);
      reportError('Ошибка', err?.message || 'Ошибка при обработке записи.');
    } finally {
      processingRef.current = false;
      setIsProcessing(false);
    }
  }, [recorder, reportError]);

  return {
    isListening,
    isProcessing,
    startListening,
    stopListening,
    /** Прервать запись без распознавания (например, при закрытии шторки). */
    cancelListening: releaseMic,
  };
}
