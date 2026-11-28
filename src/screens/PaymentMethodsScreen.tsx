import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Platform, Modal, TextInput, KeyboardAvoidingView } from 'react-native';
import { ArrowLeft, CreditCard, Plus, X, Trash2 } from 'lucide-react-native';
import { useAppStore } from '../store/useStore';

export function PaymentMethodsScreen({ navigation }: any) {
  const { paymentMethods, addPaymentMethod, removePaymentMethod } = useAppStore();
  const [toastMessage, setToastMessage] = useState('');
  const [showModal, setShowModal] = useState(false);
  
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const CARD_BGS = [
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1557682250-33bd709cbe85?q=80&w=1000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=1000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1557682224-5b8590cd0ec5?q=80&w=1000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=1000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1620121692029-d088224ddc74?q=80&w=1000&auto=format&fit=crop'
  ];

  const handleCardNumberChange = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    const formatted = cleaned.replace(/(\d{4})/g, '$1 ').trim();
    setCardNumber(formatted);
  };

  const handleExpiryChange = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length >= 3) {
      setExpiry(`${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`);
    } else {
      setExpiry(cleaned);
    }
  };

  const handleAddCardSubmit = () => {
    const rawNumber = cardNumber.replace(/\D/g, '');
    if (!rawNumber || rawNumber.length < 16) {
      showToast('Введите корректный номер карты (16 цифр)');
      return;
    }
    if (expiry.length < 5) {
      showToast('Введите корректный срок действия');
      return;
    }
    if (cvc.length < 3) {
      showToast('Введите корректный CVC/CVV');
      return;
    }

    let newType = 'Belcard';
    if (rawNumber.startsWith('4')) newType = 'VISA';
    else if (rawNumber.startsWith('5') || rawNumber.startsWith('2')) newType = 'MasterCard';
    else if (rawNumber.startsWith('3')) newType = 'American Express';

    const newLast4 = rawNumber.slice(-4);
    
    // Ensure unique background
    const usedBgs = paymentMethods.map(m => m.bgImage);
    const unusedBgs = CARD_BGS.filter(bg => !usedBgs.includes(bg));
    const bgImage = unusedBgs.length > 0 
      ? unusedBgs[Math.floor(Math.random() * unusedBgs.length)] 
      : CARD_BGS[Math.floor(Math.random() * CARD_BGS.length)];

    addPaymentMethod({
      id: Date.now().toString(),
      type: newType,
      last4: newLast4,
      isDefault: false,
      bgImage: bgImage
    });
    
    setShowModal(false);
    setCardNumber('');
    setExpiry('');
    setCvc('');
    
    if (Platform.OS === 'web') showToast(`Карта ${newType} ${newLast4} добавлена!`);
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
        <Text style={styles.headerTitle}>Способы оплаты</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {paymentMethods.map((method) => (
          <View key={method.id} style={[styles.card, { overflow: 'hidden' }]}>
            <Image 
              source={{ uri: method.bgImage || 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?q=80&w=1000&auto=format&fit=crop' }} 
              style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
              resizeMode="cover"
            />
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)' }} />
            
            <View style={styles.cardHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={[styles.cardIconBg, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                  <CreditCard size={24} color="#fff" />
                </View>
                {method.isDefault && (
                  <View style={styles.defaultBadge}>
                    <Text style={styles.defaultText}>Основная</Text>
                  </View>
                )}
              </View>
              <TouchableOpacity 
                onPress={() => {
                  removePaymentMethod(method.id);
                  if (Platform.OS === 'web') showToast('Карта удалена');
                }} 
                style={{ padding: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20 }}
              >
                <Trash2 size={20} color="#fff" />
              </TouchableOpacity>
            </View>
            <View style={styles.cardBody}>
              <Text style={[styles.cardNumber, { color: '#fff' }]}>•••• •••• •••• {method.last4}</Text>
              <Text style={[styles.cardType, { color: '#e5e7eb' }]}>{method.type}</Text>
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
          <Plus size={20} color="#2563eb" />
          <Text style={styles.addBtnText}>Добавить карту</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={showModal} animationType="slide" transparent={true}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Новая карта</Text>
              <TouchableOpacity onPress={() => setShowModal(false)} style={styles.closeBtn}>
                <X size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.inputLabel}>Номер карты</Text>
            <TextInput
              style={styles.textInput}
              placeholder="0000 0000 0000 0000"
              keyboardType="number-pad"
              maxLength={19}
              value={cardNumber}
              onChangeText={handleCardNumberChange}
              placeholderTextColor="#9ca3af"
            />
            
            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.inputLabel}>Срок действия</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="ММ/ГГ"
                  keyboardType="number-pad"
                  maxLength={5}
                  value={expiry}
                  onChangeText={handleExpiryChange}
                  placeholderTextColor="#9ca3af"
                />
              </View>
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.inputLabel}>CVC/CVV</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="123"
                  keyboardType="number-pad"
                  maxLength={3}
                  secureTextEntry
                  value={cvc}
                  onChangeText={setCvc}
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </View>
            
            <TouchableOpacity style={styles.submitBtn} onPress={handleAddCardSubmit}>
              <Text style={styles.submitBtnText}>Добавить</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 24, paddingBottom: 16, backgroundColor: '#fff' },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f9fafb', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  content: { padding: 20 },
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  cardIconBg: { backgroundColor: '#eff6ff', padding: 12, borderRadius: 12 },
  defaultBadge: { backgroundColor: '#f0fdf4', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  defaultText: { color: '#166534', fontSize: 12, fontWeight: 'bold' },
  cardBody: { gap: 8 },
  cardNumber: { fontSize: 18, fontWeight: 'bold', color: '#111827', letterSpacing: 2 },
  cardType: { fontSize: 14, color: '#6b7280', fontWeight: '500' },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#eff6ff', paddingVertical: 16, borderRadius: 20, marginTop: 8 },
  addBtnText: { color: '#2563eb', fontSize: 16, fontWeight: 'bold' },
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
  },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  closeBtn: { padding: 8, backgroundColor: '#f3f4f6', borderRadius: 20 },
  inputLabel: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 },
  textInput: { backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 16, fontSize: 16, color: '#111827', marginBottom: 16 },
  row: { flexDirection: 'row', alignItems: 'center' },
  submitBtn: { backgroundColor: '#2563eb', padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 16 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});
