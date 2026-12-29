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
          enableSystem>
          <SessionProvider session={session}>
            <ActivityTracker />
            <PreferencesProvider>
              <ViewerProvider>
                <Provider>
                  <NextTopLoader showSpinner={false} color="#6d5ae6" shadow="0 0 10px #6d5ae6,0 0 5px #6d5ae6" />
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
