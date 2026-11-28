import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image,
  TouchableOpacity, FlatList, ActivityIndicator,
  Modal, TextInput,
} from 'react-native';
import { Sparkles, Compass, Heart, TrendingUp, Search, Bell, X } from 'lucide-react-native';
import { TouristLocation } from '../types';
import { useAppStore, useAuthStore } from '../store/useStore';
import { tourService } from '../services/tourService';
import { useBookings } from '../hooks/useBookings';
import { bookingStatus } from '../services/bookings';
import { smartSearchTours } from '../services/geminiService';
import { useVoiceInput } from '../hooks/useVoiceInput';
import { MicButton } from '../components/Button';

export const HomeScreen = ({ navigation }: any) => {
  const [popularLocations, setPopularLocations] = useState<TouristLocation[]>([]);
  const { user } = useAuthStore();
  const { favorites, toggleFavorite, myTours } = useAppStore();
  const { bookings } = useBookings();

  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery]             = useState('');
  const [isSearching, setIsSearching]             = useState(false);

  const [clarificationState, setClarificationState] = useState<{
    isVisible: boolean;
    question: string;
    aiContextText: string;
  }>({ isVisible: false, question: '', aiContextText: '' });
  const [clarificationInput, setClarificationInput] = useState('');

  // ── Голосовой ввод (зажми и говори) ────────────────────────────────────────
  const { isListening, isProcessing, startListening, stopListening } = useVoiceInput(
    (text) => setSearchQuery(prev => prev ? `${prev} ${text}` : text)
  );

  // ── Загрузка популярных мест ────────────────────────────────────────────────
  useEffect(() => {
    tourService.getPopularLocations().then(data => {
      if (data.length > 0) setPopularLocations(data.slice(0, 5));
    });
  }, []);

  // ── Умный поиск ─────────────────────────────────────────────────────────────
  const handleSmartSearch = async (overrideQuery?: string) => {
    const queryToUse = overrideQuery || searchQuery;
    if (!queryToUse.trim()) return;

    setIsSearching(true);
    try {
      const locations  = await tourService.getLocations();
      const aiResponse = await smartSearchTours(queryToUse, locations);

      if (aiResponse.clarification) {
        setClarificationState({
          isVisible:   true,
          question:    aiResponse.clarification,
          aiContextText: aiResponse.cleaned_text || queryToUse,
        });
      } else if (aiResponse.answer || aiResponse.locations?.length || aiResponse.description) {
        navigation.navigate('SmartSearchResults', { results: aiResponse });
        setSearchQuery('');
        setClarificationState({ isVisible: false, question: '', aiContextText: '' });
        setClarificationInput('');
      } else {
        alert('К сожалению, подходящих мест не найдено. Попробуйте изменить параметры.');
      }
    } catch (error: any) {
      alert(error?.message || 'Ошибка при умном поиске. Попробуйте ещё раз.');
    } finally {
      setIsSearching(false);
    }
  };

  const submitClarification = () => {
    if (!clarificationInput.trim()) return;
    setClarificationState(prev => ({ ...prev, isVisible: false }));
    const newQuery = `${clarificationState.aiContextText}. Дополнительно: ${clarificationInput}`;
    setSearchQuery(newQuery);
    setClarificationInput('');
    handleSmartSearch(newQuery);
  };

  // ── Карточка локации ─────────────────────────────────────────────────────────
  const renderLocation = ({ item }: { item: TouristLocation }) => (
    <TouchableOpacity
      style={styles.locationCard}
      onPress={() => navigation.navigate('LocationDetail', { location: item })}
    >
      <Image source={{ uri: item.imageUrl }} style={styles.locationImage} resizeMode="cover" />
      <TouchableOpacity style={styles.favoriteBtn} onPress={() => toggleFavorite(item.id)}>
        <Heart
          size={16}
          color={favorites.includes(item.id) ? '#ef4444' : '#fff'}
          fill={favorites.includes(item.id) ? '#ef4444' : 'transparent'}
        />
      </TouchableOpacity>
      <View style={styles.locationContent}>
        <Text style={styles.locationTitle} numberOfLines={1}>{item.name}</Text>
        <Text style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }} numberOfLines={1}>
          {item.city}
        </Text>
        <View style={styles.locationFooter}>
          <Text style={styles.locationPrice}>от {item.avg_price} BYN</Text>
          <View style={styles.ratingBadge}>
            <Sparkles size={12} color="#eab308" fill="#eab308" />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  // ── JSX ──────────────────────────────────────────────────────────────────────
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Привет, {user?.name || 'Путешественник'}!</Text>
          <Text style={styles.subGreeting}>Куда отправимся сегодня?</Text>
        </View>
        <TouchableOpacity style={styles.iconBtn} onPress={() => setShowNotifications(true)}>
          <Bell size={24} color="#111827" />
          {bookings.length > 0 && <View style={styles.badge} />}
        </TouchableOpacity>
      </View>

      {/* Hero */}
      <View style={styles.hero}>
        <Image
          source={{ uri: 'https://i.pinimg.com/736x/ef/51/e0/ef51e0ae1e8bad12ff6829ea5819162b.jpg' }}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <View style={styles.heroOverlay}>
          <Text style={styles.heroTitle}>Исследуй Беларусь</Text>
          <Text style={styles.heroSubtitle}>Открой неизведанные места</Text>
        </View>
      </View>

      {/* Smart Search */}
      <View style={styles.smartSearchContainer}>
        <TextInput
          style={styles.smartSearchInput}
          placeholder="Умный поиск туров с ИИ..."
          placeholderTextColor="#9ca3af"
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={() => handleSmartSearch()}
        />

        {/* Кнопка микрофона — зажми и говори */}
        <MicButton
          onPressIn={startListening}
          onPressOut={stopListening}
          isListening={isListening}
          isProcessing={isProcessing}
          size={42}
        />

        <TouchableOpacity
          style={[styles.searchBtn, (!searchQuery.trim() || isSearching) && { opacity: 0.6 }]}
          onPress={() => handleSmartSearch()}
          disabled={isSearching || !searchQuery.trim()}
        >
          {isSearching
            ? <ActivityIndicator color="#fff" size="small" />
            : <Search size={20} color="#fff" />
          }
        </TouchableOpacity>
      </View>

      {/* Main Action */}
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => navigation.navigate('Wizard')}
        style={styles.actionButton}
      >
        <View style={styles.actionTextContainer}>
          <Text style={styles.actionTitle}>Создать индивидуальный тур</Text>
          <Text style={styles.actionSubtitle}>Спланируем вашу поездку за секунды</Text>
        </View>
        <View style={styles.sparkleIcon}>
          <Compass size={24} color="#fff" />
        </View>
      </TouchableOpacity>

      {/* Stats */}
      <View style={styles.statsRow}>
        <TouchableOpacity
          style={[styles.statBox, { backgroundColor: '#fff7ed', borderColor: '#ffedd5' }]}
          onPress={() => navigation.navigate('Tours')}
        >
          <Compass size={24} color="#f97316" />
          <Text style={styles.statLabel}>Поездки</Text>
          <Text style={styles.statValue}>{myTours.length + bookings.length} запланировано</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.statBox, { backgroundColor: '#fdf2f8', borderColor: '#fce7f3' }]}
          onPress={() => navigation.navigate('Favorites')}
        >
          <Heart size={24} color="#ec4899" />
          <Text style={styles.statLabel}>Избранное</Text>
          <Text style={styles.statValue}>{favorites.length} объектов</Text>
        </TouchableOpacity>
      </View>

      {/* Popular */}
      <View style={styles.sectionHeader}>
        <View style={styles.headerTitleRow}>
          <TrendingUp size={20} color="#2563eb" />
          <Text style={styles.sectionTitle}>Популярные места</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('PopularLocations')}>
          <Text style={styles.seeAllText}>Все</Text>
        </TouchableOpacity>
      </View>

      {popularLocations.length > 0 ? (
        <FlatList
          data={popularLocations}
          renderItem={renderLocation}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator
          contentContainerStyle={styles.horizontalList}
        />
      ) : (
        <ActivityIndicator color="#2563eb" style={{ marginVertical: 20 }} />
      )}

      {/* Notifications Modal */}
      <Modal visible={showNotifications} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Уведомления</Text>
              <TouchableOpacity onPress={() => setShowNotifications(false)} style={styles.closeBtn}>
                <X size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>
            {bookings.length > 0 ? (
              <ScrollView style={{ maxHeight: 300 }}>
                {bookings.map((b, i) => (
                  <View key={i} style={styles.notificationItem}>
                    <View style={styles.notificationIcon}>
                      <Bell size={16} color="#2563eb" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.notificationText}>
                        <Text style={{ fontWeight: 'bold' }}>{b.title}</Text> · {bookingStatus[b.status]}
                      </Text>
                      <Text style={styles.notificationTime}>{b.visitDate}</Text>
                    </View>
                  </View>
                ))}
              </ScrollView>
            ) : (
              <View style={styles.emptyNotifications}>
                <Bell size={32} color="#d1d5db" />
                <Text style={styles.emptyNotificationsText}>У вас нет новых уведомлений</Text>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Clarification Modal */}
      <Modal visible={clarificationState.isVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { marginVertical: 'auto', padding: 24, borderRadius: 28 }]}>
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

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#fff' },
  content:       { padding: 24, paddingBottom: 100 },
  header:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  greeting:      { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  subGreeting:   { fontSize: 14, color: '#6b7280', marginTop: 4 },
  iconBtn:       { padding: 8, borderRadius: 12, backgroundColor: '#f9fafb' },
  badge:         { position: 'absolute', top: 6, right: 8, width: 10, height: 10, borderRadius: 5, backgroundColor: '#ef4444', borderWidth: 2, borderColor: '#f9fafb' },

  hero:          { height: 200, borderRadius: 30, overflow: 'hidden', backgroundColor: '#eee', marginBottom: 24 },
  heroImage:     { width: '100%', height: '100%' },
  heroOverlay:   { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: 'rgba(0,0,0,0.4)' },
  heroTitle:     { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  heroSubtitle:  { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 },

  smartSearchContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 10,
    marginBottom: 24,
    borderWidth: 1, borderColor: '#e5e7eb',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
    gap: 10,
  },
  smartSearchInput: { flex: 1, fontSize: 16, color: '#111827' },
  searchBtn: {
    backgroundColor: '#4f46e5', padding: 11,
    borderRadius: 14, alignItems: 'center', justifyContent: 'center',
  },

  actionButton: {
    backgroundColor: '#2563eb', borderRadius: 20, padding: 24,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    shadowColor: '#2563eb', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 10, elevation: 5, marginBottom: 24,
  },
  actionTextContainer: { flex: 1 },
  actionTitle:         { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  actionSubtitle:      { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 },
  sparkleIcon:         { backgroundColor: 'rgba(255,255,255,0.2)', padding: 8, borderRadius: 20 },

  statsRow: { flexDirection: 'row', gap: 16, marginBottom: 24 },
  statBox:  { flex: 1, padding: 16, borderRadius: 20, borderWidth: 1 },
  statLabel: { fontSize: 14, fontWeight: 'bold', marginTop: 8, color: '#374151' },
  statValue: { fontSize: 12, color: '#6b7280', marginTop: 2 },

  sectionHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  headerTitleRow:  { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle:    { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  seeAllText:      { color: '#2563eb', fontSize: 14, fontWeight: 'bold' },
  horizontalList:  { paddingBottom: 16 },

  locationCard:    { width: 220, backgroundColor: '#fff', borderRadius: 24, marginRight: 16, borderWidth: 1, borderColor: '#f3f4f6', overflow: 'hidden' },
  locationImage:   { width: '100%', height: 130, backgroundColor: '#f3f4f6' },
  favoriteBtn:     { position: 'absolute', top: 12, right: 12, backgroundColor: 'rgba(0,0,0,0.3)', padding: 8, borderRadius: 12 },
  locationContent: { padding: 14 },
  locationTitle:   { fontSize: 15, fontWeight: 'bold', color: '#111827' },
  locationFooter:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  locationPrice:   { color: '#2563eb', fontWeight: 'bold', fontSize: 13 },
  ratingBadge:     { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText:      { fontSize: 11, fontWeight: 'bold', color: '#374151' },

  modalOverlay:   { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modalContent:   { width: '100%', backgroundColor: '#fff', borderRadius: 24, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 10, maxHeight: '80%' },
  modalHeader:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle:     { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  closeBtn:       { padding: 4, backgroundColor: '#f3f4f6', borderRadius: 12 },

  emptyNotifications:     { alignItems: 'center', paddingVertical: 40 },
  emptyNotificationsText: { fontSize: 14, color: '#6b7280', marginTop: 12 },
  notificationItem:       { flexDirection: 'row', gap: 12, marginBottom: 16, alignItems: 'flex-start' },
  notificationIcon:       { width: 32, height: 32, borderRadius: 16, backgroundColor: '#eff6ff', alignItems: 'center', justifyContent: 'center' },
  notificationText:       { fontSize: 14, color: '#374151', lineHeight: 20 },
  notificationTime:       { fontSize: 12, color: '#9ca3af', marginTop: 4 },

  clarificationInput: { backgroundColor: '#f3f4f6', borderRadius: 16, padding: 16, fontSize: 16, minHeight: 100, textAlignVertical: 'top', marginBottom: 16 },
  clarificationBtn:   { backgroundColor: '#4f46e5', borderRadius: 16, padding: 16, alignItems: 'center' },
  clarificationBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
