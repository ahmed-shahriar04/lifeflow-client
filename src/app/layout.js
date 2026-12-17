import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import "aos/dist/aos.css";
import ThemeProvider from "@/providers/ThemeProvider";
import AnimationProvider from "@/providers/AnimationProvider";
import ChatWidget from "@/components/ui/ChatWidget";
import "./globals.css";

config.autoAddCss = false;

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export const metadata = {
  title: { default: "LifeFlow", template: "%s | LifeFlow" },
  description: "LifeFlow connects people who need blood with willing blood donors.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable + " " + jakarta.variable} suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <AnimationProvider />
          {children}
          <ChatWidget />
        </ThemeProvider>
      </body>
    </html>
  );
}
