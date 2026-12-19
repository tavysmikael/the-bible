import { createContext, useContext, useState, type PropsWithChildren } from 'react';
const Context = createContext<{ immersive: boolean; setImmersive: (value: boolean) => void }>({
  immersive: false,
  setImmersive: () => undefined,
});
export function ReaderChromeProvider({ children }: PropsWithChildren) {
  const [immersive, setImmersive] = useState(false);
  return <Context value={{ immersive, setImmersive }}>{children}</Context>;
}
export const useReaderChrome = () => useContext(Context);
