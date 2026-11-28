import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Share, ActivityIndicator, Alert, Platform } from 'react-native';
import { User, Settings as SettingsIcon, HelpCircle, LogOut, ChevronRight, MapPin, Calendar, CreditCard, Share2 } from 'lucide-react-native';
import { useAuthStore, useAppStore } from '../store/useStore';
import { useBookings } from '../hooks/useBookings';
import { storage } from '../lib/storage';

export function ProfileScreen({ navigation }: any) {
  const { user, logout } = useAuthStore();
  const { favorites, paymentMethods, myTours } = useAppStore();
  const { bookings } = useBookings();
  const totalBookingsAndTours = bookings.length + myTours.length;

  const handleShare = async () => {
    try {
      await Share.share({
        message: 'Приглашаю тебя в приложение для планирования туров по Беларуси! Скачай: https://yourapp.com/download',
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      storage.removeItem('token').catch(() => {});
      logout();
    } else {
      Alert.alert(
        'Выйти?',
        'Вы уверены, что хотите выйти из аккаунта?',
        [
          { text: 'Отмена', style: 'cancel' },
          { 
            text: 'Да', 
            style: 'destructive',
            onPress: async () => {
              try {
                // Simulated API request
                // await axios.post('/api/user/logout');
                await storage.removeItem('token');
              } catch (e) {
                // ignore
              }
              // Очистка Redux/Zustand store
              logout();
            }
          }
        ]
      );
    }
  };

  // Display role translated
  let userRoleText = 'Турист';
  if (user?.role === 'admin') userRoleText = 'Администратор';
  else if (user?.role === 'guide') userRoleText = 'Гид';

  const menuItems = [
    { 
      id: 'trips', 
      icon: Calendar, 
      label: 'Мои поездки', 
      count: totalBookingsAndTours.toString(),
      action: () => navigation.navigate('Tours')
    },
    { 
      id: 'loc', 
      icon: MapPin, 
      label: 'Сохраненные места', 
      count: favorites.length.toString(), // TODO: заменить на реальный запрос (GET /api/user/saved-places) если нужно
      action: () => navigation.navigate('Favorites')
    },
    { 
      id: 'pay', 
      icon: CreditCard, 
      label: 'Способы оплаты', 
      count: paymentMethods.length.toString(),
      action: () => navigation.navigate('PaymentMethods')
    },
    { 
      id: 'share', 
      icon: Share2, 
      label: 'Пригласить друзей', 
      count: null, 
      action: handleShare 
    },
    { 
      id: 'help', 
      icon: HelpCircle, 
      label: 'Поддержка и FAQ', 
      count: null,
      action: () => navigation.navigate('Support')
    },
    { 
      id: 'settings', 
      icon: SettingsIcon, 
      label: 'Настройки', 
      count: null,
      action: () => navigation.navigate('Settings')
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.avatarWrapper}>
          <View style={styles.avatar}>
            <Image 
              source={{ uri: `https://ui-avatars.com/api/?name=${user?.name || 'User'}&background=eff6ff&color=2563eb` }} 
              style={styles.avatarImage} 
            />
          </View>
          <View style={styles.statusDot} />
        </View>
        <Text style={styles.userName}>{user?.name || 'Пользователь'}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.userRoleText}>{userRoleText}</Text>
        </View>
      </View>

      <View style={styles.menuContainer}>
        {menuItems.map((item) => (
          <TouchableOpacity key={item.id} style={styles.menuItem} onPress={item.action}>
            <View style={styles.menuItemLeft}>
              <View style={styles.menuIconBg}>
                <item.icon size={20} color="#6b7280" />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
            </View>
            <View style={styles.menuItemRight}>
              {item.count && (
                <View style={styles.badge}>
                  {item.count === '...' ? (
                    <ActivityIndicator size="small" color="#2563eb" />
                  ) : (
                    <Text style={styles.badgeText}>{item.count}</Text>
                  )}
                </View>
              )}
              <ChevronRight size={16} color="#d1d5db" />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
        <LogOut size={20} color="#ef4444" />
        <Text style={styles.logoutText}>Выйти из аккаунта</Text>
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.versionText}>TravelBY v1.0.0 (Expo SDK 50)</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  content: { paddingBottom: 100 },
  header: { alignItems: 'center', marginTop: 40, marginBottom: 32 },
  avatarWrapper: { position: 'relative', marginBottom: 16 },
  avatar: { 
    width: 100, height: 100, borderRadius: 50, backgroundColor: '#eff6ff', 
    alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: '#fff',
    elevation: 8, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10
  },
  avatarImage: { width: '100%', height: '100%', borderRadius: 50 },
  statusDot: { 
    position: 'absolute', bottom: 4, right: 4, width: 22, height: 22, 
    borderRadius: 11, backgroundColor: '#22c55e', borderWidth: 4, borderColor: '#fff' 
  },
  userName: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  roleBadge: { backgroundColor: '#eff6ff', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10, marginTop: 8 },
  userRoleText: { fontSize: 11, fontWeight: 'bold', color: '#2563eb', textTransform: 'uppercase', letterSpacing: 1 },
  menuContainer: { paddingHorizontal: 16 },
  menuItem: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', 
    padding: 16, backgroundColor: '#fff', marginBottom: 8, borderRadius: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2
  },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  menuIconBg: { backgroundColor: '#f9fafb', padding: 10, borderRadius: 12 },
  menuLabel: { fontSize: 16, fontWeight: '600', color: '#374151' },
  menuItemRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { backgroundColor: '#eff6ff', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, minWidth: 32, alignItems: 'center' },
  badgeText: { fontSize: 12, fontWeight: 'bold', color: '#2563eb' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', padding: 32, justifyContent: 'center', gap: 10 },
  logoutText: { color: '#ef4444', fontSize: 16, fontWeight: 'bold' },
  footer: { marginTop: 10, alignItems: 'center', paddingBottom: 24 },
  versionText: { fontSize: 10, color: '#d1d5db', fontWeight: 'bold', letterSpacing: 2, textTransform: 'uppercase' },
});
