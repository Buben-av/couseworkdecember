import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput,
  TouchableOpacity, ScrollView, Modal, ActivityIndicator,
} from 'react-native';
import { Search, HelpCircle, X, Sparkles } from 'lucide-react-native';
import { tourService } from '../services/tourService';
import { smartSearchTours } from '../services/geminiService';
import { useVoiceInput } from '../hooks/useVoiceInput';
import { MicButton } from '../components/Button';

export const SmartSearchScreen = ({ navigation }: any) => {
  const [query, setQuery]       = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showHelp, setShowHelp]   = useState(false);

  const [clarificationState, setClarificationState] = useState<{
    isVisible: boolean;
    question: string;
    aiContextText: string;
  }>({ isVisible: false, question: '', aiContextText: '' });
  const [clarificationInput, setClarificationInput] = useState('');

  // ── Голосовой ввод (зажми и говори) ────────────────────────────────────────
  const { isListening, isProcessing, startListening, stopListening } = useVoiceInput(
    (text) => setQuery(prev => prev ? `${prev} ${text}` : text)
  );

  // ── Поиск ────────────────────────────────────────────────────────────────────
  const handleSearch = async (overrideQuery?: string) => {
    const queryToUse = overrideQuery || query;
    if (!queryToUse.trim()) return;

    setIsLoading(true);
    try {
      const locations = await tourService.getLocations();
      const tourData  = await smartSearchTours(queryToUse, locations);

      if (tourData.clarification) {
        setClarificationState({
          isVisible:    true,
          question:     tourData.clarification,
          aiContextText: tourData.cleaned_text || queryToUse,
        });
      } else if (tourData.answer || tourData.locations?.length || tourData.description) {
        navigation.navigate('SmartSearchResults', { results: tourData });
        setQuery('');
        setClarificationState({ isVisible: false, question: '', aiContextText: '' });
        setClarificationInput('');
      } else {
        alert('К сожалению, подходящих мест не найдено. Попробуйте изменить параметры.');
      }
    } catch (error: any) {
      alert(error?.message || 'Ошибка при умном поиске. Попробуйте ещё раз.');
    } finally {
      setIsLoading(false);
    }
  };

  const submitClarification = () => {
    if (!clarificationInput.trim()) return;
    setClarificationState(prev => ({ ...prev, isVisible: false }));
    const newQuery = `${clarificationState.aiContextText}. Дополнительно: ${clarificationInput}`;
    setQuery(newQuery);
    setClarificationInput('');
    handleSearch(newQuery);
  };

  // ── JSX ──────────────────────────────────────────────────────────────────────
  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Умный поиск</Text>
        <TouchableOpacity onPress={() => setShowHelp(true)} style={styles.helpBtn}>
          <HelpCircle size={24} color="#6b7280" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>

        {/* Search Box */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.input}
            placeholder="Опишите, куда вы хотите поехать..."
            value={query}
            onChangeText={setQuery}
            multiline
            placeholderTextColor="#9ca3af"
          />

          <View style={styles.controlsRow}>
            {/* Кнопка микрофона — зажми и говори */}
            <MicButton
              onPressIn={startListening}
              onPressOut={stopListening}
              isListening={isListening}
              isProcessing={isProcessing}
              size={52}
            />

            <TouchableOpacity
              style={[styles.searchBtn, (!query.trim() || isLoading) && { opacity: 0.6 }]}
              onPress={() => handleSearch()}
              disabled={isLoading || !query.trim()}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Sparkles size={20} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.searchBtnText}>Найти</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Suggestions */}
        <View style={styles.suggestionsContainer}>
          <Text style={styles.suggestionsTitle}>Примеры запросов:</Text>
          {[
            { emoji: '🌿', text: 'Семейный тур на природу',          query: 'Семейный тур на природу с детьми, без долгих переездов' },
            { emoji: '🏰', text: 'Замки и история (2 дня)',           query: 'Тур по историческим местам и замкам на 2 дня' },
            { emoji: '🍽️', text: 'Гастро тур',                       query: 'Гастрономический тур с дегустацией белорусской кухни' },
            { emoji: '⛺', text: 'Активный отдых',                   query: 'Активный отдых: байдарки, леса, палатки' },
            { emoji: '💑', text: 'Романтический уикенд',             query: 'Романтический тур для двоих на выходные' },
            { emoji: '💰', text: 'Недорого и интересно',             query: 'Интересные бесплатные или недорогие места в Беларуси' },
          ].map((s, i) => (
            <TouchableOpacity
              key={i}
              style={styles.suggestionBadge}
              onPress={() => setQuery(s.query)}
            >
              <Text style={styles.suggestionText}>{s.emoji} {s.text}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Help Modal */}
      <Modal visible={showHelp} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Как работает умный поиск?</Text>
              <TouchableOpacity onPress={() => setShowHelp(false)} style={styles.closeBtn}>
                <X size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>
            <Text style={styles.helpText}>
              Наш умный поиск использует ИИ — просто опишите своими словами что хотите, или скажите голосом (зажмите микрофон).{'\n\n'}
              Примеры:{'\n'}
              • «Хотим на 3 дня, бани, лес и немного истории»{'\n'}
              • «Недорогой романтический тур на выходные»{'\n'}
              • «Куда поехать с детьми, чтобы было интересно»{'\n\n'}
              ИИ проанализирует запрос и подберёт места из базы или найдёт в интернете!
            </Text>
          </View>
        </View>
      </Modal>

      {/* Clarification Modal */}
      <Modal visible={clarificationState.isVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { padding: 24, borderRadius: 28 }]}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Sparkles size={20} color="#4f46e5" />
                <Text style={[styles.modalTitle, { color: '#4f46e5' }]}>Уточнение ИИ</Text>
              </View>
              <TouchableOpacity
                onPress={() => setClarificationState(prev => ({ ...prev, isVisible: false }))}
                style={styles.closeBtn}
              >
                <X size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>
            <Text style={{ fontSize: 16, color: '#374151', marginVertical: 16, lineHeight: 24 }}>
              {clarificationState.question}
            </Text>
            <TextInput
              style={styles.clarificationInput}
              placeholder="Ваш ответ..."
              placeholderTextColor="#9ca3af"
              multiline
              value={clarificationInput}
              onChangeText={setClarificationInput}
            />
            <TouchableOpacity
              style={[styles.clarificationBtn, !clarificationInput.trim() && { opacity: 0.5 }]}
              onPress={submitClarification}
              disabled={!clarificationInput.trim()}
            >
              <Text style={styles.clarificationBtnText}>Продолжить</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },

  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 24, paddingBottom: 10, paddingTop: 60,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f3f4f6',
  },
  title:   { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  helpBtn: { padding: 8 },

  content: { padding: 24, paddingBottom: 100 },

  searchContainer: {
    backgroundColor: '#fff', borderRadius: 24, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05, shadowRadius: 10, elevation: 3, marginBottom: 24,
  },
  input: { minHeight: 120, fontSize: 16, color: '#111827', textAlignVertical: 'top' },

  controlsRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginTop: 16,
  },

  searchBtn: {
    backgroundColor: '#2563eb', paddingVertical: 14, paddingHorizontal: 24,
    borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    minWidth: 130,
  },
  searchBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  suggestionsContainer: { marginTop: 4 },
  suggestionsTitle:     { fontSize: 16, fontWeight: 'bold', color: '#374151', marginBottom: 12 },
  suggestionBadge:      { backgroundColor: '#e0e7ff', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 16, marginBottom: 10 },
  suggestionText:       { color: '#4f46e5', fontWeight: '500', fontSize: 14 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, minHeight: 300 },
  modalHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle:   { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  closeBtn:     { padding: 8, backgroundColor: '#f3f4f6', borderRadius: 16 },
  helpText:     { fontSize: 16, color: '#4b5563', lineHeight: 26 },

  clarificationInput: { backgroundColor: '#f3f4f6', borderRadius: 16, padding: 16, fontSize: 16, minHeight: 100, textAlignVertical: 'top', marginBottom: 16 },
  clarificationBtn:   { backgroundColor: '#4f46e5', borderRadius: 16, padding: 16, alignItems: 'center' },
  clarificationBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
