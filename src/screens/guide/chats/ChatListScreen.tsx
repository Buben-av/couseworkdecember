import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Platform } from 'react-native';
import { guideApi } from '../../../services/api/guideApi';

export const ChatListScreen = ({ navigation }: any) => {
  const [chats, setChats] = useState<any[]>([]);

  useEffect(() => {
    const loadChats = async () => {
      const data = await guideApi.getChats();
      setChats(data as any[]);
    };
    const focusListener = navigation.addListener?.('focus', loadChats);
    loadChats();
    return () => focusListener?.();
  }, [navigation]);

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.chatRow}
      onPress={() => navigation.navigate('ChatDetail', { chatId: item.id, touristName: item.touristName })}
    >
      <Image source={{ uri: item.avatar }} style={styles.avatar} />
      <View style={styles.chatInfo}>
        <View style={styles.chatHeader}>
          <Text style={styles.touristName}>{item.touristName}</Text>
          <Text style={styles.time}>{item.time}</Text>
        </View>
        <Text style={styles.lastMessage} numberOfLines={1}>{item.lastMessage}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Чаты</Text>
      </View>
      <FlatList
        data={chats}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { padding: 24, paddingTop: Platform.OS === 'ios' ? 60 : 24, backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 10, elevation: 2 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#1e293b' },
  list: { padding: 20, paddingBottom: 120 },
  chatRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#fff', 
    padding: 16, 
    borderRadius: 20, 
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 1
  },
  avatar: { width: 60, height: 60, borderRadius: 22 },
  chatInfo: { flex: 1, marginLeft: 16 },
  chatHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  touristName: { fontSize: 16, fontWeight: 'bold', color: '#1e293b' },
  time: { fontSize: 12, color: '#94a3b8', fontWeight: '500' },
  lastMessage: { fontSize: 14, color: '#64748b', lineHeight: 20 }
});
