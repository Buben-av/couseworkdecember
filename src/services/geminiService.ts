import { API_BASE_URL, resolveApiBase } from '../config/api';

export const BASE_URL = API_BASE_URL;

/** Сколько ждём ответ сервера, прежде чем признать запрос зависшим. */
const REQUEST_TIMEOUT_MS = 45000;

// ─── HTTP-клиент (без AsyncStorage — для локального сервера токен не нужен) ───
// Экспортирован, чтобы другие сервисы (напр. assistantService.ts) не дублировали
// логику построения BASE_URL и обработки ошибок сети.

export async function postJson<T>(path: string, body: unknown): Promise<T> {
  const base = await resolveApiBase();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${base}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw new Error(
        `Сервер (${base}) не ответил за ${Math.round(REQUEST_TIMEOUT_MS / 1000)} секунд.\n` +
        'Проверьте, что он запущен и что телефон с компьютером в одной сети.'
      );
    }
    throw new Error(
      `Не удалось подключиться к серверу (${base}).\n` +
      'Запустите обновлённый сервер TravelBy и подключите телефон и компьютер к одной Wi-Fi сети.'
    );
  } finally {
    clearTimeout(timer);
  }

  let payload: any = null;
  try { payload = await response.json(); } catch {}

  if (!response.ok) {
    throw new Error(payload?.error || `Сервер вернул ошибку ${response.status}`);
  }

  return payload as T;
}

/** Быстрая проверка доступности сервера — используется в диагностике. */
export async function pingServer(timeoutMs = 4000): Promise<boolean> {
  const base = await resolveApiBase();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${base}/health`, { signal: controller.signal });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

// ─── Экспортируемые функции ───────────────────────────────────────────────────

export async function transcribeAudio(
  base64Data: string,
  mimeType: string
): Promise<string> {
  const data = await postJson<{ text: string }>('/transcribe', {
    audioBase64: base64Data,
    mimeType,
  });
  return data?.text?.trim() ?? '';
}

export interface PreferenceData {
  duration_days: number;
  interests: string[];
  budget: number;
  travel_format: string;
}

export async function generateTourWithAI(
  preferences: PreferenceData,
  locations: any[]
) {
  return postJson<any>('/generate-tour', { preferences, locations });
}

export async function smartSearchTours(query: string, locations: any[]) {
  return postJson<any>('/search', { query, locations: locations || [] });
}
