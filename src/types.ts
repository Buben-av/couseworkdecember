/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  TOURIST = 'tourist',
  GUIDE = 'guide',
  ADMIN = 'admin',
}

export enum TourStatus {
  DRAFT = 'draft',
  GENERATED = 'generated',
  BOOKED = 'booked',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export interface UserProfile {
  id_user: string;
  role: UserRole;
  phone_number?: string;
  email: string;
  status: 'active' | 'blocked';
  created_at: string;
}

export interface TouristLocation {
  id: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  category: 'history' | 'nature' | 'gastro' | 'architecture' | 'active' | 'museum';
  avg_price: number;
  avg_visit_time_hours: number;
  rating: number;
  city: string;
  imageUrl?: string;
  /** Время открытия "HH:mm". Если не задано — Гид использует ориентировочные часы по категории. */
  open_time?: string;
  /** Время закрытия "HH:mm". Используется голосовым ассистентом в кейсе "Тайм-контроль". */
  close_time?: string;
}

/**
 * Голосовой ассистент "Гид" — 5 кейсов из ТЗ.
 * Соответствует "case" в ответе POST /api/assistant.
 */
export type AssistantCase =
  | 'route_stop'   // Автоштурман — остановка по пути
  | 'story'        // Радио-рассказчик — история о проезжаемом месте
  | 'audio_guide'  // Аудиогид — рассказ/вопрос об объекте на месте
  | 'gastro'       // Гастро-эксперт — вопросы о белорусской кухне
  | 'time_check'   // Тайм-контроль — успеваем ли, когда закрытие
  | 'general';      // любой другой туристический вопрос

export interface AssistantRouteStopData {
  location: TouristLocation;
  distanceKm: number;
  etaMin: number;
  alternatives?: { name: string; distanceKm: number }[];
}

export interface AssistantTimeCheckData {
  location: TouristLocation;
  distanceKm: number;
  etaMin: number;
  opensAt: string;
  closesAt: string;
  hoursIsEstimate: boolean;
  arriveAt: string;
  canMake: boolean;
  canFullyVisit: boolean;
}

export interface AssistantAction {
  type: 'navigate_to_location' | 'none';
  location?: TouristLocation;
}

export interface AssistantResponse {
  case: AssistantCase;
  title: string;
  speech: string;
  data?: AssistantRouteStopData | AssistantTimeCheckData | null;
  action?: AssistantAction | null;
}

export interface Tour {
  id: string;
  id_user: string;
  title: string;
  preferences_snapshot: any;
  created_at: string;
  status: TourStatus;
  total_cost: number;
}

export interface RoutePoint {
  id: string;
  location_name: string;
  description: string;
  latitude: number;
  longitude: number;
  day_number: number;
  order_in_day: number;
}
