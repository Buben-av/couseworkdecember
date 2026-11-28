import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Platform } from 'react-native';
import { Plus, Edit2, Trash2 } from 'lucide-react-native';
import { guideApi } from '../../../services/api/guideApi';

export const ExcursionsScreen = ({ navigation }: any) => {
  const [excursions, setExcursions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadExcursions = async () => {
    try {
      const data = await guideApi.getExcursions();
      setExcursions(data as any[]);
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const focusListener = navigation.addListener?.('focus', loadExcursions);
    loadExcursions();
    return () => focusListener?.();
  }, [navigation]);

  const handleDelete = (id: string) => {
    if (Platform.OS === 'web') {
      if (window.confirm('Вы уверены, что хотите удалить эту экскурсию?')) {
        guideApi.deleteExcursion(id).then(loadExcursions);
      }
    } else {
      Alert.alert(
        'Удаление экскурсии',
        'Вы уверены, что хотите удалить эту экскурсию?',
        [
          { text: 'Отмена', style: 'cancel' },
          { text: 'Удалить', style: 'destructive', onPress: () => guideApi.deleteExcursion(id).then(loadExcursions) },
        ]
      );
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => navigation.navigate('CreateEditExcursion', { mode: 'edit', id: item.id, excursion: item })}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.title}>{item.title}</Text>
        <View style={[styles.statusBadge, { backgroundColor: item.isActive ? '#dcfce7' : '#f3f4f6' }]}>
          <Text style={[styles.statusText, { color: item.isActive ? '#166534' : '#4b5563' }]}>
            {item.isActive ? 'Активна' : 'Неактивна'}
          </Text>
        </View>
      </View>
      <Text style={styles.priceDuration}>${item.price} • {item.duration} часа</Text>
      
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('CreateEditExcursion', { mode: 'edit', id: item.id, excursion: item })}>
          <Edit2 size={18} color="#4b5563" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item.id)}>
          <Trash2 size={18} color="#ef4444" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Мои экскурсии</Text>
      </View>

      <FlatList
        data={excursions}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          loadExcursions();
        }}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>У вас пока нет экскурсий</Text>
            </View>
          ) : null
        }
      />

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('CreateEditExcursion', { mode: 'create' })}
      >
        <Plus size={24} color="#fff" />
        <Text style={styles.fabText}>Добавить</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { padding: 20, paddingTop: Platform.OS === 'ios' ? 50 : 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  listContent: { padding: 16, paddingBottom: 100 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#111827', flex: 1, marginRight: 12 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 12, fontWeight: 'bold' },
  priceDuration: { fontSize: 14, color: '#6b7280', marginBottom: 16 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, borderTopWidth: 1, borderTopColor: '#f3f4f6', paddingTop: 12 },
  actionBtn: { padding: 8, backgroundColor: '#f3f4f6', borderRadius: 8 },
  fab: { position: 'absolute', bottom: 24, right: 24, backgroundColor: '#2563eb', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderRadius: 30, shadowColor: '#2563eb', shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  fabText: { color: '#fff', fontWeight: 'bold', fontSize: 16, marginLeft: 8 },
  emptyState: { alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyText: { color: '#6b7280', fontSize: 16 },
});
