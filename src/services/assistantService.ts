import { postJson } from './geminiService';
import { AssistantResponse, TouristLocation } from '../types';

export interface AskGuidePayload {
  /** Распознанный текст голосовой команды пользователя. */
  command: string;
  /** Текущий экран приложения — помогает модели понять контекст. */
  screen?: string;
  /** GPS-координаты пользователя, если есть разрешение и сигнал. */
  userLocation?: { latitude: number; longitude: number } | null;
  /** Локальное время устройства "HH:mm" — нужно для кейса "Тайм-контроль". */
  nowHHMM?: string;
  /** Объект, на странице которого сейчас находится пользователь (LocationDetailScreen). */
  nearLocation?: TouristLocation | null;
  /** База локаций — как и для обычного умного поиска. */
  locations?: TouristLocation[];
  /** Язык ответа: определяется по языку команды ('ru' | 'en'). */
  lang?: 'ru' | 'en';
}

/**
 * Отправляет голосовую команду ассистенту "Гид" и получает обработанный
 * ответ — сервер сам определяет один из 5 кейсов и считает все цифры
 * (расстояния, время в пути, успеваем ли) без участия модели.
 */
export async function askGuide(payload: AskGuidePayload): Promise<AssistantResponse> {
  return postJson<AssistantResponse>('/assistant', payload);
}

export function currentHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}
