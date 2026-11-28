import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { ArrowLeft, Calendar, Navigation, Map, MapPin } from 'lucide-react-native';
import { useBookings } from '../hooks/useBookings';
import { bookingPrice, bookingStatus } from '../services/bookings';
import { getFallbackImage } from '../services/tourService';
import { useAppStore } from '../store/useStore';

export function MyToursScreen({ navigation }: any) {
  const { bookings, loading, error } = useBookings();
  const { myTours } = useAppStore();
  const [activeTab, setActiveTab] = useState<'bookings' | 'tours'>('bookings');

  const getBookingImage = (booking: any) => {
    const isTour = booking.type === 'tour';
    const item = booking.item;
    if (isTour) {
      return item?.days?.[0]?.locations?.[0]?.imageUrl || getFallbackImage(0);
    }
    return item?.imageUrl || getFallbackImage(1);
  };

  const getTourImage = (tour: any, index: number) => {
    return tour?.days?.[0]?.locations?.[0]?.imageUrl || getFallbackImage(index);
  };

  return (
    <View style={styles.container}>
      {/* Search Header Style but customized */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Поездки</Text>
      </View>

      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tabBtn, activeTab === 'bookings' && styles.tabBtnActive]}
          onPress={() => setActiveTab('bookings')}
        >
          <Text style={[styles.tabText, activeTab === 'bookings' && styles.tabTextActive]}>Бронирования</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tabBtn, activeTab === 'tours' && styles.tabBtnActive]}
          onPress={() => setActiveTab('tours')}
        >
          <Text style={[styles.tabText, activeTab === 'tours' && styles.tabTextActive]}>Мои туры</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {activeTab === 'bookings' && error ? <Text>{error}</Text> : activeTab === 'bookings' && loading ? (
          <ActivityIndicator color="#2563eb" size="large" style={{ marginTop: 40 }} />
        ) : activeTab === 'bookings' ? (
          bookings.length === 0 ? (
            <View style={styles.emptyState}>
              <Calendar size={48} color="#d1d5db" />
              <Text style={styles.emptyText}>У вас пока нет поездок.</Text>
            </View>
          ) : (
            bookings.map((booking) => (
              <TouchableOpacity
                key={booking.id}
                style={styles.bookingCard}
                onPress={() => navigation.navigate('BookingDetail', { booking })}
              >
                <Image source={{ uri: getBookingImage(booking) }} style={styles.cardImage} resizeMode="cover" />
                <View style={styles.cardContent}>
                  <View style={styles.bookingHeader}>
                    <Text style={styles.bookingOrder}>#{booking.id}</Text>
                    <View style={styles.statusBadge}>
                      <Text style={styles.statusText}>{bookingStatus[booking.status]}</Text>
                    </View>
                  </View>
                  <Text style={styles.bookingTitle} numberOfLines={2}>{booking.title}</Text>
                  
                  <View style={styles.cardFooter}>
                    <Text style={styles.bookingPrice}>{bookingPrice(booking.price)}</Text>
                    <View style={styles.detailsBtn}>
                      <Text style={styles.detailsBtnText}>Детали</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )
        ) : (
          myTours.length === 0 ? (
            <View style={styles.emptyState}>
              <Map size={48} color="#d1d5db" />
              <Text style={styles.emptyText}>У вас пока нет сохраненных маршрутов.</Text>
              <TouchableOpacity 
                style={styles.createBtn}
                onPress={() => navigation.navigate('TourWizard')}
              >
                <Text style={styles.createBtnText}>Создать тур</Text>
              </TouchableOpacity>
            </View>
          ) : (
            myTours.map((tour, index) => (
              <TouchableOpacity 
                key={index} 
                style={styles.tourCard}
                onPress={() => navigation.navigate('TourResult', { tour })}
              >
                <Image source={{ uri: getTourImage(tour, index) }} style={styles.tourCardImage} resizeMode="cover" />
                <View style={styles.tourCardOverlay}>
                  <View style={styles.tourHeader}>
                    <Text style={styles.tourTitle} numberOfLines={2}>{tour.title || 'Индивидуальный тур'}</Text>
                    <View style={{ backgroundColor: '#fff', padding: 6, borderRadius: 12 }}>
                      <Navigation size={18} color="#2563eb" />
                    </View>
                  </View>
                  <View style={styles.tourTags}>
                    <View style={styles.tourTag}>
                      <Calendar size={12} color="#111827" />
                      <Text style={styles.tourTagText}>{tour.days?.length} Дней</Text>
                    </View>
                    <View style={styles.tourTag}>
                      <MapPin size={12} color="#111827" />
                      <Text style={styles.tourTagText}>{tour.preferences?.budget || 'Любой'} бюджет</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingTop: 24, 
    paddingBottom: 16,
    backgroundColor: '#fff',
  },
  backButton: { 
    width: 40, 
    height: 40, 
    borderRadius: 20, 
    backgroundColor: '#f9fafb',
    alignItems: 'center', 
    justifyContent: 'center', 
    marginRight: 16
  },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: 'bold', color: '#111827' },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    paddingBottom: 16,
  },
  tabBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 12,
    backgroundColor: '#f3f4f6',
  },
  tabBtnActive: {
    backgroundColor: '#2563eb',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4b5563',
  },
  tabTextActive: {
    color: '#fff',
  },
  content: { padding: 20, paddingBottom: 100 },
  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 80, paddingHorizontal: 24 },
  emptyText: { fontSize: 15, color: '#6b7280', marginTop: 16, textAlign: 'center', lineHeight: 22 },
  createBtn: {
    marginTop: 24,
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 20,
  },
  createBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  tourCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    marginBottom: 20,
    height: 180,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  tourCardImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  tourCardOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    padding: 16,
    justifyContent: 'space-between',
  },
  tourHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  tourTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    marginRight: 12,
  },
  tourTags: {
    flexDirection: 'row',
    gap: 8,
  },
  tourTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  tourTagText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#111827',
  },
  bookingCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    marginBottom: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  cardImage: {
    width: '100%',
    height: 120,
    backgroundColor: '#f3f4f6',
  },
  cardContent: {
    padding: 16,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  bookingOrder: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: 'bold',
  },
  statusBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    color: '#166534',
    fontSize: 10,
    fontWeight: 'bold',
  },
  bookingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  bookingPrice: {
    fontSize: 16,
    color: '#111827',
    fontWeight: 'bold',
  },
  detailsBtn: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  detailsBtnText: {
    color: '#2563eb',
    fontWeight: '600',
    fontSize: 13,
  },
});
