import React from 'react';
import { PlacePhoto } from '../components/PlacePhoto';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Linking, Platform,
} from 'react-native';
import { ArrowLeft, MapPin, Clock, Banknote, Navigation, Sparkles } from 'lucide-react-native';

const categoryMap: Record<string, string> = {
  history:      'История',
  nature:       'Природа',
  gastro:       'Гастрономия',
  architecture: 'Архитектура',
  active:       'Активный',
  museum:       'Музей',
};

const formatCategory = (cat: string) => {
  const c = cat.toLowerCase();
  return categoryMap[c] || cat;
};

export function SmartSearchResultsScreen({ route, navigation }: any) {
  const { results } = route.params || {};

  if (!results) return null;

  const isAnswerMode = results.source === 'answer' || (!results.locations?.length && results.answer);
  const checkedAt = results.checkedAt ? new Date(results.checkedAt) : null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Результаты поиска</Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.title}>{results.title}</Text>
        {results.description ? <Text style={styles.description}>{results.description}</Text> : null}
        {checkedAt && results.source === 'internet' ? <Text style={styles.locCategory}>
          Поиск в интернете · {checkedAt.toLocaleString('ru-RU')}
        </Text> : null}
      </View>

      {/* Режим текстового ответа */}
      {isAnswerMode && results.answer ? (
        <View style={styles.answerCard}>
          <View style={styles.answerHeader}>
            <Sparkles size={20} color="#4f46e5" />
            <Text style={styles.answerTitle}>Ответ ИИ</Text>
          </View>
          <Text style={styles.answerText}>{results.answer}</Text>
        </View>
      ) : (
        <>
          <Text style={styles.sectionTitle}>
            {results.locations?.length ? 'Найденные места' : ''}
          </Text>

          <View style={styles.locationsList}>
            {results?.locations?.map((loc: any) => (
              <TouchableOpacity
                key={loc.id}
                style={styles.locationCard}
                onPress={() => navigation.navigate('LocationDetail', { location: loc })}
                activeOpacity={0.8}
              >
                <PlacePhoto uri={loc.imageUrl} style={styles.locImage} name={loc.name} />
                <View style={styles.locInfo}>
                  <View style={styles.locHeaderRow}>
                    <Text style={styles.locName}>{loc.name}</Text>
                    {typeof loc.rating === 'number' && (
                      <View style={styles.ratingBadge}>
                        <Text style={styles.ratingText}>{loc.rating}</Text>
                      </View>
                    )}
                  </View>

                  <Text style={styles.locCategory}>
                    {formatCategory(loc.category || 'Достопримечательность')}
                    {loc.city ? ` · ${loc.city}` : ''}
                  </Text>

                  <Text style={styles.locDesc} numberOfLines={2}>{loc.description}</Text>

                  <View style={styles.locMeta}>
                    {loc.avg_visit_time_hours > 0 && (
                      <View style={styles.metaBadge}>
                        <Clock size={12} color="#111827" />
                        <Text style={styles.metaText}>{loc.avg_visit_time_hours} ч.</Text>
                      </View>
                    )}
                    {typeof loc.avg_price === 'number' && (
                      <View style={styles.metaBadge}>
                        <Banknote size={12} color="#111827" />
                        <Text style={styles.metaText}>{loc.avg_price > 0 ? `${loc.avg_price} BYN` : 'Бесплатно'}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.locCategory}>{loc.sourceName}</Text>
                  {loc.imageCreditUrl ? <Text accessibilityRole="link" style={styles.mapLinkText}
                    onPress={() => Linking.openURL(loc.imageCreditUrl)}>{loc.imageCredit || 'Автор и лицензия фото'}</Text> : null}
                  {Number.isFinite(loc.latitude) && Number.isFinite(loc.longitude) && (
                    <TouchableOpacity style={styles.mapLinkBtn} onPress={() => navigation.navigate('Map', { location: loc })}>
                      <Navigation size={14} color="#2563eb" />
                      <Text style={styles.mapLinkText}>Показать на карте</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  content: { paddingBottom: 100 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    padding: 20, paddingTop: Platform.OS === 'ios' ? 50 : 20,
    backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#e5e7eb',
  },
  backButton: { padding: 8, marginRight: 10, backgroundColor: '#f3f4f6', borderRadius: 8 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#111827', flex: 1 },
  infoCard: { backgroundColor: '#fff', padding: 20, marginBottom: 16, borderBottomWidth: 1, borderColor: '#e5e7eb' },
  title: { fontSize: 22, fontWeight: '700', color: '#111827', marginBottom: 8 },
  description: { fontSize: 15, color: '#4b5563', lineHeight: 22 },
  answerCard: {
    backgroundColor: '#fff', margin: 16, borderRadius: 16,
    padding: 20, borderLeftWidth: 4, borderLeftColor: '#4f46e5',
  },
  answerHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  answerTitle: { fontSize: 18, fontWeight: '700', color: '#4f46e5' },
  answerText: { fontSize: 16, color: '#374151', lineHeight: 26 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 15, marginLeft: 20 },
  locationsList: { paddingHorizontal: 20, gap: 15 },
  locationCard: {
    backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden',
    borderWidth: 1, borderColor: '#e5e7eb',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10,
    elevation: 2, flexDirection: 'row',
  },
  locImage: { width: 110, height: '100%', backgroundColor: '#e5e7eb', minHeight: 140 },
  locInfo: { flex: 1, padding: 14 },
  locHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  locName: { flex: 1, fontSize: 15, fontWeight: '700', color: '#111827', marginRight: 8 },
  ratingBadge: { backgroundColor: '#fbbf24', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  ratingText: { fontSize: 12, fontWeight: '700', color: '#713f12' },
  locCategory: { fontSize: 12, color: '#6b7280', marginBottom: 8 },
  locDesc: { fontSize: 13, color: '#4b5563', lineHeight: 18, marginBottom: 10 },
  locMeta: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 10 },
  metaBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#f3f4f6', paddingHorizontal: 7, paddingVertical: 3,
    borderRadius: 6, gap: 4,
  },
  metaText: { fontSize: 12, fontWeight: '500', color: '#111827' },
  mapLinkBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  mapLinkText: { fontSize: 13, fontWeight: '600', color: '#2563eb' },
});
