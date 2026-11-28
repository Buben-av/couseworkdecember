import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, Linking, Platform } from 'react-native';
import { ArrowLeft, MessageSquare, ChevronDown, ChevronUp } from 'lucide-react-native';

const faqs = [
  { q: 'Как отменить забронированный тур?', a: 'Вы можете отменить тур на экране бронирований не позднее чем за 24 часа до начала.' },
  { q: 'Как изменить свои данные?', a: 'На данный момент изменение данных доступно через службу поддержки. Напишите нам через вкладку "Обратная связь".' },
  { q: 'Почему списывается комиссия?', a: 'Комиссия покрывает расходы на обработку платежа и поддержку платформы, а также налоги.' },
  { q: 'Как связаться с гидом?', a: 'После подтверждения бронирования контакты гида будут доступны в разделе меню "Мои поездки -> Детали тура".' },
  { q: 'Что делать, если я опаздываю?', a: 'Пожалуйста, свяжитесь с гидом по номеру, указанному в вашем бронировании, либо сообщите в службу поддержки.' },
  { q: 'Возврат средств при отмене тура', a: 'Средства возвращаются на ту карту, с которой производилась оплата, в течение 3-5 рабочих дней.' },
  { q: 'Можно ли взять с собой питомца?', a: 'Все зависит от конкретного тура. Внимательно читайте описание тура или задайте вопрос перед бронированием.' },
  { q: 'Что входит в стоимость тура?', a: 'Обычно включены услуги гида, транспорт по маршруту и основная экскурсия. Питание и входные билеты оплачиваются отдельно (если не указано иное).' },
  { q: 'Как создать индивидуальный тур?', a: 'Перейдите на вкладку "Поиск" и выберите "Создать индивидуальный тур". ИИ поможет вам составить программу!' },
  { q: 'Где посмотреть сохраненные места?', a: 'Все ваши избранные места доступны в меню "Профиль" -> "Сохраненные места".' },
  { q: 'Как добавить способ оплаты?', a: 'Перейдите в "Профиль" -> "Способы оплаты" и нажмите "Добавить карту".' },
  { q: 'Какие документы нужны для тура?', a: 'Обычно достаточно паспорта и вашего электронного билета (бронирования) в приложении.' },
  { q: 'Могу ли я оставить отзыв гиду?', a: 'Да! После завершения поездки вам придет уведомление с просьбой оценить работу гида и тур.' }
];

export function SupportScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = useState<'faq' | 'feedback'>('faq');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  const [message, setMessage] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleSendFeedback = () => {
    if (!message.trim()) {
      if (Platform.OS === 'web') showToast('Введите текст сообщения.');
      else Alert.alert('Ошибка', 'Введите текст сообщения.');
      return;
    }
    
    if (Platform.OS === 'web') {
      showToast('Успех! Ваше сообщение принято! Мы свяжемся с вами в ближайшее время.');
    } else {
      Alert.alert('Успех', 'Ваше сообщение принято! Мы свяжемся с вами в ближайшее время.');
    }
    
    setMessage('');
  };

  return (
    <View style={styles.container}>
      {Platform.OS === 'web' && toastMessage !== '' && (
        <View style={styles.toastContainer}>
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Поддержка и FAQ</Text>
      </View>

      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tabBtn, activeTab === 'faq' && styles.tabBtnActive]}
          onPress={() => setActiveTab('faq')}
        >
          <Text style={[styles.tabText, activeTab === 'faq' && styles.tabTextActive]}>Частые вопросы</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tabBtn, activeTab === 'feedback' && styles.tabBtnActive]}
          onPress={() => setActiveTab('feedback')}
        >
          <Text style={[styles.tabText, activeTab === 'feedback' && styles.tabTextActive]}>Обратная связь</Text>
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
              <Text style={styles.infoText}>Есть идеи, как улучшить приложение? Или столкнулись с проблемой? Напишите нам!</Text>
            </View>
            <Text style={styles.inputLabel}>Ваше сообщение</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Опишите вашу проблему или предложение..."
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              value={message}
              onChangeText={setMessage}
            />
            <TouchableOpacity style={styles.submitBtn} onPress={handleSendFeedback}>
              <Text style={styles.submitBtnText}>Отправить</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 24, paddingBottom: 16, backgroundColor: '#fff' },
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
  toastContainer: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    backgroundColor: '#374151',
    padding: 16,
    borderRadius: 12,
    zIndex: 1000,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  toastText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  }
});
