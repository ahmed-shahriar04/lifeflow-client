"use client";

import { ThemeProvider as NextThemeProvider } from "next-themes";

export default function ThemeProvider({ children }) {
  return (
    <NextThemeProvider attribute="data-theme" defaultTheme="system" enableSystem
      enableColorScheme={false} disableTransitionOnChange storageKey="lifeflow-theme">
      {children}
    </NextThemeProvider>
  );
}
