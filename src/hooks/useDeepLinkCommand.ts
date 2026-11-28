import { useEffect } from 'react';
import * as Linking from 'expo-linking';
import { parseCommandUrl, pushCommand } from '../lib/deepLink';

/**
 * Слушает ссылки, которыми приложение открывают снаружи — из Google
 * Ассистента, Siri Shortcuts, ярлыка или браузера.
 *
 * Два разных случая, и важны оба:
 *  - «холодный старт»: приложение было закрыто, ссылка открыла его заново.
 *    Тогда URL доступен только через getInitialURL().
 *  - «тёплый старт»: приложение уже висело в фоне. Тогда приходит событие.
 *
 * Сам хук ничего не выполняет — он кладёт команду в очередь (lib/deepLink),
 * откуда её заберёт ассистент, когда будет готов. Это нужно потому, что при
 * холодном старте ссылка приходит раньше, чем пользователь войдёт в аккаунт
 * и ассистент вообще появится на экране.
 *
 * Вызывается один раз, на верхнем уровне приложения.
 */
export function useDeepLinkCommand() {
  useEffect(() => {
    let cancelled = false;

    const handleUrl = (url: string | null) => {
      const parsed = parseCommandUrl(url);
      if (!parsed) return;
      console.log('[deeplink] команда извне:', parsed.text);
      pushCommand(parsed.text, 'assistant');
    };

    // Холодный старт
    Linking.getInitialURL()
      .then(url => { if (!cancelled) handleUrl(url); })
      .catch(() => {});

    // Приложение уже запущено
    const sub = Linking.addEventListener('url', ({ url }) => handleUrl(url));

    return () => {
      cancelled = true;
      sub.remove();
    };
  }, []);
}
