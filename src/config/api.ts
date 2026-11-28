import Constants from 'expo-constants';
import { Platform } from 'react-native';
import lan from '../../lan-service.json';

const configured = (process.env.EXPO_PUBLIC_API_BASE_URL || '').trim().replace(/\/+$/, '');
const localBase = `http://${lan.hostname}.local:${lan.port}/api`;
const tunnelSuffixes = ['.exp.direct', '.exp.host', '.ngrok.io', '.ngrok-free.app', '.trycloudflare.com'];

function metroBase(): string | undefined {
  const hostUri = Constants.expoConfig?.hostUri || (Constants as any).expoGoConfig?.hostUri ||
    (Constants as any).manifest2?.extra?.expoGo?.developer?.host;
  if (!hostUri) return;
  try {
    const { hostname } = new URL(`http://${hostUri}`);
    if (!tunnelSuffixes.some(suffix => hostname.endsWith(suffix))) {
      return `http://${hostname}:${lan.port}/api`;
    }
  } catch { /* An invalid Metro address falls back to local discovery. */ }
}

export const API_BASE_URL = configured || metroBase() ||
  (Platform.OS === 'web' ? `http://127.0.0.1:${lan.port}/api` : localBase);

function isPrivateHttp(base: string): boolean {
  try {
    const { hostname, protocol } = new URL(base);
    return protocol === 'http:' && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(hostname);
  } catch { return false; }
}

// An old LAN IP embedded in an APK should not pin the phone to the previous Wi-Fi.
// Probe with GET before sending a command, so a failed POST is never replayed.
export async function resolveApiBase(): Promise<string> {
  if (Platform.OS === 'web' || !isPrivateHttp(configured)) return API_BASE_URL;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2200);
  try {
    const response = await fetch(`${localBase}/health`, { signal: controller.signal });
    if (response.ok && (await response.json()).service === 'travelby') return localBase;
  } catch { /* The explicitly configured LAN server can still be available. */ }
  finally { clearTimeout(timer); }
  return configured;
}
