/**
 * Команды, пришедшие снаружи приложения — из Google Ассистента, Siri Shortcuts,
 * ярлыка на рабочем столе или просто по ссылке.
 *
 * Поддерживаемые адреса:
 *   travelby://assistant?q=tell%20me%20about%20Grodno
 *   travelby://ask?q=...                       (синоним)
 *   https://travelby.app/assistant?q=...        (App Link)
 *   travelby://location?name=Mir%20Castle       (открыть объект)
 *
 * Зачем отдельный модуль, а не просто хук: ссылка может прийти ДО того, как
 * смонтируется ассистент — при холодном старте приложения, или пока
 * пользователь ещё на экране входа. Команду нужно где-то подержать, поэтому
 * здесь маленькое хранилище с подпиской: пришедшая команда ждёт, пока
 * ассистент появится и заберёт её.
 */

export type IncomingCommand = {
  /** Текст команды, например "tell me about Grodno city". */
  text: string;
  /** Откуда пришла — для подписи в интерфейсе. */
  source: 'assistant' | 'link';
  /** Метка времени, чтобы отличать две одинаковые команды подряд. */
  at: number;
};

type Listener = (cmd: IncomingCommand) => void;

let pending: IncomingCommand | null = null;
const listeners = new Set<Listener>();

/** Положить команду в очередь и разбудить слушателя, если он уже есть. */
export function pushCommand(text: string, source: IncomingCommand['source'] = 'assistant') {
  const clean = (text || '').trim();
  if (!clean) return;

  const cmd: IncomingCommand = { text: clean, source, at: Date.now() };

  if (listeners.size === 0) {
    pending = cmd;          // ассистент ещё не смонтирован — подождём
    return;
  }
  listeners.forEach(fn => fn(cmd));
}

/**
 * Подписаться на входящие команды. Если команда пришла раньше подписки
 * (холодный старт), она будет доставлена сразу же.
 */
export function subscribeToCommands(listener: Listener): () => void {
  listeners.add(listener);

  if (pending) {
    const cmd = pending;
    pending = null;
    // Не в том же тике: даём компоненту домонтироваться
    setTimeout(() => listener(cmd), 0);
  }

  return () => { listeners.delete(listener); };
}

/** Безопасное декодирование — кривой percent-encoding не должен ронять приложение. */
function decode(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, ' '));
  } catch {
    return value;
  }
}

/**
 * Разбор адреса на части. Своими руками, а не через `new URL()`: встроенный
 * в React Native URL реализован частично, у него нет рабочего searchParams,
 * и на кастомной схеме travelby:// он ведёт себя по-разному на платформах.
 */
function splitUrl(url: string) {
  const withoutHash = url.split('#')[0];
  const [beforeQuery, queryString = ''] = withoutHash.split('?');

  const schemeMatch = beforeQuery.match(/^([a-z][a-z0-9+.-]*):\/\//i);
  const rest = schemeMatch ? beforeQuery.slice(schemeMatch[0].length) : beforeQuery;

  const segments = rest.split('/').filter(Boolean);

  const params: Record<string, string> = {};
  queryString.split('&').forEach(pair => {
    if (!pair) return;
    const idx = pair.indexOf('=');
    const key = idx === -1 ? pair : pair.slice(0, idx);
    const val = idx === -1 ? ''   : pair.slice(idx + 1);
    if (key) params[decode(key).toLowerCase()] = decode(val);
  });

  return { segments, params };
}

/**
 * Разбор входящего URL. Возвращает null, если ссылка нам не адресована.
 *
 * Понимаем оба варианта, потому что App Actions умеет подставлять параметр
 * и в query, и прямо в путь:
 *   travelby://assistant?q=tell+me+about+Grodno
 *   https://travelby.app/assistant/tell%20me%20about%20Grodno
 */
export function parseCommandUrl(url: string | null | undefined): { text: string } | null {
  if (!url) return null;

  const { segments, params } = splitUrl(url);
  if (segments.length === 0) return null;

  // Для travelby://assistant первый сегмент — это host, для https://travelby.app/assistant
  // host идёт первым, а цель — вторым. Ищем маркер среди первых двух сегментов.
  const markerIndex = segments.findIndex(
    (s, i) => i < 2 && (s.toLowerCase() === 'assistant' || s.toLowerCase() === 'ask')
  );
  if (markerIndex === -1) return null;

  const fromQuery =
    params['q'] ||
    params['query'] ||
    params['text'] ||
    params['utterance'] ||
    // App Actions кладёт значение под именем параметра из shortcuts.xml
    params['thing.name'] ||
    params['name'];

  if (fromQuery && fromQuery.trim()) {
    return { text: fromQuery.trim() };
  }

  // Запасной вариант: текст прямо в пути. Декодируем каждый сегмент отдельно —
  // до этого места они лежат в исходном percent-encoded виде.
  const tail = segments.slice(markerIndex + 1).map(decode).join(' ').trim();
  if (tail) return { text: tail };

  return null;
}
