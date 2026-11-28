import { collection, getDocs, query } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { TouristLocation } from '../types';

const BELARUS_PHOTOS = [
  'https://t3.ftcdn.net/jpg/01/29/42/17/360_F_129421711_bI86lF4bL0Vf6cK2JkR1J6l06R4E7P1R.jpg',
  'https://www.belarus.by/relimages/000213_525046.jpg',
  'https://s1.wklbd.com/wklbd/library/photos/22/29/40/31/32/38/59/34/00/00/00/2229403132385934000000.jpg',
  'https://media.istockphoto.com/id/1149449887/photo/mir-belarus-mir-castle-complex-in-summer.jpg?s=612x612&w=0&k=20&c=L_Jm7FDBn8vP0cT2G8_R1mI1Wl1_0G3-G0fB5_y53zU=',
  'https://itd2.mycdn.me/image?id=861053406253&t=20&plc=WEB&tkn=*e-x0fJ6jD3fX-_w_2mD3c4D7D2Q',
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTVP8PZ-u_m0_kG9lU_m5E8R5E1E0T0m_-6WQ&s'
];

export const getFallbackImage = (index: number) => {
  return BELARUS_PHOTOS[index % BELARUS_PHOTOS.length];
};

const getMockLocations = (): TouristLocation[] => {
  return [
    {
      id: "mock1",
      name: "Мирский замок",
      description: "Один из важнейших туристических объектов Беларуси, выдающийся памятник оборонного зодчества.",
      imageUrl: getFallbackImage(0),
      latitude: 53.4511,
      longitude: 26.4735,
      category: "history",
      avg_price: 20,
      avg_visit_time_hours: 3,
      rating: 4.8,
      city: "Мир",
      open_time: "10:00",
      close_time: "18:00"
    },
    {
      id: "mock2",
      name: "Несвижский замок",
      description: "Дворцово-замковый комплекс, находящийся в северо-восточной части города Несвиж.",
      imageUrl: getFallbackImage(1),
      latitude: 53.2227,
      longitude: 26.6917,
      category: "history",
      avg_price: 25,
      avg_visit_time_hours: 4,
      rating: 4.9,
      city: "Несвиж",
      open_time: "09:00",
      close_time: "19:00"
    },
    {
      id: "mock3",
      name: "Беловежская пуща",
      description: "Один из старейших заповедников в мире, где обитает самая крупная популяция зубров.",
      imageUrl: getFallbackImage(2),
      latitude: 52.7410,
      longitude: 23.8385,
      category: "nature",
      avg_price: 15,
      avg_visit_time_hours: 5,
      rating: 4.7,
      city: "Брестская область"
    },
    {
      id: "mock4",
      name: "Брестская крепость",
      description: "Крепость-герой, один из знаковых памятников мужеству во время Великой Отечественной войны.",
      imageUrl: getFallbackImage(3),
      latitude: 52.0828,
      longitude: 23.6558,
      category: "history",
      avg_price: 0,
      avg_visit_time_hours: 2,
      rating: 4.9,
      city: "Брест",
      open_time: "08:00",
      close_time: "21:00"
    },
    {
      id: "mock5",
      name: "Корчма «У Замка»",
      description: "Национальная кухня рядом с Мирским замком: драники, мачанка, верещака.",
      imageUrl: getFallbackImage(4),
      latitude: 53.4498,
      longitude: 26.4721,
      category: "gastro",
      avg_price: 18,
      avg_visit_time_hours: 1,
      rating: 4.6,
      city: "Мир",
      open_time: "10:00",
      close_time: "22:00"
    }
  ];
};

export const tourService = {
  // Получить все популярные места
  async getPopularLocations(): Promise<TouristLocation[]> {
    const path = 'locations';
    try {
      const q = query(collection(db, path));
      const querySnapshot = await getDocs(q);
      const docs = querySnapshot.docs.map((doc, idx) => {
        const data = doc.data() as Omit<TouristLocation, 'id'>;
        return {
          ...data,
          id: doc.id,
          imageUrl: data.imageUrl || getFallbackImage(idx),
          fallbackImage: !data.imageUrl,
        };
      }) as TouristLocation[];
      
      if (docs.length === 0) {
        return getMockLocations();
      }
      return docs;
    } catch (error) {
      console.warn("Firestore error, falling back to mock locations:", error);
      return getMockLocations();
    }
  },

  async getLocations(): Promise<TouristLocation[]> {
    return this.getPopularLocations();
  },


};
