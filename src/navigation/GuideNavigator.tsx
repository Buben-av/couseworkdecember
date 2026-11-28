import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Platform } from 'react-native';
import { Map, List, MessageCircle, User } from 'lucide-react-native';

import { ExcursionsScreen } from '../screens/guide/excursions/ExcursionsScreen';
import { CreateEditExcursionScreen } from '../screens/guide/excursions/CreateEditExcursionScreen';
import { BookingsScreen } from '../screens/guide/bookings/BookingsScreen';
import { BookingDetailScreen } from '../screens/guide/bookings/BookingDetailScreen';
import { TouristRouteScreen } from '../screens/guide/TouristRouteScreen';
import { openGoogleMaps } from '../lib/googleMaps';
import { ChatListScreen } from '../screens/guide/chats/ChatListScreen';
import { ChatScreen } from '../screens/guide/chats/ChatScreen';
import { GuideProfileScreen } from '../screens/guide/profile/GuideProfileScreen';
import { EditGuideProfileScreen } from '../screens/guide/profile/EditGuideProfileScreen';
import { GuideSupportScreen } from '../screens/guide/profile/GuideSupportScreen';

export const GuideNavigationContext = React.createContext<any>(null);

function GuideTabBar({ currentTab, setTab }: any) {
  const tabs = [
    { name: 'Заявки', icon: List, id: 'Bookings' },
    { name: 'Чаты', icon: MessageCircle, id: 'Chats' },
    { name: 'Профиль', icon: User, id: 'Profile' },
  ];

  return (
    <View style={styles.tabBar}>
      {tabs.map(tab => {
        const Icon = tab.icon;
        const isActive = currentTab === tab.id;
        return (
          <TouchableOpacity key={tab.id} style={styles.tabItem} onPress={() => setTab(tab.id)}>
            <Icon size={24} color={isActive ? '#2563eb' : '#9ca3af'} />
            <Text style={[styles.tabText, { color: isActive ? '#2563eb' : '#9ca3af' }]}>{tab.name}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export const GuideNavigator = ({ navigation: rootNavigation }: any) => {
  const [currentScreen, setCurrentScreen] = useState('Bookings');
  const [screenParams, setScreenParams] = useState<any>({});
  const [history, setHistory] = useState<any[]>([{ name: 'Bookings', params: {} }]);

  const guideNavigation = {
    ...rootNavigation,
    navigate: (screenName: string, params?: any) => {
      if (screenName === 'Map') { openGoogleMaps(params || {}); return; }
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
      } else {
        // Nothing to pop
      }
    }
  };

  let ScreenComponent: any = BookingsScreen;
  switch (currentScreen) {
    case 'Excursions': ScreenComponent = ExcursionsScreen; break;
    case 'CreateEditExcursion': ScreenComponent = CreateEditExcursionScreen; break;
    case 'Bookings': ScreenComponent = BookingsScreen; break;
    case 'BookingDetail': ScreenComponent = BookingDetailScreen; break;
    case 'TouristRoute': ScreenComponent = TouristRouteScreen; break;

    case 'Chats': ScreenComponent = ChatListScreen; break;
    case 'ChatDetail': ScreenComponent = ChatScreen; break;
    case 'Profile': ScreenComponent = GuideProfileScreen; break;
    case 'EditGuideProfile': ScreenComponent = EditGuideProfileScreen; break;
    case 'Support': ScreenComponent = GuideSupportScreen; break;
  }

  const showTabs = ['Bookings', 'Chats', 'Profile'].includes(currentScreen);

  return (
    <GuideNavigationContext.Provider value={guideNavigation}>
      <View style={{ flex: 1, backgroundColor: '#fff' }}>
        <View style={{ flex: 1, overflow: 'hidden' }}>
          <ScreenComponent navigation={guideNavigation} route={{ params: screenParams }} />
        </View>
        {showTabs && (
          <GuideTabBar 
            currentTab={currentScreen} 
            setTab={(id: string) => {
              setHistory([{ name: id, params: {} }]);
              setCurrentScreen(id);
              setScreenParams({});
            }} 
          />
        )}
      </View>
    </GuideNavigationContext.Provider>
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
