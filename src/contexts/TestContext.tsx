import { createContext, useContext, useState } from "react";

type GlobalState = {
  theme: "light" | "dark";
  language: string;
};

const GlobalContext = createContext(
  {} as GlobalState & {
    setState: React.Dispatch<React.SetStateAction<GlobalState>>;
  }
);

export function GlobalProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GlobalState>({
    theme: "light",
    language: "en",
  });

  return (
    <GlobalContext.Provider value={{ ...state, setState }}>
      {children}
    </GlobalContext.Provider>
  );
}

export function useGlobalContext() {
  const context = useContext(GlobalContext);
  if (!context) {
    throw new Error("useGlobalContext must be used within a GlobalProvider");
  }
  return context;
}
