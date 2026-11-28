// Admin mock API methods

import { collection, getDocs, getDoc, writeBatch, addDoc, updateDoc, deleteDoc, doc, query } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { TouristLocation } from '../../types';

export const mockUsers = [
  { id: '1', name: 'Иван Туристов', email: 'ivan@tourist.by', role: 'tourist', status: 'active' },
  { id: '2', name: 'Сергей Петров', email: 'sergey@guide.by', role: 'guide', status: 'active' },
  { id: '3', name: 'Плохой Парень', email: 'bad@guy.by', role: 'tourist', status: 'blocked' },
  { id: '4', name: 'Анна Гидова', email: 'anna@guide.by', role: 'guide', status: 'active' }
];

export const mockAdminExcursions = [
  { id: '1', title: 'Тайны Несвижского замка', guideName: 'Сергей Петров', price: 45, status: 'active' },
  { id: '2', title: 'Заброшенные усадьбы', guideName: 'Анна Гидова', price: 20, status: 'hidden' },
];

export const adminApi = {
  // Locations (locations)
  getLocations: async (): Promise<TouristLocation[]> => {
    const path = 'locations';
    try {
      const q = query(collection(db, path));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TouristLocation));
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, path);
      return [];
    }
  },
  createLocation: async (data: any) => {
    const path = 'locations';
    try {
      const docRef = await addDoc(collection(db, path), data);
      return { id: docRef.id, ...data };
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, path);
    }
  },
  updateLocation: async (id: string, data: any) => {
    const path = `locations/${id}`;
    try {
      await updateDoc(doc(db, 'locations', id), data);
      return { id, ...data };
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, path);
    }
  },
  deleteLocation: async (id: string) => {
    const path = `locations/${id}`;
    try {
      await deleteDoc(doc(db, 'locations', id));
      return true;
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, path);
      return false;
    }
  },

  // Users
  getUsers: async () => {
    const path = 'users';
    try {
      const q = query(collection(db, path));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, path);
      return [];
    }
  },
  updateUserStatus: async (id: string, status: 'active' | 'blocked') => {
    const path = `users/${id}`;
    try {
      const ref = doc(db, 'users', id);
      const user = (await getDoc(ref)).data();
      const batch = writeBatch(db);
      batch.update(ref, { status });
      if (user?.role === 'guide') {
        const entry = doc(db, 'guideDirectory', id);
        if (status === 'blocked') batch.delete(entry);
        else batch.set(entry, { name: user.name || 'Гид' });
      }
      await batch.commit();
      return true;
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, path);
      return false;
    }
  },

  // Guides & Excursions
  getExcursions: async () => {
    return new Promise(resolve => setTimeout(() => resolve(mockAdminExcursions), 500));
  },
  updateExcursionStatus: async (id: string, status: 'active' | 'hidden') => {
    return new Promise(resolve => setTimeout(() => resolve(true), 500));
  },

  // Analytics
  getStats: async () => {
    try {
      const usersSnapshot = await getDocs(query(collection(db, 'users')));
      const locationsSnapshot = await getDocs(query(collection(db, 'locations')));
      
      const totalUsers = usersSnapshot.docs.length;
      let blockedUsers = 0;
      usersSnapshot.forEach(doc => {
        if (doc.data().status === 'blocked') blockedUsers++;
      });

      const totalLocations = locationsSnapshot.docs.length;
      
      const popularLocations = locationsSnapshot.docs
        .map(doc => ({ id: doc.id, name: doc.data().name, rating: doc.data().rating || 0 }))
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 3)
        .map(loc => ({ id: loc.id, name: loc.name, visits: Math.floor(Math.random() * 100) + 20 })); // Mock visits based on rating

      return {
        totalUsers,
        blockedUsers,
        totalLocations,
        income: 15400, // Mock
        totalBookings: 320, // Mock
        bookingChart: {
          labels: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
          datasets: [{ data: [20, 45, 28, 80, 99, 43, 50] }]
        },
        popularLocations
      };
    } catch (e) {
       console.error("Error fetching stats", e);
       return {
         totalUsers: 0, blockedUsers: 0, totalLocations: 0, income: 0, totalBookings: 0,
         bookingChart: { labels: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"], datasets: [{ data: [0,0,0,0,0,0,0] }] },
         popularLocations: []
       }
    }
  }
};
