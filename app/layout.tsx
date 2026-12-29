import ActivityTracker from "@/components/ActivityTracker";
import { type Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Provider from "@/components/Provider";
import { Toaster } from "react-hot-toast";
import NextTopLoader from "nextjs-toploader";
import CommandPalette from "@/components/CommandPalette";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import SessionProvider from "@/components/SessionProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import { PreferencesProvider } from "@/components/providers/PreferencesContext";
import { ViewerProvider } from "@/components/providers/ViewerContext";
import AppearanceSync from "@/components/AppearanceSync";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DocsChat",
  applicationName: "DocsChat",
  description: "Chat with your documents using AI.",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);

  return (
    <html
      lang="en"
      suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const size = localStorage.getItem("chatpdf-size");
                  const color = localStorage.getItem("chatpdf-color");
                  const appearance = localStorage.getItem("chatpdf-appearance");
                  const typography = localStorage.getItem("chatpdf-typography");
                  
                  if (size) document.documentElement.setAttribute("data-size", size);
                  if (color) document.documentElement.setAttribute("data-theme-color", color);
                  if (appearance) document.documentElement.setAttribute("data-chat-appearance", appearance);
                  if (typography) document.documentElement.setAttribute("data-typography", typography);
                  const saved = JSON.parse(localStorage.getItem("docchat-appearance-v1") || "null");
                  if (saved) {
                    const dark = localStorage.getItem("theme") === "dark";
                    const defaults = dark
                      ? { background: "#0E1726", sidebar: "#131E30", border: "#2A3A54", muted: "#AAB9D0", primary: "#91B7FF" }
                      : { background: "#F8FAFD", sidebar: "#EEF3FA", border: "#D6E0EF", muted: "#52647D", primary: "#3158A5" };
                    const oldDefaults = dark
                      ? { background: "#09090B", sidebar: "#111113", border: "#27272A", muted: "#A1A1AA", primary: "#FAFAFA" }
                      : { background: "#FFFFFF", sidebar: "#F7F7F8", border: "#E4E4E7", muted: "#71717A", primary: "#18181B" };
                    const source = dark ? saved.dark : saved.light;
                    const palette = {};
                    for (const key of Object.keys(defaults)) {
                      const value = source?.[key];
                      palette[key] = /^#[0-9a-fA-F]{6}$/.test(value || "")
                        ? (value.toUpperCase() === oldDefaults[key] ? defaults[key] : value.toUpperCase())
                        : defaults[key];
                    }
                    const root = document.documentElement;
                    root.style.setProperty("--background", palette.background);
                    root.style.setProperty("--sidebar", palette.sidebar);
                    root.style.setProperty("--border", palette.border);
                    root.style.setProperty("--muted-foreground", palette.muted);
                    root.style.setProperty("--primary", palette.primary);
                    root.style.setProperty("--card", palette.background);
                    root.style.setProperty("--popover", palette.background);
                    root.style.setProperty("--input", palette.border);
                    const luminance = (hex) => {
                      const values = hex.slice(1).match(/.{2}/g).map((value) => parseInt(value, 16) / 255).map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
                      return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
                    };
                    const contrast = (a, b) => {
                      const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
                      return (values[0] + 0.05) / (values[1] + 0.05);
                    };
                    const readableText = (background) => contrast("#17243A", background) >= contrast("#F8FAFD", background) ? "#17243A" : "#F8FAFD";
                    root.style.setProperty("--foreground", readableText(palette.background));
                    root.style.setProperty("--card-foreground", readableText(palette.background));
                    root.style.setProperty("--popover-foreground", readableText(palette.background));
                    root.style.setProperty("--sidebar-foreground", readableText(palette.sidebar));
                    root.style.setProperty("--primary-foreground", readableText(palette.primary));
                    document.documentElement.style.setProperty("--glass-blur", (saved.blur || 0) + "px");
                    document.documentElement.style.setProperty("--glass-opacity", String((saved.opacity || 82) / 100));
                    document.documentElement.style.setProperty("--radius", (saved.radius || 12) + "px");
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}>
          <SessionProvider session={session}>
            <ActivityTracker />
            <PreferencesProvider>
              <ViewerProvider>
                <Provider>
                  <AppearanceSync />
                  <NextTopLoader showSpinner={false} color="var(--primary)" shadow="0 0 8px var(--primary)" />
                  {children}
                  <CommandPalette />
                  <Toaster />
                </Provider>
              </ViewerProvider>
            </PreferencesProvider>
          </SessionProvider>
      </ThemeProvider>
      </body>
    </html>
  );
}
