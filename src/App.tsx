import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Platform } from 'react-native';
import { Home, Compass, Map as MapIcon, User, MessageCircle, Sparkles } from 'lucide-react-native';
import { HomeScreen } from './screens/HomeScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { TourFormScreen } from './screens/TourFormScreen';
import { SmartSearchScreen } from './screens/SmartSearchScreen';
import { TourResultScreen } from './screens/TourResultScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { AuthScreen } from './screens/AuthScreen';
import { openGoogleMaps } from './lib/googleMaps';
import { BookingScreen } from './screens/BookingScreen';
import { AdminNavigator } from './navigation/AdminNavigator';
import { GuideNavigator } from './navigation/GuideNavigator';
import { MyToursScreen } from './screens/MyToursScreen';
import { FavoritesScreen } from './screens/FavoritesScreen';
import { PopularLocationsScreen } from './screens/PopularLocationsScreen';
import { LocationDetailScreen } from './screens/LocationDetailScreen';
import { BookingDetailScreen } from './screens/BookingDetailScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { PaymentMethodsScreen } from './screens/PaymentMethodsScreen';
import { SupportScreen } from './screens/SupportScreen';
import { ChatListScreen } from './screens/ChatListScreen';
import { ChatScreen } from './screens/ChatScreen';
import { SmartSearchResultsScreen } from './screens/SmartSearchResultsScreen';
import { GuideAssistant } from './components/GuideAssistant';
import { useAuthStore, useAppStore } from './store/useStore';
import { storage } from './lib/storage';
import { useDeepLinkCommand } from './hooks/useDeepLinkCommand';

// A simple state-based router for React Native Web in Vite
export const NavigationContext = React.createContext<any>(null);

