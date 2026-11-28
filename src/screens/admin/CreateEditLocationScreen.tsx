import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Platform, KeyboardAvoidingView, Modal } from 'react-native';
import { ArrowLeft, Save, MapPin, X } from 'lucide-react-native';
import { adminApi } from '../../services/api/adminApi';
import { useAppStore } from '../../store/useStore';

import { openGoogleMaps } from '../../lib/googleMaps';
import CoordinatePicker from '../../components/CoordinatePicker';

export const CreateEditLocationScreen = ({ route, navigation }: any) => {
  const { mode, location } = route.params || { mode: 'create' };
  const { darkTheme } = useAppStore();

  const [form, setForm] = useState({
    name: location?.name || '',
    description: location?.description || '',
    category: location?.category || 'История',
    city: location?.city || '',
    latitude: location?.coordinates?.latitude?.toString() || location?.latitude?.toString() || '53.904',
    longitude: location?.coordinates?.longitude?.toString() || location?.longitude?.toString() || '27.561',
    avg_visit_time_hours: location?.avgTime?.toString() || location?.avg_visit_time_hours?.toString() || '',
    price: location?.price?.toString() || location?.avg_price?.toString() || '',
    rating: location?.rating?.toString() || '0',
    imageUrl: location?.image || location?.imageUrl || '',
    open_time: location?.open_time || '',
    close_time: location?.close_time || ''
  });

  const [mapVisible, setMapVisible] = useState(false);
  const [tempCoords, setTempCoords] = useState({ 
    latitude: parseFloat(form.latitude) || 53.904, 
    longitude: parseFloat(form.longitude) || 27.561 
  });

  const handleSave = async () => {
    if (!form.name) {
      alert('Введите название локации');
      return;
    }

    const payload = {
      ...form,
      latitude: parseFloat(form.latitude) || 0,
      longitude: parseFloat(form.longitude) || 0,
      avg_visit_time_hours: parseFloat(form.avg_visit_time_hours) || 0,
      avg_price: parseFloat(form.price) || 0,
      rating: parseFloat(form.rating) || 0
    };
    delete (payload as any).price;

    if (mode === 'create') {
      await adminApi.createLocation(payload);
    } else {
      await adminApi.updateLocation(location.id, payload);
    }
    
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView style={[styles.container, darkTheme && styles.darkContainer]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, darkTheme && styles.darkHeader]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={darkTheme ? "#f9fafb" : "#111827"} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, darkTheme && styles.darkText]}>{mode === 'create' ? 'Новая локация' : 'Редактировать локацию'}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.label, darkTheme && styles.darkText]}>Название локации <Text style={{color: 'red'}}>*</Text></Text>
        <TextInput style={[styles.input, darkTheme && styles.darkInput]} value={form.name} onChangeText={(v) => setForm({...form, name: v})} placeholder="Брестская крепость" placeholderTextColor={darkTheme ? "#6b7280" : "#9ca3af"} />

        <Text style={[styles.label, darkTheme && styles.darkText]}>Категория</Text>
        <TextInput style={[styles.input, darkTheme && styles.darkInput]} value={form.category} onChangeText={(v) => setForm({...form, category: v})} placeholder="Например: История, Природа" placeholderTextColor={darkTheme ? "#6b7280" : "#9ca3af"} />

        <Text style={[styles.label, darkTheme && styles.darkText]}>Город</Text>
        <TextInput style={[styles.input, darkTheme && styles.darkInput]} value={form.city} onChangeText={(v) => setForm({...form, city: v})} placeholder="Например: Брест" placeholderTextColor={darkTheme ? "#6b7280" : "#9ca3af"} />

        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={[styles.label, darkTheme && styles.darkText]}>Широта</Text>
            <TextInput style={[styles.input, darkTheme && styles.darkInput]} value={form.latitude} onChangeText={(v) => setForm({...form, latitude: v})} placeholder="52.083" keyboardType="numeric" placeholderTextColor={darkTheme ? "#6b7280" : "#9ca3af"} />
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={[styles.label, darkTheme && styles.darkText]}>Долгота</Text>
            <TextInput style={[styles.input, darkTheme && styles.darkInput]} value={form.longitude} onChangeText={(v) => setForm({...form, longitude: v})} placeholder="23.656" keyboardType="numeric" placeholderTextColor={darkTheme ? "#6b7280" : "#9ca3af"} />
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.mapBtn, darkTheme && styles.darkMapBtn]} 
          onPress={() => {
            if (Platform.OS !== 'web') {
              openGoogleMaps({ location: { latitude: Number(form.latitude), longitude: Number(form.longitude) } });
              return;
            }
            setTempCoords({
              latitude: parseFloat(form.latitude) || 53.904,
              longitude: parseFloat(form.longitude) || 27.561
            });
            setMapVisible(true);
          }}
        >
          <MapPin size={20} color={darkTheme ? "#60a5fa" : "#2563eb"} />
          <Text style={[styles.mapBtnText, darkTheme && { color: "#60a5fa" }]}>{Platform.OS === 'web' ? 'Выбрать на карте' : 'Проверить в Google Картах'}</Text>
        </TouchableOpacity>

        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={[styles.label, darkTheme && styles.darkText]}>Средняя цена (BYN)</Text>
            <TextInput style={[styles.input, darkTheme && styles.darkInput]} value={form.price} onChangeText={(v) => setForm({...form, price: v})} placeholder="0" keyboardType="numeric" placeholderTextColor={darkTheme ? "#6b7280" : "#9ca3af"} />
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={[styles.label, darkTheme && styles.darkText]}>Время посещения (ч)</Text>
            <TextInput style={[styles.input, darkTheme && styles.darkInput]} value={form.avg_visit_time_hours} onChangeText={(v) => setForm({...form, avg_visit_time_hours: v})} placeholder="2.5" keyboardType="numeric" placeholderTextColor={darkTheme ? "#6b7280" : "#9ca3af"} />
          </View>
        </View>

        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={[styles.label, darkTheme && styles.darkText]}>Время открытия</Text>
            <TextInput style={[styles.input, darkTheme && styles.darkInput]} value={form.open_time} onChangeText={(v) => setForm({...form, open_time: v})} placeholder="09:00" placeholderTextColor={darkTheme ? "#6b7280" : "#9ca3af"} />
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={[styles.label, darkTheme && styles.darkText]}>Время закрытия</Text>
            <TextInput style={[styles.input, darkTheme && styles.darkInput]} value={form.close_time} onChangeText={(v) => setForm({...form, close_time: v})} placeholder="18:00" placeholderTextColor={darkTheme ? "#6b7280" : "#9ca3af"} />
          </View>
        </View>
        <Text style={{ fontSize: 12, color: darkTheme ? '#9ca3af' : '#9ca3af', marginTop: -8, marginBottom: 4 }}>Формат ЧЧ:ММ. Не обязательно — ассистент «Гид» подставит примерные часы по категории, если оставить пустым.</Text>

        <Text style={[styles.label, darkTheme && styles.darkText]}>Рейтинг (0-5)</Text>
        <TextInput style={[styles.input, darkTheme && styles.darkInput]} value={form.rating?.toString()} onChangeText={(v) => setForm({...form, rating: v})} placeholder="4.5" keyboardType="numeric" placeholderTextColor={darkTheme ? "#6b7280" : "#9ca3af"} />

        <Text style={[styles.label, darkTheme && styles.darkText]}>URL фото</Text>
        <TextInput style={[styles.input, darkTheme && styles.darkInput]} value={form.imageUrl} onChangeText={(v) => setForm({...form, imageUrl: v})} placeholder="https://..." placeholderTextColor={darkTheme ? "#6b7280" : "#9ca3af"} />

        <Text style={[styles.label, darkTheme && styles.darkText]}>Описание</Text>
        <TextInput style={[styles.input, styles.textArea, darkTheme && styles.darkInput]} value={form.description} onChangeText={(v) => setForm({...form, description: v})} placeholder="Описание..." multiline numberOfLines={4} placeholderTextColor={darkTheme ? "#6b7280" : "#9ca3af"} />
      </ScrollView>

      <View style={[styles.footer, darkTheme && styles.darkFooter]}>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Save size={20} color="#fff" />
          <Text style={styles.saveBtnText}>Сохранить</Text>
        </TouchableOpacity>
      </View>

      {mapVisible && (
        <View style={[StyleSheet.absoluteFill, styles.mapModalContainer, darkTheme && styles.darkContainer, { zIndex: 99999 }]}>
          <View style={[styles.mapHeader, darkTheme && styles.darkHeader]}>
            <TouchableOpacity onPress={() => setMapVisible(false)} style={styles.closeBtn}>
              <X size={24} color={darkTheme ? "#f9fafb" : "#111827"} />
            </TouchableOpacity>
            <Text style={[styles.mapHeaderTitle, darkTheme && styles.darkText]}>Выберите точку</Text>
            <TouchableOpacity onPress={() => {
              setForm({...form, latitude: tempCoords.latitude.toString(), longitude: tempCoords.longitude.toString()});
              setMapVisible(false);
            }}>
              <Text style={[styles.mapSaveText, darkTheme && { color: "#60a5fa" }]}>Готово</Text>
            </TouchableOpacity>
          </View>
          
          <CoordinatePicker coordinates={tempCoords} onChange={setTempCoords} />
        </View>
      )}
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
  mapBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f3ff', padding: 12, borderRadius: 12, marginTop: 16, borderWidth: 1, borderColor: '#ddd6fe' },
  mapBtnText: { color: '#2563eb', fontWeight: 'bold', marginLeft: 8 },
  footer: { padding: 20, borderTopWidth: 1, borderTopColor: '#f3f4f6', backgroundColor: '#fff' },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16, borderRadius: 16, backgroundColor: '#2563eb' },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  mapModalContainer: { flex: 1, backgroundColor: '#fff' },
  mapHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingTop: Platform.OS === 'ios' ? 50 : 20, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  closeBtn: { padding: 8, marginLeft: -8 },
  mapHeaderTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  mapSaveText: { fontSize: 16, fontWeight: 'bold', color: '#2563eb' },
  webMapPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, backgroundColor: '#f9fafb' },
  darkContainer: { backgroundColor: '#111827' },
  darkHeader: { backgroundColor: '#111827', borderBottomColor: '#374151' },
  darkText: { color: '#f9fafb' },
  darkInput: { backgroundColor: '#1f2937', color: '#f9fafb', borderColor: '#374151' },
  darkMapBtn: { backgroundColor: 'rgba(59, 130, 246, 0.1)', borderColor: 'rgba(59, 130, 246, 0.2)' },
  darkFooter: { backgroundColor: '#111827', borderTopColor: '#374151' }
});
