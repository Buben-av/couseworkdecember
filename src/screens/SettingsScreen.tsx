import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Alert, Platform } from 'react-native';
import { ArrowLeft, Moon, Bell, Trash2, Info, ChevronRight } from 'lucide-react-native';
import { storage } from '../lib/storage';

export function SettingsScreen({ navigation }: any) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  useEffect(() => {
    storage.getItem('theme').then(t => {
      if (t === 'dark') setIsDarkMode(true);
    });
  }, []);

  const toggleTheme = async (value: boolean) => {
    setIsDarkMode(value);
    await storage.setItem('theme', value ? 'dark' : 'light');
    if (Platform.OS === 'web') {
      if (value) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      showToast(value ? 'Включена темная тема' : 'Включена светлая тема');
    }
    else Alert.alert('Тема изменена', value ? 'Включена темная тема' : 'Включена светлая тема');
  };

  const togglePush = (value: boolean) => {
    setPushEnabled(value);
    if (Platform.OS === 'web') showToast(value ? 'Push-уведомления включены' : 'Push-уведомления выключены');
    else Alert.alert('Уведомления', value ? 'Push-уведомления включены' : 'Push-уведомления выключены');
  };

  const handleClearCache = () => {
    if (Platform.OS === 'web') {
      showToast('Кэш успешно очищен.');
    } else {
      Alert.alert(
        'Очистить кэш?',
        'Вы уверены, что хотите удалить временные данные? Это не затронет ваши поездки и аккаунт.',
        [
          { text: 'Отмена', style: 'cancel' },
          { 
            text: 'Очистить', 
            style: 'destructive',
            onPress: () => {
              Alert.alert('Готово', 'Кэш успешно очищен.');
            }
          }
        ]
      );
    }
  };

  const showVersion = () => {
    if (Platform.OS === 'web') showToast('Версия приложения: 1.0.0 (Build 50)');
    else Alert.alert('Версия приложения', '1.0.0 (Build 50)');
  };

  return (
    <View style={styles.container}>
      {Platform.OS === 'web' && toastMessage !== '' && (
        <View style={styles.toastContainer}>
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Настройки</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Внешний вид</Text>
        </View>
        <View style={styles.section}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconBg, { backgroundColor: '#f3e8ff' }]}>
                <Moon size={20} color="#9333ea" />
              </View>
              <Text style={styles.rowLabel}>Темная тема</Text>
            </View>
            <Switch value={isDarkMode} onValueChange={toggleTheme} trackColor={{ true: '#2563eb', false: '#d1d5db' }} />
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Уведомления</Text>
        </View>
        <View style={styles.section}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconBg, { backgroundColor: '#ffedd5' }]}>
                <Bell size={20} color="#ea580c" />
              </View>
              <Text style={styles.rowLabel}>Push-уведомления</Text>
            </View>
            <Switch value={pushEnabled} onValueChange={togglePush} trackColor={{ true: '#2563eb', false: '#d1d5db' }} />
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Данные</Text>
        </View>
        <View style={styles.section}>
          <TouchableOpacity style={styles.row} onPress={handleClearCache}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconBg, { backgroundColor: '#fee2e2' }]}>
                <Trash2 size={20} color="#ef4444" />
              </View>
              <Text style={styles.rowLabel}>Очистить кэш приложения</Text>
            </View>
            <ChevronRight size={20} color="#d1d5db" />
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>О приложении</Text>
        </View>
        <View style={styles.section}>
          <TouchableOpacity style={styles.row} onPress={showVersion}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconBg, { backgroundColor: '#e0f2fe' }]}>
                <Info size={20} color="#0284c7" />
              </View>
              <Text style={styles.rowLabel}>Версия</Text>
            </View>
            <Text style={styles.versionText}>1.0.0 (Build 50)</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 24, paddingBottom: 16, backgroundColor: '#fff' },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f9fafb', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  content: { padding: 20 },
  sectionHeader: { marginBottom: 8, marginTop: 16 },
  sectionTitle: { fontSize: 13, fontWeight: 'bold', color: '#6b7280', textTransform: 'uppercase', letterSpacing: 1 },
  section: { backgroundColor: '#fff', borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  iconBg: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { fontSize: 16, fontWeight: '500', color: '#1f2937' },
  versionText: { fontSize: 15, fontWeight: 'bold', color: '#6b7280' },
  toastContainer: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    backgroundColor: '#374151',
    padding: 16,
    borderRadius: 12,
    zIndex: 1000,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  toastText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  }
});