function TabBar({ currentTab, setTab, darkTheme }: any) {
  const tabs = [
    { name: 'Главная', icon: Home, id: 'Home' },
    { name: 'Поиск', icon: Compass, id: 'Wizard' },
    { name: 'Поездки', icon: MapIcon, id: 'Tours' },
    { name: 'Чаты', icon: MessageCircle, id: 'ChatList' },
    { name: 'Профиль', icon: User, id: 'Profile' },
  ];

  return (
    <View style={[styles.tabBar, darkTheme && styles.darkTabBar]}>
      {tabs.map(tab => {
        const Icon = tab.icon;
        const isActive = currentTab === tab.id;
        return (
          <TouchableOpacity key={tab.id} style={styles.tabItem} onPress={() => setTab(tab.id)}>
            <Icon size={24} color={isActive ? (darkTheme ? '#60a5fa' : '#2563eb') : (darkTheme ? '#6b7280' : '#9ca3af')} />
            <Text style={[styles.tabText, { color: isActive ? (darkTheme ? '#60a5fa' : '#2563eb') : (darkTheme ? '#6b7280' : '#9ca3af') }]}>{tab.name}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function App() {
  const { user, setUser } = useAuthStore();
  const { darkTheme } = useAppStore();
  const [currentScreen, setCurrentScreen] = useState('Welcome');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [screenParams, setScreenParams] = useState<any>({});
  const [navigationHistory, setNavigationHistory] = useState<any[]>([{ name: 'Home', params: {} }]);

  // Команды из Google Ассистента / Siri / ссылок. Слушаем на самом верхнем
  // уровне, чтобы поймать ссылку даже при холодном старте — до входа в аккаунт.
  useDeepLinkCommand();

  useEffect(() => {
    if (Platform.OS === 'web') {
      storage.getItem('theme').then((t) => {
        if (t === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      });
    }
  }, []);

  const navigation = {
    navigate: (screenName: string, params?: any) => {
      if (screenName === 'Map') { openGoogleMaps(params || {}); return; }
      // Map React Navigation screen names to our simple string states
      let targetName = screenName;
      if (screenName === 'Главная') targetName = 'Home';
      if (screenName === 'MainTabs') targetName = 'Home';
      if (screenName === 'TourWizard') targetName = 'Wizard';
      if (screenName === 'Мои туры') targetName = 'Tours';
      if (screenName === 'Профиль') targetName = 'Profile';

      setScreenParams(params || {});
      setCurrentScreen(targetName);
      setNavigationHistory([...navigationHistory, { name: targetName, params: params || {} }]);
    },
    goBack: () => {
      if (navigationHistory.length > 1) {
        const newHistory = [...navigationHistory];
        newHistory.pop();
        const prevState = newHistory[newHistory.length - 1];
        setNavigationHistory(newHistory);
        if (typeof prevState === 'string') {
          setCurrentScreen(prevState);
          setScreenParams({});
        } else {
          setCurrentScreen(prevState.name);
          setScreenParams(prevState.params);
        }
      } else {
        setCurrentScreen('Home');
        setScreenParams({});
      }
    }
  };

  let currentView = currentScreen;
  if (!user) {
    if (currentView === 'Welcome') {
      return (
        <WelcomeScreen 
          onLogin={() => {
            setAuthMode('login');
            setCurrentScreen('Auth');
          }} 
          onRegister={() => {
            setAuthMode('register');
            setCurrentScreen('Auth');
          }}
          onGuest={() => {
            // Optional: implement guest access
            setUser({ id: 'guest', email: 'guest@example.com', name: 'Гость', role: 'tourist' }, 'guest');
            setCurrentScreen('Home');
          }}
        />
      );
    }
    return <AuthScreen initialMode={authMode} onBack={() => setCurrentScreen('Welcome')} />;
  }

  // If user is logged in but stuck on Auth/Welcome, push them to Home
  if (currentView === 'Welcome' || currentView === 'Auth') {
    currentView = 'Home';
  }

  let ScreenComponent: any = HomeScreen;
  
  if (user.role === 'admin') {
    ScreenComponent = AdminNavigator;
  } else if (user.role === 'guide') {
    ScreenComponent = GuideNavigator;
  } else {
    // Normal tourist routes
    switch(currentView) {
      case 'Home': ScreenComponent = HomeScreen; break;
      case 'Wizard': ScreenComponent = TourFormScreen; break;
      case 'TourWizard': ScreenComponent = TourFormScreen; break;
      case 'SmartSearch': ScreenComponent = SmartSearchScreen; break;
      case 'SmartSearchResults': ScreenComponent = SmartSearchResultsScreen; break;
      case 'TourResult': ScreenComponent = TourResultScreen; break;

      case 'Booking': ScreenComponent = BookingScreen; break;
      case 'Profile': ScreenComponent = ProfileScreen; break;
      case 'Tours': ScreenComponent = MyToursScreen; break;
      case 'Favorites': ScreenComponent = FavoritesScreen; break;
      case 'PopularLocations': ScreenComponent = PopularLocationsScreen; break;
      case 'LocationDetail': ScreenComponent = LocationDetailScreen; break;
      case 'BookingDetail': ScreenComponent = BookingDetailScreen; break;
      case 'Settings': ScreenComponent = SettingsScreen; break;
      case 'PaymentMethods': ScreenComponent = PaymentMethodsScreen; break;
      case 'Support': ScreenComponent = SupportScreen; break;
      case 'ChatList': ScreenComponent = ChatListScreen; break;
      case 'Chat': ScreenComponent = ChatScreen; break;
      default: ScreenComponent = HomeScreen;
    }
  }

  const showTabs = user.role !== 'admin' && user.role !== 'guide' && ['Home', 'Wizard', 'TourWizard', 'Tours', 'Profile', 'Favorites', 'TourResult', 'LocationDetail', 'Map', 'Booking', 'PopularLocations', 'ChatList'].includes(currentView);

  // Голосовой ассистент "Гид" — доступен туристам на всех их экранах.
  // Если пользователь сейчас смотрит карточку объекта — передаём её как
  // контекст для Кейса 3 (Аудиогид), чтобы отвечать без уточнения "о чём".
  const showAssistant = user.role !== 'admin' && user.role !== 'guide';
  const nearLocation = currentView === 'LocationDetail' ? (screenParams?.location || null) : null;

  return (
    <NavigationContext.Provider value={navigation}>
      {/* @ts-ignore */}
      <View style={{ flex: 1, backgroundColor: darkTheme ? '#111827' : '#fff', height: Platform.OS === 'web' ? '100vh' : '100%', overflow: 'hidden' }}>
        <View style={{ flex: 1, overflow: 'hidden' }}>
          <ScreenComponent navigation={navigation} route={{ params: screenParams }} />
        </View>
        {showAssistant && (
          <GuideAssistant navigation={navigation} currentScreen={currentView} nearLocation={nearLocation} />
        )}
        {showTabs && <TabBar currentTab={currentView} darkTheme={darkTheme} setTab={(id: string) => navigation.navigate(id)} />}
      </View>
    </NavigationContext.Provider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    height: Platform.OS === 'ios' ? 90 : 70,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingBottom: Platform.OS === 'ios' ? 20 : 0,
    zIndex: 9999,
    elevation: 10,
  },
  darkTabBar: {
    backgroundColor: '#1f2937',
    borderTopColor: '#374151',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
  },
  tabText: {
    fontSize: 10,
    marginTop: 4,
    fontWeight: '500',
  }
});
