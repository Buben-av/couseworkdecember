import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Dimensions, ImageBackground } from 'react-native';
import { Compass } from 'lucide-react-native';

const { width } = Dimensions.get('window');

/**
 * WelcomeScreen design based on user's mockup.
 * Includes featured Minsk card, category horizontal scroll, and clear actions.
 */
export const WelcomeScreen = ({ onLogin, onRegister, onGuest }: { onLogin: () => void, onRegister: () => void, onGuest: () => void }) => {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.logoWrapper}>
        <View style={styles.logoContainer}>
          <Compass size={56} color="#fff" />
        </View>
        <Text style={styles.title}>TravelBY</Text>
        <Text style={styles.subtitle}>Путешествуй по Беларуси</Text>
      </View>

      <View style={styles.featuredCard}>
        <Image 
          source={{ uri: 'https://avatars.mds.yandex.net/i?id=660fffe366b8eba2025db9254161975d_l-5259037-images-thumbs&n=13' }} 
          style={styles.featuredImage}
        />
        <View style={styles.featuredOverlay}>
          <Text style={styles.featuredTitle}>Минск</Text>
          <Text style={styles.featuredSubtitle}>Столица с богатой историей</Text>
        </View>
      </View>

      <View style={styles.section}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
          <TouchableOpacity style={styles.categoryCard}>
            <ImageBackground 
              source={{ uri: 'https://avatars.mds.yandex.net/i?id=ff770c7da57a1d000f882bd70053689a_l-4525318-images-thumbs&n=13' }} 
              style={styles.categoryBg}
              imageStyle={styles.categoryImageStyle}
            >
              <View style={[styles.categoryOverlay, { backgroundColor: 'rgba(76, 140, 74, 0.6)' }]}>
                <Text style={styles.categoryText}>Природа</Text>
              </View>
            </ImageBackground>
          </TouchableOpacity>

          <TouchableOpacity style={styles.categoryCard}>
            <ImageBackground 
              source={{ uri: 'https://media.istockphoto.com/id/1440469387/ru/%D1%84%D0%BE%D1%82%D0%BE/%D0%BC%D0%B8%D1%80%D1%81%D0%BA%D0%B8%D0%B9-%D0%B7%D0%B0%D0%BC%D0%BE%D0%BA-%D0%B2-%D0%BC%D0%B8%D0%BD%D1%81%D0%BA%D0%BE%D0%B9-%D0%BE%D0%B1%D0%BB%D0%B0%D1%81%D1%82%D0%B8-%D0%B8%D1%81%D1%82%D0%BE%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%BE%D0%B5-%D0%BD%D0%B0%D1%81%D0%BB%D0%B5%D0%B4%D0%B8%D0%B5-%D0%B1%D0%B5%D0%BB%D0%B0%D1%80%D1%83%D1%81%D0%B8.jpg?s=612x612&w=0&k=20&c=MzJLJUQa65fhZmwSTQNecgolJ_HdNDon3uPgr0F6_mM=' }} 
              style={styles.categoryBg}
              imageStyle={styles.categoryImageStyle}
            >
              <View style={[styles.categoryOverlay, { backgroundColor: 'rgba(192, 132, 87, 0.6)' }]}>
                <Text style={styles.categoryText}>Замки</Text>
              </View>
            </ImageBackground>
          </TouchableOpacity>

          <TouchableOpacity style={styles.categoryCard}>
            <ImageBackground 
              source={{ uri: 'https://avatars.mds.yandex.net/i?id=eead7118404955523599f89f0959a050_l-4567603-images-thumbs&n=13' }} 
              style={styles.categoryBg}
              imageStyle={styles.categoryImageStyle}
            >
              <View style={[styles.categoryOverlay, { backgroundColor: 'rgba(96, 165, 250, 0.6)' }]}>
                <Text style={styles.categoryText}>Музеи</Text>
              </View>
            </ImageBackground>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.loginBtn} onPress={onLogin}>
          <Text style={styles.loginBtnText}>Войти</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.registerBtn} onPress={onRegister}>
          <Text style={styles.registerBtnText}>Зарегистрироваться</Text>
        </TouchableOpacity>

        <View style={styles.guestContainer}>
          <Text style={styles.guestLabel}>или продолжить как гость</Text>
          <TouchableOpacity onPress={onGuest}>
            <Text style={styles.guestLink}>Продолжить</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 24, paddingTop: 40, paddingBottom: 40 },
  logoWrapper: { alignItems: 'center', marginBottom: 32 },
  logoContainer: { 
    width: 110, 
    height: 110, 
    backgroundColor: '#3b82f6', 
    borderRadius: 35, 
    alignItems: 'center', 
    justifyContent: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 12,
    marginBottom: 24
  },
  title: { fontSize: 36, fontWeight: '900', color: '#000', marginBottom: 8, letterSpacing: -1 },
  subtitle: { fontSize: 18, color: '#94a3b8', fontWeight: '500' },
  featuredCard: { 
    width: '100%', 
    height: 240, 
    borderRadius: 32, 
    overflow: 'hidden', 
    marginBottom: 20,
    position: 'relative'
  },
  featuredImage: { width: '100%', height: '100%' },
  featuredOverlay: { 
    position: 'absolute', 
    bottom: 0, 
    left: 0, 
    right: 0, 
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: 'rgba(127, 35, 35, 0.6)', // Warm overlay like in mockup
    justifyContent: 'flex-end',
    height: '100%'
  },
  featuredTitle: { color: '#fff', fontSize: 26, fontWeight: 'bold' },
  featuredSubtitle: { color: '#f8fafc', fontSize: 15, marginTop: 4, fontWeight: '500' },
  section: { marginBottom: 32 },
  categoryScroll: { gap: 12 },
  categoryCard: { 
    width: 140,
    height: 80,
    borderRadius: 20, 
    overflow: 'hidden'
  },
  categoryBg: { width: '100%', height: '100%' },
  categoryImageStyle: { borderRadius: 20 },
  categoryOverlay: { 
    flex: 1, 
    alignItems: 'center', 
    justifyContent: 'center',
    padding: 8
  },
  categoryText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  actions: { gap: 16, marginTop: 'auto' },
  loginBtn: { 
    backgroundColor: '#3b82f6', 
    paddingVertical: 18, 
    borderRadius: 16, 
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4
  },
  loginBtnText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  registerBtn: { 
    backgroundColor: '#fff', 
    paddingVertical: 18, 
    borderRadius: 16, 
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#3b82f6'
  },
  registerBtnText: { color: '#3b82f6', fontSize: 20, fontWeight: 'bold' },
  guestContainer: { alignItems: 'center', marginTop: 8 },
  guestLabel: { color: '#94a3b8', fontSize: 15, marginBottom: 4 },
  guestLink: { color: '#3b82f6', fontSize: 18, fontWeight: 'bold' }
});
