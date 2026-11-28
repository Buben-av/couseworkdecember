import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, FlatList } from 'react-native';
import { Calendar, Users, MessageCircle, Star, Plus, Settings, CheckCircle, XCircle } from 'lucide-react-native';

const APPLICATIONS = [
  { id: '1', tourist: 'Александр', tour: 'Замки Беларуси', date: '12 мая', status: 'pending' },
  { id: '2', tourist: 'Марина', tour: 'Природа Нарочи', date: '15 мая', status: 'pending' },
];

export const GuideScreen = () => {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.profileRow}>
          <Image 
            source={{ uri: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=200&auto=format&fit=crop' }} 
            style={styles.avatar} 
          />
          <View style={styles.profileInfo}>
            <Text style={styles.name}>Сергей Петров</Text>
            <View style={styles.ratingRow}>
              <Star size={14} color="#eab308" fill="#eab308" />
              <Text style={styles.ratingText}>4.9 (42 отзыва)</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity style={styles.settingsBtn}>
          <Settings size={22} color="#6b7280" />
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>8</Text>
          <Text style={styles.statLabel}>Экскурсий</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>12</Text>
          <Text style={styles.statLabel}>Заявок</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>$450</Text>
          <Text style={styles.statLabel}>Доход (май)</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Входящие заявки</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{APPLICATIONS.length}</Text>
        </View>
      </View>

      {APPLICATIONS.map((app) => (
        <View key={app.id} style={styles.appCard}>
          <View style={styles.appHeader}>
            <View style={styles.touristInfo}>
              <Text style={styles.touristName}>{app.tourist}</Text>
              <Text style={styles.tourName}>{app.tour}</Text>
            </View>
            <Text style={styles.appDate}>{app.date}</Text>
          </View>
          <View style={styles.appActions}>
            <TouchableOpacity style={[styles.actionBtn, styles.declineBtn]}>
              <XCircle size={18} color="#ef4444" />
              <Text style={styles.declineText}>Отклонить</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, styles.approveBtn]}>
              <CheckCircle size={18} color="#fff" />
              <Text style={styles.approveText}>Принять</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Ваши экскурсии</Text>
        <TouchableOpacity style={styles.addBtn}>
          <Plus size={18} color="#2563eb" />
          <Text style={styles.addBtnText}>Добавить</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tourCard}>
        <Image 
          source={{ uri: 'https://images.unsplash.com/photo-1596700540448-4e89bd48c8af?q=80&w=400&auto=format&fit=crop' }} 
          style={styles.tourImg} 
        />
        <View style={styles.tourContent}>
          <Text style={styles.tourTitle}>Тайны Несвижского замка</Text>
          <Text style={styles.tourPrice}>$45 • 4 часа</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.chatFab}>
        <MessageCircle size={28} color="#fff" />
        <View style={styles.chatBadge} />
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 24, paddingBottom: 120 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatar: { width: 60, height: 60, borderRadius: 30 },
  profileInfo: { gap: 4 },
  name: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 13, color: '#6b7280' },
  settingsBtn: { padding: 10, borderRadius: 12, backgroundColor: '#f9fafb' },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 40 },
  statBox: { flex: 1, backgroundColor: '#f9fafb', padding: 16, borderRadius: 20, alignItems: 'center' },
  statVal: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  statLabel: { fontSize: 10, color: '#6b7280', marginTop: 4, textTransform: 'uppercase', fontWeight: 'bold' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, marginTop: 10 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  badge: { backgroundColor: '#ef4444', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  appCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#f3f4f6', marginBottom: 16 },
  appHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  touristName: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
  touristInfo: { flex: 1 },
  tourName: { fontSize: 13, color: '#6b7280', marginTop: 4 },
  appDate: { fontSize: 14, fontWeight: 'bold', color: '#2563eb' },
  appActions: { flexDirection: 'row', gap: 12 },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 16 },
  declineBtn: { backgroundColor: '#fef2f2', borderWidth: 1, borderColor: '#fee2e2' },
  approveBtn: { backgroundColor: '#2563eb' },
  declineText: { color: '#ef4444', fontWeight: 'bold', fontSize: 14 },
  approveText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#eff6ff', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 },
  addBtnText: { color: '#2563eb', fontSize: 14, fontWeight: 'bold' },
  tourCard: { borderRadius: 24, overflow: 'hidden', backgroundColor: '#fff', borderWidth: 1, borderColor: '#f3f4f6' },
  tourImg: { width: '100%', height: 160 },
  tourContent: { padding: 16 },
  tourTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
  tourPrice: { fontSize: 14, color: '#6b7280', marginTop: 6 },
  chatFab: { position: 'absolute', bottom: 30, right: 30, backgroundColor: '#111827', width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', elevation: 10, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 15 },
  chatBadge: { position: 'absolute', top: 16, right: 16, width: 12, height: 12, borderRadius: 6, backgroundColor: '#2563eb', borderWidth: 2, borderColor: '#111827' },
});
