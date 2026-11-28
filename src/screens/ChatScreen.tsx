import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { ArrowLeft, Send } from 'lucide-react-native';
import { useAppStore } from '../store/useStore';

export function ChatScreen({ navigation, route }: any) {
  const { darkTheme } = useAppStore();
  const { guideName } = route.params || { guideName: 'Гид' };
  
  const [messages, setMessages] = useState([
    { id: '1', text: 'Здравствуйте! Я буду вашим гидом.', sender: 'guide', time: '12:00' },
    { id: '2', text: 'Подскажите, где мы встречаемся?', sender: 'user', time: '12:05' },
    { id: '3', text: 'Жду вас завтра в 10:00 около главного входа.', sender: 'guide', time: '12:30' },
  ]);
  const [inputText, setInputText] = useState('');

  const sendMessage = () => {
    if (inputText.trim()) {
      const newMessage = {
        id: Date.now().toString(),
        text: inputText,
        sender: 'user',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([...messages, newMessage]);
      setInputText('');
      
      // Mock response
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          text: 'Спасибо за сообщение, я обязательно учту это.',
          sender: 'guide',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }, 1500);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={[styles.container, darkTheme && styles.darkContainer]} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.header, darkTheme && styles.darkHeader]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={darkTheme ? '#f9fafb' : '#111827'} />
        </TouchableOpacity>
        <Text style={[styles.title, darkTheme && styles.darkText]}>{guideName}</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.messageList} contentContainerStyle={styles.messageListContent}>
        {messages.map(msg => (
          <View 
            key={msg.id} 
            style={[
              styles.messageBubble, 
              msg.sender === 'user' ? styles.userMessage : styles.guideMessage,
              darkTheme && msg.sender === 'user' && styles.darkUserMessage,
              darkTheme && msg.sender === 'guide' && styles.darkGuideMessage
            ]}
          >
            <Text style={[
              styles.messageText, 
              msg.sender === 'user' ? styles.userMessageText : styles.guideMessageText,
              darkTheme && msg.sender === 'guide' && styles.darkText
            ]}>{msg.text}</Text>
            <Text style={[
              styles.messageTime,
              msg.sender === 'user' ? styles.userMessageTime : styles.guideMessageTime,
              darkTheme && msg.sender === 'guide' && styles.darkSubText
            ]}>{msg.time}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={[styles.inputContainer, darkTheme && styles.darkInputContainer]}>
        <TextInput
          style={[styles.input, darkTheme && styles.darkInput]}
          placeholder="Написать сообщение..."
          placeholderTextColor={darkTheme ? '#9ca3af' : '#6b7280'}
          value={inputText}
          onChangeText={setInputText}
          multiline
        />
        <TouchableOpacity 
          style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]} 
          onPress={sendMessage}
          disabled={!inputText.trim()}
        >
          <Send size={20} color="#fff" style={styles.sendIcon} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
  messageList: {
    flex: 1,
  },
  messageListContent: {
    padding: 16,
    paddingBottom: 24,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#2563eb',
    borderBottomRightRadius: 4,
  },
  darkUserMessage: {
    backgroundColor: '#3b82f6',
  },
  guideMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
  },
  darkGuideMessage: {
    backgroundColor: '#1f2937',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  userMessageText: {
    color: '#fff',
  },
  guideMessageText: {
    color: '#111827',
  },
  messageTime: {
    fontSize: 11,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  userMessageTime: {
    color: 'rgba(255,255,255,0.7)',
  },
  guideMessageTime: {
    color: '#6b7280',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  darkInputContainer: {
    backgroundColor: '#1f2937',
    borderTopColor: '#374151',
  },
  input: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    fontSize: 15,
    maxHeight: 100,
    color: '#111827',
  },
  darkInput: {
    backgroundColor: '#374151',
    color: '#f9fafb',
  },
  sendButton: {
    width: 44,
    height: 44,
    backgroundColor: '#2563eb',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
    marginBottom: 2,
  },
  sendButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  sendIcon: {
    marginLeft: 2,
  }
});
