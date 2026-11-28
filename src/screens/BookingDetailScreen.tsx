import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import { ArrowLeft, CheckCircle2, Calendar, Users, FileText, Smartphone } from 'lucide-react-native';

import { useBookings } from '../hooks/useBookings';
import { bookingPrice, bookingStatus } from '../services/bookings';

export const BookingDetailScreen = ({ route, navigation }: any) => {
  const { bookings, error } = useBookings();
  const booking = bookings.find(row => row.id === route.params.booking.id) ?? route.params.booking;

  const orderNumber = booking.id;
  const isTour = booking.type === 'tour';
  const item = booking.item;
  const title = booking.title;

  const image = isTour 
    ? (item.days?.[0]?.locations?.[0]?.imageUrl || 'https://i.pinimg.com/736x/ef/51/e0/ef51e0ae1e8bad12ff6829ea5819162b.jpg')
    : item.imageUrl;
    
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f9fafb' }} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Поездки</Text>
      </View>

      <Text style={styles.bookingNumberText}>{orderNumber}</Text>
      <View style={styles.statusBadge}>
        <CheckCircle2 size={16} color="#166534" />
        <Text style={styles.statusText}>{bookingStatus[booking.status as keyof typeof bookingStatus]}</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.itemRow}>
          <Image source={{ uri: image }} style={styles.itemImage} resizeMode="cover" />
          <View style={styles.itemInfo}>
            <Text style={styles.itemTitle}>{title}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              <Calendar size={12} color="#6b7280" style={{ marginRight: 4 }} />
              <Text style={{ fontSize: 12, color: '#6b7280' }}>{booking.visitDate || 'Дата уточняется'}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Users size={12} color="#6b7280" style={{ marginRight: 4 }} />
              <Text style={{ fontSize: 12, color: '#6b7280' }}>{booking.persons ? `Участников: ${booking.persons}` : 'Число участников уточняется'}</Text>
            </View>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Ориентировочная стоимость</Text>
          <Text style={styles.totalValue}>{bookingPrice(booking.price)}</Text>
        </View>
      </View>

      {booking.guideName ? <Text style={styles.stepText}>Гид · {booking.guideName}</Text> : null}
      {error ? <Text>{error}</Text> : null}
      <TouchableOpacity 
        style={styles.openDetailsBtn} 
        onPress={() => {
          if (isTour) {
            navigation.navigate('TourResult', { tour: item });
          } else {
            navigation.navigate('LocationDetail', { location: item });
          }
        }}
      >
        <Text style={styles.openDetailsBtnText}>Посмотреть детали {isTour ? 'тура' : 'места'}</Text>
      </TouchableOpacity>

      {/* Button to go back to Tours tab instead of duplicating */}
      <TouchableOpacity style={styles.outlineBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.outlineBtnText}>Назад к поездкам</Text>
      </TouchableOpacity>

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, paddingBottom: 100, backgroundColor: '#f9fafb' },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 24, paddingVertical: 12 },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2, marginRight: 16 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  bookingNumberText: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 8 },
  statusBadge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#dcfce7', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, marginBottom: 24 },
  statusText: { color: '#166534', fontSize: 12, fontWeight: 'bold' },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 32, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  itemRow: { flexDirection: 'row', gap: 16 },
  itemImage: { width: 80, height: 80, borderRadius: 12 },
  itemInfo: { flex: 1, justifyContent: 'center' },
  itemTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 8 },
  itemMeta: { flexDirection: 'row', alignItems: 'center', fontSize: 12, color: '#6b7280', marginBottom: 4 },
  divider: { height: 1, backgroundColor: '#f3f4f6', marginVertical: 16 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 14, fontWeight: 'bold', color: '#111827' },
  totalValue: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  nextSteps: { marginBottom: 32 },
  nextStepsTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 16 },
  stepItem: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: '#fff', padding: 16, borderRadius: 16, marginBottom: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.02, shadowRadius: 4, elevation: 1 },
  stepIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#eff6ff', alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 13, color: '#4b5563', flex: 1, lineHeight: 20 },
  openDetailsBtn: { backgroundColor: '#3b82f6', paddingVertical: 18, borderRadius: 16, alignItems: 'center', marginBottom: 16 },
  openDetailsBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  outlineBtn: { alignItems: 'center', paddingVertical: 16 },
  outlineBtnText: { color: '#3b82f6', fontSize: 14, fontWeight: '500' },
});
