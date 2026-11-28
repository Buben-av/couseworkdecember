import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, FlatList } from 'react-native';
import { Users, MapPin, MessageSquare, Plus, Bell, TrendingUp, ShieldCheck, Search } from 'lucide-react-native';

const STATS = [
  { label: 'Всего туристов', value: '1,240', delta: '+12%', icon: Users, color: '#2563eb' },
  { label: 'Бронирований', value: '85', delta: '+5%', icon: TrendingUp, color: '#22c55e' },
  { label: 'Активных гидов', value: '24', delta: '0%', icon: ShieldCheck, color: '#eab308' },
];

const RECENT_LOCATIONS = [
  { id: '1', name: 'Мирский замок', status: 'Одобрено', category: 'Замки' },
  { id: '2', name: 'Лидский замок', status: 'На модерации', category: 'Замки' },
  { id: '3', name: 'Браславские озера', status: 'Одобрено', category: 'Природа' },
];

export const AdminScreen = () => {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.welcome}>Панель управления</Text>
          <Text style={styles.date}>Администратор: root_admin</Text>
        </View>
        <TouchableOpacity style={styles.notificationBtn}>
          <Bell size={24} color="#111827" />
          <View style={styles.badge} />
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        {STATS.map((stat, i) => (
          <View key={i} style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: `${stat.color}15` }]}>
              <stat.icon size={20} color={stat.color} />
            </View>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
            <Text style={styles.statDelta}>{stat.delta}</Text>
          </View>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Объекты на модерации</Text>
        <TouchableOpacity>
          <Text style={styles.linkText}>Все</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.table}>
        {RECENT_LOCATIONS.map((loc) => (
          <View key={loc.id} style={styles.tableRow}>
            <View style={styles.locIcon}>
              <MapPin size={20} color="#6b7280" />
            </View>
            <View style={styles.locInfo}>
              <Text style={styles.locName}>{loc.name}</Text>
              <Text style={styles.locCat}>{loc.category}</Text>
            </View>
            <View style={[styles.statusBadge, loc.status === 'Одобрено' ? styles.statusBlue : styles.statusYellow]}>
              <Text style={[styles.statusText, loc.status === 'Одобрено' ? styles.textBlue : styles.textYellow]}>
                {loc.status}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.actionGrid}>
        <TouchableOpacity style={styles.actionBtn}>
          <Plus size={24} color="#fff" />
          <Text style={styles.actionBtnText}>Добавить объект</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#f3f4f6' }]}>
          <Users size={24} color="#111827" />
          <Text style={[styles.actionBtnText, { color: '#111827' }]}>Пользователи</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 24, paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
  welcome: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  date: { fontSize: 13, color: '#6b7280', marginTop: 4 },
  notificationBtn: { padding: 12, borderRadius: 16, backgroundColor: '#f9fafb' },
  badge: { position: 'absolute', top: 12, right: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: '#ef4444', borderWidth: 2, borderColor: '#fff' },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 32 },
  statCard: { flex: 1, backgroundColor: '#fff', padding: 16, borderRadius: 20, borderWidth: 1, borderColor: '#f3f4f6' },
  statIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  statLabel: { fontSize: 10, color: '#6b7280', marginTop: 4, fontWeight: 'bold', textTransform: 'uppercase' },
  statDelta: { fontSize: 10, color: '#22c55e', marginTop: 4, fontWeight: 'bold' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  linkText: { fontSize: 14, color: '#2563eb', fontWeight: 'bold' },
  table: { backgroundColor: '#f9fafb', borderRadius: 24, padding: 8 },
  tableRow: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', borderRadius: 16, marginBottom: 8 },
  locIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#f9fafb', alignItems: 'center', justifyContent: 'center' },
  locInfo: { flex: 1, marginLeft: 16 },
  locName: { fontSize: 15, fontWeight: 'bold', color: '#111827' },
  locCat: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  statusBlue: { backgroundColor: '#eff6ff' },
  statusYellow: { backgroundColor: '#fff7ed' },
  statusText: { fontSize: 11, fontWeight: 'bold' },
  textBlue: { color: '#2563eb' },
  textYellow: { color: '#f97316' },
  actionGrid: { flexDirection: 'row', gap: 12, marginTop: 32 },
  actionBtn: { flex: 1, backgroundColor: '#111827', borderRadius: 20, padding: 24, alignItems: 'center', gap: 8 },
  actionBtnText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
});
