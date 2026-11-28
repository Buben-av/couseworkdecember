import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Platform, Alert, TextInput, Modal } from 'react-native';
import { Plus, Edit2, Trash2, MapPin, Search } from 'lucide-react-native';
import { adminApi } from '../../services/api/adminApi';
import { useAppStore } from '../../store/useStore';

export const LocationsScreen = ({ navigation }: any) => {
  const [locations, setLocations] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [locationToDelete, setLocationToDelete] = useState<string | null>(null);
  const { darkTheme } = useAppStore();

  const loadLocations = async () => {
    try {
      const data = await adminApi.getLocations();
      setLocations(data as any[]);
      setFiltered(data as any[]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const focusListener = navigation.addListener?.('focus', loadLocations);
    loadLocations();
    return () => focusListener?.();
  }, [navigation]);

  useEffect(() => {
    if (!search.trim()) {
      setFiltered(locations);
      return;
    }
    const q = search.toLowerCase();
    setFiltered(locations.filter(l => 
      (l.name && l.name.toLowerCase().includes(q)) || 
      (l.city && l.city.toLowerCase().includes(q)) ||
      (l.category && l.category.toLowerCase().includes(q))
    ));
  }, [search, locations]);

  const handleDeletePrompt = (id: string) => {
    if (Platform.OS === 'web') {
      setLocationToDelete(id);
      setDeleteModalVisible(true);
    } else {
      Alert.alert('Удаление', 'Удалить эту локацию?', [
        { text: 'Отмена', style: 'cancel' },
        { text: 'Удалить', style: 'destructive', onPress: () => adminApi.deleteLocation(id).then(loadLocations) }
      ]);
    }
  };

  const confirmDelete = async () => {
    if (locationToDelete) {
      await adminApi.deleteLocation(locationToDelete);
      loadLocations();
      setDeleteModalVisible(false);
      setLocationToDelete(null);
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={[styles.card, darkTheme && styles.darkCard]}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, darkTheme && styles.darkText]}>{item.name}</Text>
        <Text style={[styles.subtitle, darkTheme && styles.darkTextMuted]}>{item.category} • {item.city || 'Вся Беларусь'}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
          <Text style={[styles.details, darkTheme && styles.darkTextMuted]}>Рейтинг: {item.rating || '0.0'} • Время: {item.avgTime || item.avg_visit_time_hours || 0}ч</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={[styles.actionBtn, darkTheme && styles.darkActionBtn]} onPress={() => navigation.navigate('CreateEditLocation', { mode: 'edit', location: item })}>
          <Edit2 size={18} color={darkTheme ? "#d1d5db" : "#4b5563"} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, darkTheme && styles.darkActionBtn]} onPress={() => handleDeletePrompt(item.id)}>
          <Trash2 size={18} color="#ef4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, darkTheme && styles.darkContainer]}>
      <View style={[styles.header, darkTheme && styles.darkHeader]}>
        <Text style={[styles.headerTitle, darkTheme && styles.darkText]}>Локации</Text>
      </View>

      <View style={[styles.searchContainer, darkTheme && styles.darkSearchContainer]}>
        <Search size={20} color={darkTheme ? "#6b7280" : "#9ca3af"} />
        <TextInput 
          style={[styles.searchInput, darkTheme && styles.darkText]}
          placeholder="Поиск по названию, городу, категории"
          placeholderTextColor={darkTheme ? "#6b7280" : "#9ca3af"}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshing={refreshing}
        onRefresh={() => { setRefreshing(true); loadLocations(); }}
      />

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('CreateEditLocation', { mode: 'create' })}>
        <Plus size={24} color="#fff" />
        <Text style={styles.fabText}>Добавить</Text>
      </TouchableOpacity>

      <Modal visible={deleteModalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, darkTheme && styles.darkModalContent]}>
            <Text style={[styles.modalTitle, darkTheme && styles.darkText]}>Удаление</Text>
            <Text style={[styles.modalText, darkTheme && styles.darkTextMuted]}>Вы уверены, что хотите удалить эту локацию?</Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setDeleteModalVisible(false)}>
                <Text style={styles.modalBtnCancelText}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnDelete} onPress={confirmDelete}>
                <Text style={styles.modalBtnDeleteText}>Удалить</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { padding: 20, paddingTop: Platform.OS === 'ios' ? 50 : 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', margin: 16, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  searchInput: { flex: 1, paddingVertical: 12, paddingLeft: 8, fontSize: 16 },
  list: { padding: 16, paddingBottom: 100 },
  card: { flexDirection: 'row', backgroundColor: '#fff', padding: 16, borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2, marginBottom: 12 },
  title: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
  subtitle: { fontSize: 14, color: '#6b7280', marginTop: 4 },
  details: { fontSize: 13, color: '#9ca3af' },
  actions: { justifyContent: 'center', gap: 12 },
  actionBtn: { padding: 8, backgroundColor: '#f3f4f6', borderRadius: 8 },
  fab: { position: 'absolute', bottom: 24, right: 24, backgroundColor: '#2563eb', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderRadius: 30, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 5, elevation: 5 },
  fabText: { color: '#fff', fontWeight: 'bold', fontSize: 16, marginLeft: 8 },
  darkContainer: { backgroundColor: '#111827' },
  darkHeader: { backgroundColor: '#111827', borderBottomColor: '#374151' },
  darkText: { color: '#f9fafb' },
  darkTextMuted: { color: '#9ca3af' },
  darkSearchContainer: { backgroundColor: '#1f2937', borderColor: '#374151' },
  darkCard: { backgroundColor: '#1f2937' },
  darkActionBtn: { backgroundColor: '#374151' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '80%', backgroundColor: '#fff', borderRadius: 16, padding: 24, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 10 },
  darkModalContent: { backgroundColor: '#1f2937' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827', marginBottom: 12 },
  modalText: { fontSize: 16, color: '#4b5563', marginBottom: 24 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  modalBtnCancel: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, backgroundColor: '#f3f4f6' },
  modalBtnCancelText: { fontSize: 16, color: '#4b5563', fontWeight: '500' },
  modalBtnDelete: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, backgroundColor: '#ef4444' },
  modalBtnDeleteText: { fontSize: 16, color: '#fff', fontWeight: 'bold' }
});
