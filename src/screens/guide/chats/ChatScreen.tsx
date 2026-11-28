import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { ArrowLeft, Send } from 'lucide-react-native';
import { guideApi } from '../../../services/api/guideApi';

export const ChatScreen = ({ route, navigation }: any) => {
  const { chatId, touristName } = route.params;
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const loadMessages = async () => {
    const data = await guideApi.getChatMessages(chatId);
    setMessages(data as any[]);
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  };

  useEffect(() => {
    loadMessages();
    const interval = setInterval(() => {
      // Polling for MVP as requested
      loadMessages();
    }, 3000);
    return () => clearInterval(interval);
  }, [chatId]);

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText('');
    
    // Optimistic UI
    const tempMsg = { id: Date.now().toString(), text, isMine: true, time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) };
    setMessages(prev => [...prev, tempMsg]);
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);

    await guideApi.sendMessage(chatId, text);
    // Silent reload
    const data = await guideApi.getChatMessages(chatId);
    setMessages(data as any[]);
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={[styles.msgWrapper, item.isMine ? styles.myMsgWrapper : styles.theirMsgWrapper]}>
      <View style={[styles.msgBubble, item.isMine ? styles.myMsgBubble : styles.theirMsgBubble]}>
        <Text style={[styles.msgText, item.isMine ? styles.myMsgText : styles.theirMsgText]}>{item.text}</Text>
      </View>
      <Text style={[styles.msgTime, item.isMine && { textAlign: 'right' }]}>{item.time}</Text>
    </View>
  );

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{touristName}</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Сообщение..."
          value={inputText}
          onChangeText={setInputText}
          multiline
        />
        <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
          <Send size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingTop: Platform.OS === 'ios' ? 50 : 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  backBtn: { padding: 8, marginLeft: -8 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  list: { padding: 16, paddingBottom: 32 },
  msgWrapper: { marginBottom: 16, maxWidth: '80%' },
  myMsgWrapper: { alignSelf: 'flex-end' },
  theirMsgWrapper: { alignSelf: 'flex-start' },
  msgBubble: { padding: 14, borderRadius: 20 },
  myMsgBubble: { backgroundColor: '#2563eb', borderBottomRightRadius: 4 },
  theirMsgBubble: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb', borderBottomLeftRadius: 4 },
  msgText: { fontSize: 16 },
  myMsgText: { color: '#fff' },
  theirMsgText: { color: '#111827' },
  msgTime: { fontSize: 11, color: '#9ca3af', marginTop: 4, marginHorizontal: 4 },
  inputContainer: { flexDirection: 'row', padding: 12, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#f3f4f6', alignItems: 'flex-end', paddingBottom: Platform.OS === 'ios' ? 32 : 12 },
  input: { flex: 1, backgroundColor: '#f3f4f6', borderRadius: 20, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, fontSize: 16, maxHeight: 100 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#2563eb', alignItems: 'center', justifyContent: 'center', marginLeft: 12, marginBottom: 2 }
});
