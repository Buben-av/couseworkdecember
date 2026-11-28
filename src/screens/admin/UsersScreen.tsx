import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Platform } from 'react-native';
import { Lock, Unlock } from 'lucide-react-native';
import { adminApi } from '../../services/api/adminApi';
import { useAppStore } from '../../store/useStore';

export const UsersScreen = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { darkTheme } = useAppStore();

  const loadUsers = async () => {
    const data = await adminApi.getUsers();
    setUsers(data as any[]);
    setLoading(false);
  };

  useEffect(() => { loadUsers(); }, []);

  const toggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'blocked' : 'active';
    await adminApi.updateUserStatus(id, newStatus);
    loadUsers();
  };

  const renderItem = ({ item }: { item: any }) => {
    const status = item.status || 'active';
    const role = item.role || 'tourist';
    return (
    <View style={[styles.card, darkTheme && styles.darkCard]}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.name, darkTheme && styles.darkText]}>{item.name || 'Без имени'}</Text>
        <Text style={[styles.email, darkTheme && styles.darkTextMuted]}>{item.email}</Text>
        <View style={styles.badges}>
          <View style={[styles.roleBadge, darkTheme && styles.darkBadge]}>
            <Text style={[styles.roleText, darkTheme && styles.darkTextMuted]}>{role === 'tourist' ? 'Турист' : (role === 'guide' ? 'Гид' : 'Админ')}</Text>
          </View>
          <View style={[styles.statusBadge, status === 'blocked' ? (darkTheme ? styles.darkBlockedBadge : styles.blockedBadge) : (darkTheme ? styles.darkActiveBadge : styles.activeBadge)]}>
            <Text style={[styles.statusText, {color: status === 'blocked' ? (darkTheme ? '#fca5a5' : '#ef4444') : (darkTheme ? '#86efac' : '#166534')}]}>
              {status === 'active' ? 'Активен' : 'Заблокирован'}
            </Text>
          </View>
        </View>
      </View>
      {role !== 'admin' && (
        <TouchableOpacity 
          style={[styles.actionBtn, status === 'blocked' ? (darkTheme ? styles.darkUnblockBtn : styles.unblockBtn) : (darkTheme ? styles.darkBlockBtn : styles.blockBtn)]}
          onPress={() => toggleStatus(item.id, status)}
        >
          {status === 'blocked' ? <Unlock size={20} color={darkTheme ? "#86efac" : "#166534"} /> : <Lock size={20} color={darkTheme ? "#fca5a5" : "#ef4444"} />}
        </TouchableOpacity>
      )}
    </View>
  )};

  return (
    <View style={[styles.container, darkTheme && styles.darkContainer]}>
      <View style={[styles.header, darkTheme && styles.darkHeader]}>
        <Text style={[styles.headerTitle, darkTheme && styles.darkText]}>Пользователи</Text>
      </View>
      <FlatList
        data={users}
        keyExtractor={i => i.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={loadUsers}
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
  name: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
  email: { fontSize: 14, color: '#6b7280', marginTop: 2, marginBottom: 8 },
  badges: { flexDirection: 'row', gap: 8 },
  roleBadge: { backgroundColor: '#f3f4f6', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  roleText: { fontSize: 12, fontWeight: 'bold', color: '#4b5563' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  activeBadge: { backgroundColor: '#dcfce7' },
  blockedBadge: { backgroundColor: '#fee2e2' },
  statusText: { fontSize: 12, fontWeight: 'bold' },
  actionBtn: { padding: 12, borderRadius: 12, marginLeft: 16 },
  blockBtn: { backgroundColor: '#fef2f2' },
  unblockBtn: { backgroundColor: '#f0fdf4' },
  darkContainer: { backgroundColor: '#111827' },
  darkHeader: { backgroundColor: '#111827', borderBottomColor: '#374151' },
  darkCard: { backgroundColor: '#1f2937' },
  darkText: { color: '#f9fafb' },
  darkTextMuted: { color: '#9ca3af' },
  darkBadge: { backgroundColor: '#374151' },
  darkActiveBadge: { backgroundColor: 'rgba(22, 101, 52, 0.2)' },
  darkBlockedBadge: { backgroundColor: 'rgba(153, 27, 27, 0.2)' },
  darkBlockBtn: { backgroundColor: 'rgba(153, 27, 27, 0.2)' },
  darkUnblockBtn: { backgroundColor: 'rgba(22, 101, 52, 0.2)' }
});
