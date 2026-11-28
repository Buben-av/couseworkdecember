// Mock data and API methods for the Guide role

export const mockExcursions = [
  { id: '1', title: 'Тайны Несвижского замка', description: 'Интереснейшая экскурсия', duration: 4, price: 45, schedule: 'Пн-Сб 10:00-14:00', category: 'История', maxParticipants: 10, isActive: true },
  { id: '2', title: 'Природа Нарочи', description: 'Живописная прогулка', duration: 3, price: 30, schedule: 'Ср-Вс 12:00-15:00', category: 'Природа', maxParticipants: 5, isActive: true },
];

export const mockChats = [
  { id: 'c1', touristName: 'Александр', lastMessage: 'Где мы встречаемся?', time: '10:15', avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=200&auto=format&fit=crop' },
  { id: 'c2', touristName: 'Марина', lastMessage: 'Спасибо за экскурсию!', time: 'Вчера 18:30', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop' },
  { id: 'c3', touristName: 'Елена', lastMessage: 'Можно ли перенести на 10:00?', time: 'Вчера 20:45', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&auto=format&fit=crop' },
  { id: 'c4', touristName: 'Дмитрий', lastMessage: 'Нас будет трое вместо двоих', time: '2 дня назад', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop' },
  { id: 'c5', touristName: 'Ольга', lastMessage: 'Нужна помощь с парковкой', time: '3 дня назад', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop' },
  { id: 'c6', touristName: 'Сергей', lastMessage: 'Какой прогноз погоды?', time: '4 дня назад', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop' },
];

let mockProfile = {
  name: 'Сергей Петров',
  email: 'sergey@guide.by',
  phone: '+375 29 123 45 67',
  experience: 5,
  languages: 'Русский, English, Беларуская',
  specialization: 'Исторические маршруты, архитектура',
  rating: 4.9,
  stats: { totalTours: 142, averageRating: 4.9, totalIncome: 1250 }
};

export const guideApi = {
  getExcursions: async () => {
    return new Promise(resolve => setTimeout(() => resolve(mockExcursions), 500));
  },
  createExcursion: async (data: any) => {
    return new Promise(resolve => setTimeout(() => resolve({ ...data, id: Math.random().toString() }), 500));
  },
  updateExcursion: async (id: string, data: any) => {
    return new Promise(resolve => setTimeout(() => resolve(data), 500));
  },
  deleteExcursion: async (id: string) => {
    return new Promise(resolve => setTimeout(() => resolve(true), 500));
  },
  getChats: async () => {
    return new Promise(resolve => setTimeout(() => resolve(mockChats), 500));
  },
  getChatMessages: async (chatId: string) => {
    return new Promise(resolve => setTimeout(() => resolve([
      { id: '1', text: 'Здравствуйте! Я записался на вашу экскурсию.', isMine: false, time: '10:00' },
      { id: '2', text: 'Добрый день, отлично!', isMine: true, time: '10:05' },
      { id: '3', text: 'Где мы встречаемся?', isMine: false, time: '10:15' },
    ]), 500));
  },
  sendMessage: async (chatId: string, text: string) => {
    return new Promise(resolve => setTimeout(() => resolve({ id: Math.random().toString(), text, isMine: true, time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }), 300));
  },
  updateProfile: async (data: any) => {
    mockProfile = { ...mockProfile, ...data };
    return new Promise(resolve => setTimeout(() => resolve(mockProfile), 500));
  },
  getProfile: async () => {
    return new Promise(resolve => setTimeout(() => resolve(mockProfile), 500));
  },
};
