export default function codegenNativeComponent<T>(name: string): T { 
  return name as unknown as T; 
}
