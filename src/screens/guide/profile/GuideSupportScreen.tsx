import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Modal, Platform } from 'react-native';
import { ArrowLeft, MessageSquare, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react-native';

const faqs = [
  { q: 'Как изменить профиль?', a: 'В разделе "Профиль" выберите "Параметры профиля" для обновления своих данных.' },
  { q: 'Как стать популярным гидом?', a: 'Делайте качественные фотографии туров, пишите увлекательные описания и следите за рейтингом.' },
  { q: 'Как работают выплаты?', a: 'Выплаты производятся автоматически на вашу карту, привязанную к аккаунту после завершения тура.' },
  { q: 'Есть ли комиссия сервиса?', a: 'Сервис берет небольшую комиссию с каждого проведенного тура, которая уже включена в стоимость.' },
  { q: 'Как связаться с туристами?', a: 'Используйте раздел "Чаты" для общения с туристами, которые забронировали ваши экскурсии.' },
  { q: 'Что делать при отмене тура?', a: 'Как можно скорее свяжитесь с туристом через чат и предупредите о ситуации.' }
];

export function GuideSupportScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = useState<'faq' | 'feedback'>('faq');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  const [message, setMessage] = useState('');
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ title: '', message: '', isSuccess: false });

  const showAlert = (title: string, message: string, isSuccess = false) => {
    setAlertConfig({ title, message, isSuccess });
    setAlertVisible(true);
  };

  const handleSendFeedback = () => {
    if (!message.trim()) {
      showAlert('Ошибка', 'Введите текст сообщения.', false);
      return;
    }
    showAlert('Успех', 'Ваше сообщение принято! Мы свяжемся с вами в ближайшее время.', true);
  };

  const closeAlert = () => {
    setAlertVisible(false);
    if (alertConfig.isSuccess) {
      setMessage('');
    }
  };

  return (
    <View style={styles.container}>
      <Modal
        transparent={true}
        visible={alertVisible}
        animationType="fade"
        onRequestClose={closeAlert}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={closeAlert}
        >
          <View style={styles.modalContent}>
            <View style={[styles.modalIcon, { backgroundColor: alertConfig.isSuccess ? '#f0fdf4' : '#fef2f2' }]}>
              {alertConfig.isSuccess ? (
                <CheckCircle2 size={32} color="#10b981" />
              ) : (
                <MessageSquare size={32} color="#ef4444" />
              )}
            </View>
            <Text style={styles.modalTitle}>{alertConfig.title}</Text>
            <Text style={styles.modalMessage}>{alertConfig.message}</Text>
            <TouchableOpacity 
              style={[styles.modalButton, { backgroundColor: alertConfig.isSuccess ? '#10b981' : '#ef4444' }]} 
              onPress={closeAlert}
            >
              <Text style={styles.modalButtonText}>Понятно</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Поддержка гидов</Text>
      </View>

      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tabBtn, activeTab === 'faq' && styles.tabBtnActive]}
          onPress={() => setActiveTab('faq')}
        >
          <Text style={[styles.tabText, activeTab === 'faq' && styles.tabTextActive]}>FAQ</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tabBtn, activeTab === 'feedback' && styles.tabBtnActive]}
          onPress={() => setActiveTab('feedback')}
        >
          <Text style={[styles.tabText, activeTab === 'feedback' && styles.tabTextActive]}>Связаться с нами</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {activeTab === 'faq' ? (
          <View style={styles.faqList}>
            {faqs.map((faq, index) => {
              const isExpanded = expandedFaq === index;
              return (
                <TouchableOpacity 
                  key={index} 
                  style={styles.faqItem} 
                  onPress={() => setExpandedFaq(isExpanded ? null : index)}
                  activeOpacity={0.7}
                >
                  <View style={styles.faqHeader}>
                    <Text style={styles.faqQuestion}>{faq.q}</Text>
                    {isExpanded ? <ChevronUp size={20} color="#6b7280" /> : <ChevronDown size={20} color="#6b7280" />}
                  </View>
                  {isExpanded && <Text style={styles.faqAnswer}>{faq.a}</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <View style={styles.feedbackForm}>
            <View style={styles.infoCard}>
              <MessageSquare size={24} color="#2563eb" />
              <Text style={styles.infoText}>Нужна помощь? Напишите нам, мы ответим как можно скорее!</Text>
            </View>
            <Text style={styles.inputLabel}>Ваше сообщение</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Опишите ваш вопрос..."
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              value={message}
              onChangeText={setMessage}
            />
            <TouchableOpacity 
              style={styles.submitBtn} 
              onPress={handleSendFeedback} 
              activeOpacity={0.8}
            >
              <Text style={styles.submitBtnText}>Отправить запрос</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 50 : 20, paddingBottom: 16, backgroundColor: '#fff' },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f9fafb', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  tabsContainer: { flexDirection: 'row', paddingHorizontal: 20, backgroundColor: '#fff', paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  tabBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 20, marginRight: 12, backgroundColor: '#f3f4f6' },
  tabBtnActive: { backgroundColor: '#2563eb' },
  tabText: { fontSize: 14, fontWeight: '600', color: '#4b5563' },
  tabTextActive: { color: '#fff' },
  content: { padding: 20, paddingBottom: 100 },
  faqList: { gap: 12 },
  faqItem: { backgroundColor: '#fff', borderRadius: 20, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  faqHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  faqQuestion: { fontSize: 16, fontWeight: '600', color: '#111827', flex: 1, marginRight: 12 },
  faqAnswer: { marginTop: 12, fontSize: 14, color: '#6b7280', lineHeight: 22 },
  feedbackForm: { },
  infoCard: { backgroundColor: '#eff6ff', borderRadius: 20, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 24 },
  infoText: { flex: 1, fontSize: 14, color: '#1e3a8a', lineHeight: 20 },
  inputLabel: { fontSize: 14, fontWeight: 'bold', color: '#374151', marginBottom: 8, marginLeft: 4 },
  textInput: { backgroundColor: '#fff', borderRadius: 20, padding: 16, fontSize: 15, color: '#111827', minHeight: 150, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  submitBtn: { backgroundColor: '#2563eb', borderRadius: 20, paddingVertical: 16, alignItems: 'center', marginTop: 24 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 30, padding: 24, width: '100%', maxWidth: 340, alignItems: 'center' },
  modalIcon: { width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827', marginBottom: 12 },
  modalMessage: { fontSize: 15, color: '#4b5563', textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  modalButton: { paddingVertical: 14, paddingHorizontal: 32, borderRadius: 20, width: '100%', alignItems: 'center' },
  modalButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
