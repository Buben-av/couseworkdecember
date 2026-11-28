import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Platform, KeyboardAvoidingView, Alert } from 'react-native';
import { ArrowLeft, Save } from 'lucide-react-native';
import { guideApi } from '../../../services/api/guideApi';

export const EditGuideProfileScreen = ({ navigation }: any) => {
  const [form, setForm] = useState({
    experience: '',
    languages: '',
    phone: '',
    specialization: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    guideApi.getProfile().then((data: any) => {
      setForm({
        experience: data.experience?.toString() || '',
        languages: data.languages || '',
        phone: data.phone || '',
        specialization: data.specialization || ''
      });
      setLoading(false);
    });
  }, []);

  const handleSave = async () => {
    try {
      await guideApi.updateProfile({
        experience: form.experience,
        languages: form.languages,
        phone: form.phone,
        specialization: form.specialization
      });
      navigation.goBack();
      Alert.alert('Успех', 'Профиль обновлен');
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось обновить профиль');
    }
  };

  if (loading) return <View style={styles.container}><Text style={{padding: 20}}>Загрузка...</Text></View>;

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Редактировать профиль</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.label}>Стаж работы (лет)</Text>
        <TextInput 
          style={styles.input} 
          placeholder="5" 
          keyboardType="numeric"
          value={form.experience}
          onChangeText={(v) => setForm({...form, experience: v})}
        />

        <Text style={styles.label}>Языки</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Русский, English" 
          value={form.languages}
          onChangeText={(v) => setForm({...form, languages: v})}
        />

        <Text style={styles.label}>Телефон</Text>
        <TextInput 
          style={styles.input} 
          placeholder="+375 29 123 45 67" 
          value={form.phone}
          onChangeText={(v) => setForm({...form, phone: v})}
        />

        <Text style={styles.label}>Специализация</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Например: История, архитектура" 
          value={form.specialization}
          onChangeText={(v) => setForm({...form, specialization: v})}
        />

      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Save size={20} color="#fff" />
          <Text style={styles.saveBtnText}>Сохранить</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingTop: Platform.OS === 'ios' ? 50 : 20, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  backBtn: { padding: 8, marginLeft: -8 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  content: { padding: 20 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#374151', marginBottom: 8, marginTop: 16 },
  input: { backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 14, fontSize: 16, color: '#111827' },
  footer: { padding: 20, borderTopWidth: 1, borderTopColor: '#f3f4f6', backgroundColor: '#fff' },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16, borderRadius: 16, backgroundColor: '#2563eb' },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
