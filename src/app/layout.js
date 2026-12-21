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
  const uri = URL.parse(process.env.MONGODB_URI ?? "");
  const projectPreview = uri?.protocol === "mongodb:" && ["localhost", "127.0.0.1"].includes(uri.hostname)
    && /^lifeflow_demo(?:_[a-z0-9]+)*$/.test(process.env.MONGODB_DB_NAME ?? "");
  return (
    <html lang="en" data-scroll-behavior="smooth" className={inter.variable + " " + jakarta.variable} suppressHydrationWarning>
      <body data-project-preview={projectPreview ? "true" : undefined}>
        <ThemeProvider>
          <AnimationProvider />
          {children}
          <ChatWidget />
        </ThemeProvider>
      </body>
    </html>
  );
}
