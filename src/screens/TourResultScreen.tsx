import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Platform } from 'react-native';
import { ArrowLeft, Calendar, MapPin, Navigation, Banknote, Clock, Info, Check, Bookmark, ShoppingCart } from 'lucide-react-native';
import { tourService, getFallbackImage } from '../services/tourService';
import { useAppStore } from '../store/useStore';

const categoryMap: Record<string, string> = {
  'history': 'История',
  'nature': 'Природа',
  'gastro': 'Гастрономия',
  'architecture': 'Архитектура',
  'active': 'Актив',
  'museum': 'Музей',
};

const formatCategory = (cat: string) => {
  const c = (cat || '').toLowerCase();
  return categoryMap[c] || cat;
};

const pluralize = (n: number, singular: string, few: string, many: string) => {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} ${singular}`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${n} ${few}`;
  return `${n} ${many}`;
};

export function TourResultScreen({ route, navigation }: any) {
  const { tour } = route.params || {};
  const [activeDay, setActiveDay] = useState(1);
  const { addTour } = useAppStore();

  if (!tour) return null;

  const stops = tour.days?.flatMap((day: any) => day.locations) ?? [];
  const cost = stops.length && stops.every((loc: any) => typeof loc.avg_price === 'number')
    ? stops.reduce((sum: number, loc: any) => sum + loc.avg_price, 0) : null;
  const currentDayData = tour.days?.find((d: any) => d.day === activeDay);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{tour.title || 'Ваш тур'}</Text>
      </View>

      {/* Stats Summary */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryItem}>
          <Calendar size={18} color="#2563eb" />
          <Text style={styles.summaryText}>{pluralize(tour.days?.length || 0, 'день', 'дня', 'дней')}</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <MapPin size={18} color="#2563eb" />
          <Text style={styles.summaryText}>
            {pluralize(tour.days?.reduce((acc: number, day: any) => acc + day.locations.length, 0) || 0, 'локация', 'локации', 'локаций')}
          </Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Banknote size={18} color="#2563eb" />
          <Text style={styles.summaryText}>{cost == null ? 'Стоимость уточняется' : `${cost} BYN за посещения`}</Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actionsRow}>
        <TouchableOpacity 
          style={styles.actionBtn}
          onPress={() => {
            addTour({
              id: Date.now().toString(),
              title: tour.title || 'Новый тур',
              days: tour.days || [],
              preferences: tour.preferences,
              status: 'active'
            });
            navigation.navigate('Tours');
          }}
        >
          <Bookmark size={18} color="#2563eb" />
          <Text style={styles.actionBtnText}>Сохранить</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionBtn, styles.actionBtnPrimary]}
          onPress={() => navigation.navigate('Booking', { item: tour, type: 'tour' })}
        >
          <ShoppingCart size={18} color="#fff" />
          <Text style={styles.actionBtnTextPrimary}>Забронировать</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.secondaryActionsRow}>
        <TouchableOpacity 
          style={styles.secondaryBtn}
          onPress={() => navigation.navigate('Map', { tour })}
        >
          <Navigation size={18} color="#4b5563" />
          <Text style={styles.secondaryBtnText}>На карту</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.secondaryBtn}
          onPress={() => navigation.navigate('Wizard', { returnToTour: tour })}
        >
          <Text style={styles.secondaryBtnText}>Изменить параметры</Text>
        </TouchableOpacity>
      </View>

      {/* Day Selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daySelector}>
        {tour.days?.map((day: any) => (
          <TouchableOpacity 
            key={day.day} 
            onPress={() => setActiveDay(day.day)}
            style={[styles.dayTab, activeDay === day.day && styles.dayTabActive]}
          >
            <Text style={[styles.dayTabText, activeDay === day.day && styles.dayTabTextActive]}>
              День {day.day}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Itinerary */}
      <View style={styles.itineraryContainer}>
        {currentDayData?.locations.map((loc: any, idx: number) => (
          <View key={idx} style={styles.locationStep}>
            <View style={styles.stepIndicator}>
              <View style={[styles.dot, idx === 0 && styles.dotStart]} />
              {idx < currentDayData.locations.length - 1 && <View style={styles.line} />}
            </View>

            <View style={styles.locationCard}>
              <TouchableOpacity style={styles.locationHeaderRow} onPress={() => navigation.navigate('LocationDetail', { location: loc })}>
                <Text style={styles.locationName}>{loc.name}</Text>
                <View style={{ backgroundColor: '#eff6ff', padding: 6, borderRadius: 12 }}>
                  <Info size={16} color="#2563eb" />
                </View>
              </TouchableOpacity>
              
              <Image 
                source={{ uri: loc.imageUrl || getFallbackImage(idx) }} 
                style={styles.locationImage}
                resizeMode="cover"
              />
              
              <Text style={styles.locationDesc}>{loc.description}</Text>
              
              <View style={styles.locationMeta}>
                <View style={styles.metaItem}>
                  <Clock size={12} color="#6b7280" />
                  <Text style={styles.metaText}>{loc.avg_visit_time_hours || 2}ч посещение</Text>
                </View>
                <View style={styles.metaItem}>
                  <Banknote size={12} color="#6b7280" />
                  <Text style={styles.metaText}>~{loc.avg_price || 0} BYN</Text>
                </View>
                <Text style={styles.categoryTag}>{formatCategory(loc.category) || 'Дост.'}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  content: {
    padding: 24,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 16,
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  summaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151',
  },
  summaryDivider: {
    width: 1,
    height: '100%',
    backgroundColor: '#f3f4f6',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#eff6ff',
    height: 56,
    borderRadius: 16,
  },
  actionBtnPrimary: {
    backgroundColor: '#2563eb',
  },
  actionBtnText: {
    color: '#2563eb',
    fontWeight: 'bold',
    fontSize: 14,
  },
  actionBtnTextPrimary: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  secondaryActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#f9fafb',
    height: 48,
    borderRadius: 12,
  },
  secondaryBtnText: {
    color: '#4b5563',
    fontWeight: '600',
    fontSize: 12,
  },
  daySelector: {
    marginBottom: 24,
  },
  dayTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  dayTabActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  dayTabText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6b7280',
  },
  dayTabTextActive: {
    color: '#fff',
  },
  itineraryContainer: {
    marginTop: 8,
  },
  locationStep: {
    flexDirection: 'row',
  },
  stepIndicator: {
    width: 30,
    alignItems: 'center',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#e5e7eb',
    marginTop: 6,
    zIndex: 1,
  },
  dotStart: {
    backgroundColor: '#2563eb',
    transform: [{ scale: 1.2 }],
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: '#e5e7eb',
    marginTop: -2,
    marginBottom: -2,
  },
  locationCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    marginLeft: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  locationHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  locationName: {
    flex: 1,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    paddingRight: 8,
  },
  locationImage: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    marginBottom: 12,
  },
  locationDesc: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
    marginBottom: 12,
  },
  locationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '500',
  },
  categoryTag: {
    marginLeft: 'auto',
    fontSize: 10,
    fontWeight: 'bold',
    color: '#2563eb',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    textTransform: 'uppercase',
  },
  bookButton: {
    backgroundColor: '#111827',
    borderRadius: 20,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
