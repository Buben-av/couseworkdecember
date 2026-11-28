import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Platform } from 'react-native';
import { MapPin, Users, Compass, BarChart3, User } from 'lucide-react-native';

import { LocationsScreen } from '../screens/admin/LocationsScreen';
import { CreateEditLocationScreen } from '../screens/admin/CreateEditLocationScreen';
import { UsersScreen } from '../screens/admin/UsersScreen';
import { AnalyticsScreen } from '../screens/admin/AnalyticsScreen';
import { AdminProfileScreen } from '../screens/admin/AdminProfileScreen';
import { useAppStore } from '../store/useStore';

export const AdminNavigationContext = React.createContext<any>(null);

function AdminTabBar({ currentTab, setTab, darkTheme }: any) {
  const tabs = [
    { name: 'Локации', icon: MapPin, id: 'Locations' },
    { name: 'Юзеры', icon: Users, id: 'Users' },
    { name: 'Аналитика', icon: BarChart3, id: 'Analytics' },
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

export const AdminNavigator = ({ navigation: rootNavigation }: any) => {
  const [currentScreen, setCurrentScreen] = useState('Locations');
  const [screenParams, setScreenParams] = useState<any>({});
  const [history, setHistory] = useState<any[]>([{ name: 'Locations', params: {} }]);
  const { darkTheme } = useAppStore();

  const adminNavigation = {
    ...rootNavigation,
    navigate: (screenName: string, params?: any) => {
      setScreenParams(params || {});
      setCurrentScreen(screenName);
      setHistory([...history, { name: screenName, params: params || {} }]);
    },
    goBack: () => {
      if (history.length > 1) {
        const newHistory = [...history];
        newHistory.pop();
        const prevState = newHistory[newHistory.length - 1];
        setHistory(newHistory);
        setCurrentScreen(prevState.name);
        setScreenParams(prevState.params);
      }
    }
  };

  let ScreenComponent: any = LocationsScreen;
  switch (currentScreen) {
    case 'Locations': ScreenComponent = LocationsScreen; break;
    case 'CreateEditLocation': ScreenComponent = CreateEditLocationScreen; break;
    case 'Users': ScreenComponent = UsersScreen; break;
    case 'Analytics': ScreenComponent = AnalyticsScreen; break;
    case 'Profile': ScreenComponent = AdminProfileScreen; break;
  }

  const showTabs = ['Locations', 'Users', 'Analytics', 'Profile'].includes(currentScreen);

  return (
    <AdminNavigationContext.Provider value={adminNavigation}>
      <View style={{ flex: 1, backgroundColor: darkTheme ? '#111827' : '#fff' }}>
        <View style={{ flex: 1, overflow: 'hidden' }}>
          <ScreenComponent navigation={adminNavigation} route={{ params: screenParams }} />
        </View>
        {showTabs && (
          <AdminTabBar 
            currentTab={currentScreen} 
            darkTheme={darkTheme}
            setTab={(id: string) => {
              setHistory([{ name: id, params: {} }]);
              setCurrentScreen(id);
              setScreenParams({});
            }} 
          />
        )}
      </View>
    </AdminNavigationContext.Provider>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    height: Platform.OS === 'ios' ? 90 : 70,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingBottom: Platform.OS === 'ios' ? 20 : 0,
    zIndex: 9999,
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
