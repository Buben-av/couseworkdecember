import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { ArrowLeft, User, Calendar, Map, Check, X } from 'lucide-react-native';
import { useBookings } from '../../../hooks/useBookings';
import { decideBooking, bookingPrice, type Decision } from '../../../services/bookings';

export const BookingDetailScreen = ({ route, navigation }: any) => {
  const { bookings, error } = useBookings();
  const booking = bookings.find(b => b.id === route.params.booking.id) ?? route.params.booking;
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState('');
  const handleUpdateStatus = async (status: Decision) => {
    if (busy) return;
    setBusy(true);
    try { await decideBooking(booking.id, status); navigation.goBack(); }
    catch (e) { setMessage(e instanceof Error ? e.message : 'Не удалось обновить заявку.'); }
    finally { setBusy(false); }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Детали заявки</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.tourTitle}>{booking.title}</Text>
          <View style={styles.infoRow}>
            <Calendar size={20} color="#6b7280" />
            <Text style={styles.infoText}>{booking.visitDate}</Text>
          </View>
          <View style={styles.infoRow}>
            <User size={20} color="#6b7280" />
            <Text style={styles.infoText}>{booking.touristName} ({booking.persons} чел.)</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Общая стоимость:</Text>
            <Text style={styles.priceVal}>{bookingPrice(booking.price)}</Text>
          </View>
          <Text style={{ marginTop: 12, fontWeight: 'bold', color: booking.status === 'confirmed' ? '#16a34a' : (booking.status === 'completed' ? '#2563eb' : (booking.status === 'pending' ? '#f59e0b' : '#ef4444')) }}>
            Статус: {booking.status === 'confirmed' ? 'Подтверждено' : (booking.status === 'completed' ? 'Завершено' : (booking.status === 'pending' ? 'Ожидает' : 'Отменено'))}
          </Text>
        </View>

        <TouchableOpacity 
          style={styles.routeBtn}
          onPress={() => navigation.navigate('TouristRoute', { booking })}
        >
          <View style={styles.routeIconBg}>
            <Map size={24} color="#2563eb" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.routeBtnTitle}>Просмотр маршрута туриста</Text>
            <Text style={styles.routeBtnSub}>Посмотрите, где запланирована ваша экскурсия</Text>
          </View>
        </TouchableOpacity>

      </ScrollView>

      {message || error ? <Text>{message || error}</Text> : null}
      {booking.status === 'pending' && (
        <View style={styles.footer}>
          <TouchableOpacity 
            style={[styles.actionBtn, styles.rejectBtn]} 
            disabled={busy} onPress={() => handleUpdateStatus('cancelled')}
          >
            <X size={20} color="#ef4444" />
            <Text style={styles.rejectText}>Отклонить</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionBtn, styles.acceptBtn]} 
            disabled={busy} onPress={() => handleUpdateStatus('confirmed')}
          >
            <Check size={20} color="#fff" />
            <Text style={styles.acceptText}>Подтвердить</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingTop: Platform.OS === 'ios' ? 50 : 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  backBtn: { padding: 8, marginLeft: -8 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  content: { padding: 20 },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 16, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  tourTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827', marginBottom: 16 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  infoText: { fontSize: 16, color: '#4b5563' },
  divider: { height: 1, backgroundColor: '#f3f4f6', marginVertical: 16 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  priceLabel: { fontSize: 16, color: '#4b5563' },
  priceVal: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  routeBtn: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2, gap: 16 },
  routeIconBg: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#eff6ff', alignItems: 'center', justifyContent: 'center' },
  routeBtnTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 4 },
  routeBtnSub: { fontSize: 13, color: '#6b7280' },
  footer: { flexDirection: 'row', padding: 20, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#f3f4f6', gap: 12 },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, borderRadius: 16 },
  rejectBtn: { backgroundColor: '#fef2f2', borderWidth: 1, borderColor: '#fee2e2' },
  acceptBtn: { backgroundColor: '#2563eb' },
  rejectText: { color: '#ef4444', fontWeight: 'bold', fontSize: 16 },
  acceptText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
