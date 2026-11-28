import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
} from 'react-native';
import {
  Mic,
  X,
  Navigation,
  Sparkles,
  MapPin,
  Clock,
  Utensils,
  Volume2,
  VolumeX,
  Radio,
  Car,
} from 'lucide-react-native';
import { useVoiceInput } from '../hooks/useVoiceInput';
import { useWakeWord } from '../hooks/useWakeWord';
import { useLocation } from '../hooks/useLocation';
import { useSpeech } from '../hooks/useSpeech';
import { askGuide, currentHHMM } from '../services/assistantService';
import { tourService } from '../services/tourService';
import { subscribeToCommands, IncomingCommand } from '../lib/deepLink';
import { Lang, detectLang, t, caseHint } from '../lib/lang';
import {
  AssistantResponse,
  AssistantRouteStopData,
  AssistantTimeCheckData,
  TouristLocation,
} from '../types';

const AUTO_STOP_MS = 6000;
const WATCHDOG_MS  = 20000;

type Phase = 'listening' | 'transcribing' | 'thinking' | 'result' | 'error' | null;

interface GuideAssistantProps {
  navigation: any;
  currentScreen?: string;
  nearLocation?: TouristLocation | null;
}

const CASE_ICONS: Record<string, any> = {
  route_stop:  Car,
  story:       Radio,
  audio_guide: MapPin,
  gastro:      Utensils,
  time_check:  Clock,
  general:     Sparkles,
};

function hasLocationData(data: AssistantResponse['data']): data is AssistantRouteStopData | AssistantTimeCheckData {
  return Boolean(data && typeof data === 'object' && 'location' in data);
}
function isTimeCheckData(data: AssistantResponse['data']): data is AssistantTimeCheckData {
  return Boolean(data && typeof data === 'object' && 'closesAt' in data);
}

