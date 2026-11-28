import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Platform } from 'react-native';
import { EyeOff, Eye } from 'lucide-react-native';
import { adminApi } from '../../services/api/adminApi';

export const GuidesAndExcursionsScreen = () => {
  const [excursions, setExcursions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    const data = await adminApi.getExcursions();
    setExcursions(data as any[]);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const toggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'hidden' : 'active';
    await adminApi.updateExcursionStatus(id, newStatus);
    loadData();
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.guide}>Гид: {item.guideName}</Text>
        <Text style={styles.price}>${item.price}</Text>
        <View style={[styles.statusBadge, item.status === 'hidden' ? styles.hiddenBadge : styles.activeBadge]}>
          <Text style={[styles.statusText, {color: item.status === 'hidden' ? '#ef4444' : '#166534'}]}>
            {item.status === 'active' ? 'Активна (Видна)' : 'Скрыта'}
          </Text>
        </View>
      </View>
      <TouchableOpacity 
        style={[styles.actionBtn, item.status === 'hidden' ? styles.showBtn : styles.hideBtn]}
        onPress={() => toggleStatus(item.id, item.status)}
      >
        {item.status === 'hidden' ? <Eye size={20} color="#166534" /> : <EyeOff size={20} color="#ef4444" />}
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Экскурсии гидов</Text>
      </View>
      <FlatList
        data={excursions}
        keyExtractor={i => i.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={loadData}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { padding: 20, paddingTop: Platform.OS === 'ios' ? 50 : 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  list: { padding: 16 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 16, borderRadius: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  title: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
  guide: { fontSize: 14, color: '#6b7280', marginTop: 4 },
  price: { fontSize: 14, fontWeight: 'bold', color: '#4b5563', marginVertical: 4 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, marginTop: 4 },
  activeBadge: { backgroundColor: '#dcfce7' },
  hiddenBadge: { backgroundColor: '#fee2e2' },
  statusText: { fontSize: 12, fontWeight: 'bold' },
  actionBtn: { padding: 12, borderRadius: 12, marginLeft: 16 },
  hideBtn: { backgroundColor: '#fef2f2' },
  showBtn: { backgroundColor: '#f0fdf4' }
});
