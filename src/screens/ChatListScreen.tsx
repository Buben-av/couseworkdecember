import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform, Image } from 'react-native';
import { ArrowLeft, MessageCircle } from 'lucide-react-native';
import { useAppStore, useAuthStore } from '../store/useStore';

export function ChatListScreen({ navigation }: any) {
  const { darkTheme } = useAppStore();
  const { user } = useAuthStore();
  
  const demoEmails = (process.env.EXPO_PUBLIC_DEMO_CHAT_EMAILS ?? '').split(',').filter(Boolean);
  const isSpecialUser = user?.email === '' || (!!user?.email && demoEmails.includes(user.email));

  const mockChats = [
    { id: '1', guideName: 'Алексей Иванов', lastMessage: 'Жду вас завтра в 10:00!', time: '12:30', unread: 1, avatarUrl: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=150&h=150' },
    { id: '2', guideName: 'Мария Смирнова', lastMessage: 'Отлично, маршрут согласован.', time: 'Вчера', unread: 0, avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150' },
    { id: '3', guideName: 'Иван Петров', lastMessage: 'Стоимость входных билетов включена.', time: 'Вчера', unread: 0, avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150&h=150' },
  ];

  const chats = isSpecialUser ? mockChats : [];

  return (
    <View style={[styles.container, darkTheme && styles.darkContainer]}>
      <View style={[styles.header, darkTheme && styles.darkHeader]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={darkTheme ? '#f9fafb' : '#111827'} />
        </TouchableOpacity>
        <Text style={[styles.title, darkTheme && styles.darkText]}>Чаты с гидами</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        {chats.length > 0 ? (
          chats.map(chat => (
            <TouchableOpacity 
              key={chat.id} 
              style={[styles.chatItem, darkTheme && styles.darkChatItem]}
              onPress={() => navigation.navigate('Chat', { chatId: chat.id, guideName: chat.guideName })}
            >
              <Image source={{ uri: chat.avatarUrl }} style={styles.avatarImg} />
              <View style={styles.chatInfo}>
                <View style={styles.chatHeader}>
                  <Text style={[styles.guideName, darkTheme && styles.darkText]}>{chat.guideName}</Text>
                  <Text style={[styles.time, darkTheme && styles.darkSubText]}>{chat.time}</Text>
                </View>
                <View style={styles.lastMessageRow}>
                  <Text style={[styles.lastMessage, darkTheme && styles.darkSubText]} numberOfLines={1}>
                    {chat.lastMessage}
                  </Text>
                  {chat.unread > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadText}>{chat.unread}</Text>
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <MessageCircle size={48} color={darkTheme ? '#4b5563' : '#9ca3af'} style={styles.emptyIcon} />
            <Text style={[styles.emptyText, darkTheme && styles.darkText]}>У вас пока нет активных чатов</Text>
            <Text style={[styles.emptySubText, darkTheme && styles.darkSubText]}>
              Забронируйте тур, чтобы начать общение с гидом
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  darkContainer: {
    backgroundColor: '#111827',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 16,
    paddingHorizontal: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
      }
    }),
    zIndex: 10,
  },
  darkHeader: {
    backgroundColor: '#1f2937',
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  placeholder: {
    width: 40,
  },
  darkText: {
    color: '#f9fafb',
  },
  darkSubText: {
    color: '#9ca3af',
  },
  content: {
    flex: 1,
  },
  chatItem: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  darkChatItem: {
    backgroundColor: '#1f2937',
    borderBottomColor: '#374151',
  },
  avatarImg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  darkAvatar: {
    backgroundColor: '#3b82f6',
  },
  avatarText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  chatInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  guideName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  time: {
    fontSize: 12,
    color: '#6b7280',
  },
  lastMessageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    fontSize: 14,
    color: '#4b5563',
    flex: 1,
    marginRight: 16,
  },
  unreadBadge: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unreadText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyState: {
    flex: 1,
    paddingTop: 100,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  }
});
