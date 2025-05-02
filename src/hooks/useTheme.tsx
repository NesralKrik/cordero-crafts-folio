
import { createContext, useContext, useEffect, useState } from "react";

type Theme = "dark" | "light" | "music";
type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
};

type ThemeProviderState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isMusicPlaying: boolean;
  setIsMusicPlaying: (isPlaying: boolean) => void;
};

const initialState: ThemeProviderState = {
  theme: "light",
  setTheme: () => null,
  isMusicPlaying: false,
  setIsMusicPlaying: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
  children,
  defaultTheme = "light",
  storageKey = "portfolio-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem(storageKey) as Theme) || defaultTheme
  );
  
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  useEffect(() => {
    const root = window.document.documentElement;
    
    root.classList.remove("light", "dark", "music");
    
    if (isMusicPlaying) {
      root.classList.add("music");
    } else {
      root.classList.add(theme);
    }
    
    localStorage.setItem(storageKey, theme);
  }, [theme, isMusicPlaying, storageKey]);

  const value = {
    theme,
    setTheme,
    isMusicPlaying,
    setIsMusicPlaying,
  };

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider");

  return context;
};
