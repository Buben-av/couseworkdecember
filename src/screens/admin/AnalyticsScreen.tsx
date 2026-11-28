import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Platform, Dimensions, RefreshControl } from 'react-native';
import { Users, UserCheck, MapPin, DollarSign, TrendingUp } from 'lucide-react-native';
import { adminApi } from '../../services/api/adminApi';
import { useAppStore } from '../../store/useStore';

const { width } = Dimensions.get('window');

export const AnalyticsScreen = () => {
  const [stats, setStats] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const { darkTheme } = useAppStore();

  const loadStats = async () => {
    const data = await adminApi.getStats();
    setStats(data);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (!stats) return <View style={[styles.loadingContainer, darkTheme && styles.darkContainer]}><Text style={styles.loadingText}>Загрузка аналитики...</Text></View>;

  return (
    <ScrollView 
      style={[styles.container, darkTheme && styles.darkContainer]} 
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2563eb']} tintColor={darkTheme ? '#9ca3af' : undefined} />}
    >
      <View style={[styles.header, darkTheme && styles.darkHeader]}>
        <Text style={[styles.headerTitle, darkTheme && styles.darkText]}>Аналитика</Text>
        <Text style={styles.headerSubtitle}>Обзор данных платформы</Text>
      </View>

      <View style={styles.grid}>
        <View style={[styles.statCard, darkTheme && styles.darkCard]}>
          <View style={[styles.iconContainer, { backgroundColor: darkTheme ? '#1e3a8a' : '#dbeafe' }]}>
            <Users size={20} color="#3b82f6" />
          </View>
          <Text style={[styles.statVal, darkTheme && styles.darkText]}>{stats.totalUsers}</Text>
          <Text style={styles.statLabel}>Всего пользователей</Text>
        </View>

        <View style={[styles.statCard, darkTheme && styles.darkCard]}>
          <View style={[styles.iconContainer, { backgroundColor: darkTheme ? '#7f1d1d' : '#fee2e2' }]}>
            <UserCheck size={20} color="#ef4444" />
          </View>
          <Text style={[styles.statVal, darkTheme && styles.darkText]}>{stats.blockedUsers}</Text>
          <Text style={styles.statLabel}>Заблокированных</Text>
        </View>

        <View style={[styles.statCard, darkTheme && styles.darkCard]}>
          <View style={[styles.iconContainer, { backgroundColor: darkTheme ? '#78350f' : '#fef3c7' }]}>
            <MapPin size={20} color="#f59e0b" />
          </View>
          <Text style={[styles.statVal, darkTheme && styles.darkText]}>{stats.totalLocations}</Text>
          <Text style={styles.statLabel}>Всего локаций</Text>
        </View>

        <View style={[styles.statCard, darkTheme && styles.darkCard]}>
          <View style={[styles.iconContainer, { backgroundColor: darkTheme ? '#7f1d1d' : '#fee2e2' }]}>
            <DollarSign size={20} color="#ef4444" />
          </View>
          <Text style={[styles.statVal, darkTheme && styles.darkText]}>{stats.income} BYN</Text>
          <Text style={styles.statLabel}>Общий оборот</Text>
        </View>
      </View>

      <View style={[styles.section, darkTheme && styles.darkCard]}>
        <View style={styles.sectionHeader}>
          <TrendingUp size={20} color={darkTheme ? "#9ca3af" : "#4b5563"} />
          <Text style={[styles.sectionTitle, darkTheme && styles.darkText]}>Популярные локации</Text>
        </View>
        <View style={[styles.rankingContainer, darkTheme && styles.darkRankingContainer]}>
          {stats.popularLocations.length > 0 ? stats.popularLocations.map((loc: any, idx: number) => (
            <View key={loc.id} style={[styles.rankRow, darkTheme && styles.darkRankRow, idx === stats.popularLocations.length - 1 && { borderBottomWidth: 0 }]}>
              <View style={[styles.rankBadge, darkTheme && { backgroundColor: '#374151' }, idx === 0 && { backgroundColor: darkTheme ? '#78350f' : '#fef3c7' }, idx === 1 && { backgroundColor: darkTheme ? '#374151' : '#f3f4f6' }, idx === 2 && { backgroundColor: darkTheme ? '#7c2d12' : '#ffedd5' }]}>
                <Text style={[styles.rankNum, darkTheme && { color: '#d1d5db' }, idx === 0 && { color: darkTheme ? '#fcd34d' : '#d97706' }, idx === 1 && { color: darkTheme ? '#d1d5db' : '#4b5563' }, idx === 2 && { color: darkTheme ? '#fdba74' : '#c2410c' }]}>{idx + 1}</Text>
              </View>
              <Text style={[styles.rankName, darkTheme && styles.darkText]} numberOfLines={1}>{loc.name}</Text>
              <Text style={[styles.rankVisits, darkTheme && styles.darkText]}>{loc.visits} чел.</Text>
            </View>
          )) : <Text style={styles.emptyText}>Нет данных по локациям</Text>}
        </View>
      </View>

      <View style={[styles.section, darkTheme && styles.darkCard]}>
        <Text style={[styles.sectionTitle, darkTheme && styles.darkText]}>Активность по дням (Мок)</Text>
        <View style={styles.chartMock}>
          {stats.bookingChart.datasets[0].data.map((val: number, i: number) => (
            <View key={i} style={styles.barCol}>
              <View style={[styles.barBackground, darkTheme && styles.darkBarBackground]}>
                <View style={[styles.bar, { height: `${val}%`, backgroundColor: val > 70 ? '#3b82f6' : (val > 40 ? '#60a5fa' : '#93c5fd') }]} />
              </View>
              <Text style={styles.barLabel}>{stats.bookingChart.labels[i]}</Text>
            </View>
          ))}
        </View>
      </View>

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f3f4f6' },
  loadingText: { color: '#6b7280', fontSize: 16, fontWeight: '500' },
  header: { padding: 20, paddingTop: Platform.OS === 'ios' ? 60 : 30, backgroundColor: '#f3f4f6' },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#111827', marginBottom: 4 },
  headerSubtitle: { fontSize: 15, color: '#6b7280', fontWeight: '500' },
  content: { paddingBottom: 60 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 12, marginBottom: 8 },
  statCard: { width: (width - 44) / 2, backgroundColor: '#fff', padding: 18, borderRadius: 20, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 10, shadowOffset: {width: 0, height: 4}, elevation: 3 },
  iconContainer: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  statVal: { fontSize: 24, fontWeight: '800', color: '#111827', marginBottom: 4 },
  statLabel: { fontSize: 13, color: '#6b7280', fontWeight: '500' },
  section: { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 16, padding: 20, borderRadius: 24, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 10, shadowOffset: {width: 0, height: 5}, elevation: 2 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#111827' },
  rankingContainer: { backgroundColor: '#f9fafb', borderRadius: 16, overflow: 'hidden' },
  rankRow: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  rankBadge: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: '#eff6ff', marginRight: 12 },
  rankNum: { fontSize: 15, fontWeight: '800', color: '#2563eb' },
  rankName: { flex: 1, fontSize: 15, fontWeight: '600', color: '#374151', marginRight: 12 },
  rankVisits: { fontSize: 14, fontWeight: '700', color: '#111827' },
  emptyText: { padding: 16, textAlign: 'center', color: '#9ca3af', fontStyle: 'italic' },
  chartMock: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 180, paddingTop: 24 },
  barCol: { alignItems: 'center', width: '12%', height: '100%', justifyContent: 'flex-end' },
  barBackground: { width: 8, height: '80%', backgroundColor: '#f3f4f6', borderRadius: 4, justifyContent: 'flex-end', overflow: 'hidden' },
  bar: { width: '100%', borderRadius: 4 },
  barLabel: { fontSize: 12, color: '#6b7280', marginTop: 12, fontWeight: '600' },
  darkContainer: { backgroundColor: '#111827' },
  darkHeader: { backgroundColor: '#111827' },
  darkCard: { backgroundColor: '#1f2937' },
  darkText: { color: '#f9fafb' },
  darkRankingContainer: { backgroundColor: '#111827' },
  darkRankRow: { borderBottomColor: '#374151' },
  darkBarBackground: { backgroundColor: '#374151' }
});