export function GuideAssistant({ navigation, currentScreen, nearLocation }: GuideAssistantProps) {
  const [phase, setPhase]         = useState<Phase>(null);
  const [result, setResult]       = useState<AssistantResponse | null>(null);
  const [errorText, setErrorText] = useState('');
  const [locations, setLocations] = useState<TouristLocation[]>([]);
  const [lang, setLang]           = useState<Lang>('ru');
  const [fromAssistant, setFromAssistant] = useState(false);

  const autoStopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const watchdogTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { speak, stop: stopSpeaking, isSpeaking } = useSpeech();
  const { location, getCurrentLocation } = useLocation();

  useEffect(() => {
    tourService.getLocations().then(setLocations).catch(() => {});
  }, []);

  const clearTimers = () => {
    if (autoStopTimer.current) { clearTimeout(autoStopTimer.current); autoStopTimer.current = null; }
    if (watchdogTimer.current) { clearTimeout(watchdogTimer.current); watchdogTimer.current = null; }
  };

  // Актуальные значения для колбэков, которые живут дольше одного рендера
  const langRef  = useRef<Lang>('ru');
  const phaseRef = useRef<Phase>(null);
  useEffect(() => { langRef.current = lang; }, [lang]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);

  const runCommand = useCallback(async (text: string) => {
    clearTimers();
    if (!text?.trim()) { setPhase(null); return; }

    // Язык ответа определяем по языку самой команды: спросили по-английски —
    // и ответ, и озвучка будут английскими.
    const commandLang = detectLang(text);
    setLang(commandLang);
    langRef.current = commandLang;

    setPhase('thinking');
    watchdogTimer.current = setTimeout(() => {
      setErrorText(t(commandLang, 'serverSlow'));
      setPhase('error');
    }, WATCHDOG_MS);

    try {
      const freshLocation = location || await getCurrentLocation();
      const response = await askGuide({
        command: text,
        screen: currentScreen,
        userLocation: freshLocation,
        nowHHMM: currentHHMM(),
        nearLocation: nearLocation || null,
        locations,
        lang: commandLang,
      });
      clearTimers();
      setResult(response);
      setPhase('result');
      speak(response.speech, { lang: commandLang });
    } catch (err: any) {
      clearTimers();
      setErrorText(err?.message || t(commandLang, 'noAnswer'));
      setPhase('error');
    }
  }, [location, getCurrentLocation, currentScreen, nearLocation, locations, speak]);

  const handleVoiceError = useCallback((message: string) => {
    clearTimers();
    setErrorText(message);
    setPhase('error');
  }, []);

  const { isListening, isProcessing, startListening, stopListening, cancelListening } =
    useVoiceInput(runCommand, { onError: handleVoiceError });

  useEffect(() => {
    if (isProcessing && phase === 'listening') {
      setPhase('transcribing');
      watchdogTimer.current = setTimeout(() => {
        setPhase(null);
      }, WATCHDOG_MS);
    }
  }, [isProcessing, phase]);

  // ── Wake-word ────────────────────────────────────────────────────────────
  const openAndListenRef = useRef<() => void>(() => {});

  const {
    isAvailable: wakeAvailable,
    activationPhrase,
    arm: armWakeWord,
    disarm: disarmWakeWord,
  } = useWakeWord(
    useCallback(() => {
      if (phaseRef.current !== null) return; // шторка уже открыта
      openAndListenRef.current();
    }, [])
  );

  const openAndListen = useCallback(async () => {
    stopSpeaking();
    // Сначала отпускаем микрофон от wake-word, иначе запись не стартует
    await disarmWakeWord();
    setResult(null);
    setErrorText('');
    setFromAssistant(false);
    setPhase('listening');
    getCurrentLocation();
    await startListening();
    autoStopTimer.current = setTimeout(() => { stopListening(); }, AUTO_STOP_MS);
  }, [getCurrentLocation, startListening, stopListening, stopSpeaking, disarmWakeWord]);

  useEffect(() => { openAndListenRef.current = openAndListen; }, [openAndListen]);

  useEffect(() => {
    if (wakeAvailable) armWakeWord();
  }, [wakeAvailable, armWakeWord]);

  // ── Команды извне (Google Ассистент, Siri, ссылка) ───────────────────────
  useEffect(() => {
    const unsubscribe = subscribeToCommands((cmd: IncomingCommand) => {
      // Пришли снаружи: микрофон не нужен, текст уже распознал Ассистент.
      stopSpeaking();
      disarmWakeWord();
      clearTimers();
      cancelListening();
      setResult(null);
      setErrorText('');
      setFromAssistant(cmd.source === 'assistant');
      runCommand(cmd.text);
    });
    return unsubscribe;
  }, [runCommand, stopSpeaking, disarmWakeWord, cancelListening]);

  const closeSheet = useCallback(() => {
    clearTimers();
    stopSpeaking();
    if (isListening) stopListening().catch(() => {});
    setPhase(null);
    setResult(null);
    setFromAssistant(false);
    if (wakeAvailable) armWakeWord();
  }, [stopSpeaking, isListening, stopListening, wakeAvailable, armWakeWord]);

  const handleFabPress = () => {
    if (phase === null) {
      openAndListen();
    } else {
      closeSheet();
    }
  };

  const handleStopEarly = () => {
    clearTimers();
    stopListening();
  };

  const handleAskAgain = () => {
    stopSpeaking();
    setResult(null);
    openAndListen();
  };

  const handleAction = () => {
    if (result?.action?.type === 'navigate_to_location' && result.action.location) {
      const loc = result.action.location;
      closeSheet();
      navigation.navigate('Map', {
        points: [{ latitude: loc.latitude, longitude: loc.longitude, name: loc.name, description: loc.description }],
        title: loc.name,
      });
    }
  };

  const isOpen = phase !== null;
  const CaseIcon = result ? (CASE_ICONS[result.case] || Sparkles) : Sparkles;

  return (
    <>
      {wakeAvailable && !isOpen && (
        <View style={styles.wakeBadge}>
          <Text style={styles.wakeBadgeText} numberOfLines={1}>{activationPhrase}</Text>
        </View>
      )}
      <TouchableOpacity
        style={[styles.fab, isOpen && styles.fabActive]}
        onPress={handleFabPress}
        activeOpacity={0.85}
        accessibilityLabel={t(lang, 'assistantLabel')}
      >
        {wakeAvailable && !isOpen && <View style={styles.wakeDot} />}
        <Sparkles size={24} color="#fff" />
      </TouchableOpacity>

      <Modal visible={isOpen} transparent animationType="slide" onRequestClose={closeSheet}>
        <View style={styles.overlay}>
          {/* Закрытие по клику на область вокруг шторки */}
          <TouchableWithoutFeedback onPress={closeSheet}>
            <View style={styles.overlayBackdrop} />
          </TouchableWithoutFeedback>

          <View style={styles.sheet}>
            {/* Верхняя панель: ползунок и крестик закрытия */}
            <View style={styles.sheetTopBar}>
              <View style={styles.sheetHandle} />
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={closeSheet}
                accessibilityLabel={t(lang, 'close')}
              >
                <X size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {fromAssistant && (
              <View style={styles.sourceBadge}>
                <Text style={styles.sourceBadgeText}>{t(lang, 'fromAssistant')}</Text>
              </View>
            )}

            {phase === 'listening' && (
              <View style={styles.stateBlock}>
                <View style={styles.pulseDot}><Mic size={28} color="#fff" /></View>
                <Text style={styles.stateTitle}>{t(lang, 'listening')}</Text>
                <Text style={styles.stateSubtitle}>{t(lang, 'listeningHint')}</Text>
                <TouchableOpacity style={styles.stopBtn} onPress={handleStopEarly}>
                  <Text style={styles.stopBtnText}>{t(lang, 'done')}</Text>
                </TouchableOpacity>
              </View>
            )}

            {(phase === 'transcribing' || phase === 'thinking') && (
              <View style={styles.stateBlock}>
                <ActivityIndicator size="large" color="#2563eb" />
                <Text style={styles.stateTitle}>
                  {phase === 'transcribing' ? t(lang, 'transcribing') : t(lang, 'thinking')}
                </Text>
              </View>
            )}

            {phase === 'error' && (
              <View style={styles.stateBlock}>
                <Text style={styles.stateTitle}>{t(lang, 'failed')}</Text>
                <Text style={styles.stateSubtitle}>{errorText}</Text>
                <TouchableOpacity style={styles.stopBtn} onPress={openAndListen}>
                  <Text style={styles.stopBtnText}>{t(lang, 'retry')}</Text>
                </TouchableOpacity>
              </View>
            )}

            {phase === 'result' && result && (
              <View style={styles.resultContainer}>
                <View style={styles.resultHeader}>
                  <View style={styles.resultIconWrap}><CaseIcon size={20} color="#2563eb" /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.resultKicker}>{caseHint(lang, result.case)}</Text>
                    <Text style={styles.resultTitle}>{result.title}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={isSpeaking ? stopSpeaking : () => speak(result.speech, { lang })}
                    style={styles.audioControlBtn}
                    accessibilityLabel={isSpeaking ? t(lang, 'stopAudio') : t(lang, 'speakAgain')}
                  >
                    {isSpeaking ? (
                      <Volume2 size={20} color="#2563eb" />
                    ) : (
                      <VolumeX size={20} color="#9ca3af" />
                    )}
                  </TouchableOpacity>
                </View>

                {/* Прокручиваемый текст */}
                <ScrollView
                  style={styles.resultScroll}
                  contentContainerStyle={styles.resultScrollContent}
                  showsVerticalScrollIndicator={true}
                >
                  <Text style={styles.resultSpeech}>{result.speech}</Text>

                  {hasLocationData(result.data) && (
                    <View style={styles.dataCard}>
                      <Text style={styles.dataCardTitle}>{result.data.location.name}</Text>
                      <View style={styles.dataRow}>
                        <MapPin size={14} color="#6b7280" />
                        <Text style={styles.dataRowText}>
                          {result.data.distanceKm} {lang === 'en' ? 'km' : 'км'} · ~{result.data.etaMin} {lang === 'en' ? 'min' : 'мин'}
                        </Text>
                      </View>
                      {isTimeCheckData(result.data) && (
                        <View style={styles.dataRow}>
                          <Clock size={14} color="#6b7280" />
                          <Text style={styles.dataRowText}>
                            {lang === 'en' ? 'Until' : 'До'} {result.data.closesAt}
                            {result.data.hoursIsEstimate ? ` (${t(lang, 'estimate')})` : ''}
                          </Text>
                        </View>
                      )}
                    </View>
                  )}
                </ScrollView>

                {/* Нижняя панель действий */}
                <View style={styles.resultActions}>
                  {result.action?.type === 'navigate_to_location' && (
                    <TouchableOpacity style={styles.primaryBtn} onPress={handleAction}>
                      <Navigation size={18} color="#fff" />
                      <Text style={styles.primaryBtnText}>{t(lang, 'toMap')}</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity style={styles.secondaryBtn} onPress={handleAskAgain}>
                    <Mic size={18} color="#2563eb" />
                    <Text style={styles.secondaryBtnText}>{t(lang, 'askAgain')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 18,
    bottom: Platform.OS === 'ios' ? 100 : 84,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 999,
  },
  fabActive: { backgroundColor: '#1d4ed8' },
  wakeDot: {
    position: 'absolute',
    top: -2, right: -2,
    width: 12, height: 12, borderRadius: 6,
    backgroundColor: '#22c55e',
    borderWidth: 2, borderColor: '#fff',
  },
  wakeBadge: {
    position: 'absolute',
    right: 82,
    bottom: Platform.OS === 'ios' ? 116 : 100,
    maxWidth: 160,
    backgroundColor: '#111827',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    zIndex: 999,
  },
  wakeBadgeText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  sourceBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 6,
  },
  sourceBadgeText: { color: '#2563eb', fontSize: 11, fontWeight: '700' },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(17,24,39,0.45)',
    justifyContent: 'flex-end',
  },
  overlayBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    maxHeight: '85%',
    display: 'flex',
    flexDirection: 'column',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 20,
  },
  sheetTopBar: {
    position: 'relative',
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 8,
  },
  sheetHandle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#d1d5db',
  },
  closeBtn: {
    position: 'absolute',
    right: 0,
    top: 4,
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    zIndex: 10,
  },
  stateBlock: {
    alignItems: 'center',
    paddingVertical: 28,
    gap: 10,
  },
  pulseDot: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: '#2563eb', alignItems: 'center', justifyContent: 'center', marginBottom: 4,
  },
  stateTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  stateSubtitle: { fontSize: 14, color: '#6b7280', textAlign: 'center', paddingHorizontal: 20 },
  stopBtn: { marginTop: 8, backgroundColor: '#f3f4f6', paddingHorizontal: 24, paddingVertical: 10, borderRadius: 999 },
  stopBtnText: { color: '#111827', fontWeight: 'bold' },
  resultContainer: {
    flexShrink: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
    paddingRight: 40,
  },
  resultIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultKicker: { fontSize: 12, color: '#2563eb', fontWeight: '600', textTransform: 'uppercase' },
  resultTitle: { fontSize: 17, fontWeight: 'bold', color: '#111827' },
  audioControlBtn: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
  },
  resultScroll: {
    maxHeight: 380,
    marginVertical: 4,
  },
  resultScrollContent: {
    paddingBottom: 10,
  },
  resultSpeech: { fontSize: 15, color: '#374151', lineHeight: 23, marginBottom: 12 },
  dataCard: { backgroundColor: '#f9fafb', borderRadius: 14, padding: 14, marginBottom: 12, gap: 6 },
  dataCardTitle: { fontSize: 15, fontWeight: 'bold', color: '#111827', marginBottom: 2 },
  dataRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dataRowText: { fontSize: 13, color: '#6b7280' },
  resultActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    borderRadius: 14,
  },
  primaryBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#eff6ff',
    paddingVertical: 14,
    borderRadius: 14,
  },
  secondaryBtnText: { color: '#2563eb', fontWeight: 'bold', fontSize: 15 },
});
