import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, ScrollView, Switch, Modal } from 'react-native';
import { LogOut, Shield, User, Bell, Lock, Moon, Info, ChevronRight, CheckCircle2 } from 'lucide-react-native';
import { useAuthStore, useAppStore } from '../../store/useStore';

export const AdminProfileScreen = () => {
  const { user, logout } = useAuthStore();
  const { darkTheme: darkEnabled, toggleDarkTheme: setDarkEnabled } = useAppStore();
  const [pushEnabled, setPushEnabled] = useState(true);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ title: '', message: '', onConfirm: null as any });

  const handleAction = (title: string) => {
    if (title === 'О приложении') {
      setAlertConfig({
        title: 'О приложении',
        message: 'Tourist.by Admin Panel\nВерсия: 1.0.0\nПлатформа для управления контентом и пользователями сервиса Tourist.by.',
        onConfirm: null
      });
    } else {
      setAlertConfig({
        title,
        message: `Функция "${title}" будет добавлена в следующих обновлениях.`,
        onConfirm: null
      });
    }
    setAlertVisible(true);
  };

  const handleTogglePush = (val: boolean) => {
    setPushEnabled(val);
    setAlertConfig({
      title: 'Уведомления',
      message: val ? 'Push-уведомления успешно включены.' : 'Push-уведомления отключены.',
      onConfirm: null
    });
    setAlertVisible(true);
  };

  const handleLogout = () => {
    setAlertConfig({
      title: 'Выход из аккаунта',
      message: 'Вы уверены, что хотите выйти из панели администратора?',
      onConfirm: logout
    });
    setAlertVisible(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: darkEnabled ? '#111827' : '#f3f4f6' }}>
      <ScrollView style={[styles.container, darkEnabled && styles.darkContainer]} contentContainerStyle={styles.content}>
      <View style={[styles.header, darkEnabled && styles.darkHeader]}>
        <Text style={[styles.headerTitle, darkEnabled && styles.darkText]}>Профиль</Text>
      </View>

      <View style={styles.profileSection}>
        <View style={[styles.profileCard, darkEnabled && styles.darkCard]}>
          <View style={styles.avatarContainer}>
             <View style={styles.avatarPlaceholder}>
               <Shield size={44} color="#2563eb" strokeWidth={1.5} />
             </View>
             <View style={styles.verifiedBadge}>
               <CheckCircle2 size={24} color="#10b981" fill="#fff" />
             </View>
          </View>
          <Text style={[styles.name, darkEnabled && styles.darkText]}>{user?.name || 'Админ'}</Text>
          <Text style={[styles.email, darkEnabled && styles.darkTextMuted]}>{user?.email || 'admin@tourist.by'}</Text>
          <View style={styles.roleBadgeContainer}>
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>Полный доступ</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.menuSection}>
        <Text style={styles.sectionHeader}>Настройки</Text>
        
        <View style={[styles.menuCard, darkEnabled && styles.darkCard]}>
          <TouchableOpacity style={styles.menuItem} onPress={() => handleAction('Редактировать профиль')}>
            <View style={[styles.menuIconContainer, darkEnabled && styles.darkIconBg]}>
              <User size={20} color={darkEnabled ? '#9ca3af' : "#4b5563"} />
            </View>
            <Text style={[styles.menuItemText, darkEnabled && styles.darkText]}>Редактировать профиль</Text>
            <ChevronRight size={20} color="#9ca3af" />
          </TouchableOpacity>

          <View style={[styles.divider, darkEnabled && styles.darkDivider]} />

          <View style={styles.menuItem}>
            <View style={[styles.menuIconContainer, darkEnabled && styles.darkIconBg]}>
              <Bell size={20} color={darkEnabled ? '#9ca3af' : "#4b5563"} />
            </View>
            <Text style={[styles.menuItemText, darkEnabled && styles.darkText]}>Уведомления</Text>
            <Switch 
              value={pushEnabled} 
              onValueChange={handleTogglePush}
              trackColor={{ false: darkEnabled ? '#374151' : '#d1d5db', true: '#93c5fd' }}
              thumbColor={pushEnabled ? '#2563eb' : (darkEnabled ? '#9ca3af' : '#f3f4f6')}
            />
          </View>
        </View>

        <Text style={[styles.sectionHeader, darkEnabled && styles.darkTextMuted]}>Приложение</Text>
        
        <View style={[styles.menuCard, darkEnabled && styles.darkCard]}>
          <View style={styles.menuItem}>
            <View style={[styles.menuIconContainer, darkEnabled && styles.darkIconBg]}>
              <Moon size={20} color={darkEnabled ? '#9ca3af' : "#4b5563"} />
            </View>
            <Text style={[styles.menuItemText, darkEnabled && styles.darkText]}>Темная тема</Text>
            <Switch 
              value={darkEnabled} 
              onValueChange={setDarkEnabled}
              trackColor={{ false: darkEnabled ? '#374151' : '#d1d5db', true: '#93c5fd' }}
              thumbColor={darkEnabled ? '#2563eb' : '#f3f4f6'}
            />
          </View>

          <View style={[styles.divider, darkEnabled && styles.darkDivider]} />

          <TouchableOpacity style={styles.menuItem} onPress={() => handleAction('О приложении')}>
            <View style={[styles.menuIconContainer, darkEnabled && styles.darkIconBg]}>
              <Info size={20} color={darkEnabled ? '#9ca3af' : "#4b5563"} />
            </View>
            <Text style={[styles.menuItemText, darkEnabled && styles.darkText]}>О приложении</Text>
            <ChevronRight size={20} color="#9ca3af" />
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity style={[styles.logoutBtn, darkEnabled && styles.darkLogoutBtn]} onPress={handleLogout}>
        <LogOut size={20} color="#ef4444" />
        <Text style={styles.logoutText}>Выйти из панели управления</Text>
      </TouchableOpacity>
      
      <Text style={[styles.versionText, darkEnabled && styles.darkTextMuted]}>Версия 1.0.0 (Admin Build)</Text>
    </ScrollView>

    <Modal visible={alertVisible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, darkEnabled && styles.darkModalContent]}>
          <Text style={[styles.modalTitle, darkEnabled && styles.darkText]}>{alertConfig.title}</Text>
          <Text style={[styles.modalMessage, darkEnabled && styles.darkTextMuted]}>{alertConfig.message}</Text>
          <View style={styles.modalActions}>
            <TouchableOpacity 
              style={[styles.modalBtn, alertConfig.onConfirm ? (darkEnabled ? styles.darkModalBtnCancel : styles.modalBtnCancel) : styles.modalBtnOk]} 
              onPress={() => setAlertVisible(false)}
            >
              <Text style={[styles.modalBtnText, alertConfig.onConfirm && styles.modalBtnTextCancel, alertConfig.onConfirm && darkEnabled && styles.darkText]}>
                {alertConfig.onConfirm ? 'Отмена' : 'ОК'}
              </Text>
            </TouchableOpacity>
            {alertConfig.onConfirm && (
              <TouchableOpacity 
                style={[styles.modalBtn, styles.modalBtnDanger]} 
                onPress={() => {
                  setAlertVisible(false);
                  alertConfig.onConfirm();
                }}
              >
                <Text style={styles.modalBtnTextDanger}>Выйти</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  header: { padding: 20, paddingTop: Platform.OS === 'ios' ? 50 : 20, backgroundColor: '#f3f4f6' },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#111827' },
  content: { paddingBottom: 40 },
  profileSection: { paddingHorizontal: 20, marginBottom: 24 },
  profileCard: { backgroundColor: '#fff', padding: 24, borderRadius: 24, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 15, shadowOffset: {width: 0, height: 10}, elevation: 5 },
  avatarContainer: { position: 'relative', marginBottom: 16 },
  avatarPlaceholder: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#eff6ff', alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: '#fff', shadowColor: '#2563eb', shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: {width: 0, height: 5}, elevation: 5 },
  verifiedBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#fff', borderRadius: 12, padding: 2 },
  name: { fontSize: 24, fontWeight: '800', color: '#111827', marginBottom: 4 },
  email: { fontSize: 16, color: '#6b7280', marginBottom: 16 },
  roleBadgeContainer: { flexDirection: 'row' },
  roleBadge: { backgroundColor: '#dbeafe', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 100 },
  roleBadgeText: { color: '#1d4ed8', fontWeight: '700', fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5 },
  menuSection: { paddingHorizontal: 20, marginBottom: 32 },
  sectionHeader: { fontSize: 15, fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12, marginLeft: 12 },
  menuCard: { backgroundColor: '#fff', borderRadius: 20, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 10, shadowOffset: {width: 0, height: 5}, elevation: 2, marginBottom: 24, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  menuIconContainer: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  menuItemText: { flex: 1, fontSize: 16, fontWeight: '600', color: '#374151' },
  divider: { height: 1, backgroundColor: '#f3f4f6', marginLeft: 72 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 18, backgroundColor: '#fee2e2', borderRadius: 20, gap: 10, marginHorizontal: 20, marginBottom: 24, shadowColor: '#ef4444', shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: {width: 0, height: 5}, elevation: 3 },
  logoutText: { color: '#ef4444', fontSize: 16, fontWeight: '700' },
  versionText: { textAlign: 'center', color: '#9ca3af', fontSize: 13, fontWeight: '500', marginBottom: 20 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 24, padding: 24, width: '100%', maxWidth: 400, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 20, elevation: 10 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827', marginBottom: 12, textAlign: 'center' },
  modalMessage: { fontSize: 15, color: '#4b5563', textAlign: 'center', marginBottom: 24, lineHeight: 22 },
  modalActions: { flexDirection: 'row', width: '100%', gap: 12 },
  modalBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  modalBtnOk: { backgroundColor: '#2563eb' },
  modalBtnCancel: { backgroundColor: '#f3f4f6' },
  modalBtnDanger: { backgroundColor: '#ef4444' },
  modalBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  modalBtnTextCancel: { color: '#4b5563' },
  modalBtnTextDanger: { color: '#fff', fontSize: 16, fontWeight: '700' },
  darkContainer: { backgroundColor: '#111827' },
  darkHeader: { backgroundColor: '#111827' },
  darkCard: { backgroundColor: '#1f2937' },
  darkText: { color: '#f9fafb' },
  darkTextMuted: { color: '#9ca3af' },
  darkDivider: { backgroundColor: '#374151' },
  darkIconBg: { backgroundColor: '#374151' },
  darkLogoutBtn: { backgroundColor: 'rgba(239, 68, 68, 0.1)', shadowOpacity: 0 },
  darkModalContent: { backgroundColor: '#1f2937' },
  darkModalBtnCancel: { backgroundColor: '#374151' }
});
