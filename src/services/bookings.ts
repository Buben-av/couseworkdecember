import {
  collection, doc, getDocFromServer, onSnapshot, query, runTransaction, serverTimestamp,
  setDoc, where, type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export const bookingStatus = {
  pending: 'Ожидает ответа гида', confirmed: 'Подтверждено', cancelled: 'Отклонено', completed: 'Завершено',
};
export type BookingStatus = keyof typeof bookingStatus;
export type Decision = 'confirmed' | 'cancelled';
export interface Guide { id: string; name: string }
export interface Booking {
  id: string;
  type: 'tour' | 'location';
  title: string;
  item: any;
  price: number | null;
  persons: number;
  visitDate: string;
  guideName: string;
  touristName: string;
  status: BookingStatus;
  createdMillis: number;
}

export function bookingPrice(value: number | null) {
  return value == null ? 'Уточнит гид' : `${value} BYN`;
}

const requests = collection(db, 'bookingRequests');

export const newRequestId = () => doc(requests).id;

export function watchGuides(next: (guides: Guide[]) => void, fail: (e: Error) => void) {
  return onSnapshot(collection(db, 'guideDirectory'), list => {
    next(list.docs.map(d => ({ id: d.id, name: String(d.data().name) }))
      .sort((a, b) => a.name.localeCompare(b.name, 'ru')));
  }, fail);
}

export async function sendBooking(id: string, touristId: string, guide: Guide, booking: Pick<Booking,
  'type' | 'title' | 'item' | 'price' | 'visitDate' | 'persons' | 'touristName'>) {
  if (auth.currentUser?.uid !== touristId) throw new Error('Войдите в аккаунт туриста.');
  const ref = doc(requests, id);
  try {
    await setDoc(ref, { ...booking, item: JSON.parse(JSON.stringify(booking.item)),
      touristId, guideId: guide.id, guideName: guide.name, status: 'pending', createdAt: serverTimestamp() });
  } catch (error) {
    // A previous attempt may already have been acknowledged by the server.
    const existing = await getDocFromServer(ref).catch(() => null);
    if (!existing?.exists() || existing.data().touristId !== touristId) throw error;
  }
}

export async function decideBooking(id: string, decision: Decision) {
  await runTransaction(db, async transaction => {
    const ref = doc(requests, id);
    const snapshot = await transaction.get(ref);
    const data = snapshot.data();
    if (!data || data.guideId !== auth.currentUser?.uid) throw new Error('Заявка недоступна.');
    if (data.status === decision) return;
    if (data.status !== 'pending') throw new Error('По этой заявке уже принято решение.');
    transaction.update(ref, { status: decision });
  });
}

function readBooking(snapshot: QueryDocumentSnapshot): Booking {
  const data = snapshot.data();
  const item = data.item ?? data.tourData ?? {};
  return {
    id: snapshot.id, type: data.type ?? 'tour', item, title: data.title ?? data.tourTitle ?? item.title ?? 'Тур',
    price: data.price ?? null, visitDate: data.visitDate ?? '', persons: data.persons ?? 0,
    guideName: data.guideName ?? '', touristName: data.touristName ?? '',
    status: Object.prototype.hasOwnProperty.call(bookingStatus, data.status) ? data.status : 'pending',
    createdMillis: data.createdAt?.toMillis?.() ?? 0,
  };
}

export function watchBookings(uid: string, role: 'guide' | 'tourist', next: (rows: Booking[]) => void, fail: (e: Error) => void) {
  const sources = [query(requests, where(role === 'guide' ? 'guideId' : 'touristId', '==', uid))];
  if (role === 'tourist') sources.push(query(collection(db, 'users', uid, 'bookings')));
  const lists = new Map<number, Booking[]>();
  const stops = sources.map((source, index) => onSnapshot(source, snapshot => {
    lists.set(index, snapshot.docs.map(d => readBooking(d)));
    if (lists.size === sources.length) {
      next(Array.from(lists.values()).flat().sort((a, b) => b.createdMillis - a.createdMillis));
    }
  }, fail));
  return () => stops.forEach(stop => stop());
}
