import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Platform, KeyboardAvoidingView } from 'react-native';
import { ArrowLeft, Save } from 'lucide-react-native';
import { guideApi } from '../../../services/api/guideApi';

export const CreateEditExcursionScreen = ({ route, navigation }: any) => {
  const { mode, id, excursion } = route.params || { mode: 'create' };

  const [form, setForm] = useState({
    title: excursion?.title || '',
    description: excursion?.description || '',
    duration: excursion?.duration?.toString() || '',
    price: excursion?.price?.toString() || '',
    schedule: excursion?.schedule || '',
    category: excursion?.category || 'История',
    maxParticipants: excursion?.maxParticipants?.toString() || '',
  });

  const handleSave = async () => {
    if (!form.title) {
      alert('Введите название экскурсии');
      return;
    }

    const payload = {
      ...form,
      duration: parseFloat(form.duration) || 0,
      price: parseFloat(form.price) || 0,
      maxParticipants: parseInt(form.maxParticipants) || 0,
      isActive: true
    };

    if (mode === 'create') {
      await guideApi.createExcursion(payload);
    } else {
      await guideApi.updateExcursion(id, payload);
    }
    
    // Simulate navigation going back and triggering focus
    if (navigation.addListener) {
      // In a real app we might pass params back, but our ExcursionsScreen refetches on focus
    }
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{mode === 'create' ? 'Новая экскурсия' : 'Редактировать экскурсию'}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.label}>Название экскурсии <Text style={{color: 'red'}}>*</Text></Text>
        <TextInput 
          style={styles.input} 
          placeholder="Например, Тайны замка" 
          value={form.title}
          onChangeText={(v) => setForm({...form, title: v})}
        />

        <Text style={styles.label}>Категория</Text>
        <TextInput 
          style={styles.input} 
          placeholder="История, Природа, Гастрономия..." 
          value={form.category}
          onChangeText={(v) => setForm({...form, category: v})}
        />

        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={styles.label}>Стоимость ($)</Text>
            <TextInput 
              style={styles.input} 
              placeholder="0" 
              keyboardType="numeric"
              value={form.price}
              onChangeText={(v) => setForm({...form, price: v})}
            />
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={styles.label}>Длительность (ч)</Text>
            <TextInput 
              style={styles.input} 
              placeholder="0" 
              keyboardType="numeric"
              value={form.duration}
              onChangeText={(v) => setForm({...form, duration: v})}
            />
          </View>
        </View>

        <Text style={styles.label}>Расписание</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Пн-Пт 10:00-18:00" 
          value={form.schedule}
          onChangeText={(v) => setForm({...form, schedule: v})}
        />

        <Text style={styles.label}>Макс. участников</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Например, 10" 
          keyboardType="numeric"
          value={form.maxParticipants}
          onChangeText={(v) => setForm({...form, maxParticipants: v})}
        />

        <Text style={styles.label}>Описание</Text>
        <TextInput 
          style={[styles.input, styles.textArea]} 
          placeholder="О чем эта экскурсия..." 
          multiline
          numberOfLines={4}
          value={form.description}
          onChangeText={(v) => setForm({...form, description: v})}
        />

      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelBtnText}>Отмена</Text>
        </TouchableOpacity>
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
  content: { padding: 20, paddingBottom: 40 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#374151', marginBottom: 8, marginTop: 16 },
  input: { backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 14, fontSize: 16, color: '#111827' },
  textArea: { height: 100, textAlignVertical: 'top' },
  row: { flexDirection: 'row' },
  footer: { flexDirection: 'row', padding: 20, borderTopWidth: 1, borderTopColor: '#f3f4f6', backgroundColor: '#fff' },
  cancelBtn: { flex: 1, padding: 16, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: '#f3f4f6', marginRight: 8 },
  cancelBtnText: { color: '#4b5563', fontWeight: 'bold', fontSize: 16 },
  saveBtn: { flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16, borderRadius: 16, backgroundColor: '#2563eb', marginLeft: 8 },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
