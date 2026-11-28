import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Image, Switch, Modal } from 'react-native';
import { LogOut, Edit2, Star, Target, DollarSign, Globe, Settings, Shield, HelpCircle, Bell, ChevronRight, Award, Info } from 'lucide-react-native';
import { guideApi } from '../../../services/api/guideApi';
import { useAuthStore } from '../../../store/useStore';

export const GuideProfileScreen = ({ navigation }: any) => {
  const { logout } = useAuthStore();
  const [profile, setProfile] = useState<any>(null);
  const [notificationEnabled, setNotificationEnabled] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalContent, setModalContent] = useState({ title: '', message: '' });

  useEffect(() => {
    const focusListener = navigation.addListener?.('focus', () => {
      guideApi.getProfile().then(setProfile);
    });
    guideApi.getProfile().then(setProfile);
    return () => focusListener?.();
  }, [navigation]);

  if (!profile) return <View style={styles.container}><Text style={{padding: 20}}>Загрузка...</Text></View>;

  // @ts-ignore
  const MenuButton = ({ icon: Icon, label, onPress, color = "#4b5563", subtext, showChevron = true, children }: any) => (
    <TouchableOpacity 
      style={styles.menuItem} 
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!!children}
    >
      <View style={styles.menuItemLeft}>
        <View style={[styles.menuIconBox, { backgroundColor: color + '15' }]}>
          <Icon size={22} color={color} />
        </View>
        <View>
          <Text style={styles.menuItemLabel}>{label}</Text>
          {subtext && <Text style={styles.menuItemSubtext}>{subtext}</Text>}
        </View>
      </View>
      {children ? children : showChevron && <ChevronRight size={20} color="#cbd5e1" />}
    </TouchableOpacity>
  );

  const showAlert = (title: string, message: string) => {
    setModalContent({ title, message });
    setModalVisible(true);
  };

  const getExperienceText = (years: number) => {
    if (years === 1) return 'Год опыта';
    if (years >= 2 && years <= 4) return 'Года опыта';
    return 'Лет опыта';
  };

  return (
    <View style={{ flex: 1 }}>
      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <View style={[styles.modalIcon, { backgroundColor: '#eff6ff' }]}>
              <Info size={32} color="#2563eb" />
            </View>
            <Text style={styles.modalTitle}>{modalContent.title}</Text>
            <Text style={styles.modalMessage}>{modalContent.message}</Text>
            <TouchableOpacity 
              style={styles.modalButton} 
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.modalButtonText}>Понятно</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Аккаунт</Text>
      </View>

      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile.name[0]}</Text>
          </View>
          <View style={styles.verifiedBadge}>
            <Shield size={12} color="#fff" fill="#fff" />
          </View>
        </View>
        <Text style={styles.userName}>{profile.name}</Text>
        <Text style={styles.userRole}>Профессиональный гид-эксперт</Text>
        
        <View style={styles.ratingBadge}>
          <Star size={14} color="#f59e0b" fill="#f59e0b" />
          <Text style={styles.ratingVal}>{profile.rating}</Text>
          <Text style={styles.ratingCount}>• {profile.stats.totalTours} проведенных туров</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{profile.stats.totalTours}</Text>
          <Text style={styles.statLabel}>Поездок</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{profile.experience}</Text>
          <Text style={styles.statLabel}>{getExperienceText(profile.experience)}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>ИНФОРМАЦИЯ</Text>
        <View style={styles.menuCard}>
          <MenuButton 
            icon={Globe} 
            label="Языки" 
            subtext={profile.languages} 
            color="#3b82f6" 
            showChevron={false}
            onPress={() => showAlert('Языки', 'Вы владеете: ' + profile.languages)}
          />
          <View style={styles.menuDivider} />
          <MenuButton 
            icon={Award} 
            label="Специализация" 
            subtext={profile.specialization}
            color="#8b5cf6"
            showChevron={false}
            onPress={() => showAlert('Специализация', 'Ваша основная специализация — ' + profile.specialization + '.')}
          />
          <View style={styles.menuDivider} />
          <MenuButton 
            icon={Target} 
            label="Телефон" 
            subtext={profile.phone}
            color="#10b981"
            showChevron={false}
            onPress={() => showAlert('Телефон', 'Ваш номер: ' + profile.phone)}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>НАСТРОЙКИ</Text>
        <View style={styles.menuCard}>
          <MenuButton 
            icon={Bell} 
            label="Уведомления" 
            color="#2563eb"
          >
            <Switch 
              value={notificationEnabled}
              onValueChange={(val) => {
                setNotificationEnabled(val);
                showAlert('Уведомления', `Уведомления ${val ? 'включены' : 'выключены'}.`);
              }}
              trackColor={{ false: '#cbd5e1', true: '#93c5fd' }}
              thumbColor={notificationEnabled ? '#2563eb' : '#f4f3f4'}
            />
          </MenuButton>
          <View style={styles.menuDivider} />
          <MenuButton 
            icon={Settings} 
            label="Параметры профиля" 
            color="#64748b" 
            onPress={() => navigation.navigate('EditGuideProfile')}
          />
          <View style={styles.menuDivider} />
          <MenuButton 
            icon={HelpCircle} 
            label="Поддержка" 
            color="#f59e0b" 
            onPress={() => navigation.navigate('Support')}
          />
        </View>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={logout} activeOpacity={0.8}>
        <LogOut size={20} color="#ef4444" />
        <Text style={styles.logoutButtonText}>Выйти из профиля</Text>
      </TouchableOpacity>
      
      <Text style={styles.version}>Traveller Guide Edition • v2.4.1</Text>
    </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  content: { paddingBottom: 120 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 24, 
    paddingTop: Platform.OS === 'ios' ? 60 : 24,
    marginBottom: 32
  },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#1e293b' },
  editBtn: { 
    width: 44, 
    height: 44, 
    borderRadius: 14, 
    backgroundColor: '#2563eb', 
    alignItems: 'center', 
    justifyContent: 'center',
    shadowColor: '#2563eb',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4
  },
  profileHeader: { alignItems: 'center', marginBottom: 32 },
  avatarContainer: { position: 'relative', marginBottom: 16 },
  avatar: { 
    width: 100, 
    height: 100, 
    borderRadius: 35, 
    backgroundColor: '#fff', 
    alignItems: 'center', 
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 15,
  },
  avatarText: { fontSize: 40, fontWeight: 'bold', color: '#2563eb' },
  verifiedBadge: { 
    position: 'absolute', 
    bottom: -4, 
    right: -4, 
    backgroundColor: '#2563eb', 
    width: 24, 
    height: 24, 
    borderRadius: 12, 
    alignItems: 'center', 
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff'
  },
  userName: { fontSize: 22, fontWeight: 'bold', color: '#1e293b', marginBottom: 4 },
  userRole: { fontSize: 14, color: '#64748b', fontWeight: '500', marginBottom: 12 },
  ratingBadge: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#fff', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  ratingVal: { fontSize: 14, fontWeight: 'bold', color: '#1e293b', marginLeft: 4 },
  ratingCount: { fontSize: 12, color: '#94a3b8', marginLeft: 4 },

  statsRow: { 
    flexDirection: 'row', 
    backgroundColor: '#fff', 
    marginHorizontal: 24, 
    borderRadius: 24, 
    padding: 24, 
    marginBottom: 32,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9'
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800', color: '#1e293b', marginBottom: 4 },
  statLabel: { fontSize: 12, color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
  statDivider: { width: 1, height: '70%', backgroundColor: '#f1f5f9', alignSelf: 'center' },

  section: { paddingHorizontal: 24, marginBottom: 24 },
  sectionLabel: { fontSize: 13, fontWeight: 'bold', color: '#94a3b8', marginBottom: 12, marginLeft: 4, letterSpacing: 1 },
  
  menuCard: { 
    backgroundColor: '#fff', 
    borderRadius: 24, 
    padding: 8,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 15,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f1f5f9'
  },
  menuItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    padding: 14 
  },
  menuDivider: { height: 1, backgroundColor: '#f8fafc', marginHorizontal: 16 },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  menuIconBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  menuItemLabel: { fontSize: 16, fontWeight: '600', color: '#1e293b' },
  menuItemSubtext: { fontSize: 13, color: '#64748b', marginTop: 2 },

  logoutButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginHorizontal: 24, 
    marginTop: 8, 
    padding: 18, 
    backgroundColor: '#fff', 
    borderRadius: 24, 
    gap: 12,
    borderWidth: 1,
    borderColor: '#fee2e2',
    shadowColor: '#ef4444',
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  logoutButtonText: { color: '#ef4444', fontSize: 16, fontWeight: 'bold' },
  version: { textAlign: 'center', color: '#94a3b8', fontSize: 12, marginTop: 32 },
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 20 
  },
  modalContent: { 
    backgroundColor: '#fff', 
    borderRadius: 30, 
    padding: 24, 
    width: '100%', 
    maxWidth: 340, 
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10
  },
  modalIcon: { 
    width: 64, 
    height: 64, 
    borderRadius: 32, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 16 
  },
  modalTitle: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    color: '#111827', 
    marginBottom: 12 
  },
  modalMessage: { 
    fontSize: 15, 
    color: '#4b5563', 
    textAlign: 'center', 
    lineHeight: 22, 
    marginBottom: 24 
  },
  modalButton: { 
    backgroundColor: '#2563eb', 
    paddingVertical: 14, 
    paddingHorizontal: 32, 
    borderRadius: 20, 
    width: '100%', 
    alignItems: 'center' 
  },
  modalButtonText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
});
