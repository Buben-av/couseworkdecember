import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/useStore';
import { watchBookings, type Booking } from '../services/bookings';

export function useBookings() {
  const user = useAuthStore(state => state.user);
  const uid = user?.id === 'guest' ? undefined : user?.id;
  const role = user?.role === 'guide' ? 'guide' : 'tourist';
  const key = uid + '/' + role;
  const [state, setState] = useState({ key: '', rows: [] as Booking[], error: '' });
  useEffect(() => {
    if (!uid) return;
    return watchBookings(uid, role,
      rows => setState({ key, rows, error: '' }),
      () => setState({ key, rows: [], error: 'Не удалось загрузить заявки. Проверьте соединение и правила доступа Firestore.' }));
  }, [uid, role, key]);
  return { bookings: uid && state.key === key ? state.rows : [], loading: Boolean(uid && state.key !== key),
    error: uid && state.key === key ? state.error : '' };
}
