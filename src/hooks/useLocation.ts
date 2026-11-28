import { useCallback, useRef, useState } from 'react';

// expo-location поддерживает web (через navigator.geolocation) и нативные
// платформы — единый API, отдельного веб-фолбэка не требуется.
let Location: any;
try {
  Location = require('expo-location');
} catch {
  Location = null;
}

export type GeoPoint = { latitude: number; longitude: number };

/**
 * Только foreground-геолокация «по запросу» — без фонового отслеживания.
 *
 * Свежие координаты внутри помещения телефон отдаёт не всегда: тогда
 * getCurrentPositionAsync падает с «Current location is unavailable».
 * Поэтому порядок такой: кэш → последняя известная точка → свежий замер.
 * Ассистенту достаточно приблизительных координат, и лучше ответить по
 * последней известной точке, чем отказать пользователю совсем.
 */
export function useLocation() {
  const [location, setLocation]   = useState<GeoPoint | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [denied, setDenied]       = useState(false);
  const lastFetchRef = useRef<number>(0);

  const getCurrentLocation = useCallback(async (opts?: { maxAgeMs?: number }): Promise<GeoPoint | null> => {
    const maxAgeMs = opts?.maxAgeMs ?? 30000;

    // Не дёргаем GPS чаще, чем раз в maxAgeMs — для пешей/автомобильной точности хватает.
    if (location && Date.now() - lastFetchRef.current < maxAgeMs) {
      return location;
    }

    if (!Location) {
      setDenied(true);
      return null;
    }

    setIsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setDenied(true);
        return null;
      }
      setDenied(false);

      const servicesOn = await Location.hasServicesEnabledAsync().catch(() => true);
      if (!servicesOn) {
        console.warn('[useLocation] Геолокация выключена в настройках устройства');
        return location;
      }

      const accept = (pos: any): GeoPoint | null => {
        if (!pos?.coords) return null;
        const point: GeoPoint = {
          latitude:  pos.coords.latitude,
          longitude: pos.coords.longitude,
        };
        lastFetchRef.current = Date.now();
        setLocation(point);
        return point;
      };

      // 1. Последняя известная точка — отдаётся мгновенно и почти всегда есть.
      try {
        const known = await Location.getLastKnownPositionAsync({ maxAge: 5 * 60 * 1000 });
        const point = accept(known);
        if (point) return point;
      } catch {}

      // 2. Свежий замер. Внутри помещения может не ответить — ограничиваем ожидание.
      const fresh = await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy?.Balanced }),
        new Promise(resolve => setTimeout(() => resolve(null), 10000)),
      ]);

      const point = accept(fresh);
      if (point) return point;

      console.warn('[useLocation] Координаты пока недоступны (нет сигнала GPS)');
      return location;
    } catch (err) {
      console.warn('[useLocation] Не удалось получить координаты:', err);
      return location;
    } finally {
      setIsLoading(false);
    }
  }, [location]);

  return { location, isLoading, denied, getCurrentLocation };
}
