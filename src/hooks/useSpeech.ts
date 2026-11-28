// src/hooks/useSpeech.ts
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { setAudioModeAsync } from 'expo-audio';
import { Lang, speechLocale } from '../lib/lang';

let Speech: any;
try {
  Speech = require('expo-speech');
} catch {
  Speech = null;
}

/**
 * Принудительно глушит звук на всех платформах:
 * - На телефоне (Android / iOS): останавливает нативный TextToSpeech / AVSpeechSynthesizer
 * - В браузере (Web): сбрасывает очередь window.speechSynthesis
 */
function forceStopAllAudio() {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch {}
  }
  if (Speech) {
    try { Speech.stop(); } catch {}
  }
}

export function useSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);

  // При размонтировании экрана/компонента ВСЕГДА выключаем звук
  useEffect(() => {
    return () => {
      forceStopAllAudio();
      setIsSpeaking(false);
    };
  }, []);

  /**
   * Аудиорежим выставляем ПЕРЕД КАЖДОЙ озвучкой, а не один раз.
   * Запись команды и wake-word переводят аудиосессию в режим записи, после
   * чего TTS на iOS звучит тихо или не звучит совсем.
   */
  const setupAudioMode = useCallback(async () => {
    if (Platform.OS === 'web') return;
    try {
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,   // звук на iOS играет даже с тумблером «без звука»
        shouldPlayInBackground: false,
      });
    } catch (err) {
      console.warn('[useSpeech] Ошибка настройки AudioMode:', err);
    }
  }, []);

  /** Принудительная остановка речи. */
  const stop = useCallback(() => {
    forceStopAllAudio();
    setIsSpeaking(false);
  }, []);

  /**
   * Воспроизведение речи.
   * @param lang — язык озвучки; по умолчанию русский.
   */
  const speak = useCallback(async (text: string, opts?: { rate?: number; lang?: Lang }) => {
    if (!text?.trim()) return;

    forceStopAllAudio();
    setIsSpeaking(false);

    if (Platform.OS !== 'web') {
      // Микропауза, чтобы нативный драйвер успел закрыть предыдущую речь
      await new Promise(resolve => setTimeout(resolve, 50));
      await setupAudioMode();
    }

    setIsSpeaking(true);

    if (Speech) {
      Speech.speak(text, {
        language: speechLocale(opts?.lang ?? 'ru'),
        pitch: 1.0,
        rate: opts?.rate ?? 1.0,
        onDone:    () => setIsSpeaking(false),
        onStopped: () => setIsSpeaking(false),
        onError:   () => setIsSpeaking(false),
      });
    }
  }, [setupAudioMode]);

  return {
    isSpeaking,
    speak,
    stop,
    isAvailable: Boolean(Speech),
  };
}
