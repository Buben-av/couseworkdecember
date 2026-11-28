import { Linking } from 'react-native';

interface Point { latitude?: number; longitude?: number; name?: string }
interface MapRequest { points?: Point[]; location?: Point; tour?: { days?: { locations: Point[] }[] } }

export function googleMapsUrl({ points, location, tour }: MapRequest) {
  const stops = points ?? (location ? [location] : tour?.days?.flatMap(day => day.locations) ?? []);
  const coords = stops.filter(p => Number.isFinite(p?.latitude) && Number.isFinite(p?.longitude))
    .map(p => `${p.latitude},${p.longitude}`);
  if (!coords.length) return null;
  const parts = ['api=1', 'destination=' + encodeURIComponent(coords[coords.length - 1]), 'travelmode=driving'];
  if (coords.length > 1) parts.push('origin=' + encodeURIComponent(coords[0]));
  if (coords.length > 2) parts.push('waypoints=' + encodeURIComponent(coords.slice(1, -1).join('|')));
  return 'https://www.google.com/maps/dir/?' + parts.join('&');
}

export function openGoogleMaps(request: MapRequest) {
  const url = googleMapsUrl(request);
  if (!url) { alert('Для этого места ещё нет координат.'); return; }
  Linking.openURL(url).catch(() => alert('Не удалось открыть Google Карты.'));
}
