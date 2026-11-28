import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ArrowLeft, CheckCircle2 } from 'lucide-react-native';
import { useAuthStore } from '../store/useStore';
import { bookingPrice, newRequestId, sendBooking, watchGuides, type Guide } from '../services/bookings';

function localDate(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export const BookingScreen = ({ route, navigation }: any) => {
  const { item, type } = route.params;
  const { user, logout } = useAuthStore();
  const guest = !user || user.id === 'guest';
  const [guides, setGuides] = useState<Guide[]>([]);
  const [guideId, setGuideId] = useState('');
  const [loadingGuides, setLoadingGuides] = useState(true);
  const [directoryError, setDirectoryError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [date, setDate] = useState(() => localDate(new Date()));
  const [persons, setPersons] = useState('1');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [id] = useState(newRequestId);
  const busy = useRef(false);
  const title = type === 'tour' ? item.title : item.name;
  const stops = type === 'tour' ? item.days.flatMap((day: any) => day.locations) : [item];
  const count = Number(persons);
  const price = stops.length && stops.every((stop: any) => typeof stop.avg_price === 'number' && stop.avg_price >= 0)
    ? Math.round(stops.reduce((sum: number, stop: any) => sum + stop.avg_price, 0) * count * 100) / 100 : null;
  const selected = guides.find(g => g.id === guideId);

  useEffect(() => {
    if (guest) return;
    setLoadingGuides(true);
    setDirectoryError('');
    return watchGuides(list => {
      setGuides(list);
      setGuideId(current => list.some(g => g.id === current) ? current : list[0]?.id || '');
      setLoadingGuides(false);
    }, () => {
      setLoadingGuides(false);
      setGuides([]);
      setDirectoryError('Не удалось загрузить список гидов.');
    });
  }, [guest, attempt]);

  const submit = async () => {
    if (busy.current || !selected || !user || guest) return;
    const parsed = new Date(date + 'T12:00:00');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || localDate(parsed) !== date || date < localDate(new Date())) {
      setError('Введите сегодняшнюю или будущую дату в формате ГГГГ-ММ-ДД.'); return;
    }
    if (!/^\d+$/.test(persons) || count < 1 || count > 50) {
      setError('Укажите от 1 до 50 участников.'); return;
    }
    busy.current = true;
    setSending(true);
    setError('');
    try {
      await sendBooking(id, user.id, selected, { item, title, type, price, persons: count, visitDate: date,
        touristName: user.name || 'Турист' });
      setSent(true);
    } catch {
      setError('Не удалось отправить заявку. Проверьте подключение и доступность гида и повторите попытку.');
    } finally { busy.current = false; setSending(false); }
  };

  return <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <TouchableOpacity accessibilityLabel="Назад" onPress={() => navigation.goBack()}><ArrowLeft color="#111827" /></TouchableOpacity>
    <Text style={styles.heading}>{sent ? 'Заявка отправлена' : 'Заявка на бронирование'}</Text>
    <Text style={styles.title}>{title}</Text>
    {guest ? <>
      <Text>Войдите в аккаунт туриста, чтобы выбрать гида и отслеживать его ответ.</Text>
      <TouchableOpacity style={styles.button} onPress={() => { logout(); navigation.navigate('Auth'); }}>
        <Text style={styles.white}>Войти</Text>
      </TouchableOpacity>
    </> : sent ? <>
      <CheckCircle2 size={36} color="#15803d" />
      <Text>Ответ гида появится в разделе «Поездки».</Text>
      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Tours')}><Text style={styles.white}>Мои бронирования</Text></TouchableOpacity>
    </> : <>
      <Text style={styles.label}>Дата посещения</Text>
      <TextInput style={styles.input} accessibilityLabel="Дата посещения" value={date} onChangeText={setDate} placeholder="ГГГГ-ММ-ДД" editable={!sending} />
      <Text style={styles.label}>Участники</Text>
      <TextInput style={styles.input} accessibilityLabel="Количество участников" value={persons} onChangeText={setPersons} keyboardType="number-pad" maxLength={2} editable={!sending} />
      <Text style={styles.label}>Гид</Text>
      {loadingGuides ? <ActivityIndicator /> : directoryError ? <TouchableOpacity onPress={() => setAttempt(a => a + 1)}>
        <Text>{directoryError} Повторить</Text></TouchableOpacity> : !guides.length ? <Text>Пока нет доступных гидов.</Text> :
        guides.map(g => <TouchableOpacity key={g.id} disabled={sending} accessibilityRole="radio"
          accessibilityState={{ checked: guideId === g.id }} style={[styles.input, guideId === g.id && styles.selected]}
          onPress={() => setGuideId(g.id)}><Text>{g.name}</Text></TouchableOpacity>)}
      <Text style={styles.label}>Ориентировочная стоимость посещения</Text>
      <Text>{bookingPrice(price)} · Стоимость услуг согласуйте с гидом.</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <TouchableOpacity disabled={!selected || sending} style={[styles.button, (!selected || sending) && { opacity: 0.5 }]} onPress={submit}>
        <Text style={styles.white}>{sending ? 'Отправляем…' : 'Отправить заявку'}</Text>
      </TouchableOpacity>
    </>}
  </ScrollView>;
};

const styles = StyleSheet.create({
  page: { flexGrow: 1, padding: 24, paddingTop: 48, paddingBottom: 60, gap: 12, backgroundColor: '#fff' },
  heading: { fontSize: 26, fontWeight: 'bold', color: '#111827', marginTop: 8 },
  title: { fontSize: 19, color: '#374151', marginBottom: 12 },
  label: { fontSize: 15, fontWeight: 'bold', color: '#374151', marginTop: 8 },
  input: { padding: 14, borderRadius: 12, borderColor: '#d1d5db', borderWidth: 1 },
  selected: { borderColor: '#2563eb', backgroundColor: '#eff6ff' },
  button: { padding: 16, alignItems: 'center', backgroundColor: '#2563eb', borderRadius: 14, marginTop: 14 },
  white: { color: '#fff', fontWeight: 'bold' }, error: { color: '#b91c1c' },
});
