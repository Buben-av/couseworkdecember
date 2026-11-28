import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Platform, Modal } from 'react-native';
import { useBookings } from '../../../hooks/useBookings';
import { decideBooking, bookingPrice, type Decision } from '../../../services/bookings';
import { Check, X, Info, CheckCircle2, AlertTriangle } from 'lucide-react-native';

export const BookingsScreen = ({ navigation }: any) => {
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const { bookings, loading, error } = useBookings();
  const [changingId, setChangingId] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [modalContent, setModalContent] = useState({ title: '', message: '', type: 'success' });

  const handleUpdateStatus = async (id: string, status: Decision) => {
    if (changingId) return;
    const booking = bookings.find(b => b.id === id);
    setChangingId(id);
    try {
      await decideBooking(id, status);
      setModalContent({
        title: status === 'confirmed' ? 'Заявка подтверждена' : 'Заявка отклонена',
        message: `Вы успешно обработали бронирование от ${booking?.touristName || 'туриста'}.`,
        type: status === 'confirmed' ? 'success' : 'error'
      });
      setModalVisible(true);
    } catch (e) {
      console.log(e);
      setModalContent({
        title: 'Ошибка',
        message: 'Не удалось обновить статус заявки.',
        type: 'warning'
      });
      setModalVisible(true);
    } finally { setChangingId(''); }
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => navigation.navigate('BookingDetail', { booking: item })}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.tourTitle}>{item.title}</Text>
        <Text style={styles.dateText}>{item.visitDate}</Text>
      </View>
      
      <View style={styles.touristInfo}>
        <Text style={styles.touristName}>{item.touristName}</Text>
        <Text style={styles.personCount}>{item.persons} чел.</Text>
      </View>

      <View style={styles.priceRow}>
        <Text style={styles.priceLabel}>Общая сумма:</Text>
        <Text style={styles.priceValue}>{bookingPrice(item.price)}</Text>
      </View>
      
      {activeTab === 'pending' && item.status === 'pending' && (
        <View style={styles.actions}>
          <TouchableOpacity 
            style={[styles.actionBtn, styles.rejectBtn]} 
            disabled={Boolean(changingId)} onPress={() => handleUpdateStatus(item.id, 'cancelled')}
          >
            <X size={18} color="#ef4444" />
            <Text style={styles.rejectText}>Отклонить</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionBtn, styles.acceptBtn]} 
            disabled={Boolean(changingId)} onPress={() => handleUpdateStatus(item.id, 'confirmed')}
          >
            <Check size={18} color="#fff" />
            <Text style={styles.acceptText}>Подтвердить</Text>
          </TouchableOpacity>
        </View>
      )}

      {(activeTab === 'history' || (activeTab === 'pending' && item.status !== 'pending')) && (
        <View style={styles.statusFooter}>
          <View style={[
            styles.statusBadge, 
            { backgroundColor: item.status === 'confirmed' ? '#dcfce7' : (item.status === 'completed' ? '#eff6ff' : '#fef2f2') }
          ]}>
            <Text style={[
              styles.statusBadgeText,
              { color: item.status === 'confirmed' ? '#166534' : (item.status === 'completed' ? '#2563eb' : '#ef4444') }
            ]}>
              {item.status === 'confirmed' ? 'Подтверждено' : (item.status === 'completed' ? 'Завершено' : 'Отклонено')}
            </Text>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <View style={[
              styles.modalIcon, 
              { backgroundColor: modalContent.type === 'success' ? '#f0fdf4' : (modalContent.type === 'error' ? '#fef2f2' : '#fffbeb') }
            ]}>
              {modalContent.type === 'success' ? (
                <CheckCircle2 size={32} color="#10b981" />
              ) : (
                <AlertTriangle size={32} color={modalContent.type === 'error' ? '#ef4444' : '#f59e0b'} />
              )}
            </View>
            <Text style={styles.modalTitle}>{modalContent.title}</Text>
            <Text style={styles.modalMessage}>{modalContent.message}</Text>
            <TouchableOpacity 
              style={[
                styles.modalButton, 
                { backgroundColor: modalContent.type === 'success' ? '#10b981' : (modalContent.type === 'error' ? '#ef4444' : '#f59e0b') }
              ]} 
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.modalButtonText}>Понятно</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Заявки</Text>
      </View>

      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'pending' && styles.activeTab]} 
          onPress={() => setActiveTab('pending')}
        >
          <Text style={[styles.tabText, activeTab === 'pending' && styles.activeTabText]}>Новые</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'history' && styles.activeTab]} 
          onPress={() => setActiveTab('history')}
        >
          <Text style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}>История</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={bookings.filter(b => (b.status === 'pending') === (activeTab === 'pending'))}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}

        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>{error || 'Нет заявок'}</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  header: { padding: 24, paddingTop: Platform.OS === 'ios' ? 60 : 24, backgroundColor: '#fff' },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#111827' },
  tabsContainer: { flexDirection: 'row', backgroundColor: '#fff', paddingHorizontal: 12, paddingBottom: 8 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', marginHorizontal: 4, borderRadius: 12 },
  activeTab: { backgroundColor: '#eff6ff' },
  tabText: { fontSize: 15, color: '#6b7280', fontWeight: 'bold' },
  activeTabText: { color: '#2563eb' },
  listContent: { padding: 16, paddingBottom: 120 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 12, elevation: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  tourTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827', flex: 1, marginRight: 12 },
  dateText: { fontSize: 13, color: '#3b82f6', fontWeight: 'bold', backgroundColor: '#eff6ff', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  touristInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  touristName: { fontSize: 16, fontWeight: '500', color: '#374151', marginRight: 8 },
  personCount: { fontSize: 13, color: '#6b7280' },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 20 },
  priceLabel: { fontSize: 14, color: '#6b7280' },
  priceValue: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  actions: { flexDirection: 'row', gap: 12, borderTopWidth: 1, borderTopColor: '#f3f4f6', paddingTop: 20 },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 14 },
  rejectBtn: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#fee2e2' },
  acceptBtn: { backgroundColor: '#2563eb' },
  rejectText: { color: '#ef4444', fontWeight: 'bold', fontSize: 14 },
  acceptText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  statusFooter: { marginTop: 4, borderTopWidth: 1, borderTopColor: '#f3f4f6', paddingTop: 16 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  statusBadgeText: { fontSize: 12, fontWeight: 'bold' },
  emptyState: { alignItems: 'center', justifyContent: 'center', padding: 60, marginTop: 40 },
  emptyText: { color: '#9ca3af', fontSize: 16, fontWeight: '500' },
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 20 
  },
  modalContent: { 
    backgroundColor: '#fff', 
    borderRadius: 30, 
    padding: 24, 
    width: '100%', 
    maxWidth: 340, 
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2, 
    shadowRadius: 20,
    elevation: 10
  },
  modalIcon: { 
    width: 64, 
    height: 64, 
    borderRadius: 32, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 16 
  },
  modalTitle: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    color: '#111827', 
    marginBottom: 12 
  },
  modalMessage: { 
    fontSize: 15, 
    color: '#4b5563', 
    textAlign: 'center', 
    lineHeight: 22, 
    marginBottom: 24 
  },
  modalButton: { 
    paddingVertical: 14, 
    paddingHorizontal: 32, 
    borderRadius: 20, 
    width: '100%', 
    alignItems: 'center' 
  },
  modalButtonText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
});
