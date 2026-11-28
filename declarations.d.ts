// expo-av удалён: запись и аудиосессия переехали на expo-audio, у которого
// есть собственные типы. react-native-vosk тоже поставляется с типами.

declare module 'expo-file-system' {
  export const EncodingType: {
    Base64: string;
    UTF8: string;
  };
  export const readAsStringAsync: (uri: string, options?: { encoding?: string | any }) => Promise<string>;
}

declare module 'expo-file-system/legacy' {
  export const EncodingType: {
    Base64: string;
    UTF8: string;
  };
  export const readAsStringAsync: (uri: string, options?: { encoding?: string | any }) => Promise<string>;
}

declare module 'expo-speech' {
  export function speak(text: string, options?: any): void;
  export function stop(): void;
  export function pause(): void;
  export function resume(): void;
  export function isSpeakingAsync(): Promise<boolean>;
  export function getAvailableVoicesAsync(): Promise<any[]>;
}
